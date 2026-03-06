import { z } from "zod";
import { tool } from "@langchain/core/tools";

function stripHtml(value: string): string {
  return value.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
}

export const webSearchTool = tool(
  async ({ query, maxResults }) => {
    const endpoint =
      "https://en.wikipedia.org/w/api.php?action=query&list=search&format=json&origin=*&utf8=1" +
      `&srlimit=${maxResults}&srsearch=${encodeURIComponent(query)}`;

    const response = await fetch(endpoint);
    if (!response.ok) {
      throw new Error(`Search request failed with status ${response.status}.`);
    }

    const payload = (await response.json()) as {
      query?: {
        search?: Array<{ title: string; pageid: number; snippet: string }>;
      };
    };

    const results = (payload.query?.search ?? []).map((item) => ({
      title: item.title,
      snippet: stripHtml(item.snippet),
      url: `https://en.wikipedia.org/?curid=${item.pageid}`,
    }));

    return JSON.stringify({
      kind: "search_results",
      query,
      results,
    });
  },
  {
    name: "search_web",
    description:
      "Search Wikipedia for a topic and return relevant sources. Use this first for new user questions.",
    schema: z.object({
      query: z.string().min(2).describe("Search query"),
      maxResults: z.number().int().min(1).max(8).default(5).describe("Max sources to fetch"),
    }),
  },
);

export const fetchSourceSummaryTool = tool(
  async ({ title }) => {
    const endpoint = `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(title)}`;
    const response = await fetch(endpoint);

    if (!response.ok) {
      throw new Error(`Summary request failed for '${title}' with status ${response.status}.`);
    }

    const payload = (await response.json()) as {
      title?: string;
      extract?: string;
      content_urls?: {
        desktop?: { page?: string };
      };
    };

    return JSON.stringify({
      kind: "page_summary",
      title: payload.title ?? title,
      summary: payload.extract ?? "",
      url: payload.content_urls?.desktop?.page ?? `https://en.wikipedia.org/wiki/${encodeURIComponent(title)}`,
    });
  },
  {
    name: "fetch_source_summary",
    description:
      "Fetch a readable summary for a specific source title. Use this after search_web to gather evidence.",
    schema: z.object({
      title: z.string().min(1).describe("Exact source title from search_web result"),
    }),
  },
);

export const researchTools = [webSearchTool, fetchSourceSummaryTool];
