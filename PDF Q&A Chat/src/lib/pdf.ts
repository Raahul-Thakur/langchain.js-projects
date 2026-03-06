import * as pdfjs from "pdfjs-dist";
import pdfWorkerUrl from "pdfjs-dist/build/pdf.worker.min.mjs?url";

pdfjs.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;

type TextItem = { str: string };
type TextMarkedContent = { type: string };

function isTextItem(value: TextItem | TextMarkedContent): value is TextItem {
  return "str" in value;
}

export async function extractPdfText(file: File): Promise<string> {
  const buffer = await file.arrayBuffer();
  const task = pdfjs.getDocument({ data: buffer });
  const document = await task.promise;
  const pages: string[] = [];

  for (let pageNumber = 1; pageNumber <= document.numPages; pageNumber += 1) {
    const page = await document.getPage(pageNumber);
    const content = await page.getTextContent();
    const lines = content.items
      .filter(isTextItem)
      .map((item) => item.str)
      .join(" ");
    pages.push(`Page ${pageNumber}\n${lines}`);
  }

  return pages.join("\n\n");
}
