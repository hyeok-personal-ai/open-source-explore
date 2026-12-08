# 기여 가이드

## 작업 구조

에픽은 사용자 흐름 전체를, 스토리는 사용자가 확인할 결과를, 태스크는 한 PR에서 검증할 변경 범위를 정의합니다. GitHub의 Sub-issues로 세 계층을 연결합니다. 작업을 실제로 막는 선행 이슈에는 Blocked by 관계를 추가합니다. API·JSON 계약이 정해져 예시 데이터로 병행할 수 있는 작업은 참고 계약을 연결합니다. [GitHub 하위 이슈](https://docs.github.com/en/issues/tracking-your-work-with-issues/using-issues/adding-sub-issues) · [이슈 의존성](https://docs.github.com/en/issues/tracking-your-work-with-issues/using-issues/creating-issue-dependencies)

이슈에는 대상 범위, 인수 조건, 검증 방법을 적습니다. 태스크에는 예상 공수와 관련 계약을 추가하고, 이슈를 시작할 때 담당자를 지정합니다. 공수는 구현·테스트·PR 작성에 드는 실작업 시간의 범위입니다. 스토리와 에픽은 하위 작업을 기준으로 공수와 일정을 갱신합니다.

유형 라벨은 `bug`, `enhancement`, `epic`, `story`, `task` 중 하나를 사용합니다. 태스크는 `backend` 또는 `frontend`를 지정합니다. 트렌딩 배포 작업의 영역은 `backend`입니다. 우선순위는 `priority:high`, `priority:medium`, `priority:low`로 관리합니다.

## 브랜치와 머지

- `main`은 리뷰와 검사에 통과한 코드의 기준입니다. 독립 태스크는 최신 `main`에서 `task/<이슈번호>-<작업명>`으로 시작합니다. 예를 들어 #6은 `task/6-github-api-candidates`입니다.
- 앞 태스크의 Draft PR을 올리면 다음 작업을 시작할 수 있습니다. 선행 코드가 필요한 경우 해당 PR의 브랜치를 기준으로 후속 브랜치를 만들고 PR도 그 브랜치로 보냅니다. 각 PR에서 해당 태스크의 변경만 리뷰할 수 있습니다. [GitHub 스택 PR](https://docs.github.com/en/pull-requests/reference/stacked-pull-requests)
- 여러 태스크를 머지 전에 함께 검증해야 할 때만 `story/<이슈번호>-<이름>`을 임시 통합 브랜치로 사용합니다. 선행 PR이 `main`에 머지되면 직후 태스크의 변경만 최신 `main`에 다시 적용하고 PR 기준 브랜치를 변경합니다. 이때 의도한 변경만 남았는지 diff와 CI를 확인합니다.
- **Rebase and merge**를 기본으로 사용해 작은 변경 커밋을 `main`에 개별 커밋으로 남깁니다. 리뷰에서 생긴 임시 수정 커밋을 하나로 합칠 때는 **Squash and merge**를 사용합니다. [GitHub 머지 방식](https://docs.github.com/en/pull-requests/reference/pull-request-merges)
- 배치 관측·결과 발행을 도입하면 `data`에는 생성 데이터만 보관합니다. 독립 기능 브랜치는 `main`에서 분기합니다.

## 태스크에서 PR까지

1. 이슈의 인수 조건과 선행 작업을 확인하고 대상 브랜치를 최신 상태로 준비합니다.
2. 변경을 독립적으로 설명하고 검증할 수 있는 가장 작은 단위로 나눕니다. 관련 동작과 테스트는 같은 커밋에 담습니다. 커밋 메시지는 `feat(batch): 주간 트렌딩 저장소와 원본 순위 추출`처럼 무엇을 바꿨는지 드러냅니다.
3. 변경에 맞는 검사를 실행합니다. Java는 Gradle의 Spotless 검사와 테스트를 실행하고, 프런트엔드는 `site/`에서 포맷 검사·린트·테스트·빌드를 실행합니다. 실행한 명령과 결과를 PR에 기록합니다.
4. 태스크의 변경만 같은 브랜치에 푸시하고 Draft PR 하나를 엽니다. [PR 템플릿](.github/pull_request_template.md)에 따라 변경 이유, 핵심 구현 판단, 인수 조건과 실제 검증 결과를 남깁니다. 완료하는 태스크는 `Closes #태스크번호`로 연결하고 관련 이슈는 참고 링크로 연결합니다.
5. `Closes #태스크번호`는 해당 PR이 기본 브랜치를 대상으로 할 때 적용됩니다. 선행 PR이 들어간 뒤 후속 태스크를 순서대로 머지합니다. 상위 스토리와 에픽은 각 사용자 흐름의 인수 조건을 확인한 뒤 닫습니다.

테스트를 리뷰할 때 이름만 읽어도 어떤 상황에서 무엇을 보장하는지 확인할 수 있어야 합니다. 예를 들어 같은 날짜의 관측 재사용, 보존 기간 경계, 실패 후 재시도는 각 테스트로 구분합니다. 복잡한 잠금이나 파일 교체 동작에는 적용 이유와 보장 범위를 코드 가까이에 설명합니다.

PR의 **AS-IS → TO-BE**에는 변경 전후 동작을 적습니다. 기존 동작에 미치는 영향과 직접 재현한 검증 결과를 기록하고, 남은 한계나 후속 작업은 관련 태스크에 연결합니다. 리뷰가 필요한 판단은 해당 파일이나 커밋과 함께 질문으로 남깁니다. [카카오페이손해보험 PR 사례](https://tech.kakaopay.com/post/kakaopayins-slow-pr-fast-dev/) · [LINE 야후 PR 작성 사례](https://techblog.lycorp.co.jp/ko/sharing-the-workflow-of-a-third-year-app-developer) · [우아한형제들 리뷰 템플릿](https://techblog.woowahan.com/2712/) · [카카오페이 리뷰 그라운드 룰](https://tech.kakaopay.com/post/remote-work-code-review/)

[트렌딩 이슈와 PR 계획](docs/trending-delivery.md)
