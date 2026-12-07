import type { Question, QuestionType, Difficulty } from '@/types/domain';
import { normalizeInput, splitSentences, extractKeywords } from './normalize';

export interface GenerationOptions {
  questionCount: number; language: 'uz' | 'ru' | 'en';
  types: QuestionType[]; difficulty: Difficulty;
  subjectId: string | null; topicId: string | null; includeExplanations: boolean;
}
export interface GeneratedQuestion {
  question: Question; sourceExcerpt: string; validationNotes: string[];
}
export interface GenerationResult {
  generated: GeneratedQuestion[];
  skipped: { reason: string; excerpt: string }[];
  warnings: string[];
}

export function generateFromText(sourceText: string, opts: GenerationOptions): GenerationResult {
  const text = normalizeInput(sourceText);
  const generated: GeneratedQuestion[] = [];
  const skipped: GenerationResult['skipped'] = [];
  const warnings: string[] = [];

  if (text.length < 100) {
    warnings.push('Source text is too short to generate meaningful questions.');
    return { generated, skipped, warnings };
  }

  const sentences = splitSentences(text);
  const keywords = extractKeywords(text, opts.language, 30);
  const now = Date.now();
  let counter = 0;

  for (const sentence of sentences) {
    if (generated.length >= opts.questionCount) break;
    const hasKeyword = keywords.some((k) => sentence.toLowerCase().includes(k));
    if (!hasKeyword) continue;
    if (sentence.length < 30 || sentence.length > 400) continue;
    const matchedKeyword = keywords.find((k) => sentence.toLowerCase().includes(k));
    if (!matchedKeyword) continue;
    const blankRegex = new RegExp(`\\b${escapeRegex(matchedKeyword)}\\b`, 'i');
    const replaced = sentence.replace(blankRegex, '_____');
    if (!replaced.includes('_____')) continue;
    const qid = `gen-${now}-${counter++}`;
    const q: Question = {
      id: qid, type: 'short_answer',
      title: `Complete the sentence (${opts.language.toUpperCase()})`,
      content: `<p>${escapeHtml(replaced)}</p>`,
      explanation: opts.includeExplanations ? `<p>Source: ${escapeHtml(sentence)}</p>` : '',
      subjectId: opts.subjectId, topicId: opts.topicId, difficulty: opts.difficulty, points: 1,
      tags: ['generated', 'cloze'], sourceRef: sentence.slice(0, 120),
      reviewStatus: 'needs_review', isFavorite: false, isArchived: false,
      createdAt: now, updatedAt: now, language: opts.language,
      acceptedAnswers: [matchedKeyword], caseInsensitive: true, trimWhitespace: true,
    };
    generated.push({ question: q, sourceExcerpt: sentence,
      validationNotes: ['Auto-generated cloze — verify blank is unambiguous.'] });
  }

  if (opts.types.includes('true_false')) {
    for (const sentence of sentences) {
      if (generated.length >= opts.questionCount) break;
      if (sentence.length < 40 || sentence.length > 300) continue;
      if (sentence.endsWith('?')) continue;
      const qid = `gen-${now}-${counter++}`;
      const q: Question = {
        id: qid, type: 'true_false',
        title: `True or False (${opts.language.toUpperCase()})`,
        content: `<p>${escapeHtml(sentence)}</p>`,
        explanation: opts.includeExplanations ? '<p>Statement is taken directly from source.</p>' : '',
        subjectId: opts.subjectId, topicId: opts.topicId, difficulty: opts.difficulty, points: 1,
        tags: ['generated', 'true-false'], sourceRef: sentence.slice(0, 120),
        reviewStatus: 'needs_review', isFavorite: false, isArchived: false,
        createdAt: now, updatedAt: now, language: opts.language, correctAnswer: true,
      };
      generated.push({ question: q, sourceExcerpt: sentence,
        validationNotes: ['Statement directly from source, marked as True.'] });
    }
  }

  if (generated.length === 0) {
    warnings.push('No reliable questions could be generated from this text using the rule-based engine.');
  } else if (generated.length < opts.questionCount) {
    warnings.push(`Only ${generated.length} reliable questions generated. The generator will not fabricate content.`);
  }
  return { generated, skipped, warnings };
}

function escapeRegex(s: string): string { return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }
function escapeHtml(s: string): string {
  return s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]!));
}
