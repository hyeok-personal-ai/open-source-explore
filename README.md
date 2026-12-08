# 오픈소스 탐색기

GitHub에서 주목받는 프로젝트를 발견하고, 주요 변경을 읽고, 기여할 이슈를 찾는 개인용 오픈소스 탐색기입니다.

첫 기능의 구현 범위는 **GitHub 공식 API 스타 관측 → 자체 주간 순위 계산 → GitHub Pages에서 확인**까지입니다.

| 기능 | 제공할 내용 |
| --- | --- |
| 트렌딩 | 일간·주간·월간, 언어, 분야로 탐색합니다. 기본값은 주간 전체이며, 선택한 순위표에서 분야를 적용한 뒤 최대 10개를 보여줍니다. |
| 기술 슬롯 | 기술·유형·저장소를 뽑아, 미리 분석된 핵심 업데이트 한 건을 릴리스·이슈·PR과 함께 읽습니다. |
| 기여하기 | 기존 Google Sheets에서 가져온 후보에 최신 GitHub 이슈 상태를 붙입니다. |
| 코드 읽기 | 선별한 저장소의 주요 기능을 소개하고, 대표 기능 하나를 구현과 테스트까지 따라갑니다. |

Spring Boot CLI와 Spring Batch가 GitHub Actions에서 실행됩니다. 배치 결과는 JSON으로 저장하고, GitHub Pages는 정적 화면과 공개 JSON을 제공합니다. 트렌딩·기술 슬롯·코드 읽기는 Spring AI로 무료 LLM을 활용합니다.

## 로컬 개발

Java 25와 Node.js 24 LTS를 사용합니다. Gradle Wrapper가 프로젝트의 Gradle 버전을 맞춥니다. 백엔드는 Spring Boot 4.1.3과 Spring AI 2.0.3을 사용하고, 프런트엔드는 React·TypeScript·Vite로 구성합니다. 기본 프로필은 외부 모델 서버 없이 시작합니다. 주간 트렌딩은 실제 배치 결과를 읽습니다. 배치 자동 실행은 기본 설정에서 꺼져 있습니다. Pages 배포와 다른 메뉴의 데이터 연동은 후속 작업입니다.

### Java 배치

Windows PowerShell에서 저장소 루트를 기준으로 실행합니다.

```powershell
.\gradlew.bat :batch:javaToolchains
.\gradlew.bat :batch:build
.\gradlew.bat :batch:bootRun
```

macOS와 Linux에서는 `bash ./gradlew :batch:build`를 사용합니다. Gradle이 JDK 25를 찾을 수 없으면 JDK 25의 설치 경로를 `JAVA_HOME`으로 지정한 터미널에서 실행합니다.

Ollama 연동을 확인할 때는 Ollama 서버를 시작하고 모델을 직접 준비한 뒤 `ollama` 프로필을 사용합니다. 기본 연결은 `http://localhost:11434`, 모델은 `qwen3:1.7b`입니다. `OLLAMA_BASE_URL`과 `OLLAMA_MODEL`로 바꿀 수 있습니다.

```powershell
ollama pull qwen3:1.7b
.\gradlew.bat :batch:bootRun --args="--spring.profiles.active=ollama"
```

### 주간 트렌딩 수집과 화면 확인

저장소 루트에서 트렌딩 Job을 실행합니다. Gradle의 `bootRun`은 `batch/`에서 실행되므로 데이터 경로를 지정합니다.

```powershell
.\gradlew.bat :batch:bootRun --args="--spring.batch.job.enabled=true --spring.batch.job.name=trendingJob --trending.data-dir=../local-data"
```

배치는 `local-data/state/trending-observations.json`에 일별 스타 관측을, `local-data/output/trending.json`에 주간 결과를 생성합니다. 첫 관측 후 기준일 데이터가 준비될 때까지 목록과 홈에 **집계 중**이 표시됩니다. GitHub 검색 인증이 필요하면 실행할 터미널에 `GITHUB_TOKEN`을 주입할 수 있습니다.

`site/`에서 `npm run dev`를 실행하면 같은 결과를 읽습니다. 별도 검증 데이터 디렉터리를 읽을 때는 Vite를 시작하기 전에 `TRENDING_DATA_DIR`을 해당 절대 경로로 지정합니다.

### React 사이트

```powershell
cd site
npm ci
npm run dev
npm test
npm run build
```

워크플로 `CI`는 Java 빌드와 프론트엔드 테스트·빌드를 각각 실행합니다.

## 코드 포맷과 컨벤션

편집기 기본값은 루트의 [`.editorconfig`](.editorconfig)를 사용합니다. 소스 파일은 UTF-8과 LF를 사용하고, Windows 배치 파일은 CRLF를 유지합니다.

| 범위 | 자동 정리 | 검사 |
| --- | --- | --- |
| Java (저장소 루트) | `.\gradlew.bat :batch:spotlessApply` | `.\gradlew.bat :batch:spotlessCheck` |
| 프런트엔드 (`site/`) | `npm run format` | `npm run format:check`, `npm run lint` |

- **Java**는 Google Java Format의 AOSP 스타일(4칸)을 사용하며 와일드카드 import를 금지합니다. 타입은 PascalCase, 메서드·변수는 camelCase로 작성합니다. Job과 Step은 `*JobConfig`의 `trendingJob`, `collectTrendingStep`처럼 역할이 드러나는 이름으로 선언하고, 실행 코드에는 `CollectTrendingHandler`처럼 동작이 드러나는 이름을 붙입니다.
- **프런트엔드**는 Prettier로 2칸 들여쓰기, 100자 기준 줄바꿈, 작은따옴표와 세미콜론을 적용합니다. ESLint는 TypeScript 규칙과 React Hooks 규칙을 검사합니다. 페이지·컴포넌트 파일은 `TrendingPage.tsx`처럼 PascalCase를 사용하고, 훅은 `useTheme.ts`, 테스트는 대상 이름 뒤에 `.test.ts(x)`를 붙입니다. 타입 전용 import는 `import type`으로 표시합니다.

Java의 `:batch:build`에는 Spotless 검사가 포함됩니다. GitHub Actions는 프런트엔드 포맷과 린트를 테스트·빌드 전에 검사합니다.

## 문서

- [제품 범위와 출시 기준](docs/product.md)
- [아키텍처와 구현 순서](docs/architecture.md)
- [배치 백엔드 설계](docs/backend.md)
- [정적 프런트엔드 설계](docs/frontend.md)
- [JSON 데이터 계약](docs/data-contract.md)
- [GitHub Actions 운영과 Pages 배포](docs/operations.md)
- [아키텍처 의사결정 기록](docs/adr/README.md)

## 라이선스

[MIT](LICENSE)
