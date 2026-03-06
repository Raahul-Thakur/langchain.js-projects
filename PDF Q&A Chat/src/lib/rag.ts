import { ChatWebLLM } from "@langchain/community/chat_models/webllm";
import { HuggingFaceTransformersEmbeddings } from "@langchain/community/embeddings/huggingface_transformers";
import { MemoryVectorStore } from "langchain/vectorstores/memory";
import { RecursiveCharacterTextSplitter } from "@langchain/textsplitters";
import { Document } from "@langchain/core/documents";
import { ChatPromptTemplate } from "@langchain/core/prompts";
import { createStuffDocumentsChain } from "langchain/chains/combine_documents";
import { createRetrievalChain } from "langchain/chains/retrieval";

const DEFAULT_EMBEDDING_MODEL = "Xenova/all-MiniLM-L6-v2";
const DEFAULT_WEBLLM_MODEL = "Llama-3.2-1B-Instruct-q4f32_1-MLC";

export type RagReadyState = {
  ready: boolean;
  model: string;
  embeddingModel: string;
};

export type AskResult = {
  answer: string;
  sources: Array<{ chunk: string; page?: string }>;
};

export class PdfRagChat {
  private readonly llm: ChatWebLLM;
  private readonly embeddings: HuggingFaceTransformersEmbeddings;
  private readonly progressCallback?: (progress: { text?: string; progress: number }) => void;
  private vectorStore: MemoryVectorStore | null = null;
  private initialized = false;

  constructor(options?: {
    webLlmModel?: string;
    embeddingModel?: string;
    onModelProgress?: (progressText: string) => void;
  }) {
    this.llm = new ChatWebLLM({
      model: options?.webLlmModel ?? DEFAULT_WEBLLM_MODEL,
      chatOptions: {
        temperature: 0.1,
        top_p: 0.9,
      },
    });

    this.embeddings = new HuggingFaceTransformersEmbeddings({
      model: options?.embeddingModel ?? DEFAULT_EMBEDDING_MODEL,
    });

    this.progressCallback = (progress) => {
      const text =
        typeof progress.text === "string" && progress.text.length > 0
          ? progress.text
          : `Loading model ${Math.round(progress.progress * 100)}%`;
      options?.onModelProgress?.(text);
    };
  }

  async init(): Promise<RagReadyState> {
    if (!this.initialized) {
      if (this.progressCallback) {
        await this.llm.initialize(this.progressCallback);
      } else {
        await this.llm.initialize();
      }
      this.initialized = true;
    }

    return {
      ready: true,
      model: DEFAULT_WEBLLM_MODEL,
      embeddingModel: DEFAULT_EMBEDDING_MODEL,
    };
  }

  async indexPdfText(rawText: string): Promise<number> {
    if (!this.initialized) {
      await this.init();
    }

    const splitter = new RecursiveCharacterTextSplitter({
      chunkSize: 900,
      chunkOverlap: 180,
    });

    const chunks = await splitter.splitDocuments([
      new Document({
        pageContent: rawText,
        metadata: { source: "uploaded-pdf" },
      }),
    ]);

    this.vectorStore = await MemoryVectorStore.fromDocuments(chunks, this.embeddings);
    return chunks.length;
  }

  async ask(question: string): Promise<AskResult> {
    if (!this.vectorStore) {
      throw new Error("Upload and process a PDF first.");
    }

    const prompt = ChatPromptTemplate.fromMessages([
      [
        "system",
        [
          "You answer questions only from the provided context.",
          "If the answer is not present, say you cannot find it in the PDF.",
          "Be concise and quote short supporting text snippets when possible.",
          "",
          "Context:",
          "{context}",
        ].join("\n"),
      ],
      ["human", "{input}"],
    ]);

    const combineDocsChain = await createStuffDocumentsChain({
      llm: this.llm,
      prompt,
    });

    const retrievalChain = await createRetrievalChain({
      retriever: this.vectorStore.asRetriever(4),
      combineDocsChain,
    });

    const response = await retrievalChain.invoke({ input: question });
    const answer = typeof response.answer === "string" ? response.answer : String(response.answer);
    const context = Array.isArray(response.context) ? response.context : [];
    const sources = context.map((doc) => ({
      chunk: doc.pageContent,
      page: doc.metadata?.loc?.pageNumber as string | undefined,
    }));

    return { answer, sources };
  }
}
