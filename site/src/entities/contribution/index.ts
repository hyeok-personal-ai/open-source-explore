export type ContributionFilter = 'all' | 'open' | 'unassigned' | 'in-progress' | 'closed';

export const contributionFilters = [
  ['all', '전체'],
  ['open', '열림'],
  ['unassigned', '미할당'],
  ['in-progress', '진행 중'],
  ['closed', '닫힘'],
] as const;

export interface Contribution {
  repository: string;
  issueNumber: number;
  title: string;
  originalTitle: string;
  category: string;
  sourceTab: string;
  issueState: 'open' | 'closed';
  assignee?: string;
  inProgress: boolean;
  stage: '후보' | '보류';
  confirmation: string;
  claim: string;
  relatedPullRequest: string;
  summary?: string;
  approach?: string;
  suitability?: string;
  translatedExcerpt?: string;
  originalExcerpt: string;
  reproduction: string;
}

export const contributions: Contribution[] = [
  {
    repository: 'spring-projects/spring-boot',
    issueNumber: 46468,
    title: 'Spring Boot에서 Log4j2 롤링 정책 설정',
    originalTitle: 'Add rolling policy properties for log4j2 configuration',
    category: '기능·개선',
    sourceTab: 'Java·Spring',
    issueState: 'open',
    inProgress: false,
    stage: '후보',
    confirmation: '기여 후보 · GitHub 검증',
    claim: '선점 근거 미발견',
    relatedPullRequest: '연결된 해결 PR을 확인하지 못함',
    reproduction: '별도 실행 검증 없음',
    summary:
      'Spring Boot의 application.properties에서 Log4j2 롤링 정책을 설정할 수 있도록 지원해 달라는 요청이에요.',
    approach:
      'Log4j2 기본 설정이 외부 속성을 읽는 경로를 찾아보고, 새 속성의 바인딩과 적용을 회귀 테스트로 확인해요.',
    suitability: 'Spring 설정 바인딩과 로그 운영 경험에 연결할 수 있는 개선 후보예요.',
    translatedExcerpt:
      'Logback처럼 Log4j2의 롤링 정책도 application.properties에서 설정할 수 있도록 요청합니다.',
    originalExcerpt:
      'The author requests Log4j2 rolling-policy properties alongside the existing Logback options.',
  },
  {
    repository: 'nodejs/node',
    issueNumber: 67916,
    title: 'NodeEventTarget의 최대 리스너 값 조회',
    originalTitle:
      'events.getMaxListeners() always returns default value when passed a NodeEventTarget',
    category: '미분류',
    sourceTab: 'Node.js',
    issueState: 'open',
    inProgress: false,
    stage: '후보',
    confirmation: '기여 후보 · GitHub 검증',
    claim: '선점 근거 미발견',
    relatedPullRequest: '연결된 해결 PR을 확인하지 못함',
    reproduction: '별도 실행 검증 없음',
    originalExcerpt:
      'The report describes a NodeEventTarget returning the default maximum even after a custom value is set.',
  },
  {
    repository: 'vitejs/vite',
    issueNumber: 24262,
    title: 'Vite 설정 재로딩 시 이전 서버가 남는 현상',
    originalTitle:
      'Every config reload keeps the previous config module alive, and with it any dev server a plugin captured',
    category: '미분류',
    sourceTab: 'Build·DevOps',
    issueState: 'open',
    inProgress: false,
    stage: '보류',
    confirmation: '검증 완료 · 진행 여부 확인 필요',
    claim: '작업 의사 댓글 확인 · 착수 여부 확인 필요',
    relatedPullRequest: '연결된 해결 PR을 확인하지 못함',
    reproduction: '재현 항목 기재 · 실행 미검증',
    summary:
      '개발 서버가 설정을 다시 읽은 뒤에도 플러그인이 이전 서버를 참조할 수 있어요. 보고된 현상은 bundle·native 로더에서 발생했어요.',
    approach: '먼저 댓글에서 진행 여부와 작업 범위를 확인해 중복을 피하는 게 좋아요.',
    suitability: '작업 의사를 밝힌 사람이 있어 진행 여부를 확인할 때까지 보류된 후보예요.',
    translatedExcerpt:
      '개발 서버를 재시작할 때 플러그인이 configureServer에서 받은 서버를 보유하면 이전 서버가 남을 수 있어요.',
    originalExcerpt:
      'The issue describes old dev server references surviving repeated reloads with certain configuration loaders.',
  },
  {
    repository: 'vitest-dev/vitest',
    issueNumber: 12150,
    title: 'Vitest 중단 후 남은 테스트 파일이 로드되는 현상',
    originalTitle:
      'With isolate: false, bail/cancel still imports every remaining test file in the worker',
    category: '테스트',
    sourceTab: 'Testing·E2E',
    issueState: 'open',
    inProgress: false,
    stage: '보류',
    confirmation: '검증 완료 · 진행 여부 확인 필요',
    claim: '작업 의사 댓글 확인 · 착수 여부 확인 필요',
    relatedPullRequest: '연결된 해결 PR을 확인하지 못함',
    reproduction: '재현 항목 기재 · 실행 미검증',
    summary:
      '격리를 끈 상태에서는 실패 후 실행을 중단해도 워커가 나머지 테스트 파일을 계속 가져오는 현상이 보고됐어요.',
    approach: '기존에 작업하겠다고 한 작성자의 진행 상황과 맡은 범위를 먼저 확인해요.',
    suitability: '작업 상태를 확인할 때까지 보류된 후보예요.',
    translatedExcerpt:
      'isolate: false에서 첫 실패 후에도 남은 파일을 가져오고, 설정 파일을 실행한 뒤 테스트를 건너뛴 것으로 보고해요.',
    originalExcerpt:
      'The report compares file imports after a cancelled run with test isolation disabled and enabled.',
  },
];

export function issueUrl(issue: Contribution) {
  return `https://github.com/${issue.repository}/issues/${issue.issueNumber}`;
}

export function contributionPath(issue: Contribution) {
  return `/contributions/${issue.repository}/${issue.issueNumber}`;
}

export function filterContributions(filter: ContributionFilter) {
  switch (filter) {
    case 'open':
      return contributions.filter((item) => item.issueState === 'open');
    case 'closed':
      return contributions.filter((item) => item.issueState === 'closed');
    case 'unassigned':
      return contributions.filter((item) => item.issueState === 'open' && !item.assignee);
    case 'in-progress':
      return contributions.filter((item) => item.issueState === 'open' && item.inProgress);
    case 'all':
      return contributions;
  }
}
