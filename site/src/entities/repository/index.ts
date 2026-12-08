export type Period = 'daily' | 'weekly' | 'monthly';

export const periods = [
  { id: 'daily', label: '일간' },
  { id: 'weekly', label: '주간' },
  { id: 'monthly', label: '월간' },
] satisfies { id: Period; label: string }[];

export const languages = [
  ['all', '전체 언어'],
  ['java', 'Java'],
  ['javascript', 'JavaScript'],
  ['typescript', 'TypeScript'],
  ['go', 'Go'],
  ['rust', 'Rust'],
  ['zig', 'Zig'],
  ['cpp', 'C++'],
  ['c', 'C'],
] as const;

export const topics = [
  ['all', '전체 분야'],
  ['backend', '백엔드'],
  ['frontend', '프론트엔드'],
  ['devops', 'DevOps'],
  ['database', '데이터베이스'],
  ['ai', 'AI'],
  ['testing', '테스트'],
  ['tooling', '개발 도구'],
] as const;

export type Language = (typeof languages)[number][0];
export type Topic = (typeof topics)[number][0];

export interface TrendingQuery {
  period: Period;
  language: Language;
  topic: Topic;
}

export const defaultTrending: TrendingQuery = { period: 'weekly', language: 'all', topic: 'all' };

export function languageLabel(language: Language) {
  return languages.find(([id]) => id === language)?.[1] ?? language;
}
