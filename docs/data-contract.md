# JSON 데이터 계약

`data` 브랜치의 루트를 기준으로 합니다. 로컬에서도 동일한 상대 경로를 사용합니다. 모든 파일은 UTF-8이며 `schemaVersion: 1`을 포함합니다.

```text
output/
  trending.json
  spotlight.json
  contributions.json
  study-guides.json
state/
  trending-observations.json
  spotlight-state.json
```

| 파일 | 식별 키 | 주요 내용 |
| --- | --- | --- |
| `trending.json` | 순위표는 `period + language`, 저장소는 `repositoryId` | `rankings[].items`의 `rank`와 `netStarsChange`, 저장소 링크·자체 한국어 소개·분야 ID |
| `spotlight.json` | `pickId` | 기술, 슬롯 유형, 저장소 ID, 핵심 업데이트 제목, 변경 전후, 릴리스·이슈·PR·코드 근거 링크 |
| `contributions.json` | `repositoryId + issueNumber` | 이슈 URL과 공개 승인된 CSV 필드, 열린 상태, 담당자, 연결 PR과 상태 확인 시각 |
| `study-guides.json` | `repositoryId + featureId` | 원본 저장소, 분석 기준 커밋 SHA, 주요 기능, 대표 기능과 커밋에 고정된 코드 읽기 경로 |
| `trending-observations.json` | `repositoryId + UTC date` | 일별 누적 스타 관측과 검색 그룹의 성공 스냅샷 |
| `spotlight-state.json` | 후보는 `technology + slotType`, 스타 관측은 `repositoryId + date`, 뽑기는 `pickId` | 후보 목록, 날짜별 스타 수, 분석 전 뽑기 선택 기록 |

## 트렌딩 JSON 예시

다음 값은 스키마 예시입니다. 전체 언어의 키는 `all`이며 기간은 `daily`, `weekly`, `monthly`를 사용합니다. 분야 ID는 배치 설정과 화면에서 같은 값을 씁니다.

```json
{
  "schemaVersion": 1,
  "source": "github-api-observed",
  "rankings": [
    {
      "period": "weekly",
      "language": "java",
      "status": "ready",
      "observedAt": "2026-12-07T00:00:00Z",
      "baselineDate": "2026-11-30",
      "items": [
        { "repositoryId": "123456", "rank": 4, "netStarsChange": 120 }
      ]
    }
  ],
  "repositories": {
    "123456": {
      "fullName": "example/job-runner",
      "url": "https://github.com/example/job-runner",
      "primaryLanguage": "Java",
      "categoryIds": ["devops"],
      "summaryKo": "작업의 실행과 재시도를 관리하는 도구"
    }
  }
}
```

기준일 스냅샷이 없을 때는 해당 순위표를 `collecting` 상태로 표시합니다. 관측과 순위 계산 기준은 [API 기반 트렌딩 순위](trending-ranking.md)를 따릅니다.

## 갱신 시 지킬 규칙

- 저장소는 GitHub의 `repositoryId`로 연결하고, `owner/name`은 표시와 링크에 사용합니다. 순위 배열은 자체 순위의 계산 순서를 유지합니다.
- 성공적으로 수집한 트렌딩 순위표와 슬롯 후보 그룹은 각각 통째로 교체합니다. 실패한 그룹은 마지막 성공본을 유지합니다.
- 재실행 시 트렌딩 수집 Step은 검색 그룹과 UTC 날짜에 해당하는 성공 스냅샷을 확인합니다. 요약 Step은 해당 스냅샷을 읽고 요약이 없거나 입력이 바뀐 저장소만 처리합니다. 표시용 분야 필터와 Top 10 제한은 공개 목록을 읽는 화면에서 적용합니다.
- 동일한 `pickId`로 분석을 재시도하면 이미 기록한 기술·유형·저장소를 사용합니다. 동일한 커밋의 학습 가이드는 재사용합니다.
- CSV 전체를 성공적으로 읽었을 때만 빠진 이슈를 제거합니다. 일부 상태 조회가 실패하면 이전 확인 결과와 그 시각을 유지합니다. 이전 값도 없는 경우 상태는 미확인으로 표시합니다.
- 의미 있는 데이터가 그대로라면 순위표의 `observedAt`을 포함해 기존 스냅샷을 유지합니다. 실제 재확인 시각은 Actions 로그에 남깁니다.
- 쓰기 전 JSON 형식, 고유 키, 순위표의 저장소 참조를 검증합니다. 공개 파일은 허용된 필드만 포함합니다.

H2의 Job·Step 메타데이터는 앱 실행 이력입니다. 공개 JSON의 저장소·순위·스타 관측과 교체할 수 없으며 `data` 브랜치에 발행하지 않습니다.

초기에는 슬롯 스타 관측을 28일, 완료된 슬롯 결과를 최근 30건까지 유지하는 기준으로 시작합니다. 같은 날 관측한 스타 수는 갱신합니다. 공개 레포의 `state/`도 외부에서 읽을 수 있으므로 개인 메모·CSV 원본·토큰은 저장하지 않습니다.
