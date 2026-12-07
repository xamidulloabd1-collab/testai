'use client';
import { useLiveQuery } from 'dexie-react-hooks';
import { getDB } from '@/lib/storage/db';

export function useSubjects() {
  return useLiveQuery(() => getDB().subjects.toArray(), []) ?? [];
}
export function useTests() {
  return useLiveQuery(() => getDB().tests.toArray(), []) ?? [];
}
export function useAttempts() {
  return useLiveQuery(() => getDB().attempts.toArray(), []) ?? [];
}
export function useActiveQuestions() {
  return useLiveQuery(() => getDB().questions.filter((q) => !q.isArchived).toArray(), []) ?? [];
}
