import Dexie, { type Table } from 'dexie';
import type {
  Subject, Topic, Question, Test, ExamAttempt,
  Participant, StudentGroup, Certificate, MediaAsset,
  ManualGrade, GradingResult, CertificateTemplate,
} from '@/types/domain';

export const DB_NAME = 'testai-db';
export const DB_VERSION = 1;

export class TestAIDatabase extends Dexie {
  subjects!: Table<Subject, string>;
  topics!: Table<Topic, string>;
  questions!: Table<Question, string>;
  tests!: Table<Test, string>;
  attempts!: Table<ExamAttempt, string>;
  participants!: Table<Participant, string>;
  groups!: Table<StudentGroup, string>;
  certificates!: Table<Certificate, string>;
  certificateTemplates!: Table<CertificateTemplate, string>;
  mediaAssets!: Table<MediaAsset, string>;
  manualGrades!: Table<ManualGrade & { id: string }, string>;
  gradingResults!: Table<GradingResult & { id: string }, string>;

  constructor() {
    super(DB_NAME);
    this.version(DB_VERSION).stores({
      subjects: 'id, name, category, isArchived',
      topics: 'id, subjectId, name, isArchived',
      questions: 'id, type, subjectId, topicId, reviewStatus, isFavorite, isArchived, updatedAt',
      tests: 'id, subjectId, status, isFavorite, isArchived, updatedAt',
      attempts: 'id, testId, state, startedAt, participantId, groupId',
      participants: 'id, groupId, localId, isArchived',
      groups: 'id, name, isArchived',
      certificates: 'id, attemptId, certificateId',
      certificateTemplates: 'id, name, isBuiltin',
      mediaAssets: 'id, createdAt',
      manualGrades: 'id, attemptId, questionId',
      gradingResults: 'id, attemptId',
    });
  }
}

let _db: TestAIDatabase | null = null;
export function getDB(): TestAIDatabase {
  if (typeof window === 'undefined') throw new Error('Database only available in the browser');
  if (!_db) _db = new TestAIDatabase();
  return _db;
}
