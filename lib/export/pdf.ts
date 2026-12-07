import { jsPDF } from 'jspdf';
import type { Test, Question } from '@/types/domain';

export interface PdfExportOptions {
  includeAnswerKey: boolean; includeExplanations: boolean; showInstructions: boolean;
}

export async function exportTestToPdf(test: Test, opts: PdfExportOptions): Promise<Blob> {
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  const margin = 40;
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  let y = margin;

  const addPageIfNeeded = (needed: number) => {
    if (y + needed > pageHeight - margin - 30) { doc.addPage(); y = margin; }
  };

  doc.setFontSize(18);
  doc.text(test.title || 'Test', margin, y);
  y += 24;
  doc.setFontSize(10);
  doc.text(`Max score: ${test.maxScore}  |  Questions: ${test.questions.length}`, margin, y);
  y += 16;
  doc.text('Name: ______________________   Date: ______________', margin, y);
  y += 20;

  if (opts.showInstructions && test.instructions) {
    doc.setFontSize(9);
    const lines = doc.splitTextToSize(test.instructions, pageWidth - margin * 2);
    for (const line of lines) { addPageIfNeeded(12); doc.text(line, margin, y); y += 12; }
    y += 8;
  }

  test.questions.forEach((snap, idx) => {
    const q = snap.question;
    addPageIfNeeded(40);
    doc.setFontSize(11);
    doc.text(`${idx + 1}. ${stripHtml(q.content)}`, margin, y, { maxWidth: pageWidth - margin * 2 });
    y += 20;
    if ('options' in q && Array.isArray(q.options)) {
      doc.setFontSize(10);
      q.options.forEach((opt, i) => {
        addPageIfNeeded(14);
        doc.text(`   ${String.fromCharCode(65 + i)}) ${stripHtml(opt.text)}`, margin, y, { maxWidth: pageWidth - margin * 2 });
        y += 14;
      });
    }
    if (q.type === 'true_false') { doc.setFontSize(10); doc.text('   A) True    B) False', margin, y); y += 14; }
    if (q.type === 'short_answer' || q.type === 'numeric') { doc.text('   Answer: _______________________________', margin, y); y += 14; }
    if (q.type === 'essay') {
      for (let i = 0; i < 6; i++) { addPageIfNeeded(14); doc.text('   _____________________________________________', margin, y); y += 14; }
    }
    y += 8;
    if (opts.includeAnswerKey) {
      addPageIfNeeded(30);
      doc.setFontSize(9); doc.setTextColor(100);
      doc.text(`[Answer key] ${buildAnswerKeyText(q)}`, margin, y, { maxWidth: pageWidth - margin * 2 });
      doc.setTextColor(0); y += 20;
    }
  });

  const pageCount = doc.getNumberOfPages();
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i); doc.setFontSize(8);
    doc.text(`Page ${i} / ${pageCount}  —  TestAI`, pageWidth / 2, pageHeight - 20, { align: 'center' });
  }
  return doc.output('blob');
}

function stripHtml(html: string): string { return html.replace(/<[^>]*>/g, '').replace(/&nbsp;/g, ' ').trim(); }

function buildAnswerKeyText(q: Question): string {
  switch (q.type) {
    case 'single_choice': { const i = q.options.findIndex((o) => o.isCorrect); return i >= 0 ? String.fromCharCode(65 + i) : 'N/A'; }
    case 'multiple_choice': return q.options.map((o, i) => o.isCorrect ? String.fromCharCode(65 + i) : null).filter(Boolean).join(', ') || 'N/A';
    case 'true_false': return q.correctAnswer ? 'True' : 'False';
    case 'short_answer': return q.acceptedAnswers.join(' / ');
    case 'fill_blank': return q.blanks.map((b) => b.acceptedAnswers[0]).join(' | ');
    case 'numeric': return `${q.expected} (±${q.tolerance})`;
    case 'ordering': return q.items.map((i) => i.text).join(' → ');
    case 'matching': return Object.entries(q.correctPairs).map(([l, r]) => `${l}→${r}`).join(', ');
    case 'image_choice': { const i = q.options.findIndex((o) => o.isCorrect); return i >= 0 ? String.fromCharCode(65 + i) : 'N/A'; }
    case 'essay': return 'Manual review';
    default: return 'N/A';
  }
}
