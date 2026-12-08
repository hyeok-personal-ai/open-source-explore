# API 기반 트렌딩 순위

트렌딩은 GitHub REST API에서 발견한 공개 오픈소스 후보의 스타 수를 관측해 계산합니다. 화면에 **오픈소스 탐색기 자체 순위**와 마지막 관측 시각을 표시합니다.

## 후보 선정

- `GET /search/repositories`에서 공개 저장소를 검색합니다. 초기 검색 조건은 `is:public archived:false fork:false stars:>=50 pushed:>=YYYY-MM-DD`입니다. 날짜는 실행일 기준 최근 30일입니다. 최소 스타 수와 후보 수는 설정으로 조정합니다.
- 전체 언어 검색부터 시작하고, 언어 필터를 붙일 때 Java 등 화면에서 지원하는 언어를 별도로 검색합니다. 최초 요청은 검색 그룹당 누적 스타 내림차순 한 페이지, 최대 100개입니다. 전체 후보는 성공한 검색 결과를 저장소 ID로 합칩니다. 언어별 후보는 해당 그룹의 결과를 사용합니다.
- 응답의 상태와 SPDX 라이선스를 확인합니다. 초기 허용 목록은 MIT, Apache-2.0, BSD-2-Clause, BSD-3-Clause, MPL-2.0과 GPL-2.0·GPL-3.0·LGPL-2.1·LGPL-3.0·AGPL-3.0 계열의 SPDX -only 및 -or-later 식별자입니다. 라이선스가 확인되지 않는 후보는 초기 순위에서 제외합니다.
- 검색은 후보를 찾는 데 사용합니다. 전체 GitHub 저장소를 조사하지 않으므로, 화면과 문서에 관측 후보 기준이라고 표시합니다. [GitHub 저장소 검색 API](https://docs.github.com/en/rest/search/search#search-repositories) · [저장소 검색 조건](https://docs.github.com/en/search-github/searching-on-github/searching-for-repositories)

## 관측과 계산

1. 성공한 검색 응답에서 저장소 ID, 이름, 원본 URL, 주 언어, 주제, 라이선스와 누적 스타 수를 읽습니다. UTC 날짜별 첫 성공 스냅샷을 저장합니다. 같은 날짜에 다시 실행하면 저장된 성공 스냅샷을 재사용합니다.
2. 동일 저장소의 현재 누적 스타 수에서 기간 시작 기준일의 누적 스타 수를 뺍니다. 일간은 1일, 주간은 7일, 월간은 30일 전의 UTC 날짜를 사용합니다. 지표 이름은 `netStarsChange`입니다.
3. 양수인 결과를 순증가 내림차순 → 현재 누적 스타 내림차순 → 저장소 ID 오름차순으로 정렬합니다. 양쪽 관측이 있는 저장소만 순위에 포함합니다. 누락된 관측값을 0으로 채우지 않습니다.
4. 기간·언어별 순위가 기준입니다. 분야 필터는 계산된 위치를 보존하며, 화면은 필터를 통과한 최대 10개를 표시합니다.

기준 날짜에 성공 스냅샷이 없으면 해당 순위표는 `collecting`으로 표시합니다. 비교 가능한 관측이 있고 증가한 후보가 없다면 `ready` 상태의 빈 목록으로 표시합니다. 프로덕션의 첫 주간 순위는 7일 기준 관측을 확보한 뒤 발행할 수 있습니다. 개발에서는 시간 간격을 채운 고정 샘플로 계산부터 화면 표시까지 검증합니다.

## 공개 JSON과 장애 처리

- 관측 상태는 `state/trending-observations.json`으로 저장합니다. 일간·주간·월간 계산을 위해 최근 31개 UTC 날짜를 유지합니다. GitHub Pages는 `output/trending.json`을 읽습니다.
- 공개 결과에는 `schemaVersion`, `source: "github-api-observed"`, 기간·언어, 순위 상태, 관측 시각과 기준일, `rank` 및 `netStarsChange`를 넣습니다. 저장소는 ID, 이름, 원본 링크·언어·분야, 자체 작성한 소개처럼 화면에 쓰는 필드만 공개합니다. GitHub HTML과 원본 API 응답은 공개 파일에서 제외합니다.
- API가 실패하거나 `incomplete_results: true`를 반환하면 해당 그룹의 관측을 기록하지 않고 기존 정상 결과를 보존합니다. 검색 API 제한과 `Retry-After` / 리셋 헤더를 따릅니다. 인증 토큰은 실행 환경에 주입하고 상태·출력 JSON에 저장하지 않습니다. [GitHub REST API 제한](https://docs.github.com/en/rest/using-the-rest-api/rate-limits-for-the-rest-api)

Spring AI는 자체 소개 작성에 사용할 수 있습니다. 순위 계산은 스냅샷과 결정적인 정렬 규칙으로 처리합니다. 소개가 준비되기 전에는 저장소 링크와 언어·분야를 표시합니다.
