# 아키텍처 의사결정 기록

ADR은 주요 결정을 맥락과 함께 남깁니다. 기존 결정을 바꾸면 새 ADR을 작성하고, 바뀐 기록에서 서로 연결합니다.

| ADR | 결정 | 상태 |
| --- | --- | --- |
| [0001](0001-json-snapshot-storage.md) | JSON 스냅샷과 데이터 브랜치를 사용한다 | 채택 |
| [0002](0002-actions-and-pages.md) | GitHub Actions에서 배치를 실행하고 GitHub Pages에 배포한다 | 채택 |
| [0003](0003-trending-source-rank.md) | GitHub API 관측으로 자체 순위를 계산하고 분야 필터를 적용한다 | 채택 |
| [0004](0004-bounded-llm-usage.md) | 세 기능에만 무료 LLM을 사용하고 Ollama로 시작한다 | 채택 |
| [0005](0005-batch-job-and-handler-boundaries.md) | Job·Step·Handler를 분리하고 Java를 기능별로 구성한다 | 채택 |
| [0006](0006-lightweight-fsd-and-hash-routing.md) | 프런트엔드는 경량 FSD와 해시 라우팅을 사용한다 | 채택 |
