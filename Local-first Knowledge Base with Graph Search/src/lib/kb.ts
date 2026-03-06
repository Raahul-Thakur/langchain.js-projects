import { Document } from "@langchain/core/documents";
import { ChatPromptTemplate } from "@langchain/core/prompts";
import { RecursiveCharacterTextSplitter } from "@langchain/textsplitters";
import { ChatWebLLM } from "@langchain/community/chat_models/webllm";
import { HuggingFaceTransformersEmbeddings } from "@langchain/community/embeddings/huggingface_transformers";
import { createStuffDocumentsChain } from "langchain/chains/combine_documents";
import { MemoryVectorStore } from "langchain/vectorstores/memory";
import { KnowledgeGraph, type KnowledgeEdge } from "./graph";
import { parseFile } from "./parsers";

const EMBEDDING_MODEL = "Xenova/all-MiniLM-L6-v2";
const WEBLLM_MODEL = "Llama-3.2-1B-Instruct-q4f32_1-MLC";

type IndexedChunk = {
  id: string;
  source: string;
  section: string;
  text: string;
  vector: number[];
  metadata: Record<string, string | number>;
};

export type IngestStats = {
  files: number;
  chunks: number;
  nodes: number;
  edges: number;
};

export type AskStats = {
  answer: string;
  traversal: Array<{
    id: string;
    source: string;
    section: string;
    via: string;
    hop: number;
  }>;
  sources: Array<{
    id: string;
    source: string;
    section: string;
    preview: string;
  }>;
};

function cosineSimilarity(a: number[], b: number[]): number {
  let dot = 0;
  let normA = 0;
  let normB = 0;
  for (let i = 0; i < a.length; i += 1) {
    dot += a[i] * b[i];
    normA += a[i] * a[i];
    normB += b[i] * b[i];
  }
  if (normA === 0 || normB === 0) {
    return 0;
  }
  return dot / (Math.sqrt(normA) * Math.sqrt(normB));
}

export class LocalGraphKb {
  private readonly graph = new KnowledgeGraph();
  private readonly llm: ChatWebLLM;
  private readonly embeddings: HuggingFaceTransformersEmbeddings;
  private readonly chunks: IndexedChunk[] = [];
  private vectorStore: MemoryVectorStore | null = null;
  private initialized = false;
  private readonly onStatus?: (message: string) => void;

  constructor(onStatus?: (message: string) => void) {
    this.onStatus = onStatus;
    this.llm = new ChatWebLLM({
      model: WEBLLM_MODEL,
      chatOptions: { temperature: 0.15, top_p: 0.9 },
    });
    this.embeddings = new HuggingFaceTransformersEmbeddings({
      model: EMBEDDING_MODEL,
    });
  }

  async init(): Promise<void> {
    if (this.initialized) {
      return;
    }
    this.onStatus?.("Loading local language model...");
    await this.llm.initialize((progress) => {
      const pct = Math.round(progress.progress * 100);
      const text = progress.text?.trim() || `Loading model ${pct}%`;
      this.onStatus?.(text);
    });
    this.initialized = true;
  }

  async ingest(files: File[]): Promise<IngestStats> {
    if (!this.initialized) {
      await this.init();
    }

    if (files.length === 0) {
      throw new Error("Select at least one file.");
    }

    this.onStatus?.("Parsing documents...");

    const splitter = new RecursiveCharacterTextSplitter({
      chunkSize: 900,
      chunkOverlap: 180,
    });

    const docs: Document[] = [];
    for (const file of files) {
      const sections = await parseFile(file);
      for (const section of sections) {
        docs.push(
          new Document({
            pageContent: section.text,
            metadata: {
              source: file.name,
              section: section.section,
              page: section.page ?? "",
            },
          }),
        );
      }
    }

    if (docs.length === 0) {
      throw new Error("No parsable text found in selected files.");
    }

    const chunks = await splitter.splitDocuments(docs);
    const vectors = await this.embeddings.embedDocuments(chunks.map((c) => c.pageContent));

    this.onStatus?.("Building semantic + relational graph...");

    const startIndex = this.chunks.length;
    for (let i = 0; i < chunks.length; i += 1) {
      const id = `chunk-${startIndex + i + 1}`;
      const chunk = chunks[i];
      const vector = vectors[i];
      const source = String(chunk.metadata?.source ?? "unknown");
      const section = String(chunk.metadata?.section ?? "section");
      const metadata = {
        source,
        section,
        page: String(chunk.metadata?.page ?? ""),
      };

      this.chunks.push({
        id,
        source,
        section,
        text: chunk.pageContent,
        vector,
        metadata,
      });

      this.graph.addNode({
        id,
        kind: "chunk",
        source,
        text: chunk.pageContent,
        metadata,
      });
    }

    const newChunks = this.chunks.slice(startIndex);
    const edges: KnowledgeEdge[] = [];

    for (let i = 0; i < newChunks.length; i += 1) {
      const current = newChunks[i];
      const prev = newChunks[i - 1];
      if (prev && prev.source === current.source) {
        edges.push({
          from: prev.id,
          to: current.id,
          type: "next",
          weight: 0.95,
        });
      }

      for (let j = i + 1; j < newChunks.length; j += 1) {
        const other = newChunks[j];
        if (current.source === other.source && current.section === other.section) {
          edges.push({
            from: current.id,
            to: other.id,
            type: "same-source",
            weight: 0.9,
          });
        }

        const similarity = cosineSimilarity(current.vector, other.vector);
        if (similarity >= 0.74) {
          edges.push({
            from: current.id,
            to: other.id,
            type: "semantic",
            weight: Math.min(0.99, Math.max(0.75, similarity)),
          });
        }
      }
    }

    for (const edge of edges) {
      this.graph.addEdge(edge);
    }

    this.vectorStore = await MemoryVectorStore.fromDocuments(
      this.chunks.map(
        (chunk) =>
          new Document({
            pageContent: chunk.text,
            metadata: {
              id: chunk.id,
              source: chunk.source,
              section: chunk.section,
              ...chunk.metadata,
            },
          }),
      ),
      this.embeddings,
    );

    return {
      files: files.length,
      chunks: this.chunks.length,
      nodes: this.graph.size(),
      edges: this.graph.edgeCount(),
    };
  }

  async ask(question: string): Promise<AskStats> {
    if (!this.initialized) {
      await this.init();
    }
    if (!this.vectorStore || this.chunks.length === 0) {
      throw new Error("Ingest files first.");
    }

    const seeded = await this.vectorStore.similaritySearchWithScore(question, 4);
    const seedIds = seeded
      .map(([doc]) => String(doc.metadata?.id ?? ""))
      .filter((id) => id.length > 0);

    if (seedIds.length === 0) {
      throw new Error("Could not find relevant seed chunks.");
    }

    const traversed = this.graph.traverse(seedIds, 2, 12);
    const contextDocs = traversed
      .map((entry) => this.graph.getNode(entry.id))
      .filter((node): node is NonNullable<typeof node> => Boolean(node))
      .map(
        (node) =>
          new Document({
            pageContent: node.text,
            metadata: { id: node.id, source: node.source, section: node.metadata.section ?? "section" },
          }),
      );

    const prompt = ChatPromptTemplate.fromMessages([
      [
        "system",
        [
          "You are a local knowledge base assistant.",
          "Answer using only the supplied context chunks.",
          "If the answer is not available, explicitly say so.",
          "Explain the answer in 4-8 lines and include short citations like [chunk-id].",
          "Focus on multi-hop reasoning across chunks when relevant.",
          "",
          "Context:",
          "{context}",
        ].join("\n"),
      ],
      ["human", "{input}"],
    ]);

    const chain = await createStuffDocumentsChain({
      llm: this.llm,
      prompt,
    });

    const answer = await chain.invoke({
      input: question,
      context: contextDocs,
    });

    const answerText = typeof answer === "string" ? answer : String(answer);
    const topSources = contextDocs.slice(0, 6).map((doc) => ({
      id: String(doc.metadata?.id ?? ""),
      source: String(doc.metadata?.source ?? ""),
      section: String(doc.metadata?.section ?? ""),
      preview: doc.pageContent.slice(0, 160).replace(/\s+/g, " ").trim(),
    }));

    return {
      answer: answerText,
      traversal: traversed.map((step) => {
        const node = this.graph.getNode(step.id);
        return {
          id: step.id,
          source: node?.source ?? "unknown",
          section: String(node?.metadata.section ?? ""),
          via: step.via,
          hop: step.hop,
        };
      }),
      sources: topSources,
    };
  }
}
