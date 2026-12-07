export type ID = string;
export type Difficulty = 'beginner' | 'easy' | 'medium' | 'hard' | 'expert';
export type ReviewStatus = 'draft' | 'needs_review' | 'reviewed' | 'archived';
export type QuestionLanguage = 'uz' | 'ru' | 'en';

export type QuestionType =
  | 'single_choice' | 'multiple_choice' | 'true_false' | 'short_answer'
  | 'essay' | 'fill_blank' | 'matching' | 'ordering' | 'numeric' | 'image_choice';

export interface BaseQuestion {
  id: ID; type: QuestionType; title: string; content: string; explanation: string;
  subjectId: ID | null; topicId: ID | null; difficulty: Difficulty; points: number;
  tags: string[]; sourceRef?: string; reviewStatus: ReviewStatus;
  isFavorite: boolean; isArchived: boolean; createdAt: number; updatedAt: number;
  language: QuestionLanguage;
}

export interface QuestionOption { id: ID; text: string; isCorrect: boolean; }

export interface SingleChoiceQuestion extends BaseQuestion {
  type: 'single_choice'; options: QuestionOption[]; partialCredit: false;
}
export interface MultipleChoiceQuestion extends BaseQuestion {
  type: 'multiple_choice'; options: QuestionOption[]; partialCredit: boolean; shuffleOptions: boolean;
}
export interface TrueFalseQuestion extends BaseQuestion {
  type: 'true_false'; correctAnswer: boolean;
}
export interface ShortAnswerQuestion extends BaseQuestion {
  type: 'short_answer'; acceptedAnswers: string[]; caseInsensitive: boolean; trimWhitespace: boolean;
}
export interface RubricCriterion { id: ID; name: string; description: string; maxPoints: number; }
export interface EssayQuestion extends BaseQuestion {
  type: 'essay'; wordLimit?: number; rubricCriteria: RubricCriterion[];
}
export interface FillBlankQuestion extends BaseQuestion {
  type: 'fill_blank';
  blanks: { id: ID; acceptedAnswers: string[]; caseInsensitive: boolean }[];
  partialCredit: boolean;
}
export interface MatchingQuestion extends BaseQuestion {
  type: 'matching';
  left: { id: ID; text: string }[];
  right: { id: ID; text: string }[];
  correctPairs: Record<ID, ID>;
  partialCredit: boolean;
}
export interface OrderingQuestion extends BaseQuestion {
  type: 'ordering'; items: { id: ID; text: string }[]; partialCredit: boolean;
}
export interface NumericQuestion extends BaseQuestion {
  type: 'numeric'; expected: number; tolerance: number;
  toleranceType: 'absolute' | 'relative'; unit?: string;
}
export interface ImageChoiceQuestion extends BaseQuestion {
  type: 'image_choice'; imageAssetId: ID; imageAlt: string; options: QuestionOption[];
}

export type Question =
  | SingleChoiceQuestion | MultipleChoiceQuestion | TrueFalseQuestion
  | ShortAnswerQuestion | EssayQuestion | FillBlankQuestion | MatchingQuestion
  | OrderingQuestion | NumericQuestion | ImageChoiceQuestion;

export interface SingleChoiceAnswer { type: 'single_choice'; optionId: ID | null; }
export interface MultipleChoiceAnswer { type: 'multiple_choice'; optionIds: ID[]; }
export interface TrueFalseAnswer { type: 'true_false'; value: boolean | null; }
export interface ShortAnswerAnswer { type: 'short_answer'; text: string; }
export interface EssayAnswer { type: 'essay'; text: string; wordCount: number; }
export interface FillBlankAnswer { type: 'fill_blank'; values: Record<string, string>; }
export interface MatchingAnswer { type: 'matching'; pairs: Record<ID, ID>; }
export interface OrderingAnswer { type: 'ordering'; order: ID[]; }
export interface NumericAnswer { type: 'numeric'; value: number | null; rawInput: string; }
export interface ImageChoiceAnswer { type: 'image_choice'; optionId: ID | null; }

export type Answer =
  | SingleChoiceAnswer | MultipleChoiceAnswer | TrueFalseAnswer
  | ShortAnswerAnswer | EssayAnswer | FillBlankAnswer | MatchingAnswer
  | OrderingAnswer | NumericAnswer | ImageChoiceAnswer;

export interface Subject {
  id: ID; name: string; description: string; icon: string; color: string;
  category: string; createdAt: number; isArchived: boolean;
}
export interface Topic {
  id: ID; subjectId: ID; name: string; description: string;
  difficulty: Difficulty; tags: string[]; createdAt: number; isArchived: boolean;
}

export type TestStatus = 'draft' | 'ready' | 'archived';

export interface TestSettings {
  durationMinutes: number | null; passingPercentage: number; maxAttempts: number | null;
  shuffleQuestions: boolean; shuffleOptions: boolean; allowBackwardNavigation: boolean;
  allowSkip: boolean; allowMarkForReview: boolean; showProgress: boolean; showTimer: boolean;
  showScoreAfterSubmit: boolean; showCorrectAnswers: boolean; showExplanations: boolean;
  requireAllQuestions: boolean; mode: 'exam' | 'practice';
}
export interface QuestionSnapshot {
  questionId: ID; order: number; question: Question; shuffledOptionOrder?: ID[];
}
export interface Test {
  id: ID; title: string; description: string; subjectId: ID | null; topicId: ID | null;
  language: QuestionLanguage; difficulty: Difficulty; questions: QuestionSnapshot[];
  settings: TestSettings; status: TestStatus; accentColor: string; instructions: string;
  maxScore: number; createdAt: number; updatedAt: number;
  isFavorite: boolean; isArchived: boolean;
}

export type AttemptState =
  | 'not_started' | 'in_progress' | 'submitted' | 'expired'
  | 'pending_review' | 'graded' | 'abandoned';

export interface ExamAnswer {
  questionId: ID; answer: Answer | null; markedForReview: boolean;
  lastSavedAt: number; timeSpentMs: number;
}
export interface ExamAttempt {
  id: ID; testId: ID; testVersion: number; participantName: string;
  participantId: ID | null; groupId: ID | null; state: AttemptState;
  startedAt: number; deadlineAt: number | null; lastSavedAt: number;
  submittedAt: number | null; answers: Record<ID, ExamAnswer>;
  currentQuestionIndex: number; questionOrder: ID[]; seed: string;
  settings: TestSettings; totalScore: number | null; maxScore: number;
  percentage: number | null; passStatus: 'passed' | 'failed' | 'pending' | null;
}

export interface QuestionScore {
  questionId: ID; awardedPoints: number; maxPoints: number;
  isFullyCorrect: boolean; requiresManualReview: boolean;
  partialCreditApplied: boolean; breakdown?: Record<string, number>;
}
export interface ManualGrade {
  attemptId: ID; questionId: ID; awardedPoints: number; maxPoints: number;
  feedback: string; rubricScores?: Record<ID, number>; gradedAt: number;
}
export interface GradingResult {
  attemptId: ID; questionScores: QuestionScore[];
  autoEarned: number; autoMax: number; manualEarned: number; manualMax: number;
  pendingMax: number; totalEarned: number; totalMax: number;
  percentage: number | null; passStatus: 'passed' | 'failed' | 'pending' | null;
  isFinalized: boolean; gradedAt: number;
}

export interface Participant {
  id: ID; displayName: string; localId: string; groupId: ID | null;
  notes: string; isArchived: boolean; createdAt: number;
}
export interface StudentGroup {
  id: ID; name: string; subjectId: ID | null; description: string;
  participantIds: ID[]; createdAt: number; isArchived: boolean;
}

export type CertificateKind = 'completion' | 'achievement' | 'practice';
export interface Certificate {
  id: ID; certificateId: string; attemptId: ID; participantName: string;
  testTitle: string; achievementTitle: string; finalScore: number | null;
  maxScore: number; percentage: number | null; completionDate: number;
  organizationName: string; issuerName: string; kind: CertificateKind;
  templateId: ID; customMessage: string; customizations: Record<string, unknown>;
  createdAt: number;
}
export interface CertificateTemplate {
  id: ID; name: string; orientation: 'landscape' | 'portrait';
  accentColor: string; backgroundColor: string;
  borderStyle: 'none' | 'simple' | 'ornate' | 'double';
  isBuiltin: boolean; builtinKey?: string;
}

export interface MediaAsset {
  id: ID; name: string; mimeType: string; sizeBytes: number;
  blob: Blob; altText: string; createdAt: number;
}

export interface AppSettings {
  language: 'uz' | 'ru' | 'en'; theme: 'light' | 'dark' | 'system';
  workspaceName: string; organizationName: string;
  workspaceMode: 'teacher' | 'student' | 'training_center' | 'personal';
  displayName: string; defaultExamSettings: TestSettings;
}

export interface BackupManifest {
  schemaVersion: number; createdAt: number; appVersion: string;
  recordCounts: Record<string, number>;
}
