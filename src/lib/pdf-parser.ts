'use client';

export interface ParsedPdfResult {
  text: string;
  pageCount: number;
  fileName: string;
  fileSizeBytes: number;
  warnings: string[];
}

export const MAX_PDF_BYTES = 5 * 1024 * 1024; // 5 MB
export const MAX_PDF_PAGES = 15;

export async function extractTextFromPdf(file: File): Promise<ParsedPdfResult> {
  const warnings: string[] = [];

  const isPdfExtension = file.name.toLowerCase().endsWith('.pdf');
  const isPdfMime = file.type === 'application/pdf' || file.type === '';
  if (!isPdfExtension && !isPdfMime) {
    throw new Error('Only PDF files (.pdf) are supported. Please upload a PDF resume or paste your text directly.');
  }

  if (file.size === 0) {
    throw new Error('The selected PDF file is empty. Please choose a valid resume PDF.');
  }

  if (file.size > MAX_PDF_BYTES) {
    throw new Error(
      `PDF is too large (${(file.size / (1024 * 1024)).toFixed(1)} MB). Maximum supported size is 5 MB.`
    );
  }

  const buffer = await file.arrayBuffer();
  const headerBytes = new Uint8Array(buffer.slice(0, 5));
  const header = String.fromCharCode(...headerBytes);
  if (header !== '%PDF-') {
    throw new Error('This file does not appear to be a valid PDF document (invalid file signature).');
  }

  // Dynamic import so pdfjs-dist is only loaded in the browser when a user uploads a PDF.
  const pdfjsLib = await import('pdfjs-dist');
  pdfjsLib.GlobalWorkerOptions.workerSrc = '/pdf.worker.min.mjs';

  let pdfDoc: import('pdfjs-dist').PDFDocumentProxy;
  const loadingTask = pdfjsLib.getDocument({
    data: new Uint8Array(buffer),
    useSystemFonts: true,
  });
  try {
    pdfDoc = await loadingTask.promise;
  } catch (err) {
    void loadingTask.destroy();
    const msg = err instanceof Error ? err.message : '';
    if (/password/i.test(msg)) {
      throw new Error('This PDF is password-protected. Please remove the password or paste your resume text.');
    }
    throw new Error('Could not read this PDF file. It may be corrupted or exported in an unsupported format.');
  }

  const totalPages = pdfDoc.numPages;
  const pagesToRead = Math.min(totalPages, MAX_PDF_PAGES);
  if (totalPages > MAX_PDF_PAGES) {
    warnings.push(
      `Only the first ${MAX_PDF_PAGES} of ${totalPages} pages were extracted to keep analysis focused.`
    );
  }

  const pageTexts: string[] = [];

  try {
    for (let pageNum = 1; pageNum <= pagesToRead; pageNum++) {
      const page = await pdfDoc.getPage(pageNum);
      const content = await page.getTextContent();

      // Group text items by vertical position (rounded Y coordinate) to preserve line breaks cleanly.
      const lines = new Map<number, Array<{ x: number; text: string }>>();
      for (const rawItem of content.items) {
        if (!('str' in rawItem) || typeof rawItem.str !== 'string') continue;
        const str = rawItem.str.trim();
        if (!str) continue;
        const transform = rawItem.transform as number[] | undefined;
        const x = transform?.[4] ?? 0;
        const y = transform?.[5] ?? 0;
        const bucket = Math.round(y / 4) * 4;
        const existing = lines.get(bucket) ?? [];
        existing.push({ x, text: rawItem.str });
        lines.set(bucket, existing);
      }

      const sortedYs = [...lines.keys()].sort((a, b) => b - a);
      const rebuiltLines = sortedYs.map((y) => {
        const row = lines.get(y)!.sort((a, b) => a.x - b.x);
        return row.map((r) => r.text).join(' ').replace(/\s{2,}/g, ' ').trim();
      });

      const pageStr = rebuiltLines.filter(Boolean).join('\n');
      if (pageStr) {
        pageTexts.push(pageStr);
      }
    }
  } finally {
    await loadingTask.destroy();
  }

  const text = pageTexts.join('\n\n').trim();
  if (text.length < 40) {
    throw new Error(
      'Almost no selectable text was found in this PDF. It looks like a scanned image PDF. Please use an OCR/text-based PDF or paste your resume text directly.'
    );
  }

  if (text.length < 180) {
    warnings.push(
      'Extracted text is relatively short — review the text box below to ensure no columns or sections were missed.'
    );
  }

  warnings.push(
    'PDF extraction runs locally in your browser. Double-check column order, bullets, and contact details before analyzing.'
  );

  return {
    text,
    pageCount: totalPages,
    fileName: file.name,
    fileSizeBytes: file.size,
    warnings,
  };
}
