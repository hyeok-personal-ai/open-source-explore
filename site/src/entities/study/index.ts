export interface StudyStep {
  title: string;
  file: string;
  description: string;
  url: string;
}

export interface StudyGuide {
  id: string;
  name: string;
  repository: string;
  language: string;
  category: string;
  why: string;
  features: string[];
  question: string;
  subject: string;
  introduction: string;
  revision: string;
  steps: StudyStep[];
}

const junit = 'ecf548cc2f7d050c8c7153fbb875871d165c1bdf';
const sqlite = 'b5cfd9aae8ea50bfb1a31b9171f06379220bb9f2';
const moby = 'b33fe34839bab1cf65323dfc413a54eeaae137c9';
const params = 'junit-jupiter-params/src/main/java/org/junit/jupiter/params';
const blob = (project: string, revision: string, file: string) =>
  `https://github.com/${project}/blob/${revision}/${file}`;

export const studyGuides: StudyGuide[] = [
  {
    id: 'junit',
    name: 'JUnit',
    repository: 'junit-team/junit-framework',
    language: 'Java',
    category: '테스트',
    why: '테스트를 찾고 실행하는 도구의 구조와, 확장을 통해 테스트 동작을 바꾸는 방식을 공부할 수 있어요.',
    features: ['테스트 실행', '확장 모델', '파라미터 테스트'],
    question: '파라미터 테스트는 어떻게 실행될까?',
    subject: '@ParameterizedTest',
    introduction: '사용 예제에서 시작해 인자를 제공하는 계약과 테스트 실행 흐름을 확인해요.',
    revision: junit,
    steps: [
      {
        title: '예제에서 동작 확인',
        file: 'JUnit User Guide · Parameterized Tests',
        description: '한 메서드가 다른 인자로 여러 번 실행되는 모습을 먼저 봐요.',
        url: 'https://docs.junit.org/current/writing-tests/parameterized-classes-and-tests.html',
      },
      {
        title: '인자 제공 규칙 읽기',
        file: 'ArgumentsProvider.java',
        description: '테스트에 넘길 인자를 어떤 타입으로 제공하는지 확인해요.',
        url: blob('junit-team/junit-framework', junit, `${params}/provider/ArgumentsProvider.java`),
      },
      {
        title: '테스트 호출로 이어지는 구현 읽기',
        file: 'ParameterizedTestExtension.java',
        description: '공급된 인자가 개별 테스트 호출로 이어지는 흐름을 따라가요.',
        url: blob('junit-team/junit-framework', junit, `${params}/ParameterizedTestExtension.java`),
      },
      {
        title: '관련 테스트로 동작 확인',
        file: 'junit-jupiter-params/src/test',
        description: '인자 조합과 오류를 어떤 사례로 검증하는지 살펴봐요.',
        url: `https://github.com/junit-team/junit-framework/tree/${junit}/junit-jupiter-params/src/test`,
      },
    ],
  },
  {
    id: 'sqlite',
    name: 'SQLite',
    repository: 'sqlite/sqlite',
    language: 'C',
    category: '데이터베이스',
    why: '애플리케이션에 내장되는 데이터베이스가 SQL을 파싱하고 실행하는 경로를 확인할 수 있어요.',
    features: ['SQL 파싱', '쿼리 계획', '가상 머신'],
    question: 'SQL은 어떻게 실행 가능한 명령이 될까?',
    subject: 'SQL 문장 실행',
    introduction: 'SQL 문장을 준비한 뒤 코드 생성과 가상 머신 실행으로 이어지는 경로를 따라가요.',
    revision: sqlite,
    steps: [
      {
        title: '쿼리를 준비하는 공개 API 읽기',
        file: 'sqlite3_prepare_v2',
        description: 'SQL 문장을 준비된 문장으로 바꾸는 인터페이스를 확인해요.',
        url: 'https://sqlite.org/c3ref/prepare.html',
      },
      {
        title: 'SELECT 처리 읽기',
        file: 'src/select.c',
        description: 'SELECT 문을 처리해 실행에 필요한 명령을 만드는 부분을 봐요.',
        url: blob('sqlite/sqlite', sqlite, 'src/select.c'),
      },
      {
        title: '가상 머신 실행 따라가기',
        file: 'src/vdbe.c',
        description: '생성된 명령을 실행하는 가상 머신의 흐름을 읽어요.',
        url: blob('sqlite/sqlite', sqlite, 'src/vdbe.c'),
      },
      {
        title: '테스트 사례 확인',
        file: 'test/select1.test',
        description: 'SELECT 문이 어떤 결과를 반환해야 하는지 테스트와 비교해요.',
        url: blob('sqlite/sqlite', sqlite, 'test/select1.test'),
      },
    ],
  },
  {
    id: 'moby',
    name: 'Moby',
    repository: 'moby/moby',
    language: 'Go',
    category: '컨테이너',
    why: '컨테이너 엔진이 외부 요청을 받아 컨테이너를 생성하는 흐름을 공부할 수 있어요.',
    features: ['엔진 API', '컨테이너 생성', '수명 주기'],
    question: '컨테이너 생성 요청은 어디서 처리될까?',
    subject: '컨테이너 생성',
    introduction:
      '요청을 만드는 클라이언트에서 API 진입점과 데몬의 생성 동작으로 이어지는 경로를 따라가요.',
    revision: moby,
    steps: [
      {
        title: '클라이언트의 생성 요청 확인',
        file: 'client/container_create.go',
        description: '클라이언트가 컨테이너 생성 요청을 구성하는 방식을 읽어요.',
        url: blob('moby/moby', moby, 'client/container_create.go'),
      },
      {
        title: '서버의 진입점 확인',
        file: 'daemon/server/router/container/container_routes.go',
        description: '서버가 요청을 해석하고 데몬으로 넘기는 부분을 봐요.',
        url: blob('moby/moby', moby, 'daemon/server/router/container/container_routes.go'),
      },
      {
        title: '데몬의 구현 따라가기',
        file: 'daemon/create.go',
        description: '데몬이 생성 옵션을 처리하는 흐름을 살펴봐요.',
        url: blob('moby/moby', moby, 'daemon/create.go'),
      },
      {
        title: '동작 검증 사례 확인',
        file: 'integration/container',
        description: '컨테이너 동작을 확인하는 통합 테스트를 찾아봐요.',
        url: `https://github.com/moby/moby/tree/${moby}/integration/container`,
      },
    ],
  },
];
