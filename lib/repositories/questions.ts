import { getDB } from '@/lib/storage/db';
import type { Question, QuestionType, Difficulty, ReviewStatus } from '@/types/domain';

export async function createQuestion(question: Question): Promise<void> {
  await getDB().questions.put(question);
}

export async function getQuestion(id: string): Promise<Question | undefined> {
  return getDB().questions.get(id);
}

export async function updateQuestion(question: Question): Promise<void> {
  question.updatedAt = Date.now();
  await getDB().questions.put(question);
}

export async function deleteQuestion(id: string): Promise<void> {
  await getDB().questions.delete(id);
}

export async function archiveQuestion(id: string): Promise<void> {
  const q = await getQuestion(id);
  if (q) { q.isArchived = true; await updateQuestion(q); }
}

export function generateQuestionId(): string {
  return `q-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export function createEmptyQuestion(type: QuestionType, language: 'uz' | 'ru' | 'en'): Question {
  const base = {
    id: generateQuestionId(),
    title: '',
    content: '',
    explanation: '',
    subjectId: null,
    topicId: null,
    difficulty: 'medium' as Difficulty,
    points: 1,
    tags: [],
    reviewStatus: 'draft' as ReviewStatus,
    isFavorite: false,
    isArchived: false,
    createdAt: Date.now(),
    updatedAt: Date.now(),
    language,
    type,
  };

  switch (type) {
    case 'single_choice':
      return { ...base, type, options: [{ id: 'a', text: '', isCorrect: true }, { id: 'b', text: '', isCorrect: false }], partialCredit: false };
    case 'multiple_choice':
      return { ...base, type, options: [{ id: 'a', text: '', isCorrect: false }, { id: 'b', text: '', isCorrect: false }], partialCredit: false, shuffleOptions: true };
    case 'true_false':
      return { ...base, type, correctAnswer: true };
    case 'short_answer':
      return { ...base, type, acceptedAnswers: [''], caseInsensitive: true, trimWhitespace: true };
    case 'essay':
      return { ...base, type, wordLimit: 500, rubricCriteria: [] };
    case 'fill_blank':
      return { ...base, type, blanks: [{ id: 'b1', acceptedAnswers: [''], caseInsensitive: true }], partialCredit: false };
    case 'matching':
      return { ...base, type, left: [{ id: 'l1', text: '' }, { id: 'l2', text: '' }], right: [{ id: 'r1', text: '' }, { id: 'r2', text: '' }], correctPairs: { l1: 'r1', l2: 'r2' }, partialCredit: false };
    case 'ordering':
      return { ...base, type, items: [{ id: 'i1', text: '' }, { id: 'i2', text: '' }, { id: 'i3', text: '' }], partialCredit: false };
    case 'numeric':
      return { ...base, type, expected: 0, tolerance: 0, toleranceType: 'absolute' };
    case 'image_choice':
      return { ...base, type, imageAssetId: '', imageAlt: '', options: [{ id: 'a', text: '', isCorrect: true }, { id: 'b', text: '', isCorrect: false }] };
  }
}
