import { createChatProvider } from "./llm";

const SUMMARY_PROMPT = `You are a concise assistant.
Summarize the following note in 3-5 bullet points.
Keep meaning precise and avoid generic filler.

Note:
{{NOTE}}
`;

export async function summarizeNote(content: string): Promise<string> {
  const llm = createChatProvider();
  const prompt = SUMMARY_PROMPT.replace("{{NOTE}}", content);
  return llm.complete(prompt);
}
