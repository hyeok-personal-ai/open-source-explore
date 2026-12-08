# 아키텍처와 구현 순서

하나의 저장소에서 Spring Batch CLI와 React 정적 사이트를 개발합니다. GitHub Actions가 배치를 실행해 사이트용 JSON을 만들고, GitHub Pages가 정적 화면과 공개 JSON을 함께 제공합니다.

```mermaid
flowchart LR
    GH["GitHub 공식 API"] --> B["Spring Boot CLI 및 Spring Batch"]
    CSV["Google Sheets CSV"] --> B
    CONFIG["기술·분야 규칙과 학습 목록"] --> B
    B <-->|"모델을 쓰는 Step"| AI["Spring AI 및 Ollama"]
    B --> H2["H2 실행 메타데이터"]
    B <-->|"이전 상태를 읽고 갱신"| DATA["data 브랜치의 JSON"]
    SITE["main의 React·Vite 사이트"] --> DEPLOY["Actions 배포 Job"]
    DATA -->|"output/만 포함"| DEPLOY
    DEPLOY --> PAGES["GitHub Pages"]
```

## 루트 디렉터리

```text
open-source-explore/
├── gradlew, gradlew.bat, gradle/wrapper/
├── settings.gradle.kts
├── batch/                    # Java 25, Spring Boot CLI, Spring Batch, Spring AI
├── config/                   # 기능 구현 시 수집·분석 설정을 추가
│   ├── trending.yml
│   ├── technologies.yml
│   └── study.yml
├── site/                     # React, TypeScript, Vite, Node.js 24 LTS
├── docs/                     # 제품·데이터·운영 문서와 ADR
└── .github/workflows/         # 현재 CI, 수집·배포 워크플로는 구현 예정
```

| 영역 | 설계 |
| --- | --- |
| [배치 백엔드](backend.md) | 기능별 Java 패키지. Job과 Step은 `*JobConfig`에서 정의하고, Step이 Handler를 호출합니다. 트렌딩 수집과 요약은 한 Job의 두 Step으로 시작합니다. |
| [정적 프런트엔드](frontend.md) | 경량 FSD로 `app`, `pages`, `shared`를 사용합니다. 해시 라우팅과 URL 필터를 사용합니다. |
| [JSON 계약](data-contract.md) | `data` 브랜치의 `output/`은 화면용 결과, `state/`는 실행 간 유지할 상태입니다. |
| [Actions 운영](operations.md) | 코드와 데이터 체크아웃, 변경 파일 저장, Pages 배포 및 복구를 정의합니다. |

## 상태 저장의 구분

- **H2**는 `JobExecution`과 `StepExecution` 같은 Spring Batch 메타데이터를 맡습니다. 개발환경에 H2 의존성을 추가한 상태이며, 운영 설계는 로컬 파일 기반 이력과 Actions 실행 단위의 임시 H2입니다.
- **`data` 브랜치의 JSON**은 수집 결과, 후보, 스타 관측 및 분석 전 선택 기록을 보존합니다. 새 Actions 러너에서 재실행할 때 이 값을 읽습니다.
- **사이트 빌드**에는 공개 `output/`만 들어갑니다. 기여 후보의 시트 원본과 개인 상세는 시트 또는 로컬에서만 접근합니다.

## 구현 순서와 초기 목표

1. **주간 전체 트렌딩**을 로컬에서 수집해 JSON을 만들고 React 목록에서 보여줍니다. 수집 Step이 저장소 후보를 관측하고 자체 순위를 저장하며, 요약 Step은 요약이 비었거나 갱신이 필요한 항목을 Ollama로 처리합니다.
2. 같은 JAR를 Actions 수동 실행에 연결하고 Pages에서 업데이트를 확인합니다. 기간·언어·분야와 상세 경로를 붙입니다.
3. 기여 후보 CSV를 연결하고, 기술 슬롯 후보 갱신·분석을 붙입니다. 슬롯 버튼은 미리 만들어진 분석 카드를 선택합니다.
4. 정해 둔 저장소에서 코드 읽기 가이드를 만들고, 기준 커밋의 원본 링크를 검증합니다.

Job 단위의 약 60초는 모델이 준비된 상태에서 시작해 결과를 저장하기까지의 목표입니다. 모델 준비와 Pages 배포 시간은 별도로 측정합니다. 초기 저장량 약 0.5~1.3 MB는 예상치입니다.
