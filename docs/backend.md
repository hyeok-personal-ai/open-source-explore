# 배치 백엔드 설계

Java 25와 Gradle Kotlin DSL을 사용합니다. 루트의 Gradle Wrapper로 `:batch` 모듈을 실행합니다. Spring Boot 애플리케이션은 CLI로 기동하며, Spring Batch와 Spring AI를 기능별로 사용합니다.

## 모듈과 패키지 구조

기준 패키지는 `io.github.hyeokpersonalai.opensourceexplore`입니다. 아래 기능 패키지는 구현 시 필요한 클래스부터 추가합니다.

```text
batch/
├── build.gradle.kts
└── src/
    ├── main/
    │   ├── java/io/github/hyeokpersonalai/opensourceexplore/
    │   │   ├── OpenSourceExploreApplication.java
    │   │   ├── trending/
    │   │   │   ├── batch/TrendingJobConfig.java
    │   │   │   ├── application/
    │   │   │   │   ├── CollectTrendingHandler.java
    │   │   │   │   ├── SummarizeTrendingHandler.java
    │   │   │   │   ├── TrendingSource.java
    │   │   │   │   └── TrendingSnapshotStore.java
    │   │   │   ├── domain/
    │   │   │   │   ├── TrendingQuery.java
    │   │   │   │   ├── TrendingRanking.java
    │   │   │   │   └── TrendingEntry.java
    │   │   │   └── infrastructure/
    │   │   │       ├── GitHubTrendingSource.java
    │   │   │       └── JsonTrendingSnapshotStore.java
    │   │   ├── spotlight/
    │   │   ├── contribution/
    │   │   ├── study/
    │   │   └── integration/            # GitHub, Google Sheets, Ollama 클라이언트
    │   └── resources/
    │       ├── application.yml
    │       └── application-ollama.yml
    └── test/java/                      # 기능별 JUnit과 Spring Batch Test
```

| 패키지 | 맡는 일 |
| --- | --- |
| `batch` | Job 파라미터를 읽고 Step 순서와 실패 처리를 연결합니다. 각 Step은 Handler를 호출합니다. |
| `application` | Handler가 수집·선별·저장 같은 업무 동작을 조율합니다. 기능에 필요한 외부 입력과 저장 계약을 이곳에 둡니다. |
| `domain` | 값과 규칙을 다룹니다. `TrendingRanking`은 원본 순위를 보존하고, `SpotlightPick`은 한 번의 기술·유형·저장소 선택을 표현합니다. |
| `infrastructure` | GitHub REST API 조회, 파일 저장처럼 해당 기능에 필요한 외부 형식을 처리합니다. |
| `integration` | 여러 기능이 실제로 공유하는 HTTP 또는 모델 연결을 둡니다. 분석 질문과 프롬프트는 사용하는 기능 안에 둡니다. |

호출은 `Job → Step → Handler`로 이어집니다. Handler는 도메인과 저장·수집 계약을 사용하고, 인프라 구현이 계약을 연결합니다. 도메인에는 Spring Batch, JSON, HTTP 의존성을 두지 않습니다.

## Job과 Step 이름

각 Job은 `*JobConfig`의 `@Bean`으로 선언합니다. 아래 표의 소문자로 시작하는 이름은 실행 시 사용할 Job 이름입니다. Step은 개별 성공·실패를 기록하는 단위고, 업무 처리는 Handler가 맡습니다.

| Job 설정과 실행 이름 | Step 순서와 Handler |
| --- | --- |
| `TrendingJobConfig` / `trendingJob` | `collectTrendingStep` → `CollectTrendingHandler`, `summarizeTrendingStep` → `SummarizeTrendingHandler` |
| `RefreshCandidatesJobConfig` / `refreshCandidatesJob` | 후보 검색과 저장 → `RefreshCandidatesHandler` |
| `PrepareSpotlightJobConfig` / `prepareSpotlightJob` | 뽑기 저장 → `PickSpotlightHandler`, 릴리스·PR 수집 → `CollectSpotlightEvidenceHandler`, 분석 → `AnalyzeSpotlightHandler` |
| `ContributionSyncJobConfig` / `contributionSyncJob` | 시트 읽기 → `ReadContributionSheetHandler`, 이슈 상태 확인과 결과 저장 → `RefreshContributionStatusHandler` |
| `StudyGuideJobConfig` / `studyGuideJob` | 커밋 확정과 자료 수집 → `CollectStudySourcesHandler`, 가이드 생성 → `BuildStudyGuideHandler` |

트렌딩 수집과 요약은 한 Job의 두 Step으로 시작합니다. 기술 슬롯 후보 갱신과 분석은 실행 주기와 완료 결과가 달라 별도 Job입니다. 독립 실행 이유가 분명하면 후보 갱신처럼 Step 하나로도 Job을 구성할 수 있습니다. Step의 설정이 커지거나 여러 Job에서 공유할 때 설정 클래스를 분리합니다. [Spring Batch Job 설정](https://docs.spring.io/spring-batch/reference/job/configuring-job.html) · [Tasklet Step](https://docs.spring.io/spring-batch/reference/step/tasklet.html)

## 재실행과 테스트

- 수집 Step은 기간·언어의 원본 순위와 분류 정보를 먼저 저장합니다. 요약 Step은 저장된 목록에서 요약이 없거나 원본이 바뀐 항목을 처리합니다. 저장할 원본 목록에는 분야 필터와 표시용 10건 제한을 적용하지 않습니다.
- 새 Actions 러너는 이전 H2 실행 기록을 공유하지 않습니다. 트렌딩은 기간·언어·기준 날짜에 해당하는 기존 스냅샷을 확인하고, 슬롯은 분석 전에 저장한 `pickId`로 같은 대상을 재사용합니다.
- 도메인과 파싱은 JUnit으로 검증합니다. Job 테스트에서는 고정된 GitHub 응답과 가짜 모델을 사용해 중복 갱신 방지와 요약 실패 후 수집 결과 보존을 확인합니다. 실제 Ollama 호출은 별도로 검증합니다.
