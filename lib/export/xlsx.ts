import ExcelJS from 'exceljs';
import type { Test, ExamAttempt, GradingResult, Question } from '@/types/domain';

function safeCellValue(value: unknown): unknown {
  if (typeof value === 'string' && /^[=+\-@]/.test(value)) return `'${value}`;
  return value;
}

export async function exportQuestionBankToXlsx(questions: Question[]): Promise<Blob> {
  const wb = new ExcelJS.Workbook();
  wb.creator = 'TestAI'; wb.created = new Date();
  const ws = wb.addWorksheet('Questions');
  ws.columns = [
    { header: 'ID', key: 'id', width: 24 },
    { header: 'Type', key: 'type', width: 18 },
    { header: 'Content', key: 'content', width: 60 },
    { header: 'Difficulty', key: 'difficulty', width: 12 },
    { header: 'Points', key: 'points', width: 8 },
    { header: 'Review Status', key: 'reviewStatus', width: 14 },
    { header: 'Tags', key: 'tags', width: 24 },
  ];
  ws.getRow(1).font = { bold: true };
  ws.views = [{ state: 'frozen', ySplit: 1 }];
  ws.autoFilter = { from: 'A1', to: 'G1' };
  for (const q of questions) {
    ws.addRow({
      id: safeCellValue(q.id), type: q.type, content: safeCellValue(stripHtml(q.content)),
      difficulty: q.difficulty, points: q.points, reviewStatus: q.reviewStatus, tags: q.tags.join(', '),
    });
  }
  const buffer = await wb.xlsx.writeBuffer();
  return new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
}

export async function exportResultsToXlsx(
  test: Test, results: { attempt: ExamAttempt; grading: GradingResult }[]
): Promise<Blob> {
  const wb = new ExcelJS.Workbook();
  wb.creator = 'TestAI';
  const summary = wb.addWorksheet('Summary');
  summary.columns = [
    { header: 'Test', key: 'test', width: 30 },
    { header: 'Total Attempts', key: 'count', width: 15 },
    { header: 'Finalized', key: 'finalized', width: 12 },
    { header: 'Pending Review', key: 'pending', width: 14 },
  ];
  summary.getRow(1).font = { bold: true };
  summary.addRow({ test: safeCellValue(test.title), count: results.length,
    finalized: results.filter((r) => r.grading.isFinalized).length,
    pending: results.filter((r) => !r.grading.isFinalized).length });

  const partSheet = wb.addWorksheet('Attempts');
  partSheet.columns = [
    { header: 'Participant', key: 'name', width: 24 },
    { header: 'Started', key: 'started', width: 20 },
    { header: 'Submitted', key: 'submitted', width: 20 },
    { header: 'Earned', key: 'earned', width: 10 },
    { header: 'Max', key: 'max', width: 10 },
    { header: 'Percentage', key: 'pct', width: 12 },
    { header: 'Pass Status', key: 'pass', width: 12 },
    { header: 'Finalized', key: 'fin', width: 10 },
  ];
  partSheet.getRow(1).font = { bold: true };
  partSheet.views = [{ state: 'frozen', ySplit: 1 }];
  partSheet.autoFilter = { from: 'A1', to: 'H1' };
  for (const { attempt, grading } of results) {
    const row = partSheet.addRow({
      name: safeCellValue(attempt.participantName),
      started: new Date(attempt.startedAt),
      submitted: attempt.submittedAt ? new Date(attempt.submittedAt) : null,
      earned: grading.totalEarned, max: grading.totalMax,
      pct: grading.percentage !== null ? grading.percentage / 100 : null,
      pass: grading.passStatus ?? 'pending', fin: grading.isFinalized ? 'Yes' : 'No',
    });
    row.getCell('pct').numFmt = '0.00%';
    row.getCell('started').numFmt = 'yyyy-mm-dd hh:mm';
    row.getCell('submitted').numFmt = 'yyyy-mm-dd hh:mm';
  }
  const buffer = await wb.xlsx.writeBuffer();
  return new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
}

function stripHtml(html: string): string { return html.replace(/<[^>]*>/g, '').trim(); }
