export interface SpotlightCard {
  id: string;
  technology: string;
  slot: string;
  repository: string;
  title: string;
  summary: string;
  before: string;
  after: string;
  reading: string;
  mission: string;
  sources: { label: string; url: string }[];
  answerUrl: string;
}

export const spotlightCards: SpotlightCard[] = [
  {
    id: 'buildx-multi-output',
    technology: 'Docker',
    slot: '관련 도구',
    repository: 'docker/buildx',
    title: '빌드 결과를 어디로 내보낼까?',
    summary: 'Buildx v0.13에서 한 번의 빌드로 결과를 여러 곳에 보내는 변경을 살펴봐요.',
    before: '빌드 결과를 여러 목적지에 내보내려면 빌드를 반복하는 구성이 필요했어요.',
    after:
      '한 명령에서 출력 옵션을 여러 번 지정해 이미지와 로컬 파일처럼 서로 다른 결과를 함께 내보낼 수 있어요.',
    reading:
      '출력 옵션을 해석하는 부분 → 출력 대상을 구성하는 코드 → 여러 출력 설정을 검증하는 테스트',
    mission: '출력 대상을 두 개 지정하면 빌드는 몇 번 실행될까요?',
    sources: [
      { label: '릴리스 노트', url: 'https://github.com/docker/buildx/releases/tag/v0.13.0' },
      {
        label: '관련 이슈 검색',
        url: 'https://github.com/docker/buildx/issues?q=multiple%20outputs',
      },
      { label: '머지 PR', url: 'https://github.com/docker/buildx/pull/2290' },
      { label: '변경 파일', url: 'https://github.com/docker/buildx/pull/2290/files' },
    ],
    answerUrl: 'https://github.com/docker/buildx/pull/2290/files',
  },
  {
    id: 'spring-boot-batch-modules',
    technology: 'Spring',
    slot: '기술 자체',
    repository: 'spring-projects/spring-boot',
    title: '배치 실행과 JDBC 저장은 어떻게 연결될까?',
    summary: 'Spring Boot 4에서 모듈화된 Batch starter와 JDBC 자동 설정을 따라가요.',
    before:
      '이전 Boot에서는 배치 설정과 관련 의존성을 하나의 starter 진입점에서 다루는 흐름이 일반적이었어요.',
    after:
      'JDBC 기반 실행 기록을 쓰는 앱은 Batch JDBC starter에서 연결되는 의존성을 확인할 수 있어요.',
    reading: 'Boot 4 가이드 → Batch starter 의존성 → JDBC 자동 설정',
    mission: 'Batch JDBC starter가 가져오는 의존성에서 데이터소스 설정은 어디에 있을까요?',
    sources: [
      {
        label: 'Boot 4 릴리스 노트',
        url: 'https://github.com/spring-projects/spring-boot/wiki/Spring-Boot-4.0-Release-Notes',
      },
      {
        label: 'Spring Batch 지원 문서',
        url: 'https://docs.spring.io/spring-boot/reference/io/spring-batch.html',
      },
      { label: '저장소', url: 'https://github.com/spring-projects/spring-boot' },
    ],
    answerUrl: 'https://docs.spring.io/spring-boot/reference/io/spring-batch.html',
  },
  {
    id: 'node-watch-mode',
    technology: 'Node.js',
    slot: '기술 자체',
    repository: 'nodejs/node',
    title: '파일이 바뀌면 Node.js는 무엇을 다시 실행할까?',
    summary: 'Node.js의 watch 모드가 개발 중 파일 변경을 처리하는 방법을 읽어요.',
    before:
      '프로세스의 자동 재시작을 워크플로에 붙이거나, Node.js의 실험적 watch 모드를 사용했어요.',
    after:
      '안정화된 watch 옵션으로 변경을 감지하고 프로세스를 다시 실행하는 흐름을 살펴볼 수 있어요.',
    reading: '릴리스 노트 → CLI의 watch 옵션 → 저장소의 watch 관련 구현과 테스트',
    mission: '기본 watch 모드는 진입 파일 외에 어떤 파일을 감시할까요?',
    sources: [
      {
        label: 'Node.js 22 릴리스 노트',
        url: 'https://nodejs.org/en/blog/announcements/v22-release-announce',
      },
      { label: 'CLI watch 옵션', url: 'https://nodejs.org/api/cli.html#--watch' },
      { label: '저장소', url: 'https://github.com/nodejs/node' },
    ],
    answerUrl: 'https://nodejs.org/api/cli.html#--watch',
  },
];

export function pickSpotlight(
  cards: SpotlightCard[],
  previousId?: string,
  random = Math.random,
): SpotlightCard | undefined {
  const others = cards.filter(({ id }) => id !== previousId);
  const candidates = others.length ? others : cards;
  if (!candidates.length) return undefined;

  const technologies = [...new Set(candidates.map(({ technology }) => technology))];
  const technology = technologies[Math.floor(random() * technologies.length)];
  const technologyCards = candidates.filter((card) => card.technology === technology);
  const slots = [...new Set(technologyCards.map(({ slot }) => slot))];
  const slot = slots[Math.floor(random() * slots.length)];
  const slotCards = technologyCards.filter((card) => card.slot === slot);
  return slotCards[Math.floor(random() * slotCards.length)];
}
