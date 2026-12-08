# 트렌딩 이슈와 PR 계획

에픽 [#1](https://github.com/hyeok-personal-ai/open-source-explore/issues/1)은 주간 트렌딩을 수집해 화면에서 확인하는 흐름으로 시작합니다. 이후 기간·언어·분야 탐색, 한국어 소개, 예약 수집과 배포를 연결합니다.

## 스토리와 태스크

### 1. 이번 주 Top 10을 실제 데이터로 본다 [#2](https://github.com/hyeok-personal-ai/open-source-explore/issues/2)

로컬에서 배치로 주간 데이터를 수집한 뒤 트렌딩 목록에 최대 10개, 홈에 같은 순위표의 상위 4개가 표시된다.

| 태스크 | 영역 | 예정 브랜치 | 예상 공수 | 작업을 막는 선행 이슈 |
| --- | --- | --- | --- | --- |
| 1-1 GitHub 주간 Trending HTML 파싱 [#6](https://github.com/hyeok-personal-ai/open-source-explore/issues/6) | backend | `codex/trending-1-1-parse-weekly-html` | 2~4시간 | — |
| 1-2 Spring Batch로 실제 주간 순위 수집 [#7](https://github.com/hyeok-personal-ai/open-source-explore/issues/7) | backend | `codex/trending-1-2-collect-weekly` | 2~4시간 | [#6](https://github.com/hyeok-personal-ai/open-source-explore/issues/6) |
| 1-3 수집 결과를 trending.json으로 저장 [#8](https://github.com/hyeok-personal-ai/open-source-explore/issues/8) | backend | `codex/trending-1-3-save-trending-json` | 2~4시간 | [#7](https://github.com/hyeok-personal-ai/open-source-explore/issues/7) |
| 1-4 실제 JSON으로 주간 트렌딩 Top 10 표시 [#9](https://github.com/hyeok-personal-ai/open-source-explore/issues/9) | frontend | `codex/trending-1-4-show-weekly-ranking` | 2~4시간 | — |
| 1-5 홈 주간 트렌딩을 실제 데이터로 표시 [#10](https://github.com/hyeok-personal-ai/open-source-explore/issues/10) | frontend | `codex/trending-1-5-show-home-preview` | 1~2시간 | [#9](https://github.com/hyeok-personal-ai/open-source-explore/issues/9) |

### 2. 관심 있는 저장소를 골라 원본까지 본다 [#3](https://github.com/hyeok-personal-ai/open-source-explore/issues/3)

기간·언어·분야를 선택할 수 있고, 분야 필터가 원본 순위를 유지한다. 상세의 GitHub·README 링크가 열리고 목록 복귀 시 필터가 유지된다.

| 태스크 | 영역 | 예정 브랜치 | 예상 공수 | 작업을 막는 선행 이슈 |
| --- | --- | --- | --- | --- |
| 2-1 일간·월간 순위표 수집 [#11](https://github.com/hyeok-personal-ai/open-source-explore/issues/11) | backend | `codex/trending-2-1-collect-periods` | 2~4시간 | [#8](https://github.com/hyeok-personal-ai/open-source-explore/issues/8) |
| 2-2 트렌딩 기간 선택과 수집 시각 표시 [#12](https://github.com/hyeok-personal-ai/open-source-explore/issues/12) | frontend | `codex/trending-2-2-select-period` | 1~2시간 | [#9](https://github.com/hyeok-personal-ai/open-source-explore/issues/9) |
| 2-3 GitHub 언어별 순위표 수집 [#13](https://github.com/hyeok-personal-ai/open-source-explore/issues/13) | backend | `codex/trending-2-3-collect-languages` | 2~4시간 | [#11](https://github.com/hyeok-personal-ai/open-source-explore/issues/11) |
| 2-4 언어 선택과 URL 상태 연결 [#14](https://github.com/hyeok-personal-ai/open-source-explore/issues/14) | frontend | `codex/trending-2-4-select-language` | 1~2시간 | [#12](https://github.com/hyeok-personal-ai/open-source-explore/issues/12) |
| 2-5a 저장소 분야 분류 데이터 생성 [#15](https://github.com/hyeok-personal-ai/open-source-explore/issues/15) | backend | `codex/trending-2-5a-categorize-repositories` | 2~4시간 | [#8](https://github.com/hyeok-personal-ai/open-source-explore/issues/8) |
| 2-5b 분야 필터와 원본 순위 유지 [#16](https://github.com/hyeok-personal-ai/open-source-explore/issues/16) | frontend | `codex/trending-2-5b-filter-topic` | 1~2시간 | [#14](https://github.com/hyeok-personal-ai/open-source-explore/issues/14) |
| 2-6 실제 저장소 상세와 GitHub 원본 연결 [#17](https://github.com/hyeok-personal-ai/open-source-explore/issues/17) | frontend | `codex/trending-2-6-show-repository-detail` | 2~4시간 | [#16](https://github.com/hyeok-personal-ai/open-source-explore/issues/16) |

### 3. 한국어 소개를 읽는다 [#4](https://github.com/hyeok-personal-ai/open-source-explore/issues/4)

요약이 준비된 저장소에는 한국어 소개가 표시되며, 요약이 없는 경우 GitHub 원문 설명을 읽을 수 있다.

| 태스크 | 영역 | 예정 브랜치 | 예상 공수 | 작업을 막는 선행 이슈 |
| --- | --- | --- | --- | --- |
| 3-1 Spring AI와 Ollama로 한국어 소개 생성 [#18](https://github.com/hyeok-personal-ai/open-source-explore/issues/18) | backend | `codex/trending-3-1-generate-korean-summaries` | 2~4시간 | [#8](https://github.com/hyeok-personal-ai/open-source-explore/issues/8) |
| 3-2 한국어 소개 재사용과 모델 실패 처리 [#19](https://github.com/hyeok-personal-ai/open-source-explore/issues/19) | backend | `codex/trending-3-2-reuse-summaries` | 2~4시간 | [#18](https://github.com/hyeok-personal-ai/open-source-explore/issues/18) |
| 3-3 홈·목록·상세에 한국어 소개 표시 [#20](https://github.com/hyeok-personal-ai/open-source-explore/issues/20) | frontend | `codex/trending-3-3-show-korean-summaries` | 1~2시간 | [#10](https://github.com/hyeok-personal-ai/open-source-explore/issues/10), [#17](https://github.com/hyeok-personal-ai/open-source-explore/issues/17) |

### 4. 배포된 사이트에서 갱신된 결과를 본다 [#5](https://github.com/hyeok-personal-ai/open-source-explore/issues/5)

수동·예약 실행에서 JSON을 갱신하고 배포된 페이지에 반영한다. 실패한 순위표는 마지막 성공본을 유지한다.

| 태스크 | 영역 | 예정 브랜치 | 예상 공수 | 작업을 막는 선행 이슈 |
| --- | --- | --- | --- | --- |
| 4-1 수집 실패 시 마지막 성공본 보존 [#21](https://github.com/hyeok-personal-ai/open-source-explore/issues/21) | backend | `codex/trending-4-1-preserve-last-ranking` | 2~4시간 | [#13](https://github.com/hyeok-personal-ai/open-source-explore/issues/13) |
| 4-2 GitHub Actions 수동 트렌딩 수집 실행 [#22](https://github.com/hyeok-personal-ai/open-source-explore/issues/22) | backend | `codex/trending-4-2-run-trending-action` | 2~4시간 | [#21](https://github.com/hyeok-personal-ai/open-source-explore/issues/21) |
| 4-3 수집 결과 저장과 GitHub Pages 배포 연결 [#23](https://github.com/hyeok-personal-ai/open-source-explore/issues/23) | backend | `codex/trending-4-3-publish-trending-pages` | 3~5시간 | [#22](https://github.com/hyeok-personal-ai/open-source-explore/issues/22), [#17](https://github.com/hyeok-personal-ai/open-source-explore/issues/17) |
| 4-4 정기 실행과 변경 없는 경우 발행 생략 [#24](https://github.com/hyeok-personal-ai/open-source-explore/issues/24) | backend | `codex/trending-4-4-schedule-trending` | 2~4시간 | [#23](https://github.com/hyeok-personal-ai/open-source-explore/issues/23) |

## 진행과 PR 연결

- 첫 구현은 [#6](https://github.com/hyeok-personal-ai/open-source-explore/issues/6)부터 시작합니다. 구현과 테스트가 있는 프로젝트 기반이 기본 브랜치에 들어온 뒤 트렌딩 태스크 브랜치를 시작합니다.
- [#9](https://github.com/hyeok-personal-ai/open-source-explore/issues/9)는 합의한 JSON 예시로 병행할 수 있습니다. [#8](https://github.com/hyeok-personal-ai/open-source-explore/issues/8)과 [#9](https://github.com/hyeok-personal-ai/open-source-explore/issues/9)가 모두 머지되면 배치 수집 결과를 사이트에서 확인합니다. 기간·언어·분야 UI도 계약이 확정되면 예시 데이터로 구현할 수 있습니다.
- 위 브랜치 이름은 예정값입니다. 태스크마다 해당 이슈를 닫는 Draft PR 하나를 열고, 구현과 검증이 준비되면 PR 상태를 갱신합니다. 실제 PR은 GitHub 이슈에서 확인합니다.
- 태스크별 인수 조건과 검증 방법은 연결된 이슈에 기록합니다. 공수는 초기 추정으로, 작업 범위를 확인할 때 갱신합니다.

## 첫 PR의 커밋 예시

[#6](https://github.com/hyeok-personal-ai/open-source-explore/issues/6)의 변경은 아래처럼 검증 가능한 동작으로 나눌 수 있습니다.

1. 트렌딩 행에서 저장소 ID·이름과 원본 순위를 추출하고 순서 보존을 검증합니다.
2. 주요 언어·설명·주간 스타 증가 수를 추출하고 선택 필드 누락과 숫자 표기를 검증합니다.
3. 정상적으로 빈 결과와 인식할 수 없는 응답을 구분하고 두 경우를 검증합니다.

수집 결과를 JSON으로 저장하고 그 파일을 검증하는 작업은 [#8](https://github.com/hyeok-personal-ai/open-source-explore/issues/8)에서 다룹니다.
