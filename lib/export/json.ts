import type { BackupManifest } from '@/types/domain';

export interface BackupPayload {
  manifest: BackupManifest;
  subjects: unknown[]; topics: unknown[]; questions: unknown[]; tests: unknown[];
  attempts: unknown[]; participants: unknown[]; groups: unknown[]; certificates: unknown[];
}

export function buildBackupJson(payload: BackupPayload): Blob {
  return new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
}

export function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = sanitizeFilename(filename);
  document.body.appendChild(a); a.click(); document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function sanitizeFilename(name: string): string {
  return name.replace(/[^\w\-\. ]/g, '_').slice(0, 200);
}
