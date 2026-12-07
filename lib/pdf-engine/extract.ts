export interface PdfExtractionOptions {
  pageRange?: [number, number];
  onProgress?: (page: number, total: number) => void;
  signal?: AbortSignal;
}
export interface PdfExtractionResult {
  pages: { pageNumber: number; text: string }[];
  totalPages: number;
  warning?: string;
}

export async function extractPdfText(
  file: File, opts: PdfExtractionOptions = {}
): Promise<PdfExtractionResult> {
  if (file.type !== 'application/pdf' && !file.name.toLowerCase().endsWith('.pdf')) {
    throw new Error('INVALID_FILE_TYPE');
  }
  if (file.size > 50 * 1024 * 1024) throw new Error('FILE_TOO_LARGE');

  const pdfjs = await import('pdfjs-dist');
  pdfjs.GlobalWorkerOptions.workerSrc = `https://cdn.jsdelivr.net/npm/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.mjs`;

  const arrayBuffer = await file.arrayBuffer();
  let pdf;
  try { pdf = await pdfjs.getDocument({ data: arrayBuffer }).promise; }
  catch (e: any) {
    if (e?.name === 'PasswordException') throw new Error('PASSWORD_PROTECTED');
    throw new Error('INVALID_PDF');
  }

  const totalPages = pdf.numPages;
  const [from, to] = opts.pageRange ?? [1, totalPages];
  const startPage = Math.max(1, from);
  const endPage = Math.min(totalPages, to);
  const pages: PdfExtractionResult['pages'] = [];
  let emptyPages = 0;

  for (let i = startPage; i <= endPage; i++) {
    if (opts.signal?.aborted) throw new Error('CANCELLED');
    const page = await pdf.getPage(i);
    const content = await page.getTextContent();
    const text = content.items.map((item: any) => ('str' in item ? item.str : ''))
      .join(' ').replace(/\s+/g, ' ').trim();
    if (text.length < 10) emptyPages++;
    pages.push({ pageNumber: i, text });
    opts.onProgress?.(i, endPage);
  }

  let warning: string | undefined;
  if (emptyPages > 0) {
    warning = `${emptyPages} page(s) contained little or no extractable text. OCR is not implemented — extract manually if needed.`;
  }
  return { pages, totalPages, warning };
}
