import { Document, Packer, Paragraph, TextRun, HeadingLevel, AlignmentType } from 'docx';
import type { Test, Question } from '@/types/domain';

export async function exportTestToDocx(test: Test, includeAnswerKey: boolean): Promise<Blob> {
  const children: Paragraph[] = [];
  children.push(new Paragraph({ text: test.title || 'Test', heading: HeadingLevel.HEADING_1, alignment: AlignmentType.CENTER }));
  children.push(new Paragraph({
    children: [new TextRun({ text: `Max score: ${test.maxScore}  |  Questions: ${test.questions.length}`, size: 20 })],
    alignment: AlignmentType.CENTER, spacing: { after: 400 },
  }));
  children.push(new Paragraph({
    children: [new TextRun({ text: 'Name: ______________________   Date: ______________', size: 22 })],
    spacing: { after: 300 },
  }));

  test.questions.forEach((snap, idx) => {
    const q = snap.question;
    children.push(new Paragraph({
      children: [new TextRun({ text: `${idx + 1}. ${stripHtml(q.content)}`, bold: true, size: 22 })],
      spacing: { before: 200, after: 100 },
    }));
    if ('options' in q && Array.isArray(q.options)) {
      q.options.forEach((opt, i) => {
        children.push(new Paragraph({ children: [new TextRun({ text: `   ${String.fromCharCode(65 + i)}) ${stripHtml(opt.text)}`, size: 20 })] }));
      });
    }
    if (q.type === 'true_false') children.push(new Paragraph({ children: [new TextRun({ text: '   A) True    B) False', size: 20 })] }));
    if (q.type === 'short_answer' || q.type === 'numeric') children.push(new Paragraph({ children: [new TextRun({ text: '   Answer: _______________________________', size: 20 })] }));
    if (q.type === 'essay') {
      for (let i = 0; i < 5; i++) children.push(new Paragraph({ children: [new TextRun({ text: '   _____________________________________________', size: 20 })] }));
    }
    if (includeAnswerKey) {
      children.push(new Paragraph({
        children: [new TextRun({ text: `   [Answer: ${buildAnswerKeyText(q)}]`, italics: true, color: '888888', size: 18 })],
        spacing: { after: 100 },
      }));
    }
    children.push(new Paragraph({ children: [] }));
  });

  const doc = new Document({ sections: [{ properties: {}, children }] });
  return await Packer.toBlob(doc);
}

function stripHtml(html: string): string { return html.replace(/<[^>]*>/g, '').trim(); }
function buildAnswerKeyText(q: Question): string {
  switch (q.type) {
    case 'single_choice': { const i = q.options.findIndex((o) => o.isCorrect); return i >= 0 ? String.fromCharCode(65 + i) : 'N/A'; }
    case 'multiple_choice': return q.options.map((o, i) => o.isCorrect ? String.fromCharCode(65 + i) : null).filter(Boolean).join(', ');
    case 'true_false': return q.correctAnswer ? 'True' : 'False';
    case 'short_answer': return q.acceptedAnswers.join(' / ');
    case 'numeric': return `${q.expected} (±${q.tolerance})`;
    case 'essay': return 'Manual review';
    default: return 'N/A';
  }
}
