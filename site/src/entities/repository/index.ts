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

export interface Repository {
  fullName: string;
  language: Exclude<Language, 'all'>;
  topics: Exclude<Topic, 'all'>[];
  description: string;
  studyNote: string;
  documentation: { label: string; url: string }[];
}

export interface RankedRepository {
  sourceRank: number;
  repository: Repository;
}

export interface TrendingQuery {
  period: Period;
  language: Language;
  topic: Topic;
}

export const repositoryUrl = (repository: Repository) =>
  `https://github.com/${repository.fullName}`;
export const trendingPath = (repository: Repository) => `/trending/${repository.fullName}`;

export const repositories: Repository[] = [
  {
    fullName: 'astral-sh/uv',
    language: 'rust',
    topics: ['tooling'],
    description: '빠른 파이썬 패키지·프로젝트 관리 도구',
    studyNote:
      '패키지 설치, 의존성 잠금, 프로젝트 실행과 파이썬 버전 관리를 하나의 도구에서 다루는 방식을 살펴봐요.',
    documentation: [
      { label: '프로젝트 가이드', url: 'https://docs.astral.sh/uv/guides/projects/' },
      { label: '잠금 파일과 동기화', url: 'https://docs.astral.sh/uv/concepts/projects/sync/' },
    ],
  },
  {
    fullName: 'oven-sh/bun',
    language: 'zig',
    topics: ['backend', 'tooling'],
    description: '자바스크립트 런타임과 개발 도구 모음',
    studyNote: '런타임, 패키지 관리, 테스트 실행을 한 프로젝트에서 살펴볼 수 있어요.',
    documentation: [{ label: '런타임 문서', url: 'https://bun.sh/docs/runtime' }],
  },
  {
    fullName: 'moby/moby',
    language: 'go',
    topics: ['devops'],
    description: '컨테이너 엔진을 구성하는 오픈소스 프로젝트',
    studyNote: '컨테이너 생성 요청이 엔진의 내부 동작으로 이어지는 지점을 찾아봐요.',
    documentation: [
      { label: 'Docker Engine API', url: 'https://docs.docker.com/reference/api/engine/' },
    ],
  },
  {
    fullName: 'duckdb/duckdb',
    language: 'cpp',
    topics: ['database'],
    description: '프로그램 안에서 실행하는 분석용 SQL 데이터베이스',
    studyNote: 'SQL 실행 계획이 분석 연산자로 이어지는 흐름을 확인해요.',
    documentation: [
      { label: '쿼리 실행 계획', url: 'https://duckdb.org/docs/stable/guides/meta/explain' },
    ],
  },
  {
    fullName: 'junit-team/junit-framework',
    language: 'java',
    topics: ['testing'],
    description: 'JVM에서 테스트를 작성하고 실행하는 프레임워크',
    studyNote:
      '테스트를 발견하고 실행하는 흐름과, 파라미터 테스트가 반복 호출을 만드는 방식을 공부해요.',
    documentation: [
      { label: 'JUnit 사용자 가이드', url: 'https://docs.junit.org/current/user-guide/' },
    ],
  },
  {
    fullName: 'spring-projects/spring-ai',
    language: 'java',
    topics: ['backend', 'ai'],
    description: 'Spring 애플리케이션에 AI 모델을 연결하는 프로젝트',
    studyNote: '모델을 호출하는 애플리케이션 코드와 실제 제공자 설정이 연결되는 부분을 읽어요.',
    documentation: [
      {
        label: 'ChatClient 문서',
        url: 'https://docs.spring.io/spring-ai/reference/api/chatclient.html',
      },
    ],
  },
  {
    fullName: 'nodejs/node',
    language: 'javascript',
    topics: ['backend'],
    description: '이벤트 기반 자바스크립트 런타임',
    studyNote: '비동기 입출력과 이벤트 기반 실행 모델을 살펴봐요.',
    documentation: [{ label: '이벤트 모듈 문서', url: 'https://nodejs.org/api/events.html' }],
  },
  {
    fullName: 'docker/buildx',
    language: 'go',
    topics: ['devops', 'tooling'],
    description: 'BuildKit 기반의 Docker 빌드 명령 확장',
    studyNote: '빌더 선택과 빌드 결과를 여러 대상으로 내보내는 방식을 확인해요.',
    documentation: [{ label: '빌드 출력 문서', url: 'https://docs.docker.com/build/exporters/' }],
  },
  {
    fullName: 'vitejs/vite',
    language: 'typescript',
    topics: ['frontend', 'tooling'],
    description: '웹 프로젝트의 개발 서버와 빌드 도구',
    studyNote: '개발 서버와 배포 빌드에서 플러그인이 참여하는 지점을 비교해요.',
    documentation: [{ label: 'Vite 플러그인 API', url: 'https://vite.dev/guide/api-plugin' }],
  },
  {
    fullName: 'sqlite/sqlite',
    language: 'c',
    topics: ['database'],
    description: '프로그램에 내장하는 관계형 데이터베이스',
    studyNote: '파서와 가상 머신이 SQL 문장을 처리하는 역할을 어떻게 나누는지 살펴봐요.',
    documentation: [{ label: 'SQLite 아키텍처', url: 'https://sqlite.org/arch.html' }],
  },
];

const rankingOrder: Record<Period, number[]> = {
  daily: [8, 0, 5, 6, 9, 2, 3, 4, 7, 1],
  weekly: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9],
  monthly: [2, 3, 0, 5, 7, 1, 9, 8, 6, 4],
};

export const defaultTrending: TrendingQuery = { period: 'weekly', language: 'all', topic: 'all' };

export function findRepository(owner = '', name = '') {
  return repositories.find((item) => item.fullName === `${owner}/${name}`);
}

export function getRanking(query: TrendingQuery): RankedRepository[] {
  return rankingOrder[query.period]
    .map((index) => repositories[index])
    .filter((repository) => query.language === 'all' || repository.language === query.language)
    .map((repository, index) => ({ sourceRank: index + 1, repository }))
    .filter(({ repository }) => query.topic === 'all' || repository.topics.includes(query.topic))
    .slice(0, 10);
}

export function languageLabel(language: Language) {
  return languages.find(([id]) => id === language)?.[1] ?? language;
}
