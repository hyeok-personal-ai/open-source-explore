# 배치 실행과 Pages 배포

로컬과 Actions가 같은 Spring Boot JAR를 실행합니다. 지정 Job과 파라미터, 데이터 디렉터리를 입력으로 받아 한 작업을 실행하고 종료하는 CLI를 구현합니다. 아래 절차와 운영 검증은 첫 구현의 기준입니다. 현재 [CI](../.github/workflows/ci.yml)는 Java 빌드와 프런트엔드 테스트·빌드를 실행합니다. 배치 수집과 Pages 배포 워크플로는 구현 예정입니다.

## 모델과 실행 기록

로컬 개발은 README의 명령을 사용합니다. 기본 프로필은 AI 호출 없이 기동합니다. 실제 모델을 쓰는 실행은 `ollama` 프로필과 준비된 Ollama 서버를 사용합니다. `OLLAMA_BASE_URL`과 `OLLAMA_MODEL`로 연결 대상과 모델을 지정합니다. Actions에서도 추론이 필요한 실행에서만 러너의 Ollama에 연결하는 방향이며, 모델 다운로드·캐시 복원·로딩·추론 시간은 각각 검증합니다.

H2는 Spring Batch 실행 메타데이터만 기록합니다. 로컬 파일 보존과 Actions 임시 H2는 운영 설계입니다. Actions를 새 러너에서 재실행할 때는 `data`의 JSON을 기준으로 이어갑니다.

## GitHub Actions 실행 흐름

1. `main`과 `data`를 별도 경로에 체크아웃합니다. `data` 브랜치는 최초 배치 실행 전에 준비합니다. 초기 파일이 없으면 빈 구조에서 시작합니다.
2. 예약·수동 실행과 사이트 재배포에 공통 발행 동시성 그룹을 적용합니다. 대기 중인 실행을 보존하도록 큐를 설정하며, 배치는 차례가 왔을 때 최신 `data`를 읽습니다.
3. 선택한 Job으로 결과를 임시 경로에 만들고, 정상 범위의 변경을 이전 JSON에 적용합니다. JSON 검증과 공개 필드 검사를 통과하면 작업 경로로 옮깁니다.
4. 신규·변경 JSON만 스테이징한 뒤 `git diff --cached`로 확인해 `data`에 커밋하고 일반 푸시합니다. 변경이 없으면 커밋을 건너뜁니다.
5. `output/`이 바뀌면 `output/`을 `site/public/data/`에 복사하고 Vite를 빌드해 `site/dist/`를 Pages 아티팩트로 올리고 같은 워크플로에서 배포합니다. `state/`만 바뀌면 저장 후 종료합니다.

쓰기 Job에 `contents: write`를, Pages 배포 Job에 `pages: write`와 `id-token: write`를 지정합니다. 저장소 Pages의 배포 소스는 **GitHub Actions**로 설정합니다. Actions의 `GITHUB_TOKEN`으로 푸시한 커밋은 Pages 빌드를 자동으로 시작하지 않으므로 배포 Job을 명시적으로 실행합니다. [Pages 배포 워크플로](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages) · [Pages 배포 소스](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site) · [Actions 동시성](https://docs.github.com/en/actions/how-tos/write-workflows/choose-when-workflows-run/control-workflow-concurrency)

사이트 코드만 바뀌었을 때는 최신 공개 JSON을 가져와 다시 배포합니다. 최초 배포 또는 실패 복구용 수동 실행도 두며, 이 경로에서는 데이터 변경이 없어도 배포할 수 있습니다.

## 실패와 재실행

| 상황 | 기대 동작 |
| --- | --- |
| 소스 수집 일부 실패 | 실패한 순위표나 후보 그룹의 마지막 성공본을 유지합니다. 실패 범위와 이유를 로그에 기록합니다. |
| 무료 LLM 호출 실패 | 트렌딩은 기존 자체 소개를 사용하고, 소개가 없으면 저장소명과 원본 링크를 표시합니다. 슬롯은 뽑기 선택을 상태에 남기고, 학습은 기존 가이드를 보존합니다. |
| `data` 푸시 실패 | 새 사이트를 배포하기 전에 중단합니다. 재실행은 최신 `data`를 다시 읽습니다. |
| Pages 배포 실패 | 저장된 JSON으로 배포만 다시 실행합니다. 이전 공개 버전은 새 배포가 성공할 때까지 사용합니다. |
| 출력 변경 없음 | 일상 배치에서는 커밋과 배포를 건너뜁니다. |

## 초기 검증

- 같은 입력으로 연속 실행했을 때 두 번째 실행에서 커밋이 생기지 않는지 확인합니다.
- 순위표 하나가 바뀌면 해당 범위만 바뀌고, 다음 배포에서 사이트가 새 결과를 읽는지 확인합니다.
- 예약 실행과 수동 실행이 겹쳐도 앞 실행의 변경을 보존하는지 확인합니다.
- 상태만 갱신했을 때 Pages가 재배포되지 않는지 확인합니다.
- 고정된 GitHub 응답과 가짜 모델로 CI를 실행합니다. 실제 Ollama 추론과 배포 환경에서 해시 상세 링크를 여는 검증은 별도로 수행합니다.
- 로컬과 Actions에서 캐시 유무별 GitHub 요청 수, LLM 호출 수, 수집·모델·저장 시간, JSON 바이트 수를 기록합니다.
