# 수의 마법 인쇄 디자인·교구 뒷면 검수 — 2026-12-02

Mac mini / Codex. 사용자 요청: 표지·내지의 글꼴·구성을 문제집 수준으로 정리하고, 교구 뒷면은 백지로 둔다. 승인된 표지 그림·PNG 캐릭터를 유지하며 새 이미지 API는 사용하지 않았다.

## 바뀐 점

- 표지: 단계 → 과정 번호 → 제목의 위계를 분명히 하고 제목 크기·정렬·그림과 캐릭터의 간격을 정리했다. 중·고등의 기존 어두운 바탕·금선 수학 그림을 유지했다. 표지에는 월호·주차를 넣지 않는다.
- 내지: 인쇄 설명·문항·단원 제목은 자체 탑재 Noto Serif KR 400/700, 표지·번호·머리말·목차·그림 안 표시는 Pretendard로 역할을 나눴다. KaTeX 수식 글꼴은 그대로다. 반복되는 굵은 띠·둥근 배지·대각선 워터마크를 정리했다.
- 교구: 앞면을 홀수 쪽에 두고 바로 다음 짝수 쪽은 머리말·쪽번호·워터마크·안내 문구도 없는 백지로 넣는다. 백지는 물리적 총쪽수와 뒤의 목차 범위에 포함한다. 표지가 한 쪽인 구형 출력 경로도 교구 앞에서 홀수 면을 맞춘다.
- 교구가 있는 책에서 두 쪽 모아 인쇄하면 앞면과 백지가 같은 종이 면에 놓인다. 해당 책은 한 장에 한 쪽으로 출력하고 이유를 안내한다. 교구가 없는 책은 기존 두 쪽 모아 인쇄를 유지한다.
- 유아 이야기 주머니는 지시문을 쪽 위에 한 번 표시하고, 큰 답칸이 필요한 이야기는 한 쪽 네 문항으로 배치했다. 그림 칸을 넓히고 글씨를 키웠으며 한국어 점수 이야기는 ‘이긴 팀 / 진 팀 / 모두 합쳐’ 세 줄에 답칸과 단위를 함께 정렬했다. 19 mm 답칸을 유지한다.
- 문항·정답·과정·속도·발송·회원 데이터는 바꾸지 않았다. 음성 작업 없음.

## 검증

최종 실행 결과는 함께 올리는 `checks.json` 참조. 재현 명령은 아래와 같다. 실제 프린터 출력과 아동 조작은 실행하지 않았다.

```sh
node number_magic/scripts/check-paper-tools-browser.js
node number_magic/scripts/check-worksheet-series.js
node number_magic/scripts/check-weekly-sheets.js C0 C1 C14 C17 C38 C60
node number_magic/scripts/check-c0-cognitive.js
node number_magic/scripts/check-tex-hygiene.js
node number_magic/scripts/check-pen-sheet-browser.js
node scripts/build-nm-delivery-runtime.cjs --check
```

- 모든 표지 74과정 × 3언어 = 222개: 제목/그림 영역 겹침·가로 넘침 없음. [실측](cover-titles.json)
- 대표 7묶음(C0·C1·C14·C38·C60, 영어/중국어 C14): 수정 전후 문항 636개와 정답 636개 HTML이 동일. A4 페이지 넘침 없음.
- 교구 15종 × 3언어 = 45조건: 크기·라벨·그림 넘침 없음. PC/휴대폰 갤러리 이전·다음 확인.
- 전체 교구 PDF: A4 30쪽, 홀수 앞면 15쪽·짝수 백지 15쪽. 15개 백지를 모두 래스터로 렌더해 RGB 전체가 255인지 확인했다. 주간 C1·C14 PDF의 물리적 4쪽도 백지이며 로컬 Noto Serif KR이 PDF에 실제 포함됨을 확인했다. [PDF 검사](pdf-checks.json)
- 자동 빈 쪽 검사는 `data-intentional-blank="cutout-reverse"`만 제외한다. 뜻하지 않은 빈 쪽 검사는 유지한다.

## 시각 확인

[초등 표지](C14-cover.png) · [고등 표지](C38-cover.png) · [개념 내지](C1-concept.png) · [유아 쓰기 배치](C0-story.png)

생성 PDF·전체 캡처는 작업본 `output/print-design-20261202/`에 있다. 실제 학생 기록·인증·문자 발송·Drive 업로드는 이번 작업에서 하지 않았다. 이전 교과 표현 검수에서 찾은 내용 오류 전체를 이번 조판 수정으로 해결했다고 보지 않는다.

코드·로컬 검사와 실제 웹 배포 확인은 구분하며, 운영 확인 결과는 최종 회신에 남긴다.
