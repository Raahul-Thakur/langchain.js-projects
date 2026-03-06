import * as pdfjs from "pdfjs-dist";
import pdfWorkerUrl from "pdfjs-dist/build/pdf.worker.min.mjs?url";

pdfjs.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;

type ParsedSection = {
  text: string;
  section: string;
  page?: number;
};

type TextItem = { str: string };
type TextMarkedContent = { type: string };

function isTextItem(value: TextItem | TextMarkedContent): value is TextItem {
  return "str" in value;
}

function splitMarkdownIntoSections(raw: string): ParsedSection[] {
  const lines = raw.split(/\r?\n/);
  const sections: ParsedSection[] = [];
  let currentTitle = "Introduction";
  let buffer: string[] = [];

  const flush = () => {
    const text = buffer.join("\n").trim();
    if (text.length > 0) {
      sections.push({ text, section: currentTitle });
    }
    buffer = [];
  };

  for (const line of lines) {
    const headingMatch = line.match(/^(#{1,6})\s+(.+)$/);
    if (headingMatch) {
      flush();
      currentTitle = headingMatch[2].trim();
    } else {
      buffer.push(line);
    }
  }

  flush();
  return sections;
}

function splitHtmlIntoSections(rawHtml: string): ParsedSection[] {
  const parser = new DOMParser();
  const doc = parser.parseFromString(rawHtml, "text/html");
  const sections: ParsedSection[] = [];
  const headings = Array.from(doc.querySelectorAll("h1, h2, h3, h4, h5, h6"));

  if (headings.length === 0) {
    const allText = doc.body?.innerText?.trim() ?? "";
    return allText ? [{ text: allText, section: "Document" }] : [];
  }

  for (let i = 0; i < headings.length; i += 1) {
    const heading = headings[i];
    const nextHeading = headings[i + 1];
    const collected: string[] = [];
    let node = heading.nextSibling;
    while (node && node !== nextHeading) {
      const text = (node as HTMLElement).textContent?.trim();
      if (text) {
        collected.push(text);
      }
      node = node.nextSibling;
    }
    const text = collected.join("\n").trim();
    if (text.length > 0) {
      sections.push({ text, section: heading.textContent?.trim() || `Section ${i + 1}` });
    }
  }

  return sections;
}

async function splitPdfIntoSections(file: File): Promise<ParsedSection[]> {
  const buffer = await file.arrayBuffer();
  const task = pdfjs.getDocument({ data: buffer });
  const document = await task.promise;
  const pages: ParsedSection[] = [];

  for (let pageNumber = 1; pageNumber <= document.numPages; pageNumber += 1) {
    const page = await document.getPage(pageNumber);
    const content = await page.getTextContent();
    const text = content.items
      .filter(isTextItem)
      .map((item) => item.str)
      .join(" ")
      .trim();
    if (text.length > 0) {
      pages.push({
        text,
        section: `Page ${pageNumber}`,
        page: pageNumber,
      });
    }
  }

  return pages;
}

export async function parseFile(file: File): Promise<ParsedSection[]> {
  const lower = file.name.toLowerCase();

  if (lower.endsWith(".pdf")) {
    return splitPdfIntoSections(file);
  }

  const raw = await file.text();
  if (lower.endsWith(".md") || lower.endsWith(".markdown")) {
    return splitMarkdownIntoSections(raw);
  }
  if (lower.endsWith(".html") || lower.endsWith(".htm")) {
    return splitHtmlIntoSections(raw);
  }

  const text = raw.trim();
  return text ? [{ text, section: "Text" }] : [];
}
