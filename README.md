# 수의 마법 (Numbers of Magic) 🪄

유아 5세부터 미적분Ⅰ까지, **74과정 558회차**의 연산 학습 시스템.
문항은 시드 생성기가 만들며, 한 학습지에서 학생에게 보이는 변형을 다시 쓰지 않는다.
유한한 유형의 후보를 모두 썼다면 중복으로 채우지 않고 부족을 알리며 출력을 막는다.

**새 운영 주소** https://docssam1.github.io/number_magic/  
**이전 주소** https://lete-on.gfieldacademy.net/number_magic/ — 주소 안내 배너와 새 주소 링크를 유지한다.  
**코드 기준 저장소** https://github.com/docssam1/number_magic — 수의 마법 전체 파일과 분리한 브랜치 이력을 보관한다.

**빌드 도구 없음** — 순수 HTML·JS·CSS. `index.html`이 스크립트를 순서대로 읽는다.

---

## 먼저 읽을 것

| 문서 | 무엇 |
|---|---|
| **`인수인계서.md`** | 프로젝트 전체 지도 · 새 유형 추가 절차 여덟 걸음 · 절대 규칙 · 데인 곳 |
| **`앞으로-진행할-것.md`** | 우선순위 붙인 할 일 |
| `MASTER-ROADMAP.md` | 설계 원칙 · W1~W14 월드 대응 · 답 환원 원칙 |
| `HANDOFF.md` | 작업 이력 전문 (최신이 맨 뒤) |

---

## 구조

| 경로 | 무엇 |
|---|---|
| `index.html` | 앱 본체 (유닛 파일마다 `<script>` 태그가 나열돼 있다) |
| `landing.html` · `about.html` | 광고 페이지 · 철학·통계 |
| `app/main.js` | 앱 렌더링·상태·라우팅 |
| `app/exam.js` | 학습지 인쇄 |
| `engine/threads/*.js` | 유형별 문제 생성기 (`NM_TGEN`) |
| `engine/rng.js` | 시드 난수 — **`Math.random()` 금지** |
| `data/threads.js` | 351유형 1,320레벨 |
| `data/middle-concepts.js` | 중등 MD 51유형·202레벨의 원리·절차·주의점 (한국어) |
| `data/drill-topics.js` | 문제은행 탐색 분류, 등록 레벨 자동 연결 |
| `data/units/*.js` | 유닛 카드 295개 |
| `data/courses.js` | 74과정·558회차 편성 (학습지) |
| `data/roadmap.js` | 71챕터 (앱 「마법 학습 여행」) |
| `data/stages.js` | 10단계 (광고·앱 로드맵) |
| `scripts/check-*.js` | 동기화·수학·무중복·A4·모바일 검사기 |

상위 `lete-on`은 예전 서비스 주소의 배너와 호환 경로를 제공한다. 수의 마법 코드 변경은 이 저장소에서 하고, 상위 사이트의 배포 작업은 이 저장소의 `main`을 가져오도록 연결한다. 자세한 전환 상태는 `REPOSITORY-SPLIT.md`와 `HANDOFF.md`를 확인한다.
