# 정적 프런트엔드 설계

Node.js 24 LTS, React, TypeScript, Vite를 사용합니다. React Router의 해시 라우팅으로 GitHub Pages에서 상세 링크를 열고 새로고침할 수 있게 합니다. 현재 코드는 홈 경로와 테스트를 먼저 두고 있습니다. 아래 구조는 기능을 추가할 때 적용합니다.

## 디렉터리 구조와 의존성

```text
site/
├── public/data/                # 배포할 공개 JSON을 빌드 전에 복사
├── src/
│   ├── app/                    # 라우터, 레이아웃, 테마 초기화
│   ├── pages/
│   │   ├── home/ui/
│   │   ├── trending/
│   │   │   ├── ui/             # 목록 화면과 필터
│   │   │   ├── model/          # URL 조건 해석과 순수 필터 함수
│   │   │   └── api/            # 트렌딩 JSON 읽기
│   │   ├── trending-detail/
│   │   ├── spotlight/
│   │   ├── contributions/
│   │   ├── contribution-detail/
│   │   ├── study/
│   │   └── study-detail/
│   └── shared/
│       ├── ui/                 # 버튼, 배지, 빈 상태, 새싹 아이콘
│       ├── api/                # 공통 JSON 로더
│       └── theme/              # 라이트·다크 CSS 변수
└── vite.config.ts
```

Feature-Sliced Design을 가볍게 적용해 `app → pages → shared` 방향으로 참조합니다. 한 화면에서 쓰는 규칙은 페이지에 두고, 독립 화면끼리 데이터를 직접 가져오지 않습니다. 홈과 트렌딩이 목록과 데이터 읽기 로직을 함께 재사용할 때 `widgets/trending-list`를 검토합니다. 필터와 슬롯 선택은 순수 함수로 두어 React나 HTTP 요청 없이 Vitest로 검증합니다. [FSD 레이어](https://feature-sliced.design/docs/reference/layers)

## 경로와 상태

| 화면 | 계획 경로 | 동작 |
| --- | --- | --- |
| 홈 | `#/` | 네 기능의 미리보기를 제공 |
| 트렌딩 | `#/trending?period=weekly&language=java&topic=backend` | URL에서 조건을 복원하고, 선택한 순위표에 분야 필터를 적용한 뒤 최대 10건 표시 |
| 트렌딩 상세 | `#/trending/:owner/:repo` | 저장소 소개와 원본 링크 표시 |
| 기술 슬롯 | `#/spotlight`, `#/spotlight/:id` | 완성된 공개 카드 한 장을 고르고 기술 → 유형 → 저장소 순서로 공개 |
| 기여하기 | `#/contributions`, 상세 경로 | 이슈 제목은 공개 상세로 연결하고, **이슈 보기**는 GitHub 원본으로 연결 |
| 코드 읽기 | `#/study`, `#/study/:id` | 저장소 소개와 대표 기능, 예제·진입점·구현·테스트 링크 표시 |

공유할 필터는 URL, 테마 선택은 브라우저 저장소, 메뉴나 슬롯 공개 단계는 해당 화면의 React 상태에 둡니다. 주소의 `topic` 값은 JSON의 `categoryIds`와 비교합니다. 홈과 각 화면은 로딩·빈 결과·데이터 오류를 구분합니다.

## 공개 JSON과 테스트

Actions는 `data` 브랜치의 `output/`을 사이트의 `public/data/`로 복사한 뒤 `npm run build`를 실행할 계획입니다. Vite의 현재 `base` 설정은 `./`입니다. JSON 요청도 문서의 배포 경로를 기준으로 해석해 저장소 하위 경로에서 동작하도록 하고, 배포 검증에서 해시 상세 주소를 새로고침합니다. [React Router 해시 라우터](https://reactrouter.com/api/data-routers/createHashRouter) · [Vite의 GitHub Pages 배포](https://vite.dev/guide/static-deploy.html#github-pages)

Vitest와 React Testing Library로 기본값과 필터 복원, 순위 보존, 빈 결과, 기여 이슈의 두 이동 경로를 확인합니다. 해당 테스트가 사용할 JSON 구조는 [데이터 계약](data-contract.md)에 따릅니다.
