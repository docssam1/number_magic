**2026-12-04 태블릿 필체와 x·× 판독 보강**

Mac Codex Sol. 기존 MNIST 모델을 공개 PenDigits와 UJI v2 필기 궤적으로 추가 학습했다. 숫자와 x 계열을 별도 범주로 판독한다. 펜·사진 양쪽에서 새 모델을 쓰며 사진은 이미지에서 숫자 영역을 먼저 추출한다. 짧게 끊은 7과 불분명한 9는 획 규칙도 적용한다. 확인해야 할 답은 이전처럼 확인을 거친다. 새 학습은 Mac에서 진행했으며 배포본은 단말에서 모델을 실행한다. 데이터와 사용자 사진은 저장소에 포함하지 않았다. 재학습 도구는 tools/pen-digits/prepare-variants.cjs, train-variants.py에 있다.

학습에 쓰지 않은 PenDigits .tes 3,498개, 정확 3,041→3,296, 오독 125→22, 확인 332→180. UJI v2 보류 필기 숫자 400개에서 357/14/29→377/4/19. 같은 UJI의 x·X 80개는 펜에서 모두 기호로 표시했고, 래스터 답칸 검사에서 69→77개를 기호로 분류했다. 보내주신 1707 답칸 여섯 배율 통과. 실제 태블릿 펜과 휴대폰 촬영은 미검사.

**2026-12-04 필기 7·x와 세로셈 채점**

Mac Codex. C5 5회 세로셈 868+839에서 짧은 획을 따로 쓴 7 두 개가 117017로 읽히는 문제를 재현하고 1707로 수정했다. 정답을 참조하지 않고 4·5·7의 분리된 획, 9의 위쪽 고리와 꼬리를 확인한다. 세로셈에서는 마지막 답 줄을 읽는다. 정수 답칸의 x·X·×, 판독 신뢰도 0.8 미만, 또는 정답과 다른 펜 입력은 사용자 확인을 거친다. 사진 판독도 7의 모양과 ×를 확인한다. 공개 저장소에는 학생 사진·원본 획·데이터셋을 넣지 않았다.

검사 check-handwritten-sevens (339건), check-pen-sheet-browser, check-photo-grade-browser, check-sheet-modes-browser 통과. 사진 답칸 6개 배율에서 1707, 45% 배율은 확인 필요. 실제 기기 촬영은 미검사.

단일 필기 판독 결과는 정답 비교 전 기준이다. 수치 순서는 정확한 판독 / 오독 / 확인 필요. 수정에 참고한 [UJI v2](https://archive.ics.uci.edu/dataset/177/uji+pen+characters+version+2) 숫자 1,200개는 1,096/74/30 → 1,094/33/73. x·X 240개는 펜에서 기호 239·낮은 신뢰도 1. 이미지로 바꿔 읽으면 기호 224·미검출 16. [PenDigits](https://archive.ics.uci.edu/dataset/81/pen-based+recognition+of+handwritten+digits) 원본 UNIPEN의 .tes 3,498개도 9 판독 개선에 참고했다. 별도로 검증한 .tra 7,494개는 6,645/653/196 → 6,645/255/594. 단일 숫자 판독과 실제 문항 채점 정확도는 구분해야 한다.

**2026-12-04 주간 학습지 펜 풀이·사진 채점·인쇄**

Mac Codex, frontend-design. 링크 학습지에서 두 손가락 또는 ±로 100~400% 확대, 배율을 눌러 화면 맞춤. 화면에 보이는 필기만 비트맵으로 유지. 펜·사진·인쇄 화면은 동시에 켜지지 않는다. 공통 열람 중 펜 사용 시 자동 회차 넘김 중단. 한 장에 한 쪽씩 인쇄하면 정수 채점 쪽에 사진 채점 QR과 기준점 네 개가 나온다. QR에는 이름·개인 발송 토큰·개인 계획 원본을 싣지 않는다. 편집기에서 별도로 만든 시험지와 두 쪽 모아찍기는 제외. 정답이 달라진 QR로는 채점하지 않는다.

로컬 검사 check-sheet-modes-browser, check-pen-sheet-browser, check-photo-grade-browser, check-print-image-readiness, check-personal-delivery-browser, check-program-safety-browser, check-worksheet-series 통과. 브라우저 모의 터치·회전·저장, 9판 인쇄 PDF의 QR 91개 판독 및 대표 9쪽 재진입 확인. C60 빈칸의 번호와 큰 글씨의 긴 제목 보완. 실제 태블릿 펜·종이·휴대폰 카메라는 미검사.

**2026-12-04 손으로 쓰는 답칸 너비**

Mac Codex / GPT-6.2 Sol, frontend-design. 과정 5 5회차의 최종 답칸·따라 풀기 중간칸과 공통 학습지 수식 답칸을 쓰는 값 길이에 따라 표시했다. 같은 글씨 크기에서 예시 화면 한 자리 46px, 세 자리 68px, 네 자리 80px. 화살표는 이어지는 식과 함께 줄을 바꾼다. 수식·정답·채점 대상 유지. 필기가 저장된 학습지는 이전 좌표 배치를 연다. 새 배치를 강제로 열려면 boxes=wide, 이전 인쇄물은 사진 채점 창의 이전 양식 링크 또는 boxes=original을 사용한다.

초·중등 251회차 20,886문항 식·정답·답지 일치, 브라우저 A4와 개념 지면 696조건 확인. 고등 전체 92회차 문항 대조 및 큰 글씨 지면 점검, 실제 재현된 잘림은 지면 조정. 사진·펜 모의 채점 및 C5 가변 너비·기존 필기 보존 브라우저 검사 통과. 실제 펜 및 출력은 미검사.

**2026-12-03 초등·중등 공통 학습지 자습 검수**

한국어 기본 편성 C1~C37을 78a2f3b62와 비교했다. scripts/audit-common-lessons.js를 BASELINE=78a2f3b62와 기본 설정으로 각각 실행해 JSONL을 비교할 수 있다. 251회차 1,487개 문제 묶음의 채점 문항 20,886개에서 식·답 값·그래프·단계별 채점 값이 같다. 점검·그리기를 제외한 예시 누락 13→0. 나머지를 묻는 답지 63개에 나머지 추가. 거리 문장과 중등 계수 순서 안내 수정. 페이지 분할과 일부 인쇄 코드는 달라진다.

대분수 받아내림, 소수 나눗셈, 몫의 0, 교차 곱셈의 자릿값을 명시하고 중등 176단계에 맞는 풀이를 보완했다. A4 기본·최대 글씨 696조건, 중등 657세트와 60개 수업 묶음, 공통 그림 10종, 발송 계산 7,960조건 통과. 전체 회차 검사는 예시 존재와 렌더링 검사이며 모든 유사 문항의 풀이 타당성을 증명하지 않는다. 실제 아동 사용성 검사·실물 출력·문자 발송은 하지 않았다.

> **2026-12-03 초·중등 연산 설명 지면** — Mac Codex, frontend-design·instructional-design·supabase. 한국어 초등 129단계에 자리별 표·점 묶음·분수 막대 등의 예시, 중등 51유형 219단계에 유형별 세 줄 풀이와 이유를 붙였다. MD64 양수 계수는 별도 예시. 기존 단계별 예제와 채점 문제는 유지한다. 일부 지면의 쪽 번호·배치는 달라진다.
>
> A4 기본/최대 696조건(check-worked-panels), 중등 657세트, 중등 묶음 60개 6,436문항과 두 화면 폭, 대표 9회 756문항·답 5f5d41859 대비 일치. 발송 런타임은 원본 해시 주석만 갱신. 발송 7,960조건, 버전 호환 355건 통과. 로컬 검증 기준이며 실물 인쇄·학생 기록 변경·실제 문자 발송·호스팅 이전은 하지 않았다.

> **2026-12-03 어드밴스 메뉴·마을 건물·숫자 친구 꾸미기** — 어드밴스 지도/메뉴는 곱셈·나눗셈, 단원은 독셈. imagegen으로 제작한 투명 래스터 모자 8종과 장식 8종, 6곳 건물 미리보기/구매/해제. 학생별 기존 코인과 보유/구매 기록을 공유하고 건물별 지정은 character.townDecor에 보존한다. 도착 지점은 다른 숫자 친구들이 비켜 다닌다. 소개의 마을·꾸미기·월별 계획·책상 화면은 3개 언어의 가상 학생 예시.
>
> Mac Codex Sol. 로컬 모의 검사에서 5개 건물 꾸미기 조건(연타·저장/그림 실패·재사용·재진입), 모자 448조건, 옷장 59종×4조건, 보상 62건, 발송 호환 355건 통과. 정규 진도·발송 계산·실제 잔액 변경 없음. Supabase 지침에 따라 원본 체크섬만 갱신된 main 2b9602971과 재빌드 결과 일치 확인. 메뉴만 바꾼 f300c8afa 배포는 체크섬 불일치로 중단. 운영 상태는 후속 Pages 배포로 확인. 실학생·실기기 미검증.

> **2026-12-03 마을·책상·로드맵·홍보·회원 관리** — Mac Codex Sol, 작업본 `codex/nm-cognitive-road-20261027`. frontend-design·copywriting 적용. 만화풍 지도와 3D 책상 유지. 마을 표지/바로가기와 회전 시 시점 보정, 책상·마을별 복귀, 월별 계획에서 정규 과정 위치로 왕복. 작은 폰은 책상 보조 설명을 생략한다. 승인·만료·학습 설정 검색과 문자 재확인. 명단에 보이는 것은 저장한 시작점이다. 광고 표지 4종과 실제 활동 26쪽을 교체·연결하고 3D 체험 마을과 학습용 그림 지도를 구분했다.
>
> 가상 데이터 로컬 검사 — 이동 128건, 마을 메뉴 21조건·출입 6조건·따라가기 4조건, 로드맵 18조건, 개인 계획 20건, 관리자 75건, 홍보 30조건·학습지 링크 24개, 진단·오프라인 목록 통과. 실회원 쓰기·문자 발송·유료 광고·권한 변경 없음. 실기기 조작·전환율 미측정. 운영 반영 여부는 배포 결과로 별도 확인.

> **2026-12-03 고등 공통 학습지 핵심 학습 — Mac Codex 6.2 Sol.** 고등 C38~73의 회차별 공통 화면은 핵심 학습부터 열리며 상단에서 전체 연습을 고른다. 핵심은 연습 유형마다 처음 배정된 수준의 예제·따라 풀기와 연습 최대 6문항을 싣는다. 같은 유형의 뒤 단계는 전체 연습에 있다. 개념 106개·과정 점검 문항 수를 유지하며 일차 분량은 실제 쪽과 문항 수로 표시한다. C60 1회 A4 기본 글씨 72쪽·150문항에서 43쪽·54문항으로 줄었다.
>
> 파일은 `ws.html`과 `app/exam.js` 및 캐시/검사. 공식 개인 배정·명시적 분량·기존 세션 링크·사진 채점 인쇄는 원래 분량을 쓴다. 핵심 36과정 92회차 4,076문항의 A4·목차·개념 순서·정답지 검사 통과. 전체 연습 10,736문항·정답·시드 이전판과 일치. 휴대폰/PC 분량 선택 및 3언어 확인. 검수 PDF는 로컬 `output/high-core/pdf`. 기존 수업 설계·교재 디자인 기준 적용. 실제 학습 소요 시간과 실물 출력 미측정. 작업 브랜치 `codex/nm-cognitive-road-20261027`.

> **2026-12-03 고등 학습지 한 권의 구성 재검수 — Mac Codex 6.2 Astra.** 이전 점검은 개념 단독 렌더와 앱 이동을 확인해 학습지에서 설명이 연습보다 뒤에 오는 오류를 놓쳤다. 정규 C38~73의 첫 해당 드릴 직전에 개념을 배치하고 예제마다 구할 것을 명시했다. 한국어 목차는 주제와 일차별 실제 쪽수·문항 수를 표시하며 화면 상단에서 개념/일차/정답지 이동 가능. 일차 배분은 연습 문제 없는 쪽당 2문항 상당의 읽기 부담을 가정한다. 학습 시간 실측치는 아니며 기존 기간·문항 수·순서·저장 키 유지. 구형 회차 링크 편성은 보존. 과정 46 정답 코드 줄바꿈, 48 정답 재분할 시 일부 소실, 72·73 긴 문제 간격 수정. 점근선 설명도 수정했다.
>
> 검사 `node number_magic/scripts/check-high-worksheet-order.js --baseline=698a43ca5`의 한국어 기본 글씨 전수 대조는 36과정·92수업·106개념(첫 연습 뒤 106→0), 연습 798묶음·10,736문항과 정답 동일. 개념 인쇄 318조건, 앱 112조건, 그래프 36조건, 고등 편성 92수업·구형 510조건, 휴대폰/PC의 목차 이동 확인. 실물 인쇄·학생 이해도·실제 학습 시간 미확인. 설계는 기존 instructional-design·교재 기준을 이어 적용. 작업 브랜치 codex/nm-cognitive-road-20261027, 검수 PDF는 로컬 output/high-sequence/pdf. 배포 여부는 운영 확인 후 별도 보고.

> **2026-12-03 고등 개념 106유닛·개념 우선 학습 보강 — Mac Codex.** 정의·원리·이유를 붙인 세 단계 예제·주의를 공용 `data/high-foundations.js`에 작성해 앱/학습지에 연결했다. 고등은 개념→기본 문제→핵심 점검으로 실제 이동 순서 수정. 318인쇄조건(자동축소0)·112앱조건·전후912문항/정답 동일·주간148·그래프36·기존기간/P0/언어/배포모델 검사 통과. 한국어 추가 설명이며 새 음성은 제작하지 않았다. 기존 생성기·진도 키·커리 기간·교구 백지 유지, 실회원/DB/문자/Drive 쓰기0. [상세 검수](docs/high-foundation-review-20261203.md). 실학생 이해도·실물 출력 미확인. 코드/로컬 검증과 운영 반영 상태는 별도로 기록. 모델 변경·새 에이전트 없음.

> **2026-12-03 간격·양방향 분수 변환 보강 — Mac Codex.** FR2가 설명 예시 한 방향만 뽑던 흐름을 고쳐, 같은 막대로 대분수→가분수와 가분수→대분수를 모두 설명한 뒤 연습하게 했다. 기존 예제 추출/채점 문항·정답·시드 유지. 그림 노트의 제목·본문·그림·답칸 간격과 H-01 곱 표 열 정렬을 수정했다. C-21 같은 전체의 부분 크기 비교 그림 추가. 변환18조건·개념18조건·실제10조건840문항/정답 전후 동일·시리즈12/모델444·펜/언어/strict개념 검사 통과. [후속 검수](docs/editorial-review-20261202/SPACING-20261203.md). 실학생/DB/문자/음성/Drive 쓰기 없음. 실물 출력·아동 이해도 미확인; 운영 상태는 최종 회신과 별도 검증 기록으로 구분.

> **2026-12-02 개념·문장 검수 E01–E10 수정 — Mac Codex.** 소수 받아올림·분모/분자 정의·tan90° 조건, 선수 제곱근 팁, 세로 분수 표기, 자체 설명 라벨, 실제 분수 모형과 예제→확인문항 흐름, 이미 배운 소인수분해 안내·닫힌 그래프 점을 수정했다. H-01 세 걸음 풀이와 영어 문장제 여백도 정정. 실제 14조건 문항/정답 각1258개 전후 동일·18개념/3언어·교구45·시리즈12/모델444·대표PDF84쪽 A4·펜채점·유닛언어·주간/C0/수식/레벨검사 통과. [항목별 근거](docs/editorial-review-20261202/RESOLUTION.md). 과정 순서·기간·표지 원화·폰트 유지. 실회원/문자/DB/Drive/음성 쓰기0, 실물 프린터·아동 이해도 미실행. 코드/로컬검증과 운영 배포는 별도 기록.

> **2026-11-09 다른 차시도 그림으로 — 누르기·끌기 (Claude, main 반영).** 원장 「다른 차시도 같은 방식으로 바꾸는데 상황에 따라 터치나 드레그가 되도록」. 옮기기·걷기·뛰기처럼 **움직이는 동작은 끌기**, 자리·줄을 **고르는 동작은 누르기**, 짧게 누르기는 어디서나 한 번(손이 서툰 아이용). 단추는 그대로 남겨 키보드·입체 화면 없는 기기도 같다.

> **2026-12-02 표지·내지 조판 및 교구 백지 뒷면 — Mac Codex.** 승인된 과정 그림·캐릭터는 보존하고 표지의 번호·제목·그림 배치, 로컬 Noto Serif KR 본문/Pretendard 메타정보, 얇은 선·목차·워터마크를 정리했다. 교구는 홀수 쪽 앞면+무표기 백지 뒷면, 물리 총쪽수/목차 포함. 교구 포함 책은 1-up, 다른 책 2-up 유지. 유아 이야기 주머니는 지시문을 쪽 위 한 번으로 모으고 4문항/쪽·그림 칸 확대·한국어 점수 세 줄 배치로 19mm 답칸 유지. 교구15×3=45·시리즈12/모델444·표지222·주간12·C0전19회/1140문항·수식1033레벨·펜 채점 통과. 대표7묶음636문항/정답 HTML 동일, 실제 A430쪽에서15개 백지를 전부 순백색 래스터로 검증. [검수 근거](docs/print-design-review-20261202/README.md). 실제 프린터·아동 조작 미실행. 내용 표현 검수의 기존 오류 전체를 해결했다는 뜻은 아니다. 음성·회원·문자·DB·Drive 쓰기 없음. 코드/로컬검수 완료, 웹 배포 확인은 최종 회신과 별도 기록으로 구분한다. 보호된 Claude 문서 보존.

> - N-07 개구리(`app/hop-lesson.js`): 개구리를 잡고 끌면 눈금을 넘을 때마다 한 칸 뛴 것으로 센다. 갈 수 있는 쪽(첫 주사위는 앞, 둘째는 기호 방향)으로만 따라오고, **주사위 하나가 끝나면 멈춘다**(손을 떼고 둘째 주사위를 새로 끈다). 다음 설 눈금에 깜빡이는 동그라미. 그림을 누르면 예전처럼 한 칸. 개구리 `<image>` 는 브라우저 그림 끌기가 가로채 pointercancel 이 나서 막았다(draggable=false·preventDefault). 무대는 `touch-action:pan-y`(세로 스크롤은 그대로).
> - M-01 0이 되는 한 쌍·(보관)10 채우기(`app/living-lesson.js`): 붉은 막대를 검은 막대 위로 끌어 놓으면 한 쌍, 노란 조각을 판 위로 끌면 들어간다. 놓을 곳은 손가락 아래로 광선을 쏴서 정한다(끄는 높이와 막대 높이가 달라 위치로 재면 빗나갔다). 맞지 않는 곳에 놓으면 제자리.
> - M-02 수직선 걷기(`app/journey-stage.js`): 출발 — 수직선 눈금을 누른다(틀린 눈금은 도움말). 걷기 — 사람을 끌면 넘은 눈금만큼 걷고(`step` 에 숫자 n, 남은 칸까지만), 반대로 끌면 안 걷고, 화면을 누르면 한 칸. 보는 쪽·걷는 쪽·칸 수는 생각을 고르는 단계라 단추 그대로.
> - T-DV4 배수 만나기: 줄(A·B)을 누르면 그 수만큼 한 번 더, 두 줄이 같이 선 점을 누르면 「처음 만남」. 나누기 후보 고르기는 단추 그대로.
> - 안내 한 줄(`pictureHint`)은 입체 화면에서만. 검사: 새 `scripts/check-hop-drag-browser.js`(마우스·터치·− 회차) · `scripts/check-journey-touch-browser.js`(M-02·T-DV4 마우스·터치) · `check-living-lessons.js --browser` 에 M-01 끌기 추가(그 검사는 첫 화면 바뀐 뒤 들어가지 못하던 것을 preview-fixture 로 고쳤다).

> **2026-11-09 마법 노트: 끌어다 놓기 — Claude, main 반영.** 원장 「드래그로 하자」. `app/journey-stage.js`: 오른쪽 조각을 눌러 끌면 들려서 손가락을 따라오고, 왼쪽 판(10칸 둘레) 위에 놓으면 그 조각이 빈칸으로 들어간다(`pick`). 다른 곳에 놓으면 제자리로 미끄러져 돌아간다. 짧게 누르기만 해도 들어간다(손이 서툰 아이용). 끄는 동안 화면이 스크롤되지 않게 이 단계에서만 캔버스 `touch-action:none`. 마우스·터치(CDP) 끌기 모두 확인: 밖에 놓기 → 안 움직임, 두 번 끌기 → 8+2+5·10 묶음 단계. 검사용으로 inspect 의 조각마다 화면 위치 `screen:[x,y]`(캔버스 비율). 안내 「오른쪽 조각을 끌어서 왼쪽 빈칸에 놓아 봐!」.

> **2026-11-09 마법 노트: 조각을 누르면 바로 빈칸으로(게임처럼) — Claude, main 반영.** 원장 「직접 버튼을 클릭하여 옮기는거 아니야? 게임처럼?」. 입체 화면에서 오른쪽 조각을 누르면 그 조각 하나가 날아가 왼쪽 빈칸에 들어간다 — 데이터에 새 동작 `pick`(`data/activity-journeys.js`, 고르기+옮기기를 한 번에 → 「되돌리기」도 한 번에 되돌린다). 「빈칸으로 옮기기」 단추는 키보드로 조각을 골랐을 때만 나온다. 입체 화면이 없으면 예전처럼 조각 단추로 고르고 옮긴다. 컨트롤러에 검사용 `pick(id)`. 데이터 모듈 import 에도 ?v 꼬리표를 붙였다(전에는 없어서 폰이 옛 모듈을 쥐고 있을 수 있었음).

> **2026-11-09 마법 노트(조작 연습) 낯선 화면 정리 — Claude, 로컬 검증·main 반영.** 원장 「NA01 같은 단추 낯설어, 그림의 조각을 눌러 옮겨 보세요 · 도구는 왜 있어 · "도와주세요" · 비채점 모드가 뭐야」. `app/activity-journey.js`(A-02·M-02·T-DV4): ①입체 화면에서는 그림 속 조각을 눌러 고른다(원래 되던 기능) — 안내 「그림에서 오른쪽 조각을 눌러 골라 봐.」, 단추 「빈칸으로 옮기기 (N개)」. 조각 id(NA01·R03) 단추는 보이지 않게 흐름 밖에 두고 키보드로 갈 때만 조작 칸 위에 떠서 보인다(「오른쪽 조각 1…」, 나타나도 아래 단추가 안 움직임 — 움직이면 클릭이 빗나가는 사고가 있었다). 그림을 눌러 고른 뒤 포커스를 숨은 조각 단추로 보내지 않는다. 입체 화면이 없으면 조각 단추가 늘 보인다. ②「도구」 접기 메뉴 삭제 → 「도와주세요」「처음부터 다시」를 바로, 「저장 다시 하기」는 저장이 안 됐을 때만. 단추는 한 줄 셋씩 줄바꿈(여섯 개가 한 줄이면 폰에서 세로로 찌그러져 화면 밖으로 밀렸다). ③「비채점 조작 연습」(점수·코인에 안 들어가는 연습이라는 뜻) → 「틀려도 괜찮아, 마음껏 해 봐」, 「조작 상태를 저장했어요」 → 「여기까지 기억해 둘게요」, 「원래 조각/옮기는 조각」 → 「처음부터 있던 조각/옮길 수 있는 조각」. 검사: check-journey-browser 통과, check-journey-viewport 는 「조각이 들리는지 130ms 시점 측정」만 실패 — 바꾸기 전 main 에서도 똑같이 실패.

> **2026-11-08 살아 있는 마을 지도(동물의 숲 느낌) — Claude, 로컬 검증 완료·작업 브랜치 반영(main 미병합).** 원장 「더 실감 나는 게임 그래픽 만들자 … 2d느낌의 3d … 동물의 숲 같이」. **10-25 「기본 마을에 WebGL 을 섞지 않는다」 결정을 원장이 이번에 바꿨다**(사람·기호 캐릭터는 여전히 2D, 땅·건물만 3D). `app/town-live.js` 가 #townWorld 맨 아래 캔버스에 고정 시점 장면을 그린다 — 만화풍 3단 명암, 멀리 휘어 넘어가는 둥근 지평선, 층층 절벽, 청록 물·밀려왔다 빠지는 물가 거품·퍼지는 물결 띠·물비늘, 풍차 날개·물레방아·필름 릴·책 위 별·보트·구름·나무 흔들림. 장소 발밑은 TOWN_SPOTS·TOWN_GATES 화면 % 에서 광선으로 정해 이름표·누르는 자리·걷기 좌표는 그대로다(SPOT 표를 바꾸면 main.js 와 함께). `assets/map.jpg` = 같은 장면 정지 그림(WebGL 없음·`?live=0`·로딩 중 첫 화면), 옛 그림은 `assets/map-painted-20261025.jpg`. 모델: Polyfork 무료 로우폴리 GLB 26개(CC BY 4.0, `assets/town3d/models`, 출처 줄 `assets/town3d/CREDITS.json`·`credits.html`, 마을 메뉴 「더 보기 → 지도 그림 출처」). **.mjs 원본은 재배포 금지라 저장소에 두지 않는다**; 색 바꾸기(버섯·천막·풍차)는 공개 presets 로 정점 색을 다시 칠한다(Color.sub 는 0 에서 잘려서 쓰면 안 됨 — 한 번 겪음). 나무·덤불·돌·극장·펼친 책·「1+2=3」 정원(글꼴 helvetiker 에서 5글자만 뽑음, `assets/town3d/digits.typeface.json`)은 직접 그림. 성능: 그림자 한 번 굽기, 나무 인스턴스 묶음, 초당 30장, 화면에 보이는 크기만큼 해상도, 느리면 해상도↓ 뒤 정지, 움직임 줄이기면 한 장, 탭 숨기면 멈춤, 화면 나가면 dispose. three.js 는 world-explorer/vendor r184, 추가 모듈은 `vendor/three-addons`(경로 고쳐 복사). 오프라인 목록에 .glb·world-explorer three 추가. 검사 `scripts/check-town-live-browser.js`(PC·폰·정지·끄기 4경우 통과). 기존 check-illustrated-town·town-menu·town-follow 통과. check-town-navigation(옛 3D 타이틀 버튼 대기)·check-cosmetics-town(#charChipBtn) 은 바꾸기 전 코드에서도 실패, check-pwa 는 바꾸기 전에도 3번 중 1번 흔들림(오프라인 첫 진입 중 스크립트 ERR_ABORTED). 시안·영상·과정은 `docs/town-map-lowpoly-20261108/`.

> **2026-11-06 교구12종 운영 확인 완료.** main `d3d7f3274` 포함 [Pages42138926046](https://github.com/docssam1/lete-on/actions/runs/42138926046) 성공. 운영 교구목록HTTP200·9파일(코드/화면/PDF) 바이트 동일·실제34조건(12종×PC/모바일,언어,6과정연결) 오류0·외부쓰기0. 아래 대기/실패 상태를 이 기록으로 대체. [운영 근거](docs/paper-tools-review-20261106/full-review/live-verification.json). 로컬36조건·실제42장·354문항/정답/쪽수동일·A4PDF12쪽 근거 유지. 실제종이출력/아동조작 미실행.

> **2026-11-06 교구 원격/운영 상태 구분.** 교구12종·PDF는 main `34a8643a1` 반영, 로컬 검수 완료. Pages42136851442 실패(동기화시간초과/재시도취소), 후속42138926046 진행 중이며 09:46 KST 운영 갤러리HTTP404. 운영 반영 완료 주장 금지. 로컬8771 첫 교구 인앱창 열림. [정확한 상태와 후속](docs/paper-tools-review-20261106/full-review/deployment-status.json). 공용 배포 크기 약1.087GB 추정은 원인 확정 아님; 원본/다른프로그램 운영자산 삭제0.

> **2026-11-06 종이 교구12종 전체 재검 — Mac Codex / GPT-6.1 Sol.** 12종을 처음부터 직접 보고 완성 예시·단위·절단선·서체/그림을 정리했다. 모서리 표시자·음수/연산 카드·대수 두 변/넓이·단위원 자 길이·펜토미노 실물조각/해답 형상까지 수정. 예전 과정번호 범위를 현행 명시 목록으로 바꾸고 C4배열/C16소수/C17약수배열/C62~65단위원으로 연결. 중고등 압축학습지의 교구지면 생략정책 유지. paper-tools.html에서1~12이전/다음·전체PDF·인쇄, ws.html?tool은 같은 렌더러를 쓰며 회원/진도와 독립. 12×3=36, 갤러리2화면×12, 실제주간42장, 대표7과정354문항/정답/쪽수 동일. PDF12쪽A4·전부렌더/시각확인, 실제종이출력/아동조작 미실행. [근거·원본PDF](docs/paper-tools-review-20261106/full-review/README.md). 웹배포 후속 기록 참조. API/문자/메일/학생기록/Drive쓰기0, 모델전환/새agent0, 보호된 Claude 문서 보존.

> **2026-11-06 종이 교구 후속 — Mac Codex / GPT-6.1 Sol.** 10칸 수판과 십막대 구분, 수판/수 조각/수 모형 확대, 승인 PNG 캐릭터·자르는 선·놀이 안내 정리. 펜토미노 마지막 줄 잘림·분수 슬래시/겹침·종이 저울 안내도 수정. 교구12종×3언어36조건, 실제 주간14장, 수정전후 C1/C3/C13/C26의204문항·정답/쪽수 동일 확인. 대표4종 A4 각1쪽 PDF·캡처 확인, 실제종이출력/아동 조작 미실행. 원장 문자도착·휴대폰 링크 열림 확인 회신을 수신 근거에 반영했으며 재발송0. [변경·실측·검사](docs/paper-tools-review-20261106/README.md). 운영 main dfc81ba45 포함 Pages42120442716 성공, 7파일 바이트 일치·실제5조건 오류0/교구 제목 메뉴가림0 확인. [운영 근거](docs/paper-tools-review-20261106/live-verification.json). 새 agent/모델 전환/음성/학생·DB 쓰기/Drive 업로드 없음. 보호된 미추적 Claude 문서 보존.

> **2026-11-06 보안·실사용 후속 배포/출력 확인.** 관리자 안내 수정 main `11fce8f933e9e4e734d6f10c390369c2ce7ac004`은 첫 런 취소 뒤 포함 커밋9af2a6beb의 [Pages42115126582](https://github.com/docssam1/lete-on/actions/runs/42115126582)에서 성공. 운영 admin.html/admin.js 2/2 바이트 일치. 실제 LMS 정확히1건 사업자 성공1·실패0, 원장 11/06 회신으로 휴대폰 문자 도착·링크 열림 확인 완료. 같은 링크 A4·60문항·24쪽 native PDF를 폴더 메뉴로 저장 완료: 로컬 output/pdf/nm-acceptance-20261106-C1-r1.pdf 및 Downloads 사본. 24쪽 전부 렌더·빈쪽0·본문23쪽 텍스트/표지이미지·브라우저머리말0 검증. 실제 종이 출력 미실행. 아래 ‘PDF저장 중단’ 기록은 이 기록으로 대체. Free 유지이므로 유출PW WARN은 남고 최근로그인변경보호ON·최소8은 저장 확인. [최신 근거](docs/service-readiness-20261103/security-acceptance-20261106.json). PDF·실제 공유토큰·인증정보를 공개 저장소에 넣지 않는다. 문자 재발송 금지. 모델 Sol 유지.

> **2026-11-06 무료 보안·실사용 후속 점검 — Mac Codex / GPT-6.1 Sol.** 원장 Free 유지·기존 계정 사용 결정. Secure password change ON, 최소6→8 저장 후 재열기 확인. 유출차단은 Pro 전용이라 WARN 유지(해소 주장 금지). 실제메일1 INBOX·원장OTP/새PW직접저장·전화동의/30일체험·학생연결 확인. 검수계정 C1/1·속도/양1·주1·11/06시작 저장(학년 임의입력·진단답 변경 없음). 문자LMS정확히1건, 사업자HTTP200/result1/성공1실패0·reconcile true. 실제 휴대폰 수신/링크는 원장 답 대기. 같은 링크 C1/1·60문항·A424쪽 PDF 생성/미리보기 확인, 사용자 Preview 조작으로 파일저장 중단; 실제종이출력 미실행. 관리자 미리보기 settings_required 오안내/미저장 기본값 표시 수정, 브라우저64검증·회원46 통과. [상태·한계·추가로그](docs/service-readiness-20261103/README.md), UI 원격 반영은 후속 배포 기록 참조. 실제공유토큰/인증정보는 공개 기록 금지. 다음: 사용자 문자/링크 확인과 PDF/종이 필요 범위 확인, 수정 코드 배포·운영 대조 후 최종 결과 갱신. 음성/유료전환/다른학생 변경 없음. 보호된 미추적 Claude 문서 보존.

> **2026-11-06 최종 감사 배포 확인 완료.** 실행 main `ebedd9065a6c2a2b207bebd40efd081d7c283372`, [Pages 42107737361](https://github.com/docssam1/lete-on/actions/runs/42107737361) 성공. 운영24파일 바이트 일치, 로그인·C17추천/초5월별계획·C0/C4/C60 학습지5조건 HTTP200/JS·수식오류0. 배포후 회원v8/발송v26 ACTIVE 재확인. 실제메일·문자·학생기록쓰기0. 이전187 최신187/187 및 서버46+9/DB4440 통과는 아래 기록·원본로그 참조. 실제 보호자 가입→문자수신→인쇄 1회와 기존 공용Auth 보안WARN은 남은 확인 사항. [최종 보고](docs/service-readiness-20261103/README.md), [운영 증거](docs/service-readiness-20261103/release-verification-20261106.json). 모델은 Sol 유지. 이 줄은 실행 배포 이후 문서 기록이다.

> **2026-11-06 정식 서비스 최종 재검 — Mac Codex / GPT-6.1 Sol.** 기존 고유187검사 전체 실행과 수정 영향 재검으로 최신187/187 통과(첫 실패 로그 보존, 과거3D2검사는 승인된2D검사 대체). 그림 풀이·인쇄 분수칸/C4겹침·유아영문답칸·조사·학년별 진단출발점·고등완료예상 반올림·소개책/다국어 조작을 수정했다. 승인 아트 보존. 실제편성2390장, 주간148, 진단510,398회차 strict조사/조판0. 일차배분19/답배열3 경고는 남음. 회원v8 ACTIVE, 발송v26 ACTIVE·원격3파일 일치, 서버46+9/DB4440 통과. 실제메일·문자·학생기록쓰기0. 제한 운영 가능한 기술 상태이며 전면 개방 최종 확인은 실제 보호자 가입→문자수신→링크/인쇄 실사용 1회가 남음. 공용Auth 유출비밀번호차단 비활성 WARN1은 기존 상태. [최종 결과·증거·한계](docs/service-readiness-20261103/README.md), 웹 배포는 후속 확인 기록 참조. 모델 전환·새agent·음성 제작·Drive 업로드 없음. 보호된 Claude 미추적 문서 보존.

> **2026-10-26 어드밴스·중3 교과 순서 정리 — Mac Codex / GPT-6.1 Sol, 로컬 검증 완료·원격 반영 대기.** 어드밴스는 창의수연 중급 C-유닛 8단계를 먼저 보이고, 앱 제작 B-유닛 구구 기초 9단계는 뒤의 선택 복습으로 분리했다. 기존 B/C 유닛 ID·진도 데이터는 유지하며 진행 막대는 본 과정 35개만 센다. 중3 C35~C37 정규 수업은 2022 개정 성취기준의 근호 계산→곱셈공식·인수분해→이차방정식→이차함수 그래프→산포도·상자그림·산점도 순서로 조정했다. 3-1A/B 사설 교재 4쪽의 큰 단원 순서도 별도로 대조했으며 그 원문은 저장소에 싣지 않았다. 정규 C36에 끼워졌던 고등 세제곱 인수분해 24문항은 제거하고, 중3 선택 심화의 삼차식 확장은 보존했다. 정규 74과정·551소스 회차, 중등 학년당 20묶음/기본 10주, 기존 식별자 유지. 브라우저 검사: 어드밴스 390px 본 과정 첫 유닛 C-01·복습 첫 유닛 B-01·진도 0/35, 이동 경로 92개 통과; 중3 인쇄 20묶음/1462문항 넘침0, C35~37 주간 6장 통과. C18의 기존 마법 노트 8px 넘침은 C-22에만 여백을 조정해 2장 통과. 생성 알림 런타임은 코드와 일치하도록 재생성. 전체 148장 최초 검사에서 유일하게 C18 1장이 실패했고 이를 수정한 뒤 C18만 재검증했다. 중등 개념 언어 검사(en 유지)와 WP11 표기 검사는 이번 변경 범위 밖의 실패가 남아 있다. DB·실문자·학생 데이터·음성·Drive 쓰기 없음. 보호된 미추적 Claude 문서는 열거나 수정하지 않았다.

> **2026-10-26 과정 17·60 학습지 후속 수정 — 운영 반영 확인.** main `189d18f68e67a5f0f85f315fc75649fee5176f08`, [Pages 40293732524](https://github.com/docssam1/lete-on/actions/runs/40293732524) 성공. 운영 ws/dv/wp/exam/threads/courses 6파일이 검수본과 바이트 일치하고 C17 8·9회차 및 C60 1회차를 공개 사이트에서 다시 열어 수식 오류0을 확인했다. C17 7회차의 최소 소인수 반복을 실제 소인수분해로 바꾸고, 소수 예시(2·3·5·7, 1·12 반례)를 개념에 넣었다. C17 적용 문장제는 약수·배수 문제로 교체하고 첫 쪽은 두 문항만 배치해 풀이칸을 확보했다. C17 9회차 7·11 배수 판별은 중간 계산 뒤 배수 여부까지 답하게 하고 긍정/부정 문제를 고르게 생성한다. C60의 지수·로그 개념에는 실제 함수 그래프와 점근선을 추가하고 수식·본문 간격 및 세로 분수 표현을 수정했다. 로컬 검사: C60 66쪽/그래프4/넘침0/원시 분수표기0/KaTeX오류0, C17 7·8·9회차 문항·답 수 일치 및 넘침0, C17·C60 주간 학습지 4/4 A4 적합, 학습량 5단계 85장 통과, 생성 문항 7·11 각각 1000개와 문장제 1000개 정답 검산 통과, 배포 사전 검사 통과. 최초 Pages 40293184669는 새 파일 버전 표기를 검사기가 처리하지 못해 실패했고, 검사·유형 통계·배포용 생성 파일을 고쳐 위 런에서 성공했다. `check-answerable`의 MD87L1 기존 입력 문제와 `check-worksheet-series`의 C0 기존 기준값 불일치는 이 변경 범위 밖으로 별도 기록한다.

> **2026-10-26 Astra 확인 오류 수정 — 운영 반영 완료.** 실행 main `b13ff01d577d7cc3c2f9d93226b46720cef8dec3`, [Pages 40280290673](https://github.com/docssam1/lete-on/actions/runs/40280290673) 성공. 1차 구현 `4f52b372` 이후 화면 밖 lazy 캐릭터가 자동 인쇄를 막는 문제까지 수정했다. 운영 25파일 SHA-256 일치, 유아·고등·미적분·이전/새 링크 8조건에서 문항/답·수식·그림·A4 검수 통과. 운영 C73 자동 인쇄 1회·대기/깨진 그림 0. 알림 함수 v22와 DB 새발급 버전 적용, 합성 helper 6조건 및 기존 권한/인증 설정 보존 확인. 중등 60묶음 4,208문항·1,960쪽과 미적분 20수업 검사 통과. Mac Codex 총괄 + GPT-6-astra 3명 구현/독립검수. 삽화는 승인 PNG 재사용. [대조 보고 §13~14](docs/argon-opus-검수대조-수정결과-20261026.md) 참조. 일부 과목 분량 평준화·심화 유형·휴대폰 읽기 개선은 남아 있으며 전체 무오류 선언이 아니다. 학생/토큰/진도행 변경·실발송·음성·Drive 수정 없음.

> **2026-10-26 Astra 설계 재검증·업그레이드안 — 문서 작성, 실행 코드 변경 없음.** 원장 요청으로 GPT-6 Astra 교육과정/배부·평가 독립 검수 2개 진행. [기존 대조 보고 §12](docs/argon-opus-검수대조-수정결과-20261026.md#12-astra-독립-설계-재검증과-업그레이드안)에 확정 오류·오탐·5개 구현 묶음·통과 기준 기록. 선수 이전 적용, 선언 핀 미배부(C73 거리 적분), 목표/실제 활동 차이, MD87 숫자 확인과 그림 수행 혼동, parseFloat 일부 문자열 채점, 분량·심화 차별성·발급 버전 보강이 남음. C1 공통 설명의 세 자리 예시 및 C0 19회 무그림 지시/중복 따라풀기도 재현. 12546/7720/3269 검사의 한계와 실제 5수업 378문항 화면·인쇄 표본 구분. PDF 최초 큰 파일은 검수 출력 준비 조건 영향이며 기존 인쇄 배경 제외 코드가 있어 새 수정 대상으로 삼지 않음. C0 19×60/3일, 중등 기본2.5/선택4개월, 고등 과목3개월, 기존 ID·진도·승인 아트 유지. 다음은 §12-5 A→B→C→D→E; 앞 4차 수정은 아래 기록대로 운영 반영 완료. 이번에 DB/문자/Drive 쓰기·배포 없음. 증거는 대화 시각화 폴더 `nm-astra-design-review-20261026/`.

> **2026-10-26 fourth batch RELEASE VERIFIED:** main c325f4a4a0f5ec75cd976adc5d426cab13abfca2, Pages40270990819 success. Live6 files byte-identical and6 rendered C14/C62 lessons passed. Local final regression12546,22 print/text rounds strict0,10 weekly sheets,tex hygiene1005 levels×60 passed. Canonical report10-1 records release; section11 is the remaining work, not completed. Release record is a local handoff commit after deployment; no further runtime edits. No model switch.

> **2026-10-26 fourth review batch (local verified):** Normalize mixed/radical answer notation in keys and completed examples; keep problem/answer arrays/seeds intact. Regression12546,22 actual print conditions,22 text exports strict0 and10 weekly sheets passed. Combined398 strict0 uses prior unaffected exports. Third batch main5a753a4c / Pages40270499090 live verified8 files,C1 six rounds andC13 four rounds (fresh-browser retry after30s preparation timeout). See reconciliation report9-1/10/11. Pending: publish fourth batch; prerequisite/application ordering (actual C30/C35/C36/C37 evidence collected), remaining range/decimal input, load balance, curriculum additions. No model switch.

> **2026-10-26 third review batch (local verified):** Fixed NS3/NS4 level targets and target-changing automatic ramps outside C0; show the actual NS3 equation with its picture; remove WP3 teacher classification from answer notes. Regression12522, amount110, placement2800, C0 raw3000 and WP3 raw3000 parity passed. Re-rendered45 affected rounds, C0 all19 byte-identical; combined398 strict text checks pass. Actual print26 rounds passed (C13 retry after timeout). Second batch main6e2f8518 / Pages40269443459 is live:13 exact files and18 rendered conditions verified. See reconciliation report sections8-1/9. Pending: publish third batch, then prerequisite ordering, load balance and curriculum/extension additions. No model switch.

> **2026-10-26 second review batch (local verified):** Scaffolding fixes preserve answers and random-state positions in 10,000 samples. Regression assertions=7134, typed input levels=32, amount sheets=490, actual print conditions=110; all passed. Re-rendered all 398 rounds; strict text checks pass and C0 text is byte-identical in all 19 rounds. See review reconciliation report section 8. Pending: release this batch, then remaining P1 formatting/teacher labels, P3 prerequisites, and D2/D3/D7 curriculum additions. No model switch.

> **2026-10-26 release verified:** Core review fixes are on main d3f0f60a, followed by navigation mutation-test fix f1a14cda. Pages run 40267189809 succeeded. Live verification: 10 exact files and 16 rendered worksheet conditions passed. See the review reconciliation report section 7. Remaining work is unchanged; the next step is P1 student scaffolding. Model remains Sol.

> **2026-10-26 아르곤·오퍼스 대조 1차 수정 — Mac Codex / GPT-6.1 Sol, 로컬 검증 완료.** [수정·D1~D7·남은 작업](docs/argon-opus-검수대조-수정결과-20261026.md). 그림 정답/수직선 답칸·필수 발문·로그 진수 조건·중근/통분/음수 밑/분수 중간 등식/적분 끝값·학생 쪽 정답 노출·제목/수식/조사/내부 코드·개념 설명·단계 점검 시점·점검 출제 레벨14건·쪽 단위 일차 배분 수정. 398회차 생성 실패0·조사/조판 strict0, 주간148/148·C67추가2장·C70실제5수업·3328독립검증·275배수학습지·2800진단계획·1500두뇌로·서버7720대조 통과. 정규74과정551세션의 수·비점검 편성·기간·시드 보존. 하루 경고130→19(9건 C0 승인 배분), 오름차순331→4는 남은 경고로 기록. **전체 완료 아님:** 따라풀기 잔여 누출/답꼴/지시문→선수/기본·확장 핀→수업 부담 평준화→누락·심화·과정 연산 문장제 순. 모델 전환·새agent·실제 DB/서버 배포/발송/음성/Drive 쓰기0. 보호된 미추적 Claude 문서 보존. 원격·운영 반영은 후속 기록 전까지 미완료.

> **2026-10-26 C0 큰 답칸 추가 개정 — Mac Codex.** 원장 “더 빈칸이나 이런 게 커야지, 여백이 많으니 키울 수 있잖아” 반영. 숫자 답칸12×9.5→22×18mm, 작은 이야기/규칙/기차 빈칸 최소16×16mm, 가르기 원 약16.8mm·그림 접시 높이24mm. 무당벌레는 수 모형 왼쪽/52mm 날개 그림 오른쪽으로 배치, 순서 여섯칸·기차·양초·격자는1열로 넓힘. 채점714개 쓰기 공간 실측(숫자372개),19회1140문항/정답·A4넘침0·19×60/3일 유지. 큰글씨L/XL/영중문8대표조건 넘침0,95학습량조건·1248풀이예시·Pages모델6검사 통과. 조사의 숫자 접미사 오인도 방지(3가지를/2과정/4이상 보존). 471쪽 합본으로 갱신: [Drive 같은 개정본 링크](https://drive.google.com/file/d/1Rvtfp-zludbvOI5WaGlnnUo5rDi8l0sG/view),19개회차PDF·텍스트/CSV/ZIP 동일ID로 갱신. 로컬 이전448쪽은 보존. 상세는 아래 C0 검수결과 문서 마지막 절, 근거 대화 시각화 `nm-c0-writing-space-20261026/`. 문항수·수학정답·학생기록·C1이후 편성·서버/음성/발송 변경0. 새생성API/새agent0. 운영 반영/Drive 최종 체크섬은 같은 근거 폴더 release 기록 참조.

> **2026-10-26 C0 인지 순서 개정 — Mac Codex, main·운영 사이트 반영 확인.** 원장 “19” 확인으로 N-11 「식과 숫자 카드」를19회차로 이동. 레이아웃/폰트 개선도 승인 반영. A1~5·B6~8·C9~12·D13~16·E17~19, 원본15유닛 보존,19회×60문항×3일. 앞18회 연산기호0·C0세로셈/10원뛰어세기 제외, 일차 최대24. C0 전용 생성/인쇄 프로필로 조사·평면그림·예시·단위를 수정하고 그리기칸/폰트 확대. 4224표본·실제19회1140문항,95배수학습지·2800진단계획·1248풀이예시 통과. C1~C73데이터73개와 비유아이해편84조건 동일. 전과정148장 중146 통과, C31 k2(+5px)/C49 k1(정답8칸) 기존2실패는 HEAD원본에서도 재현해 미수정. **전과정 무오류로 보고하지 않음.** [상세 배치/12건/검사표](docs/c0-인지순서-개정-검수결과-20261026.md), [개정PDF/텍스트 폴더](https://drive.google.com/drive/folders/1GY6-i57OmRDP0Fo6qyopegGWz4LGh_8h), [448쪽합본](https://drive.google.com/file/d/1Rvtfp-zludbvOI5WaGlnnUo5rDi8l0sG/view). 이전406쪽 파일은 수정전기준본으로 보존. DB/Edge배포·실제학생진도기록변환·발송·음성 변경0. 기존 교재디자인/PDF/Drive 스킬, 새agent0. runtime main `07d4dd50d328028240fea95132945f1c776fdbdc`. 운영 ws/engine/c0-cognitive/app/c0-paper/app/exam 4파일 바이트 일치, 1·19회 실제60문항/60정답·3일 및 미리보기r19 확인. Drive25파일(주요23파일크기 일치), 합본91,278,318바이트 재다운로드 SHA256 `9656c68aba3fba2ac878d47db35d1d6817401dcbeaa0489f04f9db17531c29f8` 일치. 처음 Pages40218989205는 다른 프로젝트 main 병합 후속런40219101164에 의해 취소, 운영 내용은 실제 검증했다. 공용배포 런 상태와 기능검증은 구분. 근거 `nm-c0-cognitive-20261026/drive-release.json`, `live.json`. 남음: C31/C49/C70 기존 인쇄 문제·실제 아동 수행 관찰.

> **2026-10-26 전체 공통 학습지 파일화·Google Drive 공유 — Mac Codex, 업로드·서버 읽기 확인 완료.** 사용자 ‘전체 학습지 따로 검수/끝까지/구글 드라이브에 넣어’ 요청이다. 정규74(C0~C73)+중등 선택심화3의 실제398회차를 기존 renderer로 한국어·기본글씨m·기본분량1.0·공통 미리보기와 같은2026-W43시드에서 생성했다. 문항·정답·커리·학생 진도는 수정하지 않았다. 과정별PDF77(회차책갈피·개념/예시/문제/활동/정답 포함), 텍스트77, C0개별회차PDF19와 목차/CSV/구조데이터ZIP/체크섬/대조메모6, 총179파일을 기존 비공개 수의마법-로드맵-검수 하위 [전체 검수 폴더](https://drive.google.com/drive/folders/14CmHBJuwobxAJWkK6Z03iLeXu-uCuk1-)에 저장했다. [초등C1~C28](https://drive.google.com/drive/folders/1pqk6FYK-bNWwUA2WWn4u2J0CLtuwCOVV)28, [중등](https://drive.google.com/drive/folders/1wxz8T2FDnMVDCkcMuUKdFvU6PBGqWdTL)9, [고등](https://drive.google.com/drive/folders/11t_lfo1ynn8KVKAD3P9uVHddrg0L6jmt)36, [선택심화](https://drive.google.com/drive/folders/14Di8nlHfRcnPz9ESvNuvZh73H2BeYNOX)3, C0합본1로 구분했다. [C0합본](https://drive.google.com/file/d/1l7ZQg9pS48_r7Q5ZBS10xgVORVCXS24D/view)은19회차406쪽, 전 과정합계10,183쪽/765,616,317바이트다. 전체한권 PDF 대신 과정별 파일이며 생성기의 모든 가능한문항을 뜻하지 않는다. 공유권한 변경0·학생 개인정보0·유료API0. Drive 파일수·크기179건 일치, C0는 재다운로드 SHA256 `492c23a2ddcaac500c523ab365cd09a3703dbd931ac189f487c967766df47eaa` 일치, 목차 본문 서버 읽기/161링크 확인. PDF별A4·DOM쪽수일치·빈페이지 검사, 대표9지면 직접확인. 내보내기는 lazy 이미지를 eager로 기다린 뒤 수행하며, C8 첫 추출의 이미지 대기 실패는 이 추출기에서 해결했고 최종398책은 완료했다. 사이트 lazy동작은 미변경.
>
> **남은 확인/받은 검수리포트:** C70 3회차7쪽의7px세로넘침·바닥글 일부잘림은 기준본에 남겨 별도 기록했다. 사용자 전달 C0 외부리포트(Drive `1DUqrsQRmTP-oTD8xMuoCQEJ-zxEDOyZP`)와 실제PDF를 대조해 NL5-L3 제목/동전내용 불일치(합본340/348), 저울 무거운/가벼운 발문모순(57), 언어사고력 비교/변화요약 혼용(211), 조사 오류(33/224)를 재현했다. 일차별문항수는1일차24/30/36·2일차6/12/18/24·3일차12/18이며 총60/회차; 보고서 ‘전회차30~36’은 부정확하다. C0본문전체10이하라는 전제도 동전100원활동과 맞지 않아 일괄하향/연령고정/전체재배열을 자동적용하지 않았다. NL12정답6반복은 확인했으나 그림좌표중복까지확정하지 않았다. [대조메모](https://drive.google.com/file/d/1DnQJucyXPBDz2I8VoYAjoUTxLp0dk8FY/view)에 확인/판단필요/미수정상태를 구분했다. **이 파일 추출을 내용·아동사용성 전체검수나 오류수정완료로 보고하지 않는다.** 수정전기준본으로 보존했다.
>
> **로컬/근거:** source commit `78404bd538c848d2aa307f0ebd57413721d5243b`/codex/nm-program-review-20261021, Mac `/Users/docssam/Downloads/수의마법-전체학습지-검수-20261026/`(rounds·courses·text·data·catalog·manifest·qa). 대화 시각화폴더 `nm-full-worksheet-export-20261026/`에 추출/묶기/색인스크립트와 Drive업로드ID·검증 기록을 보존했다. OpenAI/Codex 단독, Google Drive/PDF/기존교재디자인스킬, 새agent/Claude0. DB/Edge·실학생·실메일/SMS·음성파일 수정0. 기존 보호된 Claude문서와 기존Drive원본 보존, 정리/삭제0. 다음 담당자는 수정전PDF와C0대조메모를 기준으로 확인된 원문/유형 매핑 오류부터 수정 범위를 잡는다.

> **2026-10-26 로그인 책장 신비로운 배경음 — Mac Codex, main·운영 반영 완료.** runtime main `3ec0b26ca9d022dcaba839afd012f17cee594855`, Pages [40211699097](https://github.com/docssam1/lete-on/actions/runs/40211699097) 성공. 운영 access.html/access.css/access-music.js/기존 m4a 4파일 SHA256 일치, 실제 운영 첫 책 조작 뒤 currentTime 증가·책 안 음소거 정지 확인, 실API 쓰기0. 근거 nm-login-book-music-20261026/deployment.json·live-browser.json·live-login-music.png.  사용자 요청으로 access.html의 기존 홍보 책장/로그인에 모험 책상과 같은 승인 음원 assets/audio/desk/promo-ambience.m4a를 재사용한다(새 음원 제작/교체0). 책·둘러보기 등 첫 사용자 조작부터 반복 재생,600ms동안0→0.22로 서서히 커진다. 표지 왼쪽 위와 책 안 하단에 같은 음소거 컨트롤을 둔다(44px·3언어·aria-pressed/라벨). 모험 책상과 같은 nm_desk_music_v1 선택을 기억해 다시 열어도 끈 상태를 존중한다. 한 audio 요소만 쓰며 안내 음성 활성·탭 숨김·pagehide 시 정지, 복귀 시 허용된 상태에만 재개한다. 자동재생 거절은 다음 조작까지 기다리고 늦은 play 응답이 나간 화면에서 소리를 되살리지 못한다. pagehide로 감시타이머 정리하고 pageshow로 중복 없이 재설정한다. 인증·가입·기존 책 회전/숫자/글씨 애니메이션은 미변경. app/access-music.js를 새로 분리했고 access.css/HTML만 연결했다. 캐시20261026-book-music1.
>
> **검증:** 새 check-access-music-browser 실제 로컬 m4a 재생4조건(390/1280한국어·390영어/중국어) 통과: 최초 무음→첫조작 시작·실제currentTime/유한duration·loop/volume0.22, 표지/책 컨트롤 동기화, 음소거 재개방/리로드 유지, 음성 상태·visibility·pagehide/pageshow, storage 변경, NotAllowedError 후 재시도 폭주0, 지연 play 응답의 이탈 후 정지. visibility/음성/지연 응답은 제어된 브라우저 신호이며 실제 휴대폰 청취를 대신했다고 쓰지 않는다. 기존 check-access-book-browser7조건의 원래 가죽책·수변환/펼침/포커스/비밀번호폐기·3언어/가로 화면 유지, check-review-access-browser4조건의 단일로그인/기존학생격리/로그아웃/만료 차단도 통과(API는 로컬 fixture, 실운영 쓰기0). 구문/diff·Pages gate6종 통과, 공유runtime해시 동일. 휴대폰/데스크톱 열린 책과 표지 스냅샷 직접 확인. 증거 대화 시각화폴더 nm-login-book-music-20261026/verification.json·music.json·book/·review/·로그. root Mac OpenAI/Codex 단독, 기존책/음원/컨트롤 재사용; 새agent/Claude·유료음악/음성API0. DB/Edge/실학생/메일·문자/Drive/기존음성 파일 쓰기0, 보호된 Claude문서 보존. 사용자 중간 질문에는 공통학습지 docs/worksheet-series-preview-20261024.html?c=C0&r=1와 과정·회차 선택/인쇄PDF 저장을 안내했다(전과정 합본PDF를 새로 만들지는 않음). 배포·운영 음악/음소거 확인까지 완료.

> **2026-10-25 거북이 정식 작화·신라의 미소 실제 사진 — Mac Codex, main·운영 사이트 반영 완료.** runtime main `6919132ceef5cbea6c64cd4c1476aab711c03d08`, 최종 Pages [40202236228](https://github.com/docssam1/lete-on/actions/runs/40202236228) 성공(후속 ac53c348의 science-lab 변경과 함께 배포, number_magic 동일). 최초40202179129는 superseded/cancelled. 운영9파일(두 새 이미지 포함) HTTP200·SHA256 검수본 일치. 실제 사이트 기와 제목/박물관·공공누리 출처, 사진600px/기존마법사512px/새거북이1254px 로딩·A4넘침0·pageerror0·그림 의미16묶음 재확인(deployment.json·live-browser.json·PNG). 마무리 중 사용자 ‘그림 그려 거북이/수준 저정도야’, ‘수막새도 신라의 미소 찾기/실제 그림으로’를 추가 반영했다. 기존 파란 마법사(kid-boy.png)는 보존하고 단순 타원 거북이 함수를 제거했다. 내장 image_gen으로 같은 스타일의 투명 PNG 거북이1개를 제작해 characters/zeno-tortoise.png에 원본1254×1254 RGBA 그대로 보관한다(생성 원본도 Codex 폴더 보존). 수의선 기준 발 위치만 알파 영역 측정으로 배치하고 속도 화살표2:1·수식은 SVG로 따로 유지했다. 기와 제목은 ‘신라의 미소 찾기’, 국립경주박물관 얼굴무늬 수막새 경주1564의 실제 정면 JPEG600×584를 원본 그대로 assets/magazine/silla-smile.jpg에 보관해 쓴다. 박물관 공식 페이지 공공누리1유형과 소장품번호를 확인했으며 세 언어 화면/인쇄 출처 표시·링크를 넣었다. 사진을 AI로 재현/보정하지 않았다. 아래 작도는 실측 복원 아닌 원리 모형이라고 명시한다. 자산별 출처·원본URL·라이선스·생성 프롬프트/도구는 assets/magazine/README.md. 자체 호스팅 고정3자산만 SVG 참조 허용, 임의 href/script/event 속성 금지. 캐시20261025-character2. 앞선 캐릭터1 버전87db5c55는 이번 추가 그림으로 대체한다.
>
> **검증:** 전편 인쇄42/앱126·목록9·MathML12·의미16묶음·매칭120/240 통과. 모든 SVG image/HTML img 디코딩과 제논의 기존 마법사/새 거북이 요소를 확인했다. 실제 PDF14쪽, 기와 사진1개·제논 캐릭터2개·근거링크19개와 바뀐8/14쪽 인쇄 모습 직접 확인. 기존14쪽 상세 수학 검수는 직전 증거 유지. C0/C13/C26/C70 문항·정답174블록/순서 및 코인·진도 보존. check-magazine14 실패0경고0, 독립mesh/BigInt 및 Pages gate6종·구문/diff 통과. 증거 대화 시각화폴더 nm-magazine-character-art-20261025/verification.json·PDF·PNG·assets.json·로그. root Mac OpenAI/Codex 단독; imagegen/기존 교재디자인/PDF스킬, 새agent/Claude0. DB/Edge/실제학생·발송·음원·Drive 쓰기0, 보호된 Claude문서 보존. 이 확인으로 요청한 매거진 마무리 범위 완료.

> **2026-10-25 매거진 마무리·기존 캐릭터 복원 — Mac Codex, 로컬 검증 완료·웹 반영 준비.** 사용자 ‘이제 완성하자’ 뒤 ‘저 졸라맨 뭐냐, 우리 캐릭터도 많은데’ 지적을 반영했다. 제논 표제의 막대 사람 runner 함수/호출을 제거하고 기존 승인 자산 assets/characters/kid-boy.png를 재사용했다. 새로운 캐릭터 생성/복제 파일0. 이미지 URL은 magazine 스크립트 기준으로 만들어 앱/주간학습지/미리보기와 GitHub 하위 경로에서도 같은 자산을 쓴다. SVG 검사는 이 정확한 기존 로컬 자산 한 개만 예외로 허용하며 임의 href/스크립트는 계속 금지한다. 원의 점/통계의 사람 수를 뜻하는 추상 점 표시는 유지했다. 전 매거진 사람 도식 검색에서 runner는 이 한 곳뿐이었다. 추가 마무리: 매거진 목록 미리보기와 출처 문단도 본문과 같은 안전한 수식 렌더러를 사용해 남아 있던 슬래시/축약 분수 노출을 없앴다. 수학 내용·계산·학습배정·실제 발송 변경0. 캐시20261025-character1.
>
> **검증:** 전편 인쇄42조건/앱126조건·목록9조건·MathML 대체12조건·SVG 의미16묶음·매칭120/240 통과. SVG image와 HTML img의 실제 디코딩을 검사하며 제논 앱9화면에서 승인 캐릭터1개·실제 로딩을 별도로 확인했다. 코인/진도 보존, C0/C13/C26/C70 문항/정답174블록·순서 변경 전 동일. 실제 PDF14쪽·제논 쪽 이미지 포함 및 새 캐릭터 인쇄 모습 직접 확인. 구문/diff·magazine14 실패0경고0·독립mesh/BigInt검산·Pages gate6종 통과(공유runtime동일). 근거 대화 시각화폴더 nm-magazine-finish-20261025/verification.json·zeno-pdf.png·PDF·로그. 이전14쪽 상세검수는 직전 nm-magazine-full-audit-20261025 증거 유지. root Mac OpenAI/Codex 단독·기존 교재디자인/PDF 스킬, 새agent/Claude0. DB/Edge/실제학생/발송/음원/Drive 쓰기0, 보호된 Claude문서 보존. 다음: main·배포 후 운영 캐릭터 로딩과 파일 일치 확인.

> **2026-10-25 매거진 전14편 수식·그림 검수 — Mac Codex, main·운영 사이트 반영 완료.** runtime main `2d322f5046a91eadb5ef8bec3315af2bb76e5fb1`, Pages [40195564974](https://github.com/docssam1/lete-on/actions/runs/40195564974) 성공. 운영6파일 HTTP200·SHA256 검수본 일치, 운영 미리보기 전14편/그림56개·A4넘침0·pageerror0 및 실제 SVG 의미16묶음 통과(deployment.json·live-browser.json·live-birthday.png). 사용자 ‘다른 매거진도 수식 표현·그림 설명 전체 검수’에 따라 기존8편+새6편, 세 언어 본문/그림/계산/주장 조건을 대조했다. 기존8편의 실제 오류를 수정했다: 평균 같은 분포라던 그림을 동일 평균40의 두 자료로 재작성·수심은 세 표본으로 한정, 축구공은 전통32패널 모형·삼등분 절단/볼록 다면체 오일러 조건, 세 다리는 비공선·지면/무게 조건과 탁자 회전 단정 보완, 동전6연속200회 약96.5%·벤퍼드 이론 막대 및 판정 한계, 생일25명 두 점 연결·곱 전체 D를1에서 빼는 식·등가능/독립 가정·5명10쌍과25명300쌍 구분, 뫼비우스 경계 탐구/리스팅·미확인 산업 단정 삭제, 당구 표제 반사각과 단계 좌표, 기와 세 점/수직이등분선/외심/반지름 통일 및 특정 유물 실측 단정 삭제. 제논 속도 화살표도2:1로 맞췄다. 새6편의 수식·분수·그림 의미도 독립 검산. 전체 표와 학술근거는 docs/math-story-sources-20261025.md 마지막 절. 새 기사/학생 문항/정답/속도/발송 추가변경0.
>
> **검증:** check-magazine14편 실패0/경고0. 인쇄14×3언어42조건, 앱 전14×9화면/언어126조건, KaTeX 미로딩 native MathML12조건, 주제매칭120·나이대/재인쇄240 통과. 새 lib/magazine-model-check.js로 실제 SVG 의미16묶음(막대/표본/생일 인원·연결·확률/쌍/동전점화/벤퍼드/외심/당구/뫼비우스/가우스/제논/분수/분수나눗셈/이진/로그)을 검사. check-magazine-models.js는 실제3D 좌표의60꼭짓점90모서리32면·공유 변2회·같은 변길이, BigInt200회 점화식·뫼비우스 경계를 독립검사. 전편 SVG영역/수식겹침/분수선/본문칼럼·A4넘침/로딩 확인. 중국어 keep-all 때문에 기존 축구공이 휴대폰에서 넘쳐 전체 기사에 언어별 줄바꿈 적용. C0/C13/C26/C70 문항 블록174개/정답·순서 이전과 동일, 코인/진도 보존. 실제 print PDF14쪽 전부 직접 시각검수·워터마크·출처링크 확인. Pages gate6종 및 구문/diff 통과, 서버공유runtime 동일. 캐시20261025-math-audit1. 근거 대화 시각화폴더 nm-magazine-full-audit-20261025/verification.json·printed01~14·PDF·로그. root Mac OpenAI/Codex 단독, 기존 교재디자인/PDF스킬 사용, 새agent/Claude0. DB/Edge/학생·발송·음원·Drive 쓰기0·보호된 Claude문서 보존. 실제 아동효과 실험/전체프로그램 무결점 주장 아님. 실제 PDF14쪽의 출처 링크18개도 확인했다. 위 운영 확인으로 이 범위 완료.

> **2026-10-25 수학 이야기 질·분수 표현 보완 — Mac Codex, main·운영 사이트 반영 확인 완료.** runtime main `527acbb8029b0710067c60bce2b10200551fc45a`. 운영8파일 HTTP200·SHA256 검수본 일치, 실제 사이트 분수/등분·포함/제논3화면에서 분수28/40/17개·슬래시노출0·넘침0·pageerror0(live-browser.json). 최초 Pages2회는 후속 타프로젝트 변경으로 superseded/cancelled, 현재 [40189045795](https://github.com/docssam1/lete-on/actions/runs/40189045795)는 마지막 확인 때 진행 중이며 성공으로 보고하지 않는다. 운영 소스와 실제 화면은 새 버전임을 독립 확인했다. 원장 ‘질 높여야지’와 ‘왜 1/3이야 분수 표현 정확하게’를 반영했다. 새6편에 먼저 생각할 오개념→그림으로 구조 확인→새 상황을 자기 말로 설명→선택 힌트/이유를 넣었다. 기준 빵 한 개와 조각/한 몫을 구별하며, 가우스는 두 계단 직사각형, 제논은 같은 시각 위치 표와 줄어드는 합/같은 항의 합을 비교한다. 로그값과 실제 곱/이진법0자리도 구별한다. Gauss 근거 추가,1703년 글의 날짜와 출판연도 단정 구분. 전체14편 수는 그대로다. 자세한 교육/학술 근거는 docs/math-story-sources-20261025.md 후속 절.
>
> **분수:** 본문/그림/힌트/이유에 슬래시·축약 유니코드 대신 분자/가로선/분모를 적용했다. 본문은 자체 탑재 KaTeX, 없을 때 native MathML. SVG는 분자/분모 text와 수평선을 직접 그리며 수식 높이/겹침을 검증한다. 앱/인쇄/공유미리보기가 같은 렌더러를 쓴다. 기존 인쇄틀·캐릭터 자산을 재사용하며, 추가 질문의 답은 접힌 화면 설명에 있고 인쇄에는 두 줄의 자기 설명 칸을 둔다. 인쇄는 계속 기사당1쪽이다. 캐시 20261025-inquiry1.
>
> **검증:** 인쇄14×3언어42조건/앱54조건/MathML 대체9조건, 직접매칭120·나이대/재인쇄240 통과. 새 SVG 영역/수식끼리 겹침/분자·가로선·분모 순서/가로·A4 넘침/그림 로딩 확인. 힌트 키보드 열기·닫힘 시작·인쇄 제외·코인/진도 보존 확인. C0/C13/C26/C70 대표4책의 문항 블록174개/정답·순서 변경 전 동일. 실제 print미디어 PDF6쪽, 근거링크8개/워터마크6쪽 확인, 분수/가우스/제논 직접 시각 검수. 초기 검사 PDF에 screen미디어가 남아 생긴 빈 UI쪽은 검사기를 고쳐 최종6쪽 재검증했다(제품 인쇄 오류 아님). check-magazine14 실패0/경고0, 구문/diff·Pages gate6종 통과(연결self-test36·시리즈모델444·서버공유runtime 해시동일). 증거 대화 시각화폴더 nm-story-quality-20261025/verification.json·PNG·PDF·로그. 실제 아동 효과 검증/프로그램 전체 완료 주장은 아니다. root Mac OpenAI/Codex 단독, 교재디자인/PDF 스킬 사용, 새 agent/Claude 호출0. 학생·DB·Edge·실제 발송·음원·Drive 쓰기0, 보호된 Claude 문서 보존. PDF 새6쪽 모두 추가 시각 검수했다. 증거에 deployment.json·live-browser.json·live-fractions.png 추가. 아래 ‘웹 반영 준비’ 기록은 이전 상태다.

> **2026-10-25 매거진·수학 이야기 보충 — Mac Codex, 운영 반영 완료. runtime main `634cbc55e2adcd45c5bfcbede098222a40bc0ec2`, Pages [40183252339](https://github.com/docssam1/lete-on/actions/runs/40183252339) 성공. 운영8파일 HTTP200·SHA256 검수본 일치(deployment.json). 캐시 story2(본문/스타일 story1, 기사 데이터 story2).** 원장 학습지 통과 후 읽을거리/수학사 보충·제논·『수학자가 들려주는 수학 이야기』『수학 뒤집기』 목록 조사·분수/등분제/포함제 후속 요청을 반영했다. 기존8편을 보존하고 새6편(나눗셈과 분수의 연결, 등분제/포함제, 가우스의 합, 라이프니츠의 이진법, 네이피어의 로그, 제논의 역설)을 추가해 총14편이다. 모두 3언어, 표제+본문3개 SVG, 해보기 물음/근거 링크가 있다. 본문·그림은 창작이며 도서 원문 전재가 아니다. 출판사·공식 목록과 교육/학술 근거를 `docs/math-story-sources-20261025.md`에 기록했다(전체88권 개별 목차/본문 검토 완료는 아님, 판본 번호 혼용하지 않음).
>
> **내용/연결:** 분수 학습의 활동→양 표현→식 연결과 역사적 선후를 구분했다. 등분제3/4L÷3=1/4L와 포함제3/4L÷(1/4L)=3컵의 양/개수를 비교한다. 제논은 속도2·1m/s, 선행1m인 창작 모형의 만남1초/2m, 유한4단계15/16과 극한1을 구별한다. 철학적 쟁점 전부가 해결됐다고 쓰지 않는다. 네이피어1614년 정의와 현대 상용로그를 구분한다. 학습지 기사는 같은 나이대 안에서 해당 스레드/유닛 우선, 없으면 기존 봉투 해시로 선택한다. 매칭 때 나이대를 건너뛰던 갈래를 보완했다. young은 기존 언어사고력 지면/시작 회차 유지, 중고등 compactHigh도 매거진 한 쪽을 허용하되 pacing은 기존대로 제외한다. 페이지 수/목차는 기존 공통 집계가 새 쪽을 포함한다. 앱의 강조 태그가 문자로 보이던 것도 허용된 b 태그만 복원했다. 선형 표기의 분수 나눗셈은 `3/4 ÷ (1/4)`처럼 제수에 괄호를 써 뜻을 명확히 했다. 공유 미리보기는 `docs/math-story-preview-20261025.html?article=mz-zeno`, 실제 인쇄함수 magazineArticle을 재사용하고 학생 프로필 대신 전용 언어 키를 쓴다.
>
> **검증:** check-magazine14편 실패0/경고0(근거 URL 검사 추가), check-math-stories-browser 인쇄14×3언어42조건/앱 새6×2화면×3언어36조건, 주제 직접매칭120·나이대/재인쇄240 통과. 새 SVG 전체 그림 영역/텍스트 잘림·지면 넘침·칼럼 겹침0, 출처 화면 터치44px, 코인/학습진도 보존. C0/C13/C26/C70 대표4책의 실제 이전 렌더러와 문항 블록174개/정답·순서를 비교해 동일(추가 쪽 때문에 바뀌는 답지 쪽번호 제외). 유아 새 매거진0, 다른3책 각1쪽. 실제 PDF6쪽, 근거 링크 주석7개/워터마크 확인. 분수/제논 PDF와 휴대폰 제논 화면을 직접 보았다. 구문/diff 및 Pages gate6종(연결 self-test36, 시리즈모델444 포함) 통과, 생성 delivery-runtime 동일. 검사 초기에 앱은 저장 view 대신 책상에서 진입해야 했고, 완료 fixture의 기존 stamp 이관/추가 쪽에 따른 답지 번호를 별도로 처리해 오판을 수정했다. 제품 로그인/진도 로직 변경 아님. 근거는 대화 시각화폴더 nm-math-stories-20261025/의 verification.json·PNG·math-stories-six.pdf 및 로그다. 사용 스킬은 gfield-textbook-design/PDF와 기존 공용 디자인 규칙. DB/Edge/실제 학생/문자·메일/Drive/음원 쓰기0, 보호된 Claude 검토 파일 보존.

> **2026-10-25 마을 메뉴·왕복 시점 후속 검수 — Mac Codex, 운영 반영 완료. runtime main `301a48ef74a0b398a6de7c075d9410c726b124d9`, Pages [40170254739](https://github.com/docssam1/lete-on/actions/runs/40170254739) 성공. 운영 main/styles/index 3파일 HTTP200·SHA256 검수본 일치(deployment.json). 캐시 map-menu1.** 원장 「계속 검수」 및 「한국시간4시 기준 최대 효과」에 따라 오늘16시 마감을 기준으로 직접 사용을 막는 결함을 우선했다. 기존 UI/UX Pro Max/GFIELD 공용 디자인 규칙을 적용했다. 검수용 로컬 프로필만 사용했고 외부 요청/쓰기·음원 제작은 하지 않았다.
>
> **재현과 수정:** 메뉴를 실제로 펼치자 영어·중국어 장소 목록의 오른쪽 잘림과 큰 글씨/가로 화면에서 메뉴 하단이 화면 밖으로 나가는 문제가 있었다(초기21조건 중17조건). 장소를 한 줄씩 학습 순서(베이직→프라임→어드밴스→챌린지)로 배치하고, 펼친 메뉴는 큰 글씨에 맞춰 폭을 늘리되 화면 안에서 끝나도록 했다. 메뉴 높이는 상단 바·메뉴 제목을 뺀 실제 공간을 ResizeObserver로 계산한다. 마지막 조작 버튼까지 키보드로 드러나도록 스크롤 여백을 두고, 글씨 크기 자체의 전환 애니메이션은 없애 글씨가 커지는 도중 초점 버튼이 다시 잘리던 문제를 막았다. Esc는 메뉴 제목으로 초점을 되돌리고, 메뉴 밖으로 초점이 이동하면 메뉴를 닫아 대상 버튼을 가리지 않는다. 관찰자와 초기 프레임은 화면을 떠날 때 해제한다.
>
> **지도 왕복:** 걷기·확대 후 건물에 다녀오면 플레이어가 처음 자리로, 지도는 기본 확대율로 돌아가던 것을 실제 왕복으로 재현했다(return-before.log). 현재 프로필 객체를 키로 하는 메모리 WeakMap에 플레이어/동료 위치·확대 비율·시점 중심·따라가기 상태를 보관해 같은 접속 안의 왕복을 복구한다. localStorage/클라우드에 새 필드를 쓰지 않으며 페이지 새로고침 후까지 위치를 보존한다는 뜻은 아니다. 준비 프레임 이전의 미완성 시점은 저장하지 않는다. 확대된 지도에서 키보드로 고른 목적지는 보이는 표지 전체와 초점 테두리가 화면 안에 오게 했다(큰 건물의 투명 클릭 영역 전체 대신 실제 표지를 기준으로 한다). 기존 지도·캐릭터 아트·과정·권한·정답·진도·보상은 유지한다.
>
> **검증:** 새 check-town-menu-browser 21조건(320×568/390×844/667×375 ×3언어×보통/글씨2배 +1280×800×3언어)에서 화면/메뉴 가로 넘침0, 화면 안 하단, 최소44px, 메뉴 맨 아래 버튼의 실제 초점·클릭 가능, 메뉴 스크롤의 지도/캐릭터 불변, 줌/따라가기/Esc/밖으로 초점 이동, 방향 전환, 63회 화면 왕복의 관찰자 해제·단일 재생성, 코인/진도 보존·외부쓰기0 통과. Illustrated-town6조건의 건물36회 왕복에는 플레이어 좌표·화면 위치·확대율 보존을 새로 대조했으며 기존 걷기/드래그/핀치/키보드/브랜드 검수도 통과했다. navigation-targets 6조건92경로, 구문/diff/roadmap-sync 및 delivery-runtime 생성물 일치 통과. 작은 영어 메뉴·글씨2배 가로 메뉴를 직접 보았다. 근거는 대화 시각화폴더 nm-town-menu-review-20261025/의 before.json/after.json(초기 배치 검수), final/menu.json·PNG, town/town.json, navigation/navigation-targets.json, logs/scripts다. OpenAI/Codex·Mac 기존 작업본 단독 구현·검증이며 실제 학생/DB/Edge/문자·메일/Drive 쓰기0. 보호된 Claude 검토 문서는 보존했다. 추가로 로그인·체험·학습 진입 회귀를 WebGL 대체 화면5조건과 실제 소프트웨어 WebGL의 원래 3D 책상5조건에서 확인했다. 각 조건의 수 세기/가르기 실험/덧셈 총30활동에 화면 스크롤·그림 잘림·버튼 이탈이 없고 덧셈 답 입력 후 다음 문제로 진행했다. 재방문 자동 로그인 없음, 검수 세션 자동 부활 없음, 체험의 저장 승인 재사용 없음, 로그아웃·다시 열기·보호자 화면 왕복을 확인했다. 검사의 재생 기록이 책상 배경음악을 내레이션으로 세던 오판은 정확한 배경음원 경로만 별도 집계하도록 검사 쪽을 고쳤다. 3D 배경음 실제 시작과 활동 진입 후 정지도 추가 확인했으며 기존 내레이션 취소/지연/탭 간 중복 검사는 유지했다. 제품 음원/재생속도는 변경하지 않았다. entry-learning/browser.json 및 entry-learning-3d/browser-3d.json에 결과가 있다. 이 검사는 발음 실청·실제 GPU/휴대폰 전종·전체 프로그램 무결점 보장은 아니다.

> **2026-10-25 마을 과정명·이동 표시 정리 — Mac Codex, 운영 반영 완료. runtime main `0c01f43c8b418953bad16d9405b0e0a10a85b9a7`, Pages [40167313160](https://github.com/docssam1/lete-on/actions/runs/40167313160) 성공. 운영 main/styles/index3파일 HTTP200·SHA256 검수본 일치(deployment.json), 캐시 map-names2.** 원장 「디자인·이동, 맵은 베이직·어드밴스·챌린지 아니었나」 후속이다. 이력 확인: 9월2일 `676bbb3a4`의 지도 데이터에는 영문 BASIC/PRIME/ADVANCE/CHALLENGE와 한글 보조명 수의 나라/초급/중급/고급이 함께 있었고, 10월21일 `80fb88933`의 그림지도 복원에서 townDestinationLabel이 보조명을 큰 표지로 반환하도록 연결됐다. 지도에 연결된 기존 curriculum 기본 카탈로그는 네 등급이므로 프라임을 삭제·합치지 않고 기존 네 과정을 그대로 유지했다.
>
> **수정:** 지도 표지·마을 메뉴·입장 후 제목을 베이직/프라임/어드밴스/챌린지(영어 Basic/Prime/Advance/Challenge, 중국어 영문 브랜드)로 맞췄다. 큰 화면의 보조 줄에는 수의 나라/펼침의 숲/곱셈의 마을/제곱의 언덕이라는 실제 장소를 보여 주며, 작은 화면은 과정명만 보여 준다. 보이는 표지 글자도 직접 클릭 가능하고, 접근 가능한 이름에는 목적지+들어가기를 표시한다. 단원의 복귀 버튼은 실제 돌아갈 과정명을 붙여 ‘베이직 단원 목록으로’처럼 표시한다. 휴대폰에서 ‘먼저 배워 보기/다음 단계로 가기’가 낱글자로 끊기는 것을 실제 화면에서 발견해 두 행동을 세로 배치했다. 지도 밖 중·고등7등급은 기존 카탈로그 제목을 유지하도록 이름 조회의 대체 경로를 두었다. 내부 tier ID·유닛·순서·권한·잠금·문항·보상·기존 지도/책상/캐릭터 아트·배색·이동 엔진은 보존했다.
>
> **검증:** check-illustrated-town-browser 6조건(390×667/734×734/1280×800 한국어,390 영어·중국어,667×375 가로)에서 브랜드/메뉴/입장 제목 일치, 건물36회 원탭 입장·키보드, 최소44px, 지도 채움, 부드러운 걷기·동료/카메라 따라오기, 드래그/핀치가 걷기로 오인되지 않음, 줌 뒤 이동 좌표, 코인/진도 보존, 외부쓰기0 통과. 별도 navigation-targets는 320/390×3언어6조건·92경로(중·고등7등급×6조건42경로 추가)에서 과정명 포함 복귀 버튼/44px/문자·머리말 넘침0/정확한 목적지/기록 보존 통과. 휴대폰 학습 시작 버튼2개의 한 줄·최소44px·화면 안 배치도 추가 검사하고 중·고등 제목/단원복귀까지92경로를 재실행했다. 1280·390 지도 및 새 복귀 버튼을 직접 보았다. 구문/diff/roadmap-sync 연결검사 통과(의도된 기존 단계 차이12건 유지), delivery-runtime 생성물 일치 확인. 근거는 대화 시각화폴더 nm-map-names-20261025/의 town.json·지도PNG6장·navigation/navigation-targets.json·PNG·로그다. OpenAI/Codex·Mac 기존 작업본, ui-ux-pro-max 및 기존 GFIELD 공용 디자인 스킬 적용. 실제 학생·DB/Edge·음원·문자/메일·Drive 쓰기0, 보호된 Claude 검토 문서 보존.

> **2026-10-25 초등 그림·예시 후속 검수 — Mac Codex, 운영 반영 완료. runtime main `742d9b03644102f7a68283d82228c4957ee33ed8`, Pages [40165893169](https://github.com/docssam1/lete-on/actions/runs/40165893169) 성공. 운영 본체/생성기/4진입점/공통 미리보기7파일 HTTP200·SHA256 검수본 일치(deployment.json), 캐시 elementary-review1.** 원장 「진행」을 받아 유아 C0 다음 초등 C1~C28을 점검했다. 초반 C1~C7의 대표 124유형·레벨 예시를 21접촉 시트로 직접 읽었고, 초등 400유형·레벨×12표본=4,800예시는 자동 대조했다. 초등 전체 191회차를 새로 생성해 이전 객체/순서/정답과 비교했다. 이는 400유형 모두의 새 육안 검수, 아동 실사용 시험 또는 전체 프로그램 무결점 보장은 아니다.
>
> **수정:** AD4 한국어 물음의 목표가 식의 결과보다 더 크게 표시되던 것을 식과 맞췄다(영어·중국어·정답 불변). 완성 예시에서 빈칸 없는 단계식에도 보조 입력값을 답처럼 붙여 거짓 등식이 나오던 것을 실제 □만 대입하도록 수정했다. 십진블록·수직선·NS2/NS3 수나무의 예시와 따라 풀기에 해당 그림을 넣고, 완성 예시에서만 답을 채운다. 문장제 식 틀의 여러 □를 순서대로 채우고, WP2 그림 문제는 원래 그림→칠하기/지우기/짝·묶음 완성 그림→실제 식을 보여 준다. 문장에 없는 고정 개념 예문의 숫자를 끼워 넣던 경우도 제거했다. 블록의 1·10·100 범례, 백판 줄바꿈, 긴 자릿수 물음의 문장/답 줄 분리, 넓은 소수 나눗셈의 필산 공간, 큰 글씨의 곱셈 개념·C4 노트 배치를 보완했다. 보통/작은 글씨의 블록·수나무 쪽은 첫 따라 풀기를 개념·예시와 함께 놓아 공백을 줄인다. 과정·배정·속도·문항량·정답은 바꾸지 않았다.
>
> **검증:** 191회차 총9,734문항/9,734정답, 순서·원본 객체 보존(의도한 AD4 한국어 물음만 예외), 쪽·문항·따라풀기 칸 넘침0. 마지막 배치 변경의 영향 범위 C1~C3 20회차와 C23 3회차는 다시 검사해 전수 결과에 합쳤다(books-verified.json). 대표9책×3언어×4글씨=108조건에서 문항·정답 수/넘침/그림 로딩 통과. 예시 자동 검사400레벨4,800표본, 계산 가능한 수치 등식11,426개·그림84·문장 식 틀30·장면12·AD4 물음12 모두 통과했다(의미가 붙은 약수 개수/단위 등은 산술 등식 판정에서 제외). 새 회귀 검사 scripts/check-elementary-examples.js를 추가했고 외부 폰트 요청을 끊어 로컬 자산만으로 재검사해 동일 결과를 확인했다. 기존 유아 worked-picture64종1,044모델2,791검사·연필10표본, C18/C25 점검36/126문항도 통과. 실제 PDF3책(C3-3 26쪽, C4-1 28쪽, C6-2 23쪽)·블록/수직선/문장 그림 쪽을 확인했다. ladder/stages/about/series-model444 및 roadmap-sync self-test36 통과. 초기 로컬 브라우저 검사에서 외부 폰트 로딩 지연과 측정 스크립트의 비지원 수식 판정 오류를 분리했고, 최종 추가 지면 검사는 로컬 자산만 사용하는 별도8872 서버에서 재현했다. 사용자8771 서버는 보존했다.
>
> **근거/범위:** 대화 시각화폴더 nm-elementary-review-20261025/의 before.json·contacts21장·books-verified.json·stress.json·verification.json·scripts/logs·output/pdf. 실행 환경은 OpenAI/Codex·Mac mini의 기존 codex/nm-program-review-20261021 작업본이며 기존 GFIELD 교재 디자인/PDF 지침을 적용했다. 전달 생성 파일은 빌더로 확인값 주석1줄만 갱신했고 실행 코드 동일을 확인했다. DB/Edge 배포·실제 학생·문자/메일·Drive·음원 쓰기0, 보호된 Claude 검토 문서 보존. 이전의 고대 기호 원전 대조·중3 선택심화 간헐 오류 미확정 기록은 유지한다.

> **2026-10-25 다른 회차의 그림·혼자 읽기 검수 — Mac Codex, 운영 반영 완료. runtime main `f0a7df8d6ff36a8ebadf116f503716d8d1705832`, 게시 `55350b7170d2dbef3c3d4f44eb63b3698c5ba956`, Pages [40162067201](https://github.com/docssam1/lete-on/actions/runs/40162067201) 성공. 운영13파일 HTTP200·SHA256 검수본 일치(deployment.json), 캐시 picture-audit1.** 최초 Pages [40161776297](https://github.com/docssam1/lete-on/actions/runs/40161776297)는 delivery-runtime의 원본 그래프 확인값 미갱신으로 중단됐다. `scripts/build-nm-delivery-runtime.cjs`로 생성 파일을 갱신했고 실행 코드/과정 메타데이터는 불변, provenance 주석1줄만 변경됨을 대조했다. 배포gate6종(연결self-test36 포함) 로컬 통과. Supabase 스킬을 확인했으며 DB/Edge 배포·실제 문자 발송은 하지 않았다. 원장 「다른 회차도 그림 빠진 곳이나 혼자 이해하기 어려운 문제를 찾아 수정」 및 후속 「0개는 없어요 대신 빈칸」「점 잇기는 그림 이름을 미리 알려주지 말기」「연필 심 경계」를 반영했다. 이번 상세 범위는 현재 유아 C0 전체19회차다. 실제 출제97유형·레벨의 대표 연습 그림을17접촉 시트로 하나씩 읽어, 앞선 완성 예시 검수만으로는 놓친 연습 문제의 사물/행동/설명 대응을 대조했다. 아동 실사용 실험 또는 전 과정398회차의 새 상세 검수를 했다는 뜻은 아니다.
>
> **수정:** 6·9회차의 모으기·가르기에는 전체 물건 그림과 두 접시를 넣고 아는 접시는 주어진 개수, 모르는 접시는 빈칸으로 남긴다. 12회차는 실제 무당벌레와 날개 점을 넣었고, ‘오른쪽’이라는 말의 단순 포함 검사 때문에 양쪽 중 알려준 날개가 뒤바뀌던 문제를 ‘오른쪽 날개에’로 정확히 구별했다. 완성 예시에서만 빈 접시/날개를 답 개수로 채운다. 큰 그림의 가르기는4문제/쪽이며, 6회차22쪽·12회차23쪽·16회차21쪽 실제 PDF 확인. 0개 묶음은 글씨·물건 없는 빈칸이다(직전 ‘없어요’는 원장 후속 지시로 철회). 3회차 개수/순서 칠하기는 ‘왼쪽부터2칸’과 ‘왼쪽에서둘째칸 하나만’으로 명확히 적는다. 8회차 꼭지점 합의 설명은 그림의 네모/동그라미 역할이 거꾸로였으므로 ‘선 양끝 네모의 합=사이 동그라미’로 고쳤다. 그리기 문제는 대상 그림→○ 표본과 ‘동그라미로 그려도 좋아요’를 붙였다. 16·17회차10원 동전은 값과 한 개 더 그릴 빈 원을 보여 주며 ‘닢’은 ‘개’로 바꿨다. 18회차 묶기는 닿은 칸(대각 허용), 칸 재사용 금지를 물음에도 명시한다.
>
> **점 잇기:** 인쇄의 두 위젯 모두 그림 이름 대신 어떤 그림인지 상상하게 하고, 오름/내림 순서·점 개수 물음을 유지한다. 연필은 두 생성기의7개 점 좌표를 뾰족한 윤곽으로 바로잡고 인쇄용 나무/검은 심 경계선을 추가했다. 번호 있는 점은7개 그대로다. 점 잇기 완성 예시에서 빠져 있던 마지막 점→첫 점의 닫는 선도 복구했다. 화면 게임의 프롬프트 문구/새 음원은 이번 인쇄 수정 범위가 아니며 연필 좌표는 공용 생성기라 화면에도 적용된다.
>
> **검증:** 기존19회차1,140문항의 객체/순서/정답을 대조했다. 달라진 것은 연필1문항의 좌표와 그 유일성 키뿐이고, 나머지 객체는 완전일치이며 각60문항/60정답이다. 3언어×4글씨×19회차228조건 생성/쪽·칸·예시 패널 넘침·그림 로딩 대조 후, 영어XL2곳을 글씨 축소 없이 여백 조정으로 고치고 영향을 받는5회차60조건 재검사하여 최종228조건 모두 통과했다(stress-verified.json은 전수 결과와 마지막60조건을 합친 결과). check-paper-examples64종1,044모델·2,791검사와 연필10표본, C18/C25 점검36/126문항 회귀 통과. 실제 PDF3책, 화면의 접시/무당벌레/동전/0개/연필과 Poppler 인쇄 무당벌레 쪽을 직접 보았다. 근거는 대화 시각화폴더 `nm-picture-audit-20261025/`의 inventory.json/contacts17장/c0/report.json/stress-verified.json/스크립트·로그/output/pdf/와 pencil-detail.png다. 담당 OpenAI/Codex·Mac mini 기존 worktree, 기존 GFIELD 교재 디자인·PDF 스킬 사용. 음원·학생/DB·문자/메일·Drive 쓰기0, 보호된 Claude 검토 문서 보존. 상위 고대 기호 원전 대조 및 중3 선택심화의 기존 간헐 오류 미확정 기록은 유지한다.

> **2026-10-25 16회차 4·5쪽 구체물 그림 보완 — Mac Codex, 운영 반영 완료. runtime main `9a58dc069802b65f2abb424d5675e12c008f5e08`, Pages [40159759129](https://github.com/docssam1/lete-on/actions/runs/40159759129) 성공. 본체/4진입점/공통 미리보기 6파일 HTTP200·SHA256 검수본 일치(deployment.json). 캐시 bond-pictures1.** 원장 「딸기·나비 이런 그림 있어야 하는 거 아니야」 지적이다. 직전 검수는 완성 예시·수나무 숫자를 확인했으나, 문장에 등장하는 구체물이 없다는 점을 놓쳤다. numberBond의 모으기(join)에만 기존 승인 자산으로 딸기·나비·사과·물고기 등을 주어진 a/b 개수만큼 그렸다. 두 그림 묶음의 좌우 위치·테두리색은 아래 두 수와 대응하고, 0개는 「없어요 · 0개」로 표시한다. 채점 문항의 위 전체 원은 빈칸 그대로이며 완성 예시에서만 답을 채운다. 가르기(split)의 기존 그림은 바꾸지 않았다. 그림 공간을 확보해 모으기 연습은 한 쪽6문제(2열×3행), 해당16회차 실제 책은20→21쪽이다. 원문 문제·순서·정답·문항 수는 유지했다.
>
> **검증:** 유아19회차1,140문항의 원본 객체/순서/정답 완전일치, 각60문항/60정답 및 페이지·칸 넘침0. 16회차3언어×4글씨12조건 최종 배치 통과. check-paper-examples는64종1,044모델·2,325검사(새 모으기 그림 개수/0개/원본 정답 미노출 포함), C18·C25 점검 회귀 통과. 실제 PDF21쪽에서4·5쪽 화면과5쪽 인쇄 그림을 직접 확인했고, 현재 옆 창은16회차4쪽이다. 영어XL에서 발견한 그림 모형 폭5px 넘침은50mm로 줄여12조건 재검사했다. 근거: 대화 시각화폴더 `nm-bond-pictures-20261025/`의 c0/report.json, stress.json, page4/5.png, output/pdf/, scripts/, logs/. 검수 스킬은 기존 GFIELD 교재 디자인/PDF 지침이며 담당 공급자·환경은 OpenAI/Codex·Mac mini의 기존 worktree다. 음원·학생/DB·문자/메일·Drive 쓰기0, 보호된 Claude 검토 문서 보존. 상위 고대 기호 원전 대조 및 기존 중3 선택심화 간헐 풀 오류의 미확정 상태는 이전 기록대로다.

> **2026-10-25 전 학습지: 혼자 읽고 풀 수 있는 완성 예시 — Mac Codex, 운영 반영 완료. runtime main `d6f8a55edc38d93c78ca1c4c1c3e6a38f7448328`, Pages [40152576182](https://github.com/docssam1/lete-on/actions/runs/40152576182) 성공. 운영 공용예시/본체/측정표/B12/4진입점/미리보기 9파일 HTTP200·SHA256 검수본 일치(deployment.json). 캐시 버전 independent2.** 원장 「다른 문제도 이렇게 예시를 넣고 아이가 혼자 보고 이해할 수 있는지 전체 검수해」 후속이다. 기존 그림형 회차의 예시 억제 규칙을 고쳐 NL 학습에 「문제 그림 → 풀이 그림/실제 식 → 방법 → 채워진 답」을 붙였다. `app/paper-examples.js`는 주어진 문제의 값·정답 계약으로 64종 그림 위젯을 완성한다. 세기/종류 수/묶지 않은 수, 서수·앞뒤·전체, 분류·연결선, 가르기·수나무, 식·규칙 상자·도형 수, 표·수 묶기에 각각 다른 완성 모습을 쓴다. 기존 피라미드·십자·수기계·길 찾기 예시는 유지했다. 원본/채점 문항을 먼저 고정하는 기존 preflight를 NL 전체로 확대해 새 소개 예시를 겹치지 않게 뽑고, 채점 문제에는 답 표시를 넣지 않는다. 점검(noTeach)은 예시0을 유지한다. 현재 과정 밖에서 수동 선택하는 미대응 NL 위젯은 종전 인쇄 동작을 유지하며 새 예시를 그리다 전체 학습지를 중단시키지 않는다. 종전 예시 누락89참조 중 실제 추가 대상은 NL87개였고 나머지2개 그래프 그리기는 이미 `.nm-draw-example`이 있는 오탐이었다.
>
> **내용 대조/수정:** 숫자만 채우고 그림을 비워 두지 않게 했고, 복수 분할은 preset 외에 요구한 새 방법 수만큼 완성한다. 수 묶기는 동일 격자에 ①·②를 표시하고 각 합을 대응시킨다(연결·겹침 없음·목표 합 독립 검사). 종류 세기는 전체 개수와 구별하고, 저울은 질문의 무거운/가벼운 쪽과 설명·표시를 맞춘다. 줄 세기의 전체/앞/뒤/반대편 서수도 구분한다. 수나무의 합쳐지는 방향 설명, 원시 animal 토큰, 받거나 주는 그림의 SVG 크기, 상자·수직선·도형 값의 완성 빈칸도 바로잡았다. N-11 노트는 새 그림과 중복되는 수식 글을 덜어 큰 글씨 영어에서도 한 쪽에 들어온다. B-12에는 실제 오류(8×9 설명의 ‘2를 뺀다’, 24가 8단에 없다는 표기, 큰 배수일수록 더 많은 단이라는 주장)가 있어 같은 두 번째 수를 곱할 때의 2→4→8배 관계와 8×9=8×10−8로 고쳤다. 원문 생성기/문항/기존 음원 파일은 보존했고 녹음 재제작·실청은 이번 인쇄 검수 범위가 아니다.
>
> **전 과정에서 찾은 문제:** 정확한 완료 과정 점검을 일반 학습지로 바꿔 유형마다20문항과 램프·예시를 붙이던 봉투 경로 때문에 C18·C25 점검지가 생성되지 않았다. 소스의 pool.n(유형별8 또는6)을 그대로 쓰고 단일 t/lv·noTeach로 만든다. COUNT_CAP을 낮추거나 중복으로 채우지 않았다. C4 B08/B12 노트의 더 큰 본문 글씨를 실제 C4 클래스에서 부분 재측정했고, 다른1,320레벨/word/QR 측정은 완전일치다. DC3 필산/CH3 첫 설명/MD83 따라풀기 지면 넘침을 고쳤다. 확대 글씨는 DC3를1열, MD83 두 층 분수를4문제/쪽, 긴 따라풀기를 분할한다. 중등 확대 개념에서 넘치던 MD15/65 예시를 첫 따라풀기 쪽으로 옮겼다. CH6·MD21 긴 따라풀기와 중국어 수학 이야기의 긴 숫자 줄바꿈도 고쳤다. 기존 마법책/표지/인물 자산과 문항은 유지한다.
>
> **검증 근거:** 정규74+선택심화3과정의 실제398회차를 생성해 예시 유무·생성 완료·A4 배치를 대조했다. 학습 문항과 정상 점검22,462개는 문제 객체/순서/답이 이전과 완전일치했고, 달라진127유형회차는 모두 위26개 과정 점검의 공식 pool 수량 복구다(종전 생성 실패2회차는 별도). 유아19회차1,140문항 보존, 3언어×4글씨228조건에서 각60문항/60정답·쪽/칸/예시 패널 넘침·깨진 그림0. 새 회귀 검사 `check-paper-examples.js`: C0의97개 NL참조에서12시드씩 생성, 기존 전용 위젯을 제외한64종1,044문제에2,205검사 통과(입력 불변/등식/분할/그룹 연결·중복/선 연결/표·빈칸 완성/저울 등). C18·C25 실제 점검36/126문항·예시0·원래 레벨만 출제 확인. 수정 지면7책×3언어XL21조건 및 표준/0.7배/1.5배 주간16장 통과. level-concept/middle-concepts-math/learning-review 통과, train-steps는83,803문항·191,831줄의 등식/답 노출 검사 통과. 실제 PDF는 C0 14회차21쪽·18회차20쪽·C4 7회차23쪽, Poppler로3/11/12쪽 그림을 직접 확인했다. 88대표 예시/22접촉 시트를 직접 읽고 보완했다. 이는 전 과정 생성/배치 검사와 유아 세부 내용 검수를 구분한 기록이며, 실제 아동 사용성 실험을 했다는 뜻은 아니다.
>
> 한 차례 전수 실행에서 중3 선택 심화5회차의 MD21 Lv1 풀 확보 오류가1회 있었으며, 같은 주소 독립 재로드3회와 새 검수 브라우저1회에서는24문항 모두 정상 생성됐다. 원인은 확정하지 못해 `retry-extension.log`와 `final-retry/`에 남긴다. 398회차 결과는 이 재검사까지 합친 결과이며 최초 실행398/398 무오류라고 보고하지 않는다.
>
> 근거는 대화 시각화 폴더 `nm-independent-review-20261025/`의 before/after/final 책 데이터, catalog-final.json, comparison.json, stress.json, variants.json, model-audit.json, contacts/, output/pdf/ 및 검수 스크립트·로그다. 기존 교재 디자인/PDF 스킬 적용. index/drill/ws/placement-sheet의 공용 모듈·측정표·캐시 순서도 맞췄다. 현재 옆 창의 회차를 유지해 새 예시를 띄워 두었다. 학생/DB/문자/메일/Drive/음원 파일 쓰기0, 보호된 Claude 검토 문서 보존. 완료되지 않은 별도 과제(예: 상위 고대 기호 원전 대조)를 이번 검수로 완료 처리하지 않는다.

> **2026-10-25 13회차 깃발 문제를 이해할 수 없다는 지적 — Mac Codex, 운영 반영 완료. runtime main `ad28b6134ce6f061df9dc21e816b03160ee1f4fd`, Pages [40116310825](https://github.com/docssam1/lete-on/actions/runs/40116310825) 성공. 운영 exam.js/13-15.print.js/3진입점/공통미리보기 6파일 HTTP200·SHA256 검수본 일치 확인(deployment.json).** 앞선 검수에서 이동 화살표·정답은 확인했으나, 처음 보는 사람이 「어느 수부터 더하고 무엇을 답하는지」 이해하는 데 필요한 완성 예시를 놓쳤다. NL59 인쇄의 작은 깃발/삼각형 범례를 없애고 실제 출발·도착 원 바로 옆에 글자 표식을 붙였다. 허용 화살표와 원의 수는 유지한다. 연습 앞에 별도2×2 예시 한 문제를 넣었다: 같은 판의 두 경로를 각각 진한 초록 선·화살표로 그린 두 그림 → 경로의 세 수를 실제 덧셈식으로 합산 → 두 합 비교 → 작은 합을 답칸에 쓰는 완성 예. 출발/도착 수도 합산한다고 명시한다. 예시는 학습용이며 채점 문제에 답 경로를 표시하지 않는다. 기존 preflight 제외 풀을 NL59에도 적용해 연습60문항·기존 다른 예시를 먼저 고정한 뒤 중복 없는 소개 예시를 뽑고, 상위 레벨도 첫 설명은2×2로 시작한다. 점검(noTeach)에는 예시0. 예시 한 쪽을 별도로 두고 연습은2열×2행, 한 쪽 최대4문제로 배치한다. 개념 전용 쪽에서 「뒤4문항은 어려워요」를 미리 말하던 램프 띠는 빼고 실제 어려운 문제의 개별 표시는 유지한다. 해당13회차 책은20→21쪽, 문항·정답은각60 그대로다. 생성기·원본 과정·앱 게임/음성은 손대지 않았다.
>
> **검증/범위:** 실제13회차3언어×4글씨12조건에서60문항의 원본 객체/순서/정답은 수정 전과 완전일치. 길 찾기 개념/예시/연습의 신규 넘침·경로 노출·출발도착 누락0. 4레벨×3언어XL12조건 및3언어noTeach3조건까지 총27조건 검사. 별도96판에서 허용 방향·출발/도착 위치·최소합을 전 경로 탐색으로 독립 대조, 소개 예시24개에서 두 그림의 경로·합·채워진 답 일치 확인. 실제 A4 PDF21쪽과5쪽 Poppler 그림, 옆 창의 설명 예시를 직접 확인했다. 기존 문제도 발견: 영어/작게의 다른 유형 NL9-L3 계단6문항은칸+4px가 이전main과 동일하게 남는다(이번 NL59 수정으로 생긴 것이 아님). 같은 조건의 이전 NL59는+42~57px였고 이번4문제 배치에서 사라졌다. 따라서 「13회차 모든 언어/크기에서 모든 유형 넘침0」으로 보고하지 않는다. 근거 대화 시각화 폴더 `nm-path-lesson-20261025/`: verification.json, semantic.json, baseline-en-small.json, original-problems.json, lesson-page.png, practice-page.png, printed-lesson-page5.png, output/pdf/c0-round13-path-lesson.pdf 및 검수 스크립트. 교재 디자인/PDF 스킬 기준을 유지했다. 3진입점·공통미리보기 캐시버전 path-lesson1. 학생/DB/문자/음성/Drive 쓰기0.

> **2026-10-24 유아 학습지: 아이가 실제로 풀 수 있는지 전 유형 점검 — Mac Codex, 운영 반영 완료. runtime main `8779658aa2f95542e2e2e610255bc19c8988d73e`; 뒤이은 main 병합 `0b0b65a3f09494ff72747fbca5b54ee260d94ab2`의 Pages [40100050580](https://github.com/docssam1/lete-on/actions/runs/40100050580) 성공. 운영 exam.js/세 print.js/ws.html/공통미리보기 6파일 HTTP200·SHA256 검수본 일치 확인(근거 deployment.json). 자체 첫 배포40099965989는 뒤이은 다른 교재 병합으로 취소됐고, 그 수정분을 포함한 후속 배포를 확인했다.** 원장 「이제 이런 방법으로 네가 검수해」에 따라 현재 보던 C0의19회차·101 thread@level·1,140문항을 수집하고, 위젯별 대표102장면/17개 접촉 시트를 직접 읽었다. 검수 순서는 **아이 말로 지시 읽기 → 실제 그림에서 조건 찾기 → 풀어 보기 → 정답 대조 → 개념·예시·빈칸·A4 배치**다. 페이지 넘침 통과를 내용 검수 완료로 취급하지 않는다. 추가로 확인·수정한 것: ①NL3 무당벌레의 오른쪽 날개 수가 왼쪽에 그려지던 문제: 실제 알려진 쪽에 수를 쓰고 좌/우 표시 ②NL10 같은 물건 수가 다른데 수평이던 저울: 무거운 쪽이 아래 ③NL9 받거나 준 문장제: 시작 수만 있던 그림에 받은 묶음/준 것 빗금을 표시하며 답은 노출하지 않음 ④NL47 빨강·파랑 풍선/빨강·초록 사과/흰·노란 별/사탕 맛/쿠키 종류에 맞는 그림 ⑤NL64 예시 외 빈 줄이 한 줄 많았던 문제: 전체 유효 방법 수와 총 행 수 일치, 접시 최소1개 조건 명시 ⑥NL35 한 줄만 주면서 여러 방법을 요구하던 문구 정리 ⑦NL59 떠 있는 원만 있던 길 찾기: 허용된 오른쪽/위 또는 아래 화살표·대각선 금지·출발/도착 표시. N-02~15의 그림 없는 개념에 기존 예의 수/사물·수직선·수나무·분류·저울·십자 도식을 추가했다(N-01/04 전용 개념은 유지). 유아 노트의 일반 한글 설명 글꼴을 통일하고, 종이에 맞지 않는 「눌렀다가 다시 누르면 취소」·부정확한 「도형수/산가지」 등 인쇄 문구를 바로잡았다. 게임/음성 원문·생성기·문항·정답은 수정하지 않았다.
>
> **검증:** 19회차 한국어 기본 글씨 + 변경 유형이 있는7회차×3언어XL =40조건: 각60문항/60정답, A4폭190mm 쪽·문항 가로세로 넘침/이미지 실패/pageerror0. 모든1,140개 원본 문제 객체(시드·__uniqueKey·순서·답 포함)가 수정 전과 완전일치. 종이 질문1,140개에 클릭/터치 잔재0, 무당벌레24/저울6/받기·주기18/종류별 그림36/한 줄 그리기6/분할12/길12의 의미 검사 통과(길은 허용 경로 전수 탐색으로 최소합 독립 확인). 개념15개×3언어×4글씨180조건 넘침0. C0/C1/C4 주간 두 묶음6장 회귀 통과. 실제13회차 A4 PDF20쪽 및5쪽 Poppler 인쇄 그림 직접 검수. 근거: 대화 시각화 폴더 `nm-child-audit-20261024/`의 baseline/after contacts·all-rounds.json, final-rounds.json, semantic.json, book-verification.json, notes-audit.json, final-round*-example.png, printed-path-page5.png, output/pdf/c0-round13-child-reviewed.pdf. 교재 디자인·PDF 스킬 적용. 3진입점·공통미리보기 캐시버전 child-audit1. 검수 완료 범위는 **유아 인쇄물**이며 전체77과정 내용/운영화면 완료 주장 아님. 기존 미해결: 상위NL29 중국/그리스 기호 원전 대조, C38 영어XL47쪽10px 넘침. 학생·DB·발송·음성·Drive 쓰기0.

> **2026-10-24 5회차3쪽 모자·큰 동전 시각 단서 누락 — Mac Codex, 운영 반영 완료. runtime main `b0dbbf3894623bb85031266e72b72ba471a77184`, Pages [40078917280](https://github.com/docssam1/lete-on/actions/runs/40078917280) 성공. 운영 print.js/exam.js/ws.html/공통 미리보기 HTTP200·SHA256 검수본 일치.** 원장 「모자 쓴 친구도 없다」 확인: 화면 widgets의 personsRow에는 모자가 있으나 인쇄 personsP는 테두리만 그리고 모자를 빠뜨렸다. 인쇄 marked 인물에만 SVG 모자를 얹고 인물25px(기존17px)로 확대했다. 줄 인원·앞/뒤·모자 인물 위치는 기존 데이터 그대로다. 실루엣은 모자 없이 기존 높이를 유지한다. 같은 NL31의 큰 동전도 기존17/15px 차이에서26/15px로 명확히 구분했다. q=60/a=60 및 원문 숫자/TeX/정답 변경 전후 일치; 3쪽6문항 각각 총 인원·지시문의 서수·실제 모자 위치·모자1개 일치 검사, 동전10장면에서26/15px 확인. 유아19회차+5회차3언어XL 합22조건 A4폭190mm에서 쪽/문항 넘침·이미지 실패·pageerror0, 표시된 모든 인물마다 모자1개/그 외0 확인. 실제5회차 PDF와3쪽 Poppler 그림 검수. 근거 대화 시각화 폴더 `nm-people-hat-20261024/`(verification.json·semantic.json·page3.png·print-page3.png·output/pdf/c0-round5-people-hat.pdf). print 스크립트3진입점 및 공통 미리보기 캐시 버전 갱신. N-04 막대 개념 수정도 이번 배포에 함께 포함한다(직전072fed 배포는 후속 작업 중 취소됨). 학생/DB/발송/음성 쓰기0.

> **2026-10-24 N-04 말만 있던 개념 쪽을 그림으로 — Mac Codex, 운영 반영 완료. runtime main `b0dbbf3894623bb85031266e72b72ba471a77184`, Pages [40078917280](https://github.com/docssam1/lete-on/actions/runs/40078917280) 성공. 운영 print.js/exam.js/ws.html/공통 미리보기 HTTP200·SHA256 검수본 일치.** 원장 지적12쪽 「네 개까지는 하나씩 그려요」가 실제 막대 그림 없이 텍스트만 나왔던 문제를 고쳤다. 기존 N-04 한 쪽을 전용 도식으로 바꿨다: ①1·2·3·4 숫자와 막대 그림 ②네 막대+비스듬한 다섯 번째 막대→다섯 묶음/4+1=5 및 대각선도 하나로 센다는 설명 ③6~9를 다섯 묶음+추가 막대/5+1~4로 표현. 숫자·세로막대는 초록, 다섯 번째 막대는 감색으로 연결한다. 기존 nlTallySvg를 재사용해 표시 수와 실제 선 개수를 검사한다. 원본 유닛/음성/생성기·60문항/정답·16쪽 총량·기존 일차는 변경하지 않는다. A4폭190mm×3언어×4글씨 크기12조건에서 전용 개념1쪽/막대그림10개·모든 선 개수 일치/쪽·문항 넘침0·pageerror0, 변경 전후60문항/60정답 숫자·TeX·답 완전일치. 실제 PDF16쪽·12쪽 Poppler 그림을 root가 검수했다. 미리보기와3개 웹 진입점 버전 갱신. 근거 대화 시각화 폴더 `nm-tally-note-20261024/`(verification.json·tally-note.png·print-page12.png·output/pdf/c0-round4-tally-note.pdf). 교재 디자인/PDF 스킬 사용. 학생/DB/발송/음성 쓰기0.

> **2026-10-24 고대 숫자 개념 한 쪽 — Mac Codex, 운영 반영 완료. runtime main `a892531ce49f103597b436caf794df99ac2bfae6`, Pages [40076769292](https://github.com/docssam1/lete-on/actions/runs/40076769292) 성공. 운영 exam.js/ws.html/공통미리보기 HTTP200·SHA256 검수본 일치. 옆 창의 4회차 개념 쪽도 표시 확인.** 원장 지적에 따라 NL29@1·2의 기호 읽기/잇기 문제 바로 앞에 「옛날 숫자를 읽어 봐요」 한 쪽을 넣었다. 이 단계 생성기가 쓰는 마야·이집트·메소포타미아·로마 4체계의1~5 기호표, 같은3을 점/막대로 나타낸 완성 예시, I=1/V=5/IV=4 설명을 넣는다. 문제와 같은 NM_ANCIENT SVG를 재사용하고 별도 이미지/음성 API는 호출하지 않는다. 문항 생성·시드·정답·기존 연습 쪽별 정답 묶음은 그대로이며 noTeach·skipConcept에는 도입을 넣지 않는다. 기존 짧은 개념 문장은 중복하지 않는다. 인쇄 A4폭190mm, 3언어×4글씨 크기12조건에서 개념1쪽/표기호20개/연습보다 앞/페이지·문항 넘침0; 변경 전후60문항/60정답 숫자·TeX·답 일치. noTeach 별도6문항/개념0 확인. 실제 A4 PDF16쪽을 만들고9쪽 Poppler 그림을 root가 확인했다. 공통 미리보기의 ws URL에 버전을 붙여 iframe의 이전 HTML 캐시도 갱신한다. 근거 대화 시각화 폴더 `nm-ancient-intro-20261024/`(verification.json·intro.png·print-page9.png·output/pdf/c0-round4-ancient-numbers.pdf). 사용 스킬 `.claude/skills/gfield-textbook-design` 및 PDF. 범위는 첫 읽기4체계다. 상위 NL29@3+의 중국/그리스 등 기호 정확성은 이번에 손대지 않았고 별도 점검 필요(기존 중국5가 가로선 단독인 도식은 산가지 표준5와 대조 필요: https://mathshistory.st-andrews.ac.uk/HistTopics/Chinese_numerals/). 학생/DB/발송/음성 쓰기0.

> **2026-10-24 유아 학습지 말·그림·풀이 예시 — Mac Codex, 운영 반영 완료. runtime main `55e8ca14e333820480d2a4ae992b6ddb99321f1e`, Pages [40072780747](https://github.com/docssam1/lete-on/actions/runs/40072780747) 성공. 운영 exam.js/ws.html HTTP200·SHA256 검수본 일치.** C0 19회차/101 thread@level의 인쇄 문구를 점검했다. 원장 지시대로 N-04 제목을 「여러 방법으로 수 나타내기」로 표시하고, 매칭·기수법·순서수·견주어 등을 쉬운 말로 바꾸거나 분류·이웃·차·꼭지점의 뜻을 설명한다(한국어 인쇄용 exact-copy 사전52개; 앱/음성 원문·생성기 미변경). 줄서기 사람 이모지는 기존 캐릭터 PNG9종으로 치환해 노란 피부 글꼴 이모지를 없애며 인원·순서·정답은 보존한다. NL5/11/12의 그림 전략 문제에 피라미드·수 기계·길 잇기·더하기 모양·10원 세기 완성 예시를 추가했다. 기존 연습/기존 예시 풀을 먼저 고정하고 새 예시를 별도 추출해 후속 문항을 밀어내지 않는다. noTeach 점검에는 예시가 나오지 않는다. C0 19회차 각60문항/60정답의 숫자·원문TeX·답이 변경 전과 동일하고 페이지 넘침/사람이미지실패/pageerror0; 한국어 큰글씨 및 3언어 아주큰글씨13조건도 넘침0. N-04 실제 제목 교체·noTeach 6문항/예시0 및 C0/C4 주간4장 회귀 검사 통과. 첫 책은 그림 예시를 위해16→17쪽이며 문항 수는 그대로다. 옆 창의 N-04/11쪽 제목을 실제 확인했다. 근거 대화 시각화 폴더 `nm-preschool-review-20261024/`(review.json·extra.json·neighbor/people/title.png). 검증 범위는 유아 인쇄물이며 프로그램 전체 재검수/기존 C38 영어XL 넘침 해결로 보고하지 않는다. 학생/DB/발송/음성 쓰기0.

> **2026-10-24 일차 표시 가독성 개선 — Mac Codex, 운영 반영 완료. runtime main `43a9969549198f4088766de57a67be8110fb208c`, Pages [40071280950](https://github.com/docssam1/lete-on/actions/runs/40071280950) 성공. 운영 exam.js/ws.html HTTP200·SHA256 검수본 일치, 옆 창의 큰 1일차 제목도 확인했다.** 기존 오른쪽 위11px 표시만으로 일차가 보이지 않는다는 원장 지적을 반영해 학습 제목 앞에 큰 일차 배지를 넣고 러닝헤드도14px로 키웠다. 마법 노트는 큰 제목 앞, 일반 문제는 유형 제목 앞에 표시한다. 기존 assignStudyDays/목차와 동일한 날짜를 사용하며 현재 C0 예시는1·2·3일차다. 날짜 배정·문항·정답·쪽 수·진도/문자 설정은 바꾸지 않는다. 유아/초등/고등 × 언어/큰글씨7조건 신규 넘침0·일차일치·16px이상 제목배지, C0 60문항/정답 원문 완전일치 확인. 인쇄 PDF16쪽과3쪽 Poppler 렌더를 확인하고 옆 창을 새로고침했다. 근거 `nm-study-days-20261024/verification.json`·day1/day2.png·output/pdf/c0-study-days.pdf. 별도 확인: C38 영어 아주큰글씨54쪽 중47쪽의10px 넘침은 이전 main에서도 똑같으며 이번 변경으로 늘지 않았다(기존 항목, 미해결). 학생/DB/음성/발송 쓰기0.

> **2026-10-24 N-01 수 세기 빈 지면·순서 개선 — Mac Codex, 운영 반영 완료. runtime main `975be28cb10a2ae7509c9d76ab221cdb3349eabd`, Pages [40070242372](https://github.com/docssam1/lete-on/actions/runs/40070242372) 성공. 운영 exam.js/ws.html HTTP200·SHA256 검수본 일치를 확인했다. 최종 공통 PDF는 이름 빈칸으로 재생성하고 A4/16쪽·3쪽 Poppler 재렌더도 확인했다.** 원장이 본 C0/첫 회차13쪽은 작은 설명/규칙만 위에 있고 아래가 비어 있었다. N-01 전용 한 장을 기존 병아리 PNG로 다시 구성했다: 3마리를 짚으며 하나·둘·셋/1·2·3 같은 색 짝 → 4마리 아래 하나·둘·셋·넷 따라 쓰기 → 한 번씩 짚기/마지막 수의 뜻. 개념을 C0의 교과 연습 앞에 놓아 기본16쪽 책의3쪽으로 이동한다. 이미지/음성 API·TTS/원문 유닛 데이터 변경0. N-01 전용 고정 한 장은 일반 NM_PRINT_MAGIC 측정표를 쓰지 않고 실제 페이지로 검사했다. 아주 큰 글씨에서는 그림·간격만 줄이고 글씨 선택은 보존한다. 3언어×4글씨 크기12조건에서 한 장·그림7·따라쓰기4·색 짝·그림 로딩·겹침/쪽넘침/머리말바닥충돌0; 원래 60문항/60정답 완전일치, C0 주1·2회 두 책/기존 C4 수직선·지면54문항 회귀 통과. 실제 A4 PDF16쪽을 만들고 Poppler로3쪽 재렌더해 root가 검수했다. 옆 창의 로컬 링크 #nm-counting-note로3쪽을 열었다. 근거 대화 시각화 폴더 `nm-counting-note-20261024/`(verification.json·before/counting-note/png·output/pdf/c0-counting.pdf). 학생/DB/발송/음성 쓰기0.

> **2026-10-24 학습지 끝 아래 스크롤→다음 회차 — Mac Codex, 운영 반영 완료. runtime main `5d7ed1b0928d31ef085944f6eea12f2dadc30165`, Pages [40066759585](https://github.com/docssam1/lete-on/actions/runs/40066759585) 성공. 공개 preview HTTP200·SHA256 검수본 일치 확인. 이전 요청제한429는 이번 단일 조회에서 발생하지 않았다. 옆 창의 Mac 미리보기에도 적용했고 현재 사용 중인 문서를 추가로 새로고침하지 않았다.** 공통 미리보기 프레임에만 끝 안내/다음 회차 버튼과 바닥에서 추가 하향 wheel·한 손가락 위스와이프·PageDown/↓/Space 전환을 연결했다. 마지막 회차→다음 과정, 목록 마지막은 종료 안내다. 일반 중간 스크롤·상향·가로/확대 제스처·입력란 키·메뉴높이 변경으로는 전환하지 않는다. 한 전환당 잠금/세대 확인/이전 리스너 정리를 쓰며 새 문서는 맨 위부터 열고 초기250ms wheel 관성을 막는다. 메뉴 접힘 상태를 유지한다. 안내는 print에서 숨기며 문항/정답/실제 배정/발송은 바꾸지 않는다. 실제 Chromium wheel/버튼/키보드/native CDP touch, 일반/상향 유지, 빠른 중복wheel 1회 전환, C0 마지막→C1 첫 회차, 중3심화 마지막 종료, print 안내 숨김/pageerror0 통과. Mac 옆 창 C0/2회차의 다음3회차 안내도 확인했다. 근거 대화 시각화 폴더 `nm-scroll-next-20261024/verification.json`. 학생/DB/문자/음성 쓰기0.

> **2026-10-24 공통 학습지 위 메뉴 크기 조절 — Mac Codex, 운영 배포 완료. runtime main `7b9673c5e1c1783a1d1190ee40903f0cfe0b5473`, Pages [40066006000](https://github.com/docssam1/lete-on/actions/runs/40066006000) 성공. 공개 도메인이 HTTP429(요청 제한)를 반환해 이번 배포본 HTTP/SHA 대조는 보류했다. 재시도를 반복하지 않고 동일 파일의 Mac localhost 미리보기를 옆 창에 열어 C0/2회차 유지·메뉴 접힘/슬라이더0/실제 학습지 표시를 확인했다. 스크롤600px 유지도 별도 실제 브라우저 검사 통과.** 원장 “위 메뉴 크기 조절 가능하게…학습지가 잘 안보여”를 반영해 미리보기만 수정했다. 상시 표시되는 작은 도구줄의 메뉴 접기/펼치기·높이 슬라이더, 메뉴 아래 드래그 분리선을 제공한다. 분리선은 키보드 ↑↓/Home/End, 슬라이더는 클릭·터치·키보드로도 조절한다. 메뉴는 자체 스크롤하고 학습지가 남은 화면을 채우며 160px 이상을 보존한다. 숨긴 메뉴는 hidden 처리해 탭 진입을 막고 메뉴 안의 초점은 접기 버튼으로 복귀한다. 과정·회차·이름/iframe 문서·문제·인쇄/개인진도/문자설정은 변경하지 않는다. UI/UX Pro Max의 dragging movements/keyboard 지침과 기존 교재 디자인 규칙을 적용했다. PC1440/폰390·320/가로844×390 실제 브라우저4조건에서 접기·펼치기·키보드·마우스드래그·모바일 slider 터치, 같은 과정0/2회차·문항 유지·가로/페이지 넘침0·pageerror0 통과. 390px에서는 학습지 영역567→743px. root가 PC/폰 캡처 검수. 근거 대화 시각화 폴더 `nm-menu-resize-20261024/`. DB/음성/학생/문자 쓰기0.

> **2026-10-24 전체 공통 학습지 열람 — Mac Codex, 운영 반영 완료. runtime main `56187c171e3135401af02896a79f2cba7c08fddc`, Pages [40064839549](https://github.com/docssam1/lete-on/actions/runs/40064839549) 성공. 공개 preview HTTP200·SHA256 검수본 일치 및 실제 옆 창의 77과정/398회차 로딩 완료를 확인했다.** 대표 8개 예시였던 미리보기를 정규74과정+중등 선택심화3과정, 총398학습회차의 열람 목록으로 확장했다. 실제 ws 프레임이 읽은 공식 NM_COURSES/studyPlan/선택심화 데이터를 그대로 써 별도 진도표를 복제하지 않는다. 과정·회차 선택/이전·다음(과정 경계 이동 포함)/크게 보기/직접링크를 제공한다. 표지에 월호는 없고, 공통 표준회차를 보여주며 실제 학생의 개인 속도·문항량·심화·발송설정은 변경하지 않는다. 77과정/398회차 목록 일치, 유아·초등 과정점검/중등/고등 마지막 회차/선택심화 1~12 등 실제12조건의 문항·정답 수 일치와 심화 단일refs 일치, 직접링크·이전이동·390px 넘침0·pageerror0 통과. root가 PC/폰 캡처 검수. 근거 대화 시각화 폴더 `nm-common-catalog-20261024/`. DB/문자/음성/학생기록 쓰기0.

> **2026-10-24 과정별 공통 표지 정정 — Mac Codex, 운영 반영 완료. runtime main `55179ae8c073a248e7e2c823e38cd89fa73ce075`, Pages [40064183302](https://github.com/docssam1/lete-on/actions/runs/40064183302) 성공. 운영 series JS·preview·ws 3파일 HTTP200·SHA256 일치와 실제 오른쪽 유아 표지 월호/주차 삭제를 확인했다.** 원장 최종 지시 “과정만 쓰면 되지”를 반영해 표지의 월호·달력 월·주차를 삭제했다. 과정 번호·제목·이름을 유지하며 캐릭터와 색도 달력과 무관하게 과정별로 고정한다. 미리보기의 월 선택을 없애고 유아 C0부터 연다. 학습 안내의 월호도 삭제했다. 기존 개인 계획/문항/정답/주1·2회 발송 설정은 변경하지 않았다. 모델444·실제 브라우저12조건·C0/C4/C38 문제/정답 완전일치(60/54/114문항), A4 넘침0·외부쓰기0 통과. 근거 `/tmp/nm-course-series3/series-browser.json`. 모듈 `20261024-course-series3`. 아래 월별 표지 기록은 이전안이며 이 지시로 대체한다.

# Numbers of Magic — 인수인계서 (통합본)

> **2026-10-24 레벨·월별 교재 시리즈 운영 반영 완료.** runtime `c9f8bb85a6b7f269629c80c9c302fdc97b20eedc`(시리즈 v2), 최신 main `89fd8c87f8afa3b90db143dff97024736b7699b6`에 포함되어 Pages [40063539869](https://github.com/docssam1/lete-on/actions/runs/40063539869) 성공. 중간 두 run은 후속 커밋으로 superseded/cancelled됐고 최종 성공본의 수의 마법 파일은 검수본과 동일하다. index/drill/ws/exam/series JS·CSS/실제 교재 preview 7파일 HTTP200·SHA-256 일치, 운영 미리보기→실제 C4 iframe ready=true/캐릭터1/10월호/v2도 읽기 검증했다. 유아 저해상도 기본 이미지는 기존 고해상도 happy 이미지로 바꾸고 그림/캐릭터 분리도 확인했다. 실제 PDF3권(16/25/46쪽)을 수정본으로 보관하고 Poppler로 재렌더했다. 근거 `nm-monthly-series-20261024/deployment.json`·`verification.json`·`output/pdf/`. 실제 학생/문자/Storage·DB/Edge 변경0. 아래 ‘반영 준비’는 직전 검증 기록이다.

> **2026-10-24 레벨·월별 수의 마법 학습지 시리즈 — Mac Codex, 로컬 검증 완료·웹 반영 준비.** 원장님이 ‘우리도 이런 식으로 학습지 디자인을 만들자, 레벨·월별, 우리 캐릭터, 중고등은 이 디자인’으로 정정했다. 앞선 A/B/C 표지 선택 질문은 이 지시로 대체됐으며 다시 확인을 요구하지 않았다. `worksheet-series.js/css`를 앱/문제은행/문자 웹 학습지 공통 인쇄 경로에 연결했다. 유아·초등은 기존 숫자·사람 마법사·기호 캐릭터, 중·고등은 깊은 초록/와인/먹색과 금선 수학 모형을 쓴다. 실제 과정 단계와 해당 주 월요일의 연·월로 월호를 만들고 레벨×월에 따라 캐릭터/배색을 재사용한다. 이미지 생성 API0. **월별 편집 시리즈 안에 주간 개인 배정을 담는 방식이며 월간 문제집 전체를 새로 합본하는 기능은 아니다.**
> 구성: 별도 시리즈 표지1쪽 + 기존 표지를 학습 안내/목차로 개편 + 기존 개념/예시/따라풀기/연습 + 정답. 본문 머리띠·날짜 배지·캐릭터와 안내 상자 톤을 시리즈에 맞췄다. 목차 0문항 활동은 ‘활동’으로 표기한다. 추가 표지1쪽을 포함해 본문 시작3쪽/목차/정답 분할/총 쪽수를 함께 보정했고, 표지에는 쪽 번호0. 글꼴과 그림 decode 완료를 자동 인쇄 준비에 포함했다. 실제 문제·정답·seed·범위·주간 속도/분량/선택 심화·저장·포인트·서버/문자발송 규칙은 변경0. 이름은 기존 n/앱 이름 입력이 있는 경로에 표시하고 비식별 SMS 링크는 이름 빈칸을 유지한다.
> 검증: 모델444조건(74과정×3언어×2월, 연도 경계/과정0)·실제교재12조건(3언어, 유아/초등/중고등/미적분, 월 변경)에서 문항=정답·글꼴/캐릭터 로딩·A4 넘침0. 유아60/초등54/공수1 114문항과 정답은 디자인 이전 실제 renderer와 동일했다. 실제 PDF3권 16/25/46쪽으로 목차 총수와 일치했고 Poppler 첫 쪽을 재렌더해 시각 확인했다. 중등 심화 인쇄432문항/편집기 재생성6/6/필수조건5레벨, 문자 링크 개인12+invalid10+legacy3/1,304문항도 통과했다. ladder/stages/about/sync36·서버공용runtime해시 gate 통과. 모델/3entry 로딩검사를 Pages/PDF CI에 추가했다. 근거 `nm-monthly-series-20261024/`. 실제 학생·API문자·Storage 업로드·DB/Edge·음성·Drive 변경0. 보호된 Claude 문서 보존. 작업자는 root Mac OpenAI/Codex 단독이며 새 agent/Claude 호출 없음. 기존 GFIELD 디자인 스킬과 PDF 검수 스킬 사용. `docs/worksheet-series-preview-20261024.html`에서 실제 전체 교재를 확인할 수 있다. 아래 ‘표지 시안 대기’는 이전 기록이다.

> **2026-10-24 주간 표지 A/B/C 실제 과정 비교 — Mac Codex 로컬 시안, 운영 미적용.** 사용자가 공통/개인 학습지·속도/심화·이름/주차의 API 비용을 물었고 기존 Claude Design/FC 공개 표지3안을 참고로 제공했다. 실제 캔버스 비공개 링크는 웹 도구에서 열리지 않아 저장소의 동일 공개 시안을 읽었다. GFIELD 교재 디자인 스킬의 ‘시안 확인 후 운영 적용’에 따라 `docs/weekly-cover-preview-20261024/`에 실제 과정9개(A/B/C 27표지)의 비교본을 만들었다. 이름·날짜·속도·B바탕 입력을 바꿀 수 있고 과정에 따라 수 배열/묶음/소인수 나무/정사각형/넓이/함수 그림이 바뀐다. 기존 글꼴·로고, 직접 작성 SVG만 사용하며 생성형 이미지/API 요청0. 시안은 문항·실제 개인 계획·발송 설정을 바꾸지 않는다. 1440/375px 총54표지에서 글꼴 로딩·제목/부제·그림과 발행처 겹침·가로 넘침0, 메타데이터 변경·외부요청0 통과. 중3 B안 A4 print media도 시각 확인했다(실제 PDF파일 생성은 아님).
> 시안 로컬 주소 `http://127.0.0.1:8771/number_magic/docs/weekly-cover-preview-20261024/`, 오른쪽 browser탭 열기 요청은 queued. 선택 질문(‘A 기본+B/C 선택 / 과정별 자동 / B통일’) 제출 후 응답 대기다. 운영 renderer/style·DB·문자·음성 변경0, 커밋은 로컬 시안 보관용이며 main/Pages 반영 전이다. 비용 설명: 같은 주차/배정refs/문항수 조건이면 공통 생성기가 같은 문항을 만들며 속도=배정 진도, amount=문항수, 선택심화=추가 묶음을 조절한다. 이름·주차는 문자열 삽입으로 AI API 비용 없음; 문자/서버/저장비와 구분한다. **현재 운영 member resolver는 비식별 설정만 내보내 SMS 웹 표지 이름은 빈칸일 수 있고, batch PDF는 n 입력 이름을 표시한다. 이름이 이미 모든 SMS 웹 표지에 자동 표시된다고 보고하지 않는다.** 근거 `nm-weekly-cover-review-20261024/`. 다음: 사용자 방식 선택 뒤 운영 표지 연결·실제 인쇄 검증.

> **2026-10-24 개인 심화 자동 문자 운영 연동 완료.** runtime main `0bccc967635e5c9dd2c4f0d13b4efca3688993c7`, Pages [40058355684](https://github.com/docssam1/lete-on/actions/runs/40058355684) 성공. 운영 w/ws/delivery-plan 3파일 HTTP200·SHA-256 일치, nm-membership v7/weekly-notify v21의 배포 소스6파일 일치를 확인했다. 웹→Edge→DB 순으로 활성화했고 DB 적용 뒤 합성검사도 BEGIN/ROLLBACK 통과했다. 실제 기록된 migration `20261024033021_nm_personal_worksheet_delivery.sql`에 로컬 파일명을 맞췄다(최초 CLI 생성31721, SQL내용 동일). RPC/private helper 권한 검증, 실제 함수 기동 시 미등록token404/trigger미제공403 차단 확인, 보안 advisor는 전후 동일(INFO43·기존 Auth WARN1). 다음 정기 발송부터 서버에 저장된 개인 설정/심화와 같은 주간 학습지가 나간다. 테스트 중 실제 문자·실학생·Storage 쓰기0. 근거 `nm-personal-delivery-20261024/release/deployment.json`. 아래 ‘반영 준비’는 직전 검증 기록이다.

> **2026-10-24 개인 심화 계획 자동 문자 연결 — Codex / Mac, 검증 완료·운영 반영 준비.** 원장님이 ‘개인 심화 계획도 학습지 자동 문자 발송에 연동해 진행’으로 지시했다. 관리 설정이 없고 본인 계정에 연결된 학생은 cloud state.learningPlan/요청 주 learningPlanHistory의 시작 회차·속도·문항 수·주기·선택 심화·심화중 앵커/정확한 다음 원본 재개 위치를 새 deliveryPlanVersion `20261024-personal1` snapshot에 고정한다. 학원 learning_settings가 있으면 기존 관리 설정이 우선한다. 기존 토큰·옛 설정 snapshot·실제 진도/정답/포인트는 갱신하지 않는다. 과거 legacy baseline은 명시 표식으로만 옛 출력 유지, 잘못된 개인 설정은 일반 학습지로 추정 전환하지 않는다.
> 링크: `/w/?m=` → 서버의 비식별 고정 설정 → ws의 `dv/dp` → 공용 position/plannedEnvelope 순으로 앱과 같은 주간 문항을 만든다. 현재 기기 localStorage나 이후 바뀐 개인 설정은 이미 발급한 링크를 바꾸지 않는다. 개인 w2는 한 주 배정 전체를 봉투1개로 보내 k2 중복 문자를 막는다. 빈 주·시작 전·종료 후에는 선점·발송0이다. 별도 SQL 근사 공식을 만들지 않고 5개 앱 공용 모듈 원문/최소 과정 메타데이터로 생성한 private ESM을 weekly-notify가 재사용한다. builder `--check`를 Pages·주간 PDF CI gate에 추가했다.
> PDF: 생성기도 service-only system_delivery의 회원·동의·관리/개인 snapshot 결과를 우선한다. 개인 파일은 전체 설정을 포함한 HMAC128bit 경로와 overwrite=false로 보존한다. config 누락·부정합이면 예전 PDF로 우회하지 않는다. 자동 DRY 조회는 snapshot DB 쓰기 전에 막고 기존 수동 합성 DRY 경로는 유지한다. 기존 관리·무계획 학생의 URL/8hex token/k2 seed 계약은 유지한다. 실제 문자 발송 시간·연락처·유료 기간·보호자 동의 기준은 변경하지 않았다.
> 검증: handler44/발송7/기존notify 통과, PDF계약111조건, 실제 전체 과정 대비 서버 일정7,720조건(scheduled5921/empty1799) 일치. 실제 browser 개인12조건·1,304문항=정답1,304·A4 550지면 넘침0, invalid10종 차단, legacy3경로 유지, 같은 토큰의 다른 localStorage 재열기에서도 문항 동일. DB 최종 migration+합성 회원/개인/심화/resume/history/잘못된 설정/동의·기간·관리 우선/옛 링크 불변 검사는 BEGIN/ROLLBACK 통과했고 helper/RPC 원복을 확인했다. 처음 SQL CASE 괄호 오류는 rollback 상태에서 수정 후 최종본으로 다시 통과했다. root는 모바일 링크/실제 첫 인쇄쪽을 시각 확인했다. 문자·메일·실학생/Storage 쓰기0이며 실제 알리고 발송을 시험한 것은 아니다. 근거 `nm-personal-delivery-20261024/`.
> 반영 순서: 웹 호환 reader → Edge(nm-membership/weekly-notify) → DB 새 snapshot 생성 활성화. CLI2.122.0 공식 checksum 확인 후 migration new로 `20261024031721_nm_personal_worksheet_delivery.sql`을 생성했다. 새 테이블·공개 권한 확대 없음, 새 private helpers는 PUBLIC/anon/authenticated EXECUTE 회수. 담당: root(DP모듈/w/ws/CI/통합·DB검수·배포), calculus_server(SQL/Edge/발송), calculus_duration_check(PDF/공용runtime·독립검수), calculus_browser(실제 링크/지면), 동일 Mac worktree의 OpenAI/Codex. 사용 스킬 Supabase/해당 SQL 최소권한 지침, 기존 GFIELD 교재/검수 규칙. 보호된 Claude 문서·음성·원본 교재·Drive 변경0. 아래 ‘자동 문자 제외’는 직전 단계 기록이다.

> **2026-10-24 중등 선택 심화 실제 계획 운영 반영 완료.** runtime main `a9352876f157be2d85a4b7d817bb751f90bda4ff`, Pages [40056723520](https://github.com/docssam1/lete-on/actions/runs/40056723520) 성공. 운영 index/심화데이터/high-pacing/learning-plan/plan-control/guidance/main/exam/styles 총9파일 HTTP200·SHA-256 검수본 일치를 확인했다(`nm-middle-extension-20261024/release/deployment.json`). 기본10주, 선택 시12묶음6주 추가 총16주이며 실제 개인 속도에 따른 예상일을 보여준다. 실제UI7경로·인쇄432문항/432정답·필수조건5레벨을 확인했다. 앱 계획·월표·편지함/인쇄에 적용됐고 자동 문자 발송은 기존 학원 DB 설정 기준이다. 아래 ‘웹 반영 준비’는 직전 검증 기록이다.

> **2026-10-24 중등 선택 심화 실제 계획 연결 — Codex / Mac, 로컬 검증·웹 반영 준비.** 원장님이 ‘중간/끝에 심화를 안내하고 미선택이면 다음 연산’, ‘심화 선택 시에만 총4개월’을 확정한 뒤 ‘다음 진행’으로 실제 연결을 지시했다. 기본은 각 학년의 1학기 연산20묶음/주2묶음10주(약2.5개월) 그대로이고, 선택한 학년만 C31/C34/C37 뒤에 선택심화12묶음/6주를 추가해 표준 총16주(약4개월)로 만든다. 중간 선택은 현재 기본 회차를 이어가며, 완료 뒤 선택은 심화1묶음부터 시작한다. 이미 다음 학년 첫 과정 일부를 진행한 뒤 늦게 선택하면 extensionAnchor.resume에 정확한 원본 회차를 보존해 심화 종료/제거 후 그곳에서 재개한다. 개인5속도/주당묶음/문항수는 유지하고 실제 예상일을 별도로 보여준다.
> UI: 기존 관심보기·계속하기·무응답은 계획을 바꾸지 않는다. 상세의 ‘심화 포함 계획 설정’ →12주제/기본10+선택6/현재기준 완료일 미리보기 → 명시적 적용만 반영한다. 취소/Escape/닫기는 변경0, 저장 실패는 선택 기록을 포함해12필드를 복원한다. 관리 계획은 안내와 잠금, 등록 후 선택해제·심화중5단계속도 조절·이어서모험→심화봉투가 연결된다. 종이 학습자도 진도 카드의 ‘중N 선택 심화 계획’으로 직접 살펴볼 수 있다. 실제 도장50%/100% 중간/완료 안내는 유지한다.
> 내용: 새 data/middle-extension.js에 학년별12묶음×3=36묶음, 기존 고급 레벨의 선별·종합·적용·다음 과정 연결을 편성했다. ‘새 유형12개’로 주장하지 않는다. 중3은 삼차식의 인수정리·인수분해와 치환 사차식까지 기존 검증 레벨로 연결하고, 기본 C36에 이미 있던 MD25@1·2를 새 심화로 다시 추가하지 않는다. 원본 NM_COURSES.sessions/기본 studyPlan/옛 회차번호/광고 기본74과정은 바꾸지 않았다. 심화 ref.kind/extensionId는 별도이며 가짜 core sourceIndices를 붙이지 않는다.
> 연결: HIGH.timeline을 일정·assignment·position·월표가 공유한다. 선택 설정/현재 심화 앵커/다음과정 재개 위치는 learningPlan과 주별history에 깊은 복사로 보존한다. 표준 비교는 미선택기본10주, 개인 월표에는 사람용 심화 제목·별도 완료 예상일이 표시된다. 앱 편지함/인쇄는 plannedEnvelope가 심화12개의 실제원본 정의를 검증해 생성한다. 기존 코어 봉투 API는 byte대조했다. 인쇄에는 MD26@3의 중근, MD20@5·MD25@3의 작은 수부터, MD93@2·3의 정수 근 조건을 해당 문항·예시·따라풀기에 보존했다(출제조건의 누락 수정이며 원본 문제·정답은 불변). **DB/Edge/자동문자 발송 경로는 이번 범위 외이며, 자동 문자/PDF가 개인 선택심화와 동기화됐다고 보고하지 않는다.** 기존 발송 링크 snapshot은 그대로다.
> 검증: 새 선택일정3,269조건(10주/16주·5속도·학년경계·모든late-end원본부분재개·심화중재앵커·history), 기존 계획14,220조건·중등160조건/3,576봉투·고등433조건/1,860봉투·미적분260조건, 안내18모델/상태11조건, 배포gate(ladder/stages/about/sync self-test36) 통과. 36묶음의90주간봉투·540세트·4,968문항 생성/중복/NaN/라벨 검사 통과. 실제UI7조건(중1/2/3 중간·끝+late-end,320/390/1280·3언어)에서 관심/미선택/취소/적용/저장실패/관리잠금/이어서하기/심화중속도/제거/재접속/완료기록보존 통과. 실제인쇄 6봉투432문항/432정답, 편집기→재생성→인쇄6/6 일치, KaTeX오류·넘침·중복개념·무관한읽기0 통과. 선택77레벨의 prompt/tex 조건을 독립대조하고 필수조건5레벨은 실제DOM 문항/예시/따라풀기에서 확인했다(모든 정답의 독립 전수검산을 뜻하지 않음). root는 수정된 중근조건 인쇄지·심화미리보기·월표·편지함을 시각 확인했다. 근거: 대화시각화 `nm-middle-extension-20261024/`.
> 담당: root(main/guidance/styles/index/통합), calculus_duration_check(high-pacing/learning-plan/plan-control 및 순수검사·독립읽기검수), calculus_server(심화데이터/exam/실제문항·인쇄검수), calculus_browser(합성프로필 실제UI7조건), 동일Mac worktree·OpenAI/Codex. 사용스킬 ui-ux-pro-max/기존 GFIELD 디자인·교재 지침. 실제DB·학생기록·문자/메일·음성·Drive·보호된Claude검토문서 변경0. 아래 운영반영은 직전 작업이다.

> **2026-10-24 진도 이동·5단계 속도 운영 반영 완료.** runtime main `73fd34bf42c09ba3245b38cbae6cfc7cb66b94ac`, Pages [40009304426](https://github.com/docssam1/lete-on/actions/runs/40009304426) 성공. 운영 index/main/exam/styles/plan-control 5파일 HTTP200·SHA-256 검수본 일치 확인(`nm-progress-speed-20261024/release/deployment.json`). 최종 브라우저7조건·원본계획14,220조건·인쇄봉투8조건 통과. 앱 진도/월별/앱 편지함 인쇄 범위이며 자동 문자 전달은 기존 학원 DB 설정 기준이다. 아래 ‘웹 반영 준비’는 직전 검증 기록이다.

> **2026-10-24 진도 이동·5단계 속도 통합 — Codex / Mac, 로컬 검증·웹 반영 준비.** 원장님 ‘진도 업다운 쪽도 속도 조절’을 반영했다. 로드맵 머리/본문의 ‘진도·속도 조절’에서 이전·다음 과정, 과정·정확한 시작 회차, 0.7/0.85/1/1.25/1.5배 속도를 미리 보고 명시적으로 적용한다. 주당 묶음·계산 문항 수는 상세로 두고, 기존 유아·초등 계획 기준과 전체 기간은 접었다. 모달은 초안만 바꾸며 취소/Escape/바깥 클릭은 저장하지 않는다. 완료 진도·진단 결과·포인트·보유·학교정보·원본 highSchedule은 그대로다. 관리 계획은 잠금과 학원 변경 요청 안내를 표시한다.
> `app/plan-control.js`가 원본 회차 선택·주별 위치·이번 주 월요일부터 변경·주별 설정 이력을 공통 계산한다. 별도 learningPlan이 최근에 구경/학습한 유닛과 옛 highSchedule보다 우선하며, 기존 계획이 없는 계정의 우선순위는 유지한다. 속도·주기만 바꿔도 예전 시작일부터 소급해 진도를 뛰지 않고 이번 주 실제 예정 회차부터 이어간다. 묶음 안의 원본 부분 시작도 유지한다. 최초 변경 이전 주는 legacy 설정, 변경 이후 주는 해당 주 계획을 읽는다. 같은 주 여러 변경은 해당 주 항목만 대체한다. 저장 실패는 생성된 기본 일정·버전표식을 포함해 관련 11필드를 복원한다. 진단 속도 적용·학습지 주기 조절도 같은 함수를 쓴다.
> 월별 계획과 지도 시기는 같은 project 마일스톤을 읽고, 앱 편지함은 해당 주 원본 refs를 NM_EXAM.plannedEnvelope로 인쇄한다. 기존 weeklyEnvelope·공유 URL·DB·Edge·자동 문자 발송 경로는 변경하지 않았다. **이번 개인 조절의 검증 범위는 앱 계획/앱 편지함·인쇄다. 자동 발송은 기존 학원 DB 설정을 우선하므로, 개인 learningPlan과 자동 문자/PDF 동기화 완료를 주장하지 않는다.** 기존 발송 링크의 저장된 snapshot도 바꾸지 않았다.
> 로컬: 계획 순수검사14,220조건(5속도·모든 중고등 원본 부분시작·누락/중복0·초등/중등/고등/미적분 경계·KST·과거 이력), plannedEnvelope 실제원본8조건, 월별계획·flow/statistics14조건, 배포gate(ladder/stages/about/sync self-test36) 통과. 브라우저1차6조건(320/390/1280·한/영/중)에서 취소·적용·재진입·5완료일·첫/마지막 과정·44px·넘침0·저장실패·관리잠금 통과. 강화한 최종 브라우저7조건 모두 통과했다. 실제 지난주 봉투(원본회차/드릴/seed/옛속도) 보존,5적용조건의 refs→실제인쇄원본 일치 및 지도종료주=월별마일스톤 날짜 일치, C38 원본2회차 부분시작/속도-only 보존을 확인했다. root가390한국어/320중국어 헤더와모바일 모달을 직접시각검수했다. 근거: 대화 시각화폴더 `nm-progress-speed-20261024/`.
> 담당: root(main/styles/index/통합), calculus_duration_check(plan-control/순수검사 및 독립읽기검수), calculus_server(exam의새 API/전용검사), calculus_browser(합성프로필 실제브라우저검수), 동일 Mac worktree. 공급자는 OpenAI/Codex이며 별도 Claude 호출은 하지 않았다. 사용스킬 ui-ux-pro-max 및 기존 GFIELD 디자인 규칙. 음성·실학생/DB 쓰기·문자/메일·Drive·보호된 Claude 검토문서 변경 없음. 아래 배포 완료 기록은 직전 작업이다.

> **2026-10-24 학생별 별도 아이디·목적지 표시 운영 반영 완료.** runtime main `a2126ce04dade08c7feaa697d61f77ada3083fd2`, Pages [40004355298](https://github.com/docssam1/lete-on/actions/runs/40004355298) 성공. 운영 index/main/exam/학생저장모듈/학습무대CSS/공통CSS/진단UI/기호카드JS·CSS 총9파일 HTTP200·SHA-256 검수본 일치를 확인했다(`nm-accounts-navigation-20261024/deployment.json`). 지난주 봉투 선택·복귀 한국어390 10경로/영어320 8경로도 마지막 문구 수정 후 통과했다. 학생별 별도 아이디·보호자 번호 공유 기준이며 이전 슬롯 원본은 보존한다. 아래 ‘반영 준비’는 직전 검증 시점이다.

> **2026-10-24 학생별 별도 아이디·목적지 표시 — Codex / Mac, 로컬 검증 통과·웹 반영 준비.** 원장님 ‘형제는 아이디 따로’, ‘뒤로가기나 이동을 확실하게 표시, 맵으로 돌아가기·마을 나가기’를 반영한다. **학생 1명당 별도 아이디(이메일), 같은 보호자 전화번호 허용, 진도·포인트·이용기간 각각**이 기준이다. 앞선 로컬 형제 3슬롯 안내를 가입 방식으로 해석하지 않는다. 서버의 owner당 1학생·이용기간/전화번호 비고유 정의는 유지하며 DB/함수는 변경하지 않았다.
> 로컬: `learner-storage.js`가 인증 owner별 `nm_learner_state_v1_<owner>`/체험 `nm_preview_state_v1`/기존 점검 키를 구분한다. 옛 nm_state_v1은 정확한 cloudOwnerId 일치일 때만 해당 계정으로 원문 그대로 복사한다. 소유 불명·다른 owner·로그아웃 흔적이 있는 원본은 새 계정/체험에 추정 복사하지 않고 원본·옛 슬롯을 삭제/덮어쓰지 않는다. 저장/확인 읽기 실패도 성공한 빈 기록으로 처리하지 않는다. 계정 변경은 1회 진입표+새 문서로 전환해 옛 콜백을 끝내며 인증 owner 확인 전 저장·통계·학습 진입을 차단한다. 로그아웃은 인증만 해제하고 계정 캐시 소유 연결은 유지한다. 옷장/로드맵의 3학생 슬롯·삭제 UI는 다른 아이디 로그인 안내로 대체했다. 인쇄의 언어·학령·주기는 현재 `NM_STATE_KEY`를 읽고 독립 문제은행은 체험 설정만 읽는다.
> 이동: 진입마다 `S.unitReturn`을 새로 지정해 예전 지도 출처 잔존을 막는다. 상단/완료 버튼은 실제 목적지를 ‘연산 로드맵으로 / 스토리 지도로 / 단원 목록으로 / 모드 선택으로 / 선택한 학습지로 / 학습지 도우미로’ 표시한다. 선택 주 봉투와 도우미 코드를 복원하고 도우미 나가기는 마을로 확정·URL에서 ws만 제거한다. 도감·게임·진단·리포트·옷장도 목적지를 명시한다. 마을 나가기는 접는 메뉴 밖에서 항상 표시하며 모드 선택으로 간다. 뒤에 로드되는 learning-stage.css의 원형 고정 및 HUD pointer-events 상속 때문에 생긴 글자 넘침/클릭 차단도 고쳤다. 책상·책·마을·캐릭터 아트·배색·학습 내용은 보존한다.
> 검증: 저장 이관15/실제 Auth 계정전환6/저장16/보상40/흐름14 통과. A→로그아웃→B, A 재접속, 열린 문서 owner 변경, 신규 C/불명원본 보존, 미확정 인증의 학습·쓰기 차단을 확인했다. 같은 번호는 기존 DB 소스 계약을 확인했으며 실제 가입 발송은 하지 않았다. 이동은 390·320px × 한국어·영어·중국어 6조건/총50경로 실제 클릭·목적지·44px·넘침0·진도/코인 보존 통과. 연산→옷장→다른 단원의 출처 잔존도 재현 후 통과했다. 도감1/옷장1/영어 글자2배1/Auth C70 로드맵1, 출석 실앱3/체험 멀티탭2/지도1 및 gates/구문/diff 회귀 통과. 이후 지난주 봉투 선택도 확인해 ‘이번 주’로 오해하지 않도록 ‘선택한 학습지로’로 표시했다. root가 영어320 학습·한국어390 마을 나가기 화면을 시각 검수했다. 근거 `nm-accounts-navigation-20261024/verification.json`, `nm-navigation-targets-20261024/`, `nm-cardbook-20261024/account-switch/`, `nm-state-key-regression-20261024/`. root는 main/index/exam/nav 통합, calculus_server는 저장 모듈, calculus_duration_check는 독립 Auth/저장 검사, calculus_browser는 이동/레이아웃·검사 갱신을 맡은 Mac Codex/GPT agent다. 새 유료 API/음성/DB/서버함수/실제학생/문자/메일/Drive 쓰기0. 보호된 Claude 검토파일도 보존했다. 실기기 음성 실청·전체 프로그램 무결점 보고가 아니다.


> **2026-10-24 추가 재검수 수정 운영 반영 완료.** runtime main `d5eea47d743bc8583f087726838923414ceab288`, Pages [40000452857](https://github.com/docssam1/lete-on/actions/runs/40000452857) 성공. 운영 index/main/통계/공통CSS/출석CSS/기호카드CSS 6파일 HTTP200·SHA-256 검수본 일치를 확인했다(`nm-review2-20261024/deployment.json`). 실제학생/문자/메일쓰기0. 아래 ‘반영 준비’는 직전 로컬 검증 시점이다. 이번 범위의 재현 결함을 수정한 것이며 전체 프로그램 무결점을 보장한 보고가 아니다.

> **2026-10-24 추가 재검수 — Codex(GPT 계열) / Mac, 로컬 검사 통과·웹 반영 준비.** 원장님 ‘다 수정할 것 없어? 확실해?’의 후속으로 이전 테스트가 놓친 저장 실패·여러 탭·형제 프로필·결과 재렌더·작은 화면 경계를 독립 재현했다. 전체 프로그램에 결함이 전혀 없다는 주장이 아니다.
> 저장: load한 raw/활성 슬롯과 현재 디스크를 비교하고, 다른 탭의 최신 진도·형제 전환을 감지하면 덮어쓰지 않고 재로딩한다. 같은 잔액이더라도 진도가 달라지면 구매를 거부한다. 슬롯 전환 중간 저장 실패는 관련 키를 원복하고 재로딩하지 않는다. migration/관리자 설정/개념교구의 직접 쓰기도 같은 guard를 쓴다. coinAdd 저장 실패는 잔액·ledger·예산/claim을 원복하고 0을 반환하며, 실제 지급 실패와 일일한도0을 구분해 unit/checkup/weekly/mini/training/boost 완료 보상의 재시도를 허용한다. 기호 획득 fallback 저장 실패도 기록을 원복하고 카드를 유지한다.
> 보강·점검: 완료 통계/로그는 1회만 기록하고 안정적인 sessionId로 저장 실패 후 재시작을 중복 없이 재시도한다. 이미 완료한 구형 결과는 기존 개인 log를 대조해 다시 추가하지 않는다. 답 연타는 같은 화면당 1회만 진행하며, 이전 피드백 타이머는 다른 화면/유닛을 덮지 않는다. 유형 통계는 로컬 형제 슬롯·보호자 owner+이름·점검 계정별로 분리한다. 소유 불명인 예전 전역 통계는 원본 키에 보존하며 새 개인 기록으로 추정 배분하지 않는다.
> 동기화: 이 탭의 인증 조회→PATCH를 직렬화하고 진행 중 저장은 최신 대기 snapshot 하나로 합친다. 늦은 이전 owner/profile 응답이 새 화면의 오류를 바꾸지 않게 한다. 이는 같은 탭의 역순 도착 방지이며, 다른 기기 전체의 동시 저장까지 서버 revision으로 보장하는 구현은 아니다. localStorage 여러 탭 guard도 서버 트랜잭션을 대신하지 않는다.
> UI: 획득 카드 모달을 render/다음 카드에서 정리해 중복·먹통·다른 화면 잔류를 막는다. 상단/도감 제목 줄바꿈과 출석 달력의 영문 요일·날짜·상태 및 하단 버튼을 보강해 320px/텍스트2배에서 가로 넘침을 없앴다. 원래 책상·책·마을·캐릭터·색감·글자 크기는 보존했다.
> 검증: state16/flow14/보상통합40/경제62, 실제 브라우저 여러 탭·형제 왕복·quota회복4경로, 실제 앱 출석3경로, UI6조건(320 한국어/영어 기본·텍스트2배,390,1280)·포커스/모달·12회 빠른 열닫기·실제 한 손가락 팬/건물입장 통과. ladder/stages/sync/about 및 구문/diff 통과. root가 확대 영어 도감·출석 화면을 시각 검수했다. 증거는 대화 시각화 폴더 `nm-review2-20261024/verification.json`, `nm-state-review-20261024/`, `nm-ui-review-20261024/`, `nm-review2-attendance-20261024/`다. 역할: root(main/index/통합), calculus_duration_check(독립 저장 재현·cloudPushSoon·경제 통합검사), calculus_server(progress-stats·흐름 재현), calculus_browser(좁은화면·모달·CSS), 모두 이 Mac 작업본의 Codex agent이며 Claude/새 외부 유료 API는 사용하지 않았다. 실제 학생/DB/서버함수/문자/메일/Drive/음성 쓰기0. 실기기 음성 실청은 이번 범위가 아니다. 보호된 Claude 검토문서는 그대로 두었다.


> **2026-10-24 출석 도장·기호 카드·화려한 배경·2D마을 따라가기 운영 반영 완료.** runtime main `871584fcb4dcac75da60d4766abb82e8837dd26d`, Pages [39997743569](https://github.com/docssam1/lete-on/actions/runs/39997743569) 성공. 운영 index/본체/렌더/스타일/입체책상/출석JS·CSS/기호카드JS·CSS 총9파일 HTTP200·SHA-256 일치를 확인했다(`nm-cardbook-20261024/deployment.json`). 화면밖지도표식 키보드focus→화면안맞춤·native scroll0·캐릭터좌표보존·원탭입장 추가1조건도통과했다. 기존포인트·보유·진도·기호원문은보존하며 실제학생/문자/메일쓰기0건이다. 아래 배포준비는직전검증시점이다.

> **2026-10-24 출석 도장·기호 수집 카드·배경·마을 추적 — Codex(GPT-6) / Mac, 로컬 검증 통과·웹 배포 준비.** 원장 요청 ‘출석저장/쿠키런킹덤처럼기호도감카드’, 이어 ‘배경더화려/사람3D·2D기준명확/움직임에맵도따라오기’를 반영한다. 외부게임그림은 쓰지 않고 기존기호PNG/젤리SVG·폰트·책상·마을원본을 보존했다. 도감49개를번호/학습분류/금박프레임/큰그림/별빛·광선배경의수집카드로 표시한다. 전체/수집/미수집필터와 확대설명대화상자,획득카드·저장실패재시도·키보드·KST수집일을 연결했다. 수집수는실제registry∩기록만세며뜻·유래원문을변경하지않았다. 기존꾸미기초상배경18종도짙은색감·광선·별·2중장식으로보강,가격/소유ID/아이템수는유지한다.
> 출석은로그인후책상부터 KST날짜별S.attend.dates에 저장한다. 기존누적days·알려진last만보존·이관하고알수없는옛날짜는만들지않는다. 하루중복0/출석1/전체일20한도는그대로다. 출석·코인·ledger·claim을같이저장하며저장실패면모두복구한다. 책상출석칩/상단출석버튼에서금박도장달력을열고월이동·이번달·누적횟수를본다. 기존JSON전체저장/클라우드·형제슬롯계약을사용해새DB필드는없다.
> 표현기준은마을=그림지도+사람renderWalker/기호renderNumiChar의2D좌표·스프라이트,책상·책=기존입체연출이다. 기본마을에WebGL사람과2D기호를혼합하지않는다(옛3D마을함수는비기본으로보존). 첫지도cover/배율은유지,탭걷기/방향키/내위치후중앙25~75%안전영역을dt독립보간으로따라간다. 수동드래그/줌은자유둘러보기,다음걷기는재추적한다. 핀치후추적잔류flag·resize배율초기화·focus내부스크롤에따른탭좌표오류를고쳤다. overflow:clip과실제world원점좌표,키보드지도표식focus의화면맞춤을사용하고cleanup에서추가listener/RAF를제거한다. 캐릭터회전/뒤집기는넣지않았다.
> 검사: 출석로직19/UI5/실제앱3조건(재로그인·당일중복·legacy이관·저장실패복구),기호카드6화면/49개전체뜻·유래원문일치·수집실패복구·상태불변·44px/넘침0,마을follow4화면+기존지도6화면/3언어통과. 경제62/main통합34와배포gate(sync/ladder/stages/about)통과. 초상배경보강후51개아트·4화면204구매/저장·town빌보드51개회귀도통과. root가모바일출석·기호collection/detail·PC획득카드·배경18보드를직접시각검수했다. 증거는대화시각화폴더 `nm-attendance-20261024/`, `nm-symbol-cards-design-20261024/`, `nm-cardbook-20261024/`다. 실제학생/DB/서버함수/문자/메일/Drive쓰기0,음성은건드리지않았다. 보호된Claude검토파일도보존했다.

> **2026-10-24 로드맵·포인트·51종 수집 아이템 운영 반영 완료.** runtime main `6c912837d42381d17c4755fd336849813b04c7cd`, Pages [39994205299](https://github.com/docssam1/lete-on/actions/runs/39994205299) 성공. 운영 index/스타일/앱/옷장/캐릭터경제/그림렌더/진단로드맵/신규카탈로그 9파일 HTTP200·SHA-256 일치를 확인했다. 기존 잔액·보유·진도는 보존하며 새 보상부터 일20/게임2 한도를 적용한다. 신규51종은 전부 포인트구매이며 실제착용·재접속·미리보기/중복차감 방지 검수 통과. 카드 최종정렬 후 모바일1조건도 추가통과했다. 근거 `nm-collection-release-20261024/deployment.json`, 아래 ‘미배포/배포준비’는 직전 검증 시점이다.

> **2026-10-24 로드맵·옷장·포인트 최종 로컬 검수 통과·웹 배포 준비.** 로드맵18화면조건/127항목(390/768/1440/가로844, 유아·중등·고등·미적분·3언어), 지도바깥스크롤추가4조건 통과. 모바일·가로에서월별펼침전후본문높이유지,가로넘침0,단일스크롤,44px,모달포커스/Escape복귀,진단20응답결과왕복보존. 중앙경제62/실제main통합34조건,기존캐릭터상태검사통과. 신규51원본아트/4조건204구매·저장·재착용,실제town3d빌보드51캔버스/모델선택53조건 및 마을왕복2화면통과. 옷장기존4조건회귀+새수집화면5조건(390/1280/가로844·3언어),무료0·선물4배지·구매3건·키보드/필터·실제마을착용·잔액부족·중복차감0·진도/기존보유보존을확인했다. 원격메일/문자/실학생쓰기0. 일정계산/진단통합/중등안내/배포gate(ladder/stages/about/sync/self-test36)도통과. root가모바일표준·현재과정·모달·가로·그림지도및모바일/PC옷장·51아트보드를직접시각검수했다.
> 근거: 대화시각화폴더 `nm-roadmap-design-20261024/`, `nm-cosmetics51-20261024/`, `nm-collection-design-20261024/`, 통합기록 `nm-collection-release-20261024/verification.json`. 공급자/모델은Codex(GPT-6),환경은Mac의동일worktree다. 검수는위로드맵/포인트/옷장범위이며전체프로그램전영역의재검수완료주장이아니다. 물리기기실청·음성재제작은이번작업범위외다.

> **2026-10-24 로드맵 화면 검수·수집 아이템/포인트 조정 — Codex / Mac, 로컬 검증 중·미배포.** 원장 지시 ‘제대로 검수/디자인 업그레이드’, ‘포인트가 너무 후하다/무료를 줄이고 아이템을 많이’의 후속이다. 기존 마법책·책상·지도 그림·캐릭터·폰트를 보존했다. 표준 완료 날짜를 먼저 보여주고 긴 미래 일정/12개월 계획은 펼치도록 정리했다. 계획을 길 본문의 단일 스크롤 안으로 옮겨 펼칠 때 본문이72px로 줄던 문제를 수정했다. 현재 과정으로 이동, 지도5구간 바로가기, 과정 설명의 글자/여백/키보드 모달, 진단결과↔로드맵 왕복 시 같은20응답 보존을 확인했다. 지도 설명의 scrollIntoView가 바깥 화면을 밀던 문제도 본문 한정 scrollTo와 live영역 위치로 고쳤다.
> 미래 보상: 출석1/주간3/훈련1/보강2/게임1회1·일합계2, 단원은 기존명목값의1/5(최대15), 점검은 정답5개당1(최소1/최대12), 전체 KST하루20 한도. ledger100개와 별개 coinRewards에 일별예산·중복claim을 보존한다. 실제 지급량만 화면에 표시한다. 기존 잔액·구매·보유·학습기록을 회수/재계산하지 않는다. 미래 과정무료선물은 C7×/C16숫자10/C24%/C37√의 실제도장완료4개다(C25는magic유닛이없어C24비와비율로대체). 과정방문/진단시작점선택으로열지않는다. 코인은 학습꾸미기재화이며 결제/멤버십권한이 아니다.
> 신규원본SVG51종(모자18·망토15·초상배경18), 신규무료0, 등급 common/rare/epic/legendary 가격80/180/360/600. 기존86선택→137선택, 모자총24/망토총24/배경총28. 쿠키런은 수집경험 참고 요청이며 원작 이름·그림은 복제하지 않았다. 기본정체성 무료선택27개는 그대로이고 자동과정선물22개를4개로 줄인다. 새 모자/망토는 3D에서 기존HTML빌보드경로로 표시, 배경은 초상에만 표시해 마을원본지도를 보존한다. 옷장은 등급·수집수·가격·보유/상점필터, 미리보기→명시적구매확인을 유지한다.
> 사용스킬: ui-ux-pro-max 및 기존 gfield-design-system 규칙. 작업자 root(main/styles/index/통합), calculus_browser(브라우저검수·closet/별도CSS), calculus_server(cosmetics-catalog/numi-render), calculus_duration_check(character-state/경제검사), 모두 같은Mac작업본·GPT계열 도구다. 음성/DB/서버함수/실제학생기록/문자·메일/Drive/보호된Claude검토문서 변경 없음. 현재 검사와 배포 결과는 이 항목 위에 후속 확정한다.

> **2026-10-24 미적분Ⅰ 3개월 운영 반영 완료.** main `056dfa3b0bb01c59b9e4f72e8f3de124496fef38`, Pages [39984785857](https://github.com/docssam1/lete-on/actions/runs/39984785857) 성공. 운영 HTML/JS/공유 리디렉터16파일 HTTP200·SHA-256 일치를 확인했다(`nm-calculus3m-20261024/deployment.json`). 이전 중등 정정 때의429 제한도 해소돼 이번 배포에 포함된 중등 안내까지 대조했다. 미적분Ⅰ 기본12주·20회차/점검4회, DB→Edge v6→웹 반영 완료. 아래 ‘웹 배포 준비’는 직전 검증 시점이다.

> **2026-10-24 미적분Ⅰ 3개월 정리 — Codex / Mac, DB·Edge v6 반영 완료·웹 배포 준비.** 원장 지시로 C70~73을 기본12주(약3개월)로 연결했다. 원본20회차·점검4회·회차번호를 보존하고, 회차당 일정 가중치6/5를 배정·달력·인쇄 계획에 함께 적용한다. 주당1~2회차이며20개를24개로 복제/분할하지 않는다. 미적분Ⅱ 추가는 없다. 기존 고등3과목12주와 중등기본2.5개월·선택심화총4개월은 유지한다. 진단 마일스톤C73·월별표·개인인쇄·문자/PDF를 연결했다. 주기 직접 선택도 roadManual로 기록하여 기본값 설정이 덮어쓰지 않게 했다.
> 신규 미적분 공유본만 `20261024-calculus3m`를 쓴다. 옛 무버전 정확회차 링크·개인/관리자 속도·시작점·완료기록은 보존한다. migration `20261023160132_nm_calculus_three_month_schedule.sql` → nm-membership Edge v6 순서로 반영, 원격3파일 일치. 적용 전후 합성DB검사/ROLLBACK 통과. RPC해시 d0296f8773b05b58e3efc0143b39210a → 90c5c9f43870480671c8c1d1592df636, advisor는 기존과 동일하다. 실제 학생 기록·문자·메일 쓰기0건.
> 검증: 미적분260조건/20부분시작/5속도, 고등달력433조건·중등달력160조건, 기본값/명시/관리자/시작점4조건 통과. 화면20조건(390/1280×3언어), 미적분20회차548문항=548답/202쪽넘침0, 옛링크40조건+실제URL2개, 화면6행·개인인쇄11행 주차일치, 12주에20회차 누락/중복0 확인. 기존고등72편성·옛링크470조건·대표5묶음·편집기200→인쇄200·온라인18탭 회귀통과. 서버41/41, stages/sync/연결self-test36 통과. 근거 `nm-calculus3m-20261024/`. 아래 미적분별도/24주 보고는 정정 전 기록이다.

> **2026-10-23 중등 기본2.5개월·선택 심화 총4개월 안내 main 반영·Pages 배포 성공.** 최종 런타임 main `1ad39fe1d769ae992c96f77cf4414cba2b90e3b3`, Pages [39971299677](https://github.com/docssam1/lete-on/actions/runs/39971299677) 성공. 최초1067e189 배포는 이 최종 배포로 대체됐다. 중간·완료 안내는 긴 월별 표보다 위에 배치했다. 안내 열기/관심 표시로 심화 등록·속도·학습량·완료 기록을 바꾸지 않으며, 미응답은 다음 연산 과정 진입을 막지 않는다. 로컬 검증 및 GitHub 소스 대조는 통과했다. 최종 운영 HTTP/SHA-256 대조는 custom domain과 github.io 모두 GitHub Pages의 `429 Rate limit exceeded`를 반환해 아직 완료하지 못했다. 이를 운영 파일 일치 확인으로 보고하지 않는다. 근거 `nm-middle-core10-20261023/deployment.json`, `verification.json`.

> **2026-10-23 원장 정정: 중등 기본2.5개월·심화 포함 총4개월 — Codex / Mac, 로컬 검증·배포 준비.** ‘2학기는 도형인데 학년5개월이 무슨 말이냐’는 지적에 따라 이전 기간 해석을 폐기했다. 각 학년의 1학기 연산은 기본20묶음/주2묶음10주(약2.5개월), 빠른1.25배는8주다. 2학기 도형을 더해 기간을 두 배로 잡지 않는다. 고등 과목별12주는 유지한다. 표준 완료 예상은 C31/34/37 각각누적10/20/30주이며 저장된 주1묶음은 느린 개별 설정일 뿐 표준이 아니다. 명시적 개인 선택·관리자 설정은 보존하고, 아직 개별 속도를 정하지 않은 중등 기본값만 주2묶음으로 바로잡았다.
> 원장은 이후 ‘심화까지4개월 확장, 기본2.5개월’, ‘안내’, ‘중간에 심화 여부를 묻고 말없으면 다음 과정’으로 범위를 정했다. 실제 도장 완료가 절반 이상/전부일 때 비차단 안내를 보이며, 관심 보기·계속하기를 고를 수 있다. 관심만으로 심화 등록·기간·속도·분량·완료 기록을 바꾸지 않는다. 미응답은 기존 다음 연산 과정 흐름을 막지 않는다. 4개월은 기본2.5개월에 선택 심화1.5개월을 더한 안내 기준이다. 새 별도 심화 교재나 자동 배정은 이번 안내 요청에 만들지 않았다.
> 검증: 중등 표준10주·빠른8주·저장된 주1설정 보존, 달력160조건/부분시작86/3,006배정, 원본86회차·기존 중3 연결 및 고등12주 보존. 중등 회차표 UI6조건, 개인 계획 브라우저20조건 통과. 안내 모델18조건·브라우저8조건(390/1280·3언어) 및 실제 root 함수의 중간/완료/다음 과정/관심/계속/진도 불변/기본값 및 관리자 보존11조건 통과. 안내 스크립트는 index에서만 사용한다. DB·문자·음성·학생 기록 쓰기 없음. 아래 학년5개월/표준20주 기록은 정정 전 기록이다.

> **2026-10-23 중등 표준·속진 운영 반영 완료.** main `1e37886bba4c0a2e6ae37f89d59dfcd4ea5c4e1d`, Pages [39960274372](https://github.com/docssam1/lete-on/actions/runs/39960274372) 성공. 운영 HTML/JS/공유 리디렉터16파일 HTTP200·SHA-256 일치를 확인했다(`nm-middle25-20261023/deployment.json`). DB migration → Edge v5 → 웹 순서로 반영했다. 마지막 대표 C36의 개념 제목·설명을 정확한 ‘세제곱의 합·차’로 고쳤고124문항·정답·A4 및 개념 패널2개 재확인. 중등·유아 화면의 불필요한 고등 안내를 제거했고, 표준 우선 화면과 5단계 미리보기/명시적 적용을 세 언어에서 확인했다. 아래 ‘웹 배포 준비’는 이전 시점 기록이다.

> **2026-10-23 중등 표준·속진 및 표준 우선 로드맵 — Codex / Mac, DB·Edge 반영 완료·웹 배포 준비.** 사용자 선택: 표준은 학기당2.5개월(학년20주/약5개월), 속진은 학년10주/약2.5개월. 먼저 현재 진도에서 이어지는 표준 완료 예상 날짜와 나이·학년을 보여주고, 그 후 경로와5단계 속도(0.7/0.85/1/1.25/1.5)를 미리 비교해 적용한다. 기존 cadence w1/w2가 표준/속진의 주1/2묶음을 뜻하므로 새 개인 DB 필드는 만들지 않았다. 저장된 선택·관리자 계획을 임의로 덮어쓰지 않는다. 표준 참고 계획은 중등 주1묶음/고등 주2묶음, 속도1배를 자동 선택한다. 실제 적용 계획은 저장된 개인 설정을 따른다. 기하를 포함한 교과 전체 완주로 표현하지 않는다.
> `data/high-pacing.js`에 중등 학년별20묶음(세 과정6/6/8, version `20261023-middle25`)을 추가하고 고등24×3/12주 계약은 유지했다. 중등 원본86회차·점검9개·손으로 그리기4종·옛 회차/42개 별칭을 보존한다. C36 마지막 묶음에 세제곱의 합·차 인수분해 MD25@1·2 각12문항을 같은 커리의 고등 연결 학습으로 추가했다. 원본 sessions는 바꾸지 않고 extraPractice로 참조하며, 사차식 설명/M25 전체 노트를 추가하지 않는다. 별도 기본/심화 경로를 만들지 않았다. 문항·개념·풀이·정답·그리기가 실제 인쇄/화면에 이어진다.
> 신규 중등 문자/PDF snapshot만 중등 버전을 붙이며 기존 정확 링크와 고등 버전은 그대로다. DB migration `20261023131515_nm_middle_standard_accelerated_bundles.sql` → nm-membership Edge v5 반영, 원격3개 소스 일치. 적용 전후 합성 DB BEGIN/ROLLBACK 검증으로 새 중등/고등 snapshot과 옛 링크·완료 기록·권한 보존을 확인했다. RPC 최종 해시는 `d0296f8773b05b58e3efc0143b39210a`다. 실제 문자·메일 발송0건.
> 검증: 중등20×3/86개 시작점/9점검/4그리기/540주간 봉투 원본 변경0, 달력158조건·부분 시작86곳을 실제3,006봉투와 대조. 기존 고등235시작점·644봉투/고등 캘린더도 통과했다. 중등60묶음 A4 실렌더4,208문항·정답/그리기 일치·넘침0, 옛 별칭6조건 JSON 동일. 중등 개인·날짜공유링크·표준우선·5단계 미리보기/적용 브라우저20조건(390/1280×3언어), 고등20조건, 진단4경로, 서버38검사 통과. 근거 `nm-middle25-20261023/`. 0.7배 정수 경계에서 한 주 밀리던 계산은 속도 정수 백분율로 보완했다. 보호된 Claude 검토 파일은 보존한다.

> **2026-10-23 고등 교과 연산 3개월 편성 운영 반영 완료 — Codex / Mac.** main `4a366b4e41e5e1cbf35696c1bb2321da334042f7`. 다른 프로젝트 변경을 포함한 후속 main `a40faa794171c9cdfbf7d33f9bad9778d837c1c2`의 Pages [39951191211](https://github.com/docssam1/lete-on/actions/runs/39951191211) 성공, 운영 HTML/JS/공유 리디렉터 15파일 HTTP200·SHA-256 일치 확인. 최초 실행39950935104는 후속 main 배포로 대체됐으며 수의 마법 파일은 동일하다. DB 두 migration → Edge v4 → 웹 순서로 반영했다. 근거 `nm-high3m-20261023/deployment.json`.
> 공통수학1·공통수학2·대수 각각24묶음, 주2회·속도1배12주(약3개월). 주간 분량을 실제 합쳤고 매주 다음 묶음으로 넘어간다. 원본235회차·옛 링크·학생 완료 기록은 보존한다. 미적분Ⅱ 혼입은 없으며 미적분Ⅰ은 별도다. 최종 교차 검수에서 단원을 잠깐 바꿀 때 계획 시작점이 바뀌던 문제를 고쳤다. 현재 학습 과정이C39/C70이 되어도 저장/관리자 시작점이 유지되고, 월별 계획과 문자 학습지가 같은 시작점을 사용한다. 함수 추출 메모리4조건 및 고등 개인 계획 브라우저20조건 재통과. 아래 ‘웹 배포 준비’는 이전 시점 기록이다.

> **2026-10-23 고등 주간 배정 연결 추가 검증 — DB·Edge v4 반영, 웹 배포 준비.** 신규 고등 snapshot에 `highStartDate`/`highSpeed`를 넣고 `hs`/`hv`로 전달한다. ISO 주차·시작일·속도로 누적 묶음을 배정해 다음 주 첫 묶음 반복을 막았다. 1.5배는 주3묶음(문자 봉투2+1), 편지함 인쇄는 주간 전체다. 과정 경계를 이어가고 완료 뒤 되감지 않는다. 관리자 시작일 또는 미관리 고등 계획의 저장된 최초 시작일을 사용한다. 날짜 경과/인쇄를 학습 완료로 쓰지 않는다. 고등 과정별 최소1주 반올림을 제거해 소수 주수를 누적한다.
> DB migration `20261023120317_nm_high_weekly_bundle_schedule.sql` 적용, RPC 최종 해시 `863c38c2f5774825126fe63b484b7a4e`, nm-membership Edge v4의3개 소스 일치. 적용 전후 합성 DB BEGIN/ROLLBACK 검사 통과(진행·진단·옛 링크·권한 보존). 보안 advisor는 변경 전과 동일한2개 통합 알림이다. Supabase 스킬/공식 CLI migration 생성 절차를 사용했다. 실제 문자·메일 발송0건.
> 추가 검증: 배정644봉투 누락/중복0. 달력327조건을 실제1290봉투의 완료주와 대조(과목별 기본12주/1.5배8주/0.7배18주, 3과목36/24/52주). W43→W44/교차과정/주간3묶음296문항=296정답/A4넘침0. 실제 PDF 생성 경로에서도 동일 설정의 W43=C38, W44=C39 단원 변화와 고등 부록 제외를 확인했다. 날짜/속도 포함 공유 링크 및 보호자 계획 브라우저20조건, 서버35/35, roadmap-sync self-test36 통과. 아래289조건·서버32·Edge v3 기록은 그 전 검증 시점이다. `nm-high3m-20261023/assignment-browser-report.json` 등 근거를 남겼다.

> **2026-10-23 고등 교과 연산 주간 분량 확대 — Codex / Mac, DB·서버 반영 및 검증 완료, 웹 배포 준비.** 원장님 지시: 공통수학1·공통수학2·대수를 각각 3개월로, 주당 분량을 늘리고 합친다. 기본/심화 별도 경로를 만들지 않는다. C38~69의 실제 내용과 교육부 2022 수학과 각론을 대조했고 미적분Ⅰ/Ⅱ 혼입은 없다. 미적분Ⅰ(C70~73)은 별도이며 이번 편성 변경 대상이 아니다.
> `data/high-pacing.js`가 기존 정규 회차를 참조해 과목마다 24묶음(주 2회·속도 1배 12주)을 만든다. 공통1 76회차, 공통2 67회차, 대수 92회차의 순서·유형·레벨·개념·확인문항을 모두 보존하고 각 원본 회차를 정확히 한 묶음에 넣는다. 기존 `sessions` 배열/학습 위치/인쇄 기록/관리자 시작 회차/서버 course-limits는 변경하지 않는다. 개인 속도·주당 횟수는 조절 가능하고, 유아 참고 경로의 기간 배수를 고등 12주에 다시 곱하지 않는다. 날짜가 지났거나 인쇄했다고 완료 처리하지 않는다.
> 실제 인쇄·편집기·화면 풀이에서 여러 원본 회차의 분량을 합친다. 문항 중복 방지는 원본 회차 경계를 유지한다. 반복 개념 설명은 묶음 안 첫 등장에 한 번, 고등의 매거진·읽을거리·종이교구 부록은 제외했다. 교과 예시·따라풀기·연습·답·시험은 유지한다. 고등에는 하루10분 문구를 쓰지 않고, 기존 회차 분량과 시험 문항수를 이용한 예상 학습 시간을 표시한다(시험 시간은 과목별 문항 초 추정이며 개인차 있음). 시험 포함 주간 평균 예상은 공통1 약192분, 공통2 약167분, 대수 약253분이며 5일이면 하루 약38/34/51분이다.
> 신규 고등 문자 링크/PDF만 `highPlanVersion:20261023-high3m`와 `hp=1`을 사용한다. 기존 정확 `p=1&s=N` 링크는 원래 회차를 유지한다. DB에는 새 config를 만들 때 버전만 붙이며 기존 링크/학생 행을 갱신하지 않는다. DB migration `20261023115457_nm_high_curriculum_bundle_version.sql` → 기존 인증 설정의 nm-membership Edge v3까지 반영했다. 웹 배포를 이어간다. 합성 계정 DB 검증은 BEGIN/ROLLBACK으로 통과했고 원래 RPC 해시 `940d0d054cd2f59e8b48f26195d19312` 복원을 확인했다. 반영 후 같은 합성 DB 검사를 다시 통과했고 RPC 해시는 `6f5fd4114803e8a2e5518786c6f93ce9`다. Edge 3개 소스 일치, 보안 advisor는 전후 동일하다. 문자·메일 실발송 0건.
> 검증: 원본 235개 모든 시작점·24×3묶음 및 시간 추정·멱등성, 달력 289조건(각 과목12주, 부분 시작·속도·주기), 전체72묶음 A4 실렌더 문항수=정답수/넘침0, 기존 정확 회차470조건 JSON 동일, 편집기200문항→인쇄200·온라인18탭왕복 통과. 대표5묶음 0.7/1.5배 재검사, 보호자 로그인→고등 월별 계획→문자 공유 링크 브라우저20조건(390/1280×3언어 포함) 및 기존 개인 계획20조건 통과. 서버32/32, roadmap-sync self-test33, stages/sync-landing/learning-plan 통과. 중등93회/49주는 빈 스레드로 검산하던 소개 숫자여서 실제 앱의86회/46주로 맞췄고 편성 자체는 변경하지 않았다. 근거는 이 대화 시각화 폴더 `nm-high3m-20261023/`. 병렬 역할: Codex helper/검사, Codex 학습지/인쇄, Codex 범위·새 링크 검수, 주 담당 달력·화면·메타·배포. 미추적 Claude 디자인 검토 문서는 보존한다.

> **2026-10-23 음성 47개 운영 반영 완료 — Codex / Mac.** main `730ffe4a71f9efb7e6906eb65a42e29d1053c2b0`, Pages [39945584027](https://github.com/docssam1/lete-on/actions/runs/39945584027) 성공. 운영 런타임/manifest 5개·새 음원 47개·보존한 이전 음원 8개 HTTP 200 및 SHA-256 일치 확인(`nm-voice-integration-20261023/deployment.json`). 사용자 전체 47개 사용 승인에 따라 영상 39개와 한국어 재검수 8개를 연결했다. 후속 ZIP은 Dotty가 전달한 Drive 파일 `1Xldvtan3A1sbKJ-p9VzVWuWFKdA4f_rn`에서 직접 회수했다(로컬 Drive 동기화 폴더 미사용). 최초 ZIP SHA-256 `22adbc2f33e17d7c27033e9f008b93858012ebd7e07594cdc83c9b0ce9bacfda`, 후속 ZIP SHA-256 `092dd15b9200c8cdce4490cf58d8dc4ad715292ed578acd1845d991a9365fdc5`가 일치한다. 선택 MP3 47개를 내용 해시 파일명으로 추가하고 기존 음원은 삭제·덮어쓰기하지 않았다. `data/voice-release-20261023.json`에 파일별 SHA-256·길이·이전 경로·사용자 승인을 기록했다. 자동 판정은 통과 30/보류 17을 그대로 보존한다. 작업자가 실청했다고 기록하지 않았다(`operatorListeningPerformed:false`).
> 영상은 실제 0.8배속 녹음 길이에 맞춰 한국어 70.7575초/영어 75.375초/중국어 68.7575초로 조정했다. 네트워크 지연 때도 다음 대사가 앞 대사를 자르지 않으며 일시 정지·재개는 녹음 위치를 이어간다. 기존 영상 그림·수학 구조와 앱 음성 속도·피치·단일 재생 원칙은 유지했다. 검증: 선택 47+기존 규칙 3개 디코딩/재생 시작 50개, clipping 0; 전체 연결표 803개 디코딩 및 세 언어 재생·빠른 전환·취소 통과; 영상 세 언어 각각 23 cue 전체 종료, 겹침·잘림 0, 멈춤/재개·다시 보기·닫기·동작 줄이기·진도 보존 통과; 영상 상태/타이밍 검사 세 언어 및 기존 진단 브라우저 4조건 통과. 브라우저 재생은 muted 기술 검사이며 실청/실기기 발음 보증이 아니다. 기존 자동 보류 17건은 사용자 사용 승인과 구분한다. importer 재실행 시 연결표·manifest·복구 경로 동일함을 확인했다.
> 근거: 이 대화 시각화 폴더 `nm-voice-integration-20261023/`의 원본 ZIP·추출본·selected47 receipt·all50-decode·voice-browser-report·video-report 및 세 언어 화면. 재생성·외부 학생 쓰기·메일·문자 0건. 변경 파일은 음원 47개, 연결표·길이 manifest·영상 시간표/재생기·cache 버전·수입/검사 스크립트와 이 인계서다. 아래 음성 미수신/미완료 기록은 과거 상태다.

> **2026-10-23 시험 다시보기·초기화·성취도 점검 — Codex / Mac 운영 반영 완료. main `95dff15f474e157de7eed5ee8fd4358ad14d22fb`, Pages [39927216717](https://github.com/docssam1/lete-on/actions/runs/39927216717) 성공, 운영 파일 4개 HTTP 200/SHA-256 일치(`nm-assessment-controls-20261023/deployment.json`).** 사용자 화면 점검 중 요청을 반영했다. 화면에서 20문항 직접 풀기가 기본이며, 인쇄/○·X는 별도 펼침 안에 둔다. 저장된 온라인·종이 시험을 다시 열면 풀이 방식 선택부터 보여 주고 고정 문항·답변·종이 표시를 보존한다(로그인 절차 유지). 진행 중/결과 화면의 「다시 시험보기」는 같은 범위의 새 seed로 준비하고, 「시험 정보 초기화」는 범위·교재·이번 답변을 비운다. 답변이 있으면 지우는 범위를 안내하는 취소 가능한 확인 창을 거친다. 출생연도·학년·기존 결과·실제 학습 진도는 보존한다.
> 「성취도 점검」은 같은 진단 생성기로 6·10·4를 출제하며 현재 범위 10문항을 중심 점수로 표시한다. `S.achievementChecks`에 최근 20회 별도 보관, 같은 범위 결과와 이전 기록(화면 응답/보호자 ○·X 구분)을 볼 수 있다. `S.placement`, 코인·학습 진도·속도·분량을 바꾸지 않는다. 검증: `check-assessment-controls-browser.js` 4조건(390 한국어/영어/중국어·1280 한국어)에서 실제 답 입력 20/20, 재시험/초기화/취소, 이어하기와 종이 표시 보존, 별도 성취 기록 통과. 최종 390 한국어에서는 실제 새로고침→로그인→진단 재진입과 지난 기록 조회를 추가 통과했다. 기존 종이 진단 8조건과 일반 진단 4조건, placement-integration 및 placement-paths(7,938조건) 통과. API는 로컬 가짜 응답이며 운영 학생 쓰기·메일·문자 0건. 근거: 이 대화 시각화 폴더 `nm-assessment-controls-20261023/` 및 `final-reload-history/`. 사용자 조작 중인 운영 탭은 읽기만 했고 이동·재로그인·초기화하지 않았다. 음성/마을/책 디자인은 이번 범위가 아니다.

> **2026-10-23 가입·진단·월별 로드맵 개선 — Codex / Mac, 운영 반영 완료.** main `b635abbfd5e80c9934af1a2ca3769f8fce4d28e2`, Pages [39912247176](https://github.com/docssam1/lete-on/actions/runs/39912247176) 성공. 운영 런타임 4파일 HTTP 200·SHA-256 일치를 확인했다(`nm-profile-intake-20261023/deployment.json`). 사용자 선택 우선순위에 따라 첫 학습자 설정에서 출생연도와 실제 학년을 함께 받는다. 진단에 다시 입력하지 않아도 되며, 학년 수정·학년만 지우기·관리자 계획 적용 시 출생연도를 보존한다. 자동 범위로 시작했던 새 진단은 최신 학년을 따르고, 직접 고른 중등·고등 선행 범위는 출생연도/학년 수정과 재진단에도 유지한다. 이미 푸는 진단의 seed·문항·응답은 바꾸지 않는다. 미취학 입학 연도는 출생연도로 계산해 1~2월에도 한 해 밀리지 않게 했다. 학년 버튼의 미취학 표기는 가입·수정에서 통일했다.
> 검증: `check-profile-intake-browser.js` 4조건(390×667 한국어/영어/중국어, 1280 한국어), 기존 `check-diagnostic-intake-browser.js` 4조건, `check-personal-plan-browser.js` 20조건, `check-diagnostic-roadmap.js` 통과. 실제 가입 UI 클릭, 키보드 이동, 44px 입력 높이, 출생연도 보존, 자동 범위 재진단/수동 선행 유지, 20문항 후 12개월 계획, 답변·코인·진도 보존과 1월/3월 진급을 확인했다. API는 로컬 가짜 응답이며 운영 메일·문자·학생 기록 쓰기는 0건이다. 근거: 대화 시각화 폴더 `nm-profile-intake-20261023/`의 화면과 `report.json`. 기존 책·데스크·마을 자산과 교육과정·채점·속도 기준은 변경하지 않았다. **사용자 최신 지시: 음성 제작은 별도 작업 중이므로 이번 작업 범위에서 제외한다.** 아래 음성 보고는 이전 시점의 기록이다.

> **최신 운영 상태 (2026-10-23): 승인 후 배포 완료.** 원장님 “진행” 지시로 main `e4164f19a9450791a593ba21ea9dae6ca453c94f`에 반영했다. Pages [39888225311](https://github.com/docssam1/lete-on/actions/runs/39888225311) 성공. DB migration `20261023020924_nm_privacy_consent_version.sql` → nm-membership Edge v2 → 웹 순서로 적용. 운영 파일 13개 HTTP 200/SHA-256 일치, Edge 소스 3개도 검수본과 일치한다. 배포 후 DB 검사는 합성 fixture/롤백으로 통과했으며 실제 메일·문자·학생 응답 제출은 없다. 아래의 미배포 문구는 과거 기록이다.
> **영상 음성은 아직 미완료:** 선택 언어의 모든 cue가 녹음표에 있어야 영상 버튼이 열린다. 39개가 미녹음이어서 버튼은 숨기고 기존 개념/랩은 유지한다. 미녹음 차단·전부 녹음 시 허용·한 줄 누락 시 재차단 검사를 통과했다. 콘티와 영상 소스는 보존한다.
> **Windows 작업의 실제 상태:** 기존 대화 `01a0c4fc-013d-7dd1-99bc-8dea18dee7f0`에 최신 main과 `data/voice-video-20261023.json`, 기존 음원 보존/후보만 회수 조건으로 전달했다. 이 대화에서 원장님이 재개/진행을 승인했으나 Windows 작업자는 자기 대화의 이전 승인 질문이 미응답이고 Mac 승인 원문을 조회하지 못했다고 답했다. **한국어 8문장·영상 39개 모두 생성하지 않았다고 보고했으므로 GPU 실행 중/완료로 표시하지 않는다.** 후보 생성·실청·실제 0.8배속 길이에 맞춘 영상 시간 조정, iPhone 실기기 확인이 남는다.
> 보안 advisor는 전후 동일: 비공개 테이블의 의도된 RLS/no-policy INFO 43건, 기존 Auth leaked-password WARN 1건(https://supabase.com/docs/guides/auth/password-security#password-strength-and-leaked-password-protection). 증거는 이 대화 시각화 폴더 `nm-consent-grade-music-20261023/deployment.json`에 있다.

> 🔔 **최신(2026-10-09) GPT 인수인계 → `GPT-인수인계-2026-10-09.md` 를 먼저 읽으세요** (저장 위치·작업 지시 위치·원장 결정·검사 명령 한 장 정리).

> 👪 **원장 결정(2026-10-17): 이 앱은 학부모가 아이를 공부시키는 앱이다.** "교사 검수"를 남은 일로 적지 않는다.
> 문항 표현이 어색한지는 작업자가 직접 다듬는 일이고, 화면 문구도 보호자 기준으로 쓴다.

> 🧾 **2026-10-22 Claude(맥 미니) 이어받기 — 브랜치 `codex/nm-program-review-20261021`, 미커밋·미배포.** Codex가 사용량 한도로 멈춘 지점부터 이어서 했다.
> ① 개인정보 수집·이용 동의서(`app/privacy-consent.js`, `privacy.html`, 버전 `2026-10-22-v1`): 가입 인증과 보호자 연락처 저장에서 필수 2개(수집·이용, 본인·법정대리인)와 선택 1개(문자)를 따로 받는다. 서버는 `privacyVersion`/`guardianConsent`를 요구하고, `guardian_contacts`에 버전·일시를 저장한다(`supabase/migrations/20261023020924_nm_privacy_consent_version.sql`, `schema.sql` 동기화). 기존 보호자는 버전이 비어 있어 한 번 다시 동의한다.
> **배포 순서 필수: DB 마이그레이션 → `nm-membership` 함수 → 웹.** 웹만 먼저 올리면 기존 서버가 새 필드를 400으로 거부해 연락처 저장이 막힌다.
> ② 진단 시작 화면은 처음 입력한 학년(`S.schoolAge`)을 미리 채우고, 학년표(`PLACEMENT_GRADES`)에 맞는 진단 범위를 자동 선택한다(예: 초3 → 과정 5). 출생연도는 여전히 필수다.
> ③ 모험 책상(3D 타이틀)에 promo 15초 미리보기와 같은 배경음(`assets/audio/desk/promo-ambience.m4a`)과 ♪ 끄기 버튼을 넣었다. 끈 선택은 `localStorage nm_desk_music_v1`에 남는다.
> 🔧 **2026-10-23 검수 반영(미커밋):** 기존 보호자는 맨 위 배너 「동의 갱신하기」로 옷장의 갱신 양식에 들어간다(번호를 비우면 지금 번호 유지). 인증 메일 단계의 저장되지 않던 동의 관문은 없앴다. 문자 수신은 새 동의·갱신 때 미리 체크하지 않는다. 서버는 버전 없는 예전 요청도 받아 저장하되 기존 동의 버전은 그대로 두어 배포 사이 구간에도 저장이 막히지 않는다(웹을 함수보다 먼저 올리는 것만 금지). 데스크 음악은 iOS를 위해 끄면 바로 멈추고, 휴대폰에서는 버튼을 오른쪽 위로 옮겼다. 학년만 바꾸면 직접 고른 진단 범위는 유지된다.
> 🎬 **2026-10-23 N-01 수 세기 마법 노트 영상(미커밋):** 콘티 `docs/n01-magic-note-storyboard.html`, 시간표·상태 `data/magic-note-videos.js`(t 하나로 화면 결정), 재생기 `app/magic-note-video.js`·`.css`, 마법 노트의 「▶ 영상으로 보기」. 65초·7장면(S3b 포함). 검사 `scripts/check-magic-note-video.js`(양 수=돌 수, 병아리 5, 짚기=수 이름=배지, 겹침 없음). 새 대사 13줄×3언어는 `generate-nm-audio.js` 목록에 올렸고 **OmniVoice 생성 전이라 자막만 나온다**(rule 줄만 기존 녹음). `check-voice-browser.js`는 video-* 녹음이 없으면 경고만 낸다.
> 검증(2026-10-23 기준): `handler.test.mjs` 28/28, `check-magic-note-video.js` 통과, placement·diagnostic 노드 검사 통과, 로컬 브라우저(127.0.0.1:8767)에서 동의·재동의 배너·학년 자동 선택·데스크 음악·영상 재생 확인. 실제 DB의 롤백 검사와 Playwright 검사는 아래 Codex 재검증 기록 참고. 실기기 소리와 영상 대사 OmniVoice 생성은 아직 미실행. 커밋 `171efa03`(로컬, 미푸시) 위에 검수 반영·영상이 미커밋으로 있다. 세 작업 통합 인계: `/Users/docssam/Documents/Codex/GFIELD-Hermes/operations/CLAUDE_TAKEOVER_HANDOFF-20261023.md`.

> ✅ **2026-10-23 Codex 재인수·추가 검증 (로컬, 미커밋·미배포):** 헤르메스 `operations/CLAUDE_TAKEOVER_HANDOFF-20261023.md`와 커밋 `171efa03` 위의 변경을 대조했다. 인계 원본·Drive 업로드본·보호된 Claude 검토 파일을 수정하지 않았다. 회원 클라이언트 검사를 현재 동의 인자로 갱신하고 누락·오래된 버전·보호자 확인 거부가 요청 없이 차단되는지 확인했다(18/18). 데스크 음악은 안내 음성이 활성화되면 즉시 일시 정지하고 끝나면 재개한다. 자동 재생 거절 뒤에는 사용자 조작을 기다리며, 화면 종료 후 늦은 play 응답이 음악/타이머를 되살리지 않게 했다. 동의서의 비밀번호 처리 용어는 해시로 바로잡고, 본인 동의는 만 14세 이상임을 명시했다. 보호자 체크는 자기 확인이며 법정대리인 관계 인증을 구현한 것은 아니다.
> **추가 검사:** `check-consent-grade-music-browser.js` 4개 화면(390/1280 한국어·390 영어/중국어) 통과: 필수 2개 차단, 재동의 배너, 번호 없는 갱신, 새 번호 검증, 선택 문자 미동의 가입, 진도·코인 보존, 초3/중1/고1 학년 자동 선택, 수동 선행 범위 유지, 실제 m4a 재생/끄기/정리, 음성 활성 상태 동안 음악 정지. 브라우저 API는 가짜 응답이며 운영 메일·문자·학생 기록 쓰기는 0건이다. `check-review-access-browser.js` 통과(매번 로그인, 중복 로그인 없음, 검수 계정 격리). `check-diagnostic-intake-browser.js` 4개 경로 통과. `check-personal-plan-browser.js` 20개 사례 통과(현재 로그인 절차·정규화된 아바타를 반영한 검사로 갱신, 외부 쓰기 0건). `check-placement-sheet.js --quick` A4 32장 통과. `check-voice-browser.js` 기존 MP3 764개 디코딩/재생·0.8배속·겹침 방지 통과, **새 영상의 39개 언어별 음성은 여전히 미생성**. 서버 handler 28/28 및 영상 상태 검사 통과.
> **DB 확인:** Supabase에서 `BEGIN → 새 migration SQL → check-db.sql → ROLLBACK`으로 합성 계정·연락처·동의·공유 링크/멤버십 검사를 실행해 통과했다. 실제 문자 dispatch는 호출하지 않았다. 롤백 뒤 `privacy_version` 칸이 없고 기존 RPC 본문 해시(`cb5cb817b3e4c50e6568a6fcff612058`)가 같은 것을 다시 확인했다. **운영 DB 마이그레이션·서버 함수 배포·웹 배포는 하지 않았다.** 배포 전 승인 조건과 DB→함수→웹 순서를 유지한다. 새 영상은 음성 생성·실청·녹음 길이에 맞춘 시간표 확인이 남았다. 아이폰 실기기 검사는 미실행이다. 증거는 현재 대화 시각화 폴더 `nm-consent-grade-music-20261023/`(로컬 가짜 계정 캡처/보고서)에 있다.

> 이 파일은 세션 간 기억 대체용입니다. 작업 시작 전 반드시 읽으세요.
> Last updated: 2026-07-28 — **원래 작업자(마을·커리큘럼 설계) 인수인계 + 수의 나라(유아) 세션 작업을 결합한 통합본**
> 🎨 **소개·문제은행 리디자인 대기 (2026-08-28)**: `리디자인-설계.md` — about.html·drill.html의
> "AI스러운" 디자인을 앱 세계(크림 종이+네이비+금박)로 편입하는 구현 설계서. 원장 지시로
> 설계(Fable)까지 끝났고 **구현은 Sonnet 세션이 그 문서만 보고 진행**한다.
> MengTo/Skills(MIT) 13종이 `.claude/skills/`에 설치돼 있다(설계서 §7 매핑).

> 함께 읽을 문서: `CURRICULUM_DESIGN.md`(전면 재설계, §9 결정 확정됨) · `DESIGN-LEARNING-MODE.md`(유아 구현 체크리스트) · `data/domain-map-reference.md`(국가교육과정 4영역 매핑)

> 🧭 **모델 역할 분담 (원장 지시, 2026-07-28)**: **설계·검토 = Opus/Fable**,
> **구현(코딩·반복 작업) = Sonnet**. 설계 문서 확정 후 Sonnet 세션/Workflow에 넘겨 구현하고,
> 결과 검증·다음 설계는 다시 Opus/Fable이 맡는다.

---

- **소개 광고 페이지** `landing.html` (2026-09-03): 학부모용. 철학 요약 → 앱 화면 6장(`assets/landing/`) → 주 1회·주 2회 학습지 → 3단계 → 마을 사람들 → FAQ → CTA. 3개 언어(data-i18n). 인트로 영상 → about.html 흐름과 별개로 광고·공유용 진입점.

- **구구 B-유닛 로드맵 편입** (2026-09-03): 구구 A~H(B-01~B-23)를 연산 로드맵 과정 5~9의 구구단 드릴 과정에 마법 세션으로 배치 → B·C 58유닛 전부 로드맵 안. 과정 6·7은 `maxSessions:6`. 원장 지시 "교과와 창의 연산이 자연스럽게 연결되도록". `과정-로드맵.md` 상단 노트 참조.

## 프로젝트 개요

**Numbers of Magic (수의 마법)** — 5세~초등 대상 사고력 수학(창의수연 계열) 학습 웹앱.
`docssam1/lete-on` 저장소의 `/number_magic/` 경로. 같은 저장소의 `reading-world`(영어 독해 앱)와
아키텍처를 미러링(상태관리/저장/i18n `t()`/STEP flow 패턴 동일).

- **운영 URL**: `https://lete-on.gfieldacademy.net/number_magic/`
- **GitHub Pages 대체 경로**: `https://docssam1.github.io/lete-on/number_magic/`
- 단일 HTML 앱(SPA, no build tool, vanilla JS). localStorage(`nm_state_v1`) + nm_profiles 클라우드 동기화.

### 브랜치 상태 (2026-07-28 병합 완료)
- 유아(수의 나라) 작업은 `claude/patch-number-magic-map-4ow1mr` 브랜치에서 진행됨.
- 2026-07-28 `origin/main`(설계 확정·화면폭 수정·domain-map)을 이 브랜치로 **merge 완료** — 양쪽 작업 모두 보존.
- **main 반영(배포)은 아직 안 됨** — 이 브랜치를 main에 병합해야 유아 콘텐츠가 라이브에 나감.

---

## 등급 구조와 구현 현황 (2026-07-28 기준)

| 등급 | 부제 | 콘텐츠 현황 |
|------|------|------------|
| **BASIC** | 수의 나라 (유아 5~7세) | ✅ **N-01~N-15 전체 15유닛 구현·검증 완료** (NL-1~NL-5 다섯 레벨, 로드맵 N0~N4 챕터) |
| **PRIME** | 초급 (창의수연 A~I) | ✅ A-01~A-38 38유닛 존재 |
| **ADVANCE** | 중급 (구구 기초 B-01~B-23 + 창의수연 중급 33단원 = C-유닛 8단계) | ✅ 유닛 파일 존재. 구구 파트는 창의수연 목차가 아닌 앱 자체 교과 구구단 기초(2026-09-03 확인) |
| **CHALLENGE** | 고급 | ❌ 미구현 (중1 연산까지 상한 — 정수·유리수·지수법칙 스레드 추가 필요, 원장 지시 있음) |

---

## ⭐ 수의 나라 (BASIC · 유아) — 2026-07-16 세션에서 전체 구현

> 세부 체크리스트·설계 원칙은 `DESIGN-LEARNING-MODE.md` §9-5 참고.

### 구조
- **경량 플로우**: `tier:'basic'` 유닛은 practice → discover(1스테이지) → lab → stamp
  (check·arena 생략 — main.js `unitFlowOf()`/`afterLabKey()` 분기). 도장 시 +20코인.
- **프롬프트 TTS 자동 낭독** (`say()`) — 유아는 글을 못 읽으므로 필수. storyCard엔 🔊 다시듣기 버튼.
- **생성기**: `engine/threads/nl.js` — 시드 RNG 계약(`NM_TGEN[key]=(params,rng)=>problem`),
  Math.random 금지. 전 생성기 500~2000시드 퍼즈 테스트 통과.
- **콘텐츠는 전부 창작**(이모지 장면·오리지널 도형 좌표) — 라이선스 교재(G1 PDF)는 구조 참고만.

### 챕터·유닛 매핑 (roadmap.js N0~N4 = curriculum.js NL-1~NL-5)
| 챕터 | 유닛 | 생성기 | 위젯 |
|------|------|--------|------|
| N0 수 세기와 개수 | N-01·N-06·N-07 | nl1_count, nl4_bond, nl7_relation | tapCount, tapMake, numberBond, tenframe(재사용) |
| N1 순서와 뛰어세기 | N-02·N-09·N-11 | nl2_seq, nl9_chain, nl11_arrange | seqFill, dotToDot, pyramid, matchLine, tapCount(step:10) |
| N2 몇째와 크기 비교 | N-03·N-05·N-12 | nl3_ordinal, nl5_story, nl4_ladybug+nl12_scale | gridPaint, storyCard, numberBond(재사용), balanceScale |
| N3 수 퍼즐과 논리 | N-08·N-13·N-15 | nl8_machine, nl13_puzzle, nl15_logic | numberMachine, crossSum, dotToDot(재사용), sortBasket |
| N4 수의 여러 표현 | N-04·N-10·N-14 | nl_tallybuild, nl10_data, nl14_pattern | tallyBuild, matchLine(tally), sortBasket(compare), seqFill(재사용) |

### 유아 위젯 12종 (widgets.js / widgets.css · styles.css)
tapCount(step 확장) · tapMake · numberBond · seqFill · dotToDot · pyramid · matchLine(dot/tally) ·
gridPaint(single/count) · storyCard(tap/numpad, 🔊) · balanceScale · numberMachine(apply/guess) ·
crossSum · sortBasket(count/compare) · tallyBuild(build/read)

### 세션 중 발견·수정한 실버그 (재발 주의)
1. **SVG `className` 대입 금지** — `svg.className='…'`는 실브라우저에서 TypeError(getter-only).
   반드시 `setAttribute('class',…)`. (matchLine에서 발견, N-04 세션에서 수정)
2. **화면 높이 초과 주의** — 유닛 화면은 스크롤 없는 고정 높이. 세로로 긴 위젯(계단)+numpad 조합이
   메모입력창에 가려 버튼 클릭이 막혔던 사례(N-05) → 가로 배치 + 위젯 전용 축소 numpad(`.nm-sc-pad` 패턴)로 해결.
3. **위젯에 목표값 항상 표시** — 프롬프트 문구에만 의존하면 인트로 문구에 가려질 때 목표를 알 수 없음
   (gridPaint 🎯 배지 사례).

### 유아 디자인 패스 (진행 중, "이건 유아잖아" — 원장 지시)
- 1차 완료: 터치 타깃 확대(칩·셀 50~58px), 정답 시 `tc-pop` 바운스 전 위젯 통일.
- matchLine 연결선 = 굵은 보라 **곡선 점선**(유아 리딩앱 레퍼런스 참고, 라이선스 자산 미복제).
- 2차 후보: 색상 대비, 오답 피드백(소리·표정), 구식 위젯 타깃 재검토, 유아 탭 한정 공통 UI 확대.

---

## 마을(Living Town) — 확정 사항 (되돌리지 말 것)

- **드래그/핀치줌/휠줌** 2000×1342 캔버스 + `map.jpg`(2026-09-02 town-map-v2, 3/4 시점 그림책 삽화), 최소 배율=cover(레터박스 없음), 첫 화면은 건물 bbox 중심
  (cover vs 건물 5곳 contain 중 안전한 쪽 — 모바일에서 건물이 화면 밖으로 안 밀림).
- **ADVANCE = 우하단 집(left:74%)이 확정** — 처음 시계탑(29%)이었으나 **원장 요청으로 이동**.
  ("29%가 맞다"는 과거 비교표는 이 결정 이전의 낡은 정보이므로 무시. 51% 버전은 어느 브랜치에도 없음.)
- 장식: 숫자 구름·분수·걷는 숫자 캐릭터(탭=말풍선+TTS)·Web Audio 합성 배경음(🔇/🔈 토글).
- 건물 매핑: 📖BASIC(좌상 책건물·**이제 열림**) · 🏛️PRIME(TOWN HALL) · ⛰️CHALLENGE(정자·잠김) ·
  🏠ADVANCE(우하단 집) · 🎬Magic Theater(영상·준비중).
- **사람 아바타 + 동행** ✅ 구현됨(2026-09-03, 마을세계관-설계.md §1). 아이는 이제 사람
  (`S.avatar={kind:'boy'|'girl'}`, `renderHumanChar`/`renderPartyHtml` — `app/numi-render.js`)이고,
  기존에 아이 자신이던 숫자/기호 캐릭터(`S.character`)는 옆에서 따라다니는 동행이 됨. 마을에
  정지 NPC 2명(할아버지 `#nbElder`·독쌤 `#nbDoc`) 추가. 온보딩 2단계(나→동행)로 나뉨, 기존
  저장본(온보딩 이전)은 마을 진입 시 이주 모달로 1회 선택 강제. 옷장(`app/closet.js`) 'me' 탭에서
  전환 가능.
- **수학사 퀴즈(§3 남쪽 항구, §5 step5)** ✅ 구현됨(2026-09-03). 새 문항을 쓰지 않고 이미
  있는 만화 95편(`data/story-comics.js`의 `window.NM_COMICS[유닛id]`)의 네 컷을 섞어
  순서를 되맞히는 게임. `screenHistQuiz()`(app/main.js) — 남쪽 항구 관문(`TOWN_GATES`의
  `soon:true`를 `view:'histquiz'`로 교체, `showGateLinksModal()`이 `url` 새 탭뿐 아니라
  `view` 앱 내 전환도 지원하도록 확장)과 타이틀 화면 `#ttHist` 알약 두 곳에서 진입.
  큐는 끝낸 유닛(`stepDone(uid,'stamp')`)을 우선 섞어 넣고, 다 돈 뒤엔 다시 전체로 순환.
  정답 맞히면 만화당 최초 1회만 🪙+2.

---

## 커리큘럼 전면 재설계 (CURRICULUM_DESIGN.md) — §9 결정 확정됨

원장 확정(다른 세션, 2026-07 하순): ① §3 과정 편성표 그대로 진행 ② 시험 통과 80% + 실패 시 재시험만
③ 인쇄 학습지 기본 20문항 ④ **BASIC(수의 나라)도 파이프라인에 포함**.
→ §8 구현 파이프라인(Workflow) 착수 가능 상태. 스레드 체계(NS/AD/SB/ML/DV/FR/DC/MX)는
engine/threads/*.js 로 구현되어 있고, 유아용 NL 스레드(nl.js)가 이번에 추가됨.

## 문장제·문제은행 (다른 세션 진행분)
- `data/domain-map-reference.md` — DECK6(국가교육과정 math.json)에서 **구조·순서만** 참고해
  4영역(수와연산/변화와관계/도형과측정/자료와가능성)을 우리 등급에 매핑. 텍스트는 전부 창작 방침.
- `NM_WORDPROBLEMS` 스키마 초안 제안 상태 — 구현은 §8 이후 별도 안건.
- 유아 문장제는 이미 수의 나라 storyCard(N-05·N-15)로 일부 구현됨 — 확장 시 이 패턴 재사용 권장.

---

## 미완료 / TODO

> 2026-09-02 갱신 — 아래 표는 오래도록 완료 항목을 달고 있었다. 실제 상태로 정리함.

| 항목 | 상태 |
|------|------|
| ~~브랜치 → main 병합~~ | ✅ 완료. 작업은 main 직접 커밋·푸시로 굳어짐 |
| ~~CHALLENGE 콘텐츠~~ | ✅ 완료(9a1fc5a3). CH1~13 스레드·adv.js 생성기 13종·H-01~13 유닛·과정 26~28 배치 |
| ~~유아 2차 디자인 패스~~ | ✅ 완료(9bfc0815). 오답 소리·표정, 대비 8건 보정, young 밴드 공통 UI |
| ~~N-15 완료 시 R0 추천 배너~~ | ✅ 완료(9bfc0815) |
| ~~레거시 프로토 파일 정리~~ | ✅ 완료(35228ad5). app.html만 리다이렉트 스텁으로 유지 |
| ~~문장제 문제은행~~ | ✅ 완료. drill.html 유형 세그(숫자/섞기/문장제만) + runExam 통일 + 한·영·중 3언어(ee3d1dd4) |
| ~~ADVANCE 구구 파트가 창의수연 중급 목차인지~~ | ✅ 확인 완료(2026-09-03, 원장 "중급 목차 봐봐"). `CURRICULUM-SOURCES.md` §2~2f 중급 6권 33단원 전수 목차에 **구구단은 없다** — 33단원은 전부 곱셈 전략·나눗셈·분수·소수. 구구 A~H(B-01~B-23)는 창의수연이 아니라 **중급 진입 전 다리로 앱이 넣은 교과 구구단 기초**이고, 중급 33단원은 창의 전략 8단계(C-유닛)에 재배열 배치되어 있다. 티어 부제 "구구 기초 + 창의 전략 8단계"가 이미 이 구분을 말한다 |
| 배경음 톤/볼륨 피드백 | 원장 확인 대기 |
| Magic Theater 영상 | 준비중 안내만 |
| §8 Workflow 파이프라인 실행 | 미착수 |
| ~~캐릭터를 학습 흐름 더 넓게 쓰기~~ | ✅ 완료(2026-09-03). 게임·아레나 호스트 배치(8628a38)에 이어 리포트·레벨업·도장을 마저 연결했다. **①리포트**(신규 화면, 마을 툴바 📊) — 맨 위 독쌤 띠가 실제 데이터를 반영: `boosterPick()`이 약한 스레드를 잡으면 그 이름을 짚고, 없으면 격려만(`docStripHtml` 재사용, 새 분석 로직 없음 — `boosterPick()`·`NM_STATS`·`courseProgress()` 그대로 읽기만). **②레벨업/승급**(`syncProgressUnlocks`) — 예전엔 `toast()` 한 줄이었다. `showUnlockOverlay()`가 `lineageBadgeOverlayHtml`과 같은 `.nm-gate-overlay` 모달 패턴으로 새 친구를 아바타 옆에 나란히 보여준다(`renderPartyHtml`) + 독쌤 한 줄. 여럿이 한 번에 열려도 큐로 하나씩, `seenUnlocks`로 재노출 안 함(기존 로직 그대로, 표시 방식만 교체). **③도장(stepStamp)** — 이미 `hostStripHtml`이 있어 손대지 않음(확인만). Playwright로 3곳 전부 검증(리포트 약점/격려 두 분기, 승급 모달 아바타+캐릭터 노출 후 새로고침해도 재노출 안 됨, 도장 호스트 존재) — 콘솔·페이지 에러 0건(무관한 sibling 앱 404·CDN 차단 제외) |

---

## 알려진 이슈
- GitHub API 간헐 502 — 재시도로 해결.
- 여러 세션이 병행 작업 중이므로 **파일 수정 전 반드시 최신 상태 확인**(과거 SHA 충돌로 덮어쓰기 사고를 막은 전례 있음).
- 외부 CDN(폰트·KaTeX)이 일부 환경에서 차단될 수 있음 — 앱은 폴백으로 동작.

## 🗺️ 마스터 로드맵 결정 (2026-08-23, 원장 지시)

- **상한선 변경**: 중1 연산 → **고등 미적분Ⅰ까지 전체 설계**. 고등은 고1·2·3이 아니라
  2022 개정 과목(공통수학1·공통수학2·대수·미적분Ⅰ) 체계로.
- 모든 유형 = **개념 + 제너레이터 학습지** (NM_TGEN + threads.js 등록 의무).
- 교과연산과 매직넘버스를 **스토리 모드**(월드 W1~W14, 잠금 없는 추천 경로,
  시작점 선택)로 연결. 마법 과정마다 필수 연산 관문.
- **답 환원 원칙**: 어떤 유형이든 답은 정수 몇 개로 받는다(문자식 파서 금지).
- 설계 전문: `MASTER-ROADMAP.md`. 다음 세션은 그 문서의 Phase 순서를 따를 것.
## 🔁 과정 재설계 (2026-08-23, 원장 지시 2차)

- "어드밴스는 중급 내용도 아니다" → **척추를 창의 전략에서 연산 진도로 뒤집음**.
- 새 과정표: Level 1~3 · 과정 1~25 (`과정-로드맵.md`). 주차 = 새 유형 1~2 + 누적 혼합
  드릴 4~6 + 4주차 Test(80%). 빠른 아이들 참고 페이스 = 6세 3월 과정 1부터 월 1과정(원장 설명; 실측 통계나 보편 규준 아님).
- 기존 창의 유닛 33개는 폐기하지 않고 전부 새 과정표의 마법 슬롯에 재배치.
- 신규 소요: 검산·역연산·평균 유형, 다함식 위젯 3종(수직선 점프·십진블록·전략 병렬 비교),
  정체 감지→보강 루프(2회 연속 미달 시 보강 드릴 자동 삽입 + 시각화 단계 하강).
- 참조 원천: 두뇌로 과정표·빠른 아이 진도(원장 설명)·다함책 드릴 형태·필즈 운영 로드맵
  (Drive `1adIC-1P6IlTBn2bzb8OgNSELJBK_pUvQ`)·학부모 정체 고충.


## source-to-memory는 원장 자체 스킬 (2026-08-25)
`https://github.com/docssam1/source-to-memory`는 **원장이 직접 만든 스킬**이다 —
드라이브 라이선스 원본을 내용 복사 없이 위치·판정 포인터로만 카탈로그화(`.source-memory/`).
장기 기억 노트를 드라이브 `지필드메모리/source-to-memory/` 폴더에 남겼다(사용법·불변 규칙·
새 세션 안내). 새 세션은 드라이브 원본이 필요할 때 이 카탈로그부터 연다.

## 유닛 제작 전 정독 의무 (원장 지시, 2026-08-25)
"개념과 내용도 살펴봐야 돼" — 목차·구조 실측만으로 유닛을 만들지 않는다.
**제작 전 해당 원본 단원의 개념 전개·가르침 방식·수치 범위를 정독**하고, 그 이해를
자체 문장으로 목차 문서에 "개념 정독" 블록으로 남긴 뒤 제너레이터·마법 노트를 쓴다.
(원문 문장 전사는 금지 — 방법·범위는 사실로서 자체 서술만.) 고급 A~E부터 적용 중.

## 체험 게이트 + 승인번호 (Phase 2B, 2026-08-25 구현)
과정-로드맵.md §10 "승인 관리"·"체험 모드 + 승인번호" 절 그대로 구현. 상세는 `app/main.js`의
"체험 게이트"/"승인번호" 주석 참고. 요지: `profile.account.status`가 `trial`이면 각 티어
대표 유닛(N-01·N-09·A-01·C-06)만 플레이 가능, 편지함·인쇄도 잠김. `nm_codes`에 유효한
코드를 넣으면 `active`로 전환, 코드가 비활성화되면 다음 재검증(하루 1회) 때 자동 복귀.

**원장용 — 승인번호 발급 방법(Supabase 대시보드)**:
1. Supabase 프로젝트(`fgahqumaldheqettmvqg`) → Table Editor → `nm_codes` 테이블을 연다.
2. `Insert row`로 새 행 추가: `code`(학생에게 알려줄 코드 문자열, 예: `GF-2026-홍길동`) ·
   `label`(메모용, 예: 학생 이름) · `active`를 `true`로 설정 → 저장.
3. 학생이 앱(옷장 화면의 "체험 모드" 카드, 또는 잠금 안내 모달)에서 그 코드를 입력하면
   즉시 `active`로 전환된다. 휴원 시엔 그 행의 `active`만 `false`로 토글하면
   다음 앱 실행 때(하루 1회 재검증) 자동으로 체험 모드로 복귀한다 — 행을 지울 필요 없음.

## 모델 운용 정책 (원장, 2026-08-25)
설계 층(과정 1~43·계보·기호 도감·§1~14)이 완결됐으므로 **이후 세션은 Fable이 아니어도 된다**:
- 유지보수·기능 구현·버그 수정 → Opus 5(조율·검증) 또는 Sonnet 5(순수 구현)
- 대규모 재설계(커리큘럼 뒤집기·새 앱 설계)가 다시 생길 때만 Fable
- 불변 규칙: 구현 결과는 반드시 독립 재검증(하네스 재계산·실플레이) 후 커밋

## 수학이야기 자료 — 판정표는 `수학이야기-목차.md` (2026-08-27)
G드라이브 `수학이야기` 폴더 122건(HWP 114 + JPG 8)을 훑고 ①바로 씀 ②각색 ③제외로 갈랐다.
**세 가지만 기억하면 된다:**
1. **원장 저작이 아니다** — 고등 교사용 지도서 원고 + 외부 필자 서명. 창의수연과 달리
   **원문 문장은 git 금지.** 수학사 사실·고전 문제 아이디어만 쓰고 문장은 자체 서술. JPG는 전량 제외.
2. **가장 쓸모 있는 3편** — `수학약자이야기`(Z=ganze Zahl, Q=Quotient → §13 기호 도감) ·
   `미적분학의역사이야기`(뉴턴 유율 vs 라이프니츠 dy/dx) · `수의확장이야기`(데데킨트의 "빈틈").
3. **문장제 공백** — threads.js 기준 **159 유형/424 레벨 중 storyCard 0개**. 유아 N-05·N-15가
   story 모드를 쓰지만 **threads.js 미등록이라 학습지에 안 나온다.** 문장제 착수 시 등록이 선행.

## 학습지 인쇄 파이프라인 — 한 벌로 통합됨 (2026-08-28)

**인쇄 경로는 이제 `NM_EXAM.renderPrint` 하나다.** 예전엔 메인 앱 그리드 학습지가
자기 빌더(`printWorksheet`)를 따로 갖고 있어 표지·개념 페이지가 드릴 인쇄와 늘 따로
놀았다. 지금 `printWorksheet`는 `renderPrint`를 부르는 한 줄이고, 문제·정답 칸은
`fillPrintGrid()` 하나만 쓴다(`renderPrintMulti` 편지함 인쇄 포함).

지켜야 할 것 네 가지:

1. **인쇄 CSS는 `exam.js`의 `injectPrintCSS`가 유일한 출처.** `app/styles.css`에
   인쇄 규칙을 다시 두지 말 것. 예전에 양쪽에 있다가 이름만 겹친 채 한쪽이 살아남아,
   같은 마크업인데 메인 앱에서만 세로셈이 칸 전체로 늘어나는 사고가 났다
   (drill.html은 styles.css를 안 읽어 멀쩡해서 발견이 늦었다).
2. **열 수는 내용이 정한다.** 문장제가 섞이거나 수식이 길면 2열, 짧은 연산뿐이면
   4열(저학년은 3열). 한쪽으로 고정하면 반대쪽이 반드시 깨진다 — 2열 고정은 50문항
   연산지를 두 배로 두껍게 만들고, 4열 고정은 고등 긴 수식이 칸을 넘친다.
3. **연령대별 조판**(`printAgeBand`) — 6세와 중학생에게 같은 크기로 뽑지 않는다.
   `config.grade`가 있으면 그걸로(1~2학년 young / 3~4 mid / 그 이상 senior),
   없으면 수식 길이와 수의 크기로 추정한다. young은 글자를 키우고 3열로 줄여
   한 문제에 주는 자리를 넓힌다 — 한 장에 담기는 문항 수가 자연히 준다.
4. **개념형 유형은 등식으로 인쇄하면 안 된다.** `NS2`(모으기·가르기)·`NS3`(보수 5·10)은
   생성기가 화면용으로 `widget:'cubes'`를 주지만 `tex`는 `2 + □ = 4` 같은 등식이라,
   인쇄하면 그냥 한 자리 덧셈뺄셈과 구별이 안 됐다(원장 지적). 지금은 `BOND_THREADS`에
   걸리면 수 묶음 그림(`bondSvg`)을 그린다. **`cubes.moveTo`로 판별하면 안 된다** —
   덧셈·뺄셈 생성기도 그 필드를 쓴다. 반드시 스레드로 판별할 것.

QR(개념 링크)은 `vendor/qrcode.js`가 실려야 그려진다. 없으면 조용히 안내 문구만 찍히고
QR이 빠진다 — drill.html이 실제로 그 상태였다. 새 인쇄 진입 페이지를 만들면 이 스크립트를
`exam.js`보다 먼저 싣을 것.


## 학습지 인쇄·채점 전수 점검 (2026-08-28 밤)

인쇄 경로 통합 뒤 "인쇄물만 보고 풀 수 있는가"를 424개 유형·레벨 전수로 확인했다.
**`node scripts/check-print.js`가 이 점검을 그대로 재현한다** — 새 생성기를 쓰거나
인쇄 쪽을 건드리면 반드시 돌릴 것. 회귀를 실제로 잡는지도 확인해 뒀다(기능을 하나씩
꺼 보고 검사기가 잡는 것을 본 뒤 원복).

### 이번에 드러난 결함의 공통 뿌리
**화면은 위젯·단계·여러 입력칸으로 묻는데, 인쇄는 `tex` 한 줄만 찍는다.** 그래서
질문이 위젯이나 프롬프트에 들어 있는 유형은 인쇄물에서 통째로 무너졌다. 새 유형을
만들 때 `tex` 하나만으로 문항이 성립하는지 반드시 확인할 것.

| 무엇이 | 어땠나 | 어떻게 |
|---|---|---|
| NS2·NS3 모으기·가르기 | 인쇄가 `2 + □ = 4` 등식이라 한 자리 덧뺄셈과 구별 불가 | 수 묶음 그림(`bondSvg`) |
| NS1L4·AD3L4·AD4L3 | 레벨 이름이 십진블록·수직선인데 인쇄엔 그림이 없음 | 블록·수직선 도형 |
| DV6 배수판별법 | 인쇄가 `21□`뿐 — 몇의 배수인지 프롬프트에만 | 질문 줄(`printAskText`) |
| EL3 크기 비교 | `13-3 ○ 9+11` — ○에 부등호인지 값인지 불명 | 질문 줄 |
| FR3L2·FR4L1·FR4L2 | **정답지가 문제의 답이 아니었다**(분자만/정수부만) | 단계 줄 인쇄(`printSteps`) |
| DV6 | **유일해가 없었다** — `66□`가 2의 배수면 0·2·4·6·8 다 정답인데 키는 하나. 게다가 L1은 400문항 정답이 전부 0 | "가장 큰 숫자"로 물어 유일해화 |
| MD11 | 지수를 문제에 보여 주면서 정답으로도 요구 | `= □x^{□}`로 빈칸 수와 정답 수 일치 |
| MD4·MD6·MD11·MD29 | `2 + -7 × -5`, `(x - -9)` 이중부호·괄호 누락 | `wrapSigned`/`monoTex`/`xFactor` |
| FR3L2 | `2 4/4` 같은 대분수(분수부가 진분수 아님) | `a_n` 상한을 `d-2`로 |
| **99개 레벨** | 여러 칸 답(분수 `[분자,분모]` 등)을 `type=number` 칸에 쉼표로 받으라고 해서 **화면으로는 영원히 못 맞혔다** | `type=text`+쉼표 키 |
| DC4·DC5·FR12 | 소수 답을 `parseInt`로 받아 6.8이 6으로 잘림 | `parseFloat`+소수점 키 |
| 초등 학습지 QR | "개념 설명이 열려요"인데 개념 없는 유형이 115레벨(초등 전 범위) → 빈 화면 | 캡션을 사실에 맞추고 도우미에 문제은행 링크 |

### 정답이 바뀐 것 (이미 인쇄된 학습지 주의)
`DV6`(묻는 것을 바꿈)·`FR3L2`(문항 범위 수정) 두 곳은 **같은 코드가 예전과 다른
문제를 만든다.** 나머지는 전부 표기·인쇄만 바꿔 정답 불변.

### 남겨 둔 것 (판단이 필요해 손대지 않음)
- ~~개념 노트가 없는 115레벨(초등 전 범위)~~ → ✅ 채움 (아래 '개념 노트' 절 참조)
- 분수 답을 빈칸 하나로 받는 관례(`= □`에 `3, 12`) — 약분한 답을 맞다고 볼지가
  정해져야 한다. 지금은 약분하지 않은 값만 정답이다.
- `MD11L3`이 `6x^3 ÷ 3x ÷ 1`처럼 1로 나누는 무의미한 항을 만들 때가 있다.


## 분수 답 약분 정책 (2026-08-29, 원장 지시)

**4학년까지는 약분하지 않은 값, 5학년부터는 기약분수가 정답이다.**

지키는 곳 — 답이 `[분자, 분모]`인 유형. 4학년 이하 분수 유형은 답이 배열이 아니라
(FR4는 "통분 후 분자" 하나) 약분 여지가 없으므로 이 정책과 무관하다.

| 스레드 | 과정 | 처리 |
|---|---|---|
| FR11 분수 곱셈·나눗셈 | 초5~6 | `_fracReduce`로 기약 (ml.js) |
| MD3 유리수 덧뺄 · MD7 유리수 곱나눗 | 중1 | `normFrac`이 약분까지 한다 (mid.js) |
| MD9 순환소수→분수 | 중2 | `normFrac` 적용 |
| MD39 삼각함수 특수각 | 고1 | 기약으로 줄이고, 분모가 1이 되면 분수 꼴을 버리고 정수(또는 `계수√근호`) 꼴로 낸다 — `6×sin30°`의 정답키가 6/2였다(실제로는 정수 3) |

**약분 대상이 아닌 것 — 겉모습만 분수다.** 이걸 약분하면 답이 틀려진다.
- `MD18` 분모의 유리화: `[근호 안 수, 분모]`. `1/√85 = √85/85`이므로 [85,85]가 맞다.
- `MD31` 두 점 사이 거리 · `MD55` 사인법칙: `[계수, 근호 안 수]` (`3√34` 꼴).

**`CH5L4`는 예외로 확정했다(2026-08-29, 판단 완료)** — `adv.js`의 `toFraction` 분기가
`answer:[block, d]`를 `d = 10^k - 1`(9·99·999)로 직접 만든다. 프롬프트가 "기약분수 이전의
분수로 나타내요"라고 명시적으로 요구하므로(9·99·999로 나누면 반복마디가 그대로 분자가
되는 규칙 자체를 보여 주려는 의도), 여기에 일반 약분 정책을 적용하면 학습 목적과 다른
**틀린 정답**을 만들게 된다. 5학년 이상이라는 학년 기준만으로 정책을 적용하면 안 되는
사례라 코드는 그대로 두고 예외를 최종 확정한다 — 더 이상 열린 판단 사항이 아니다.

### 정답지 표기 (같이 고친 것)
`answerShape`가 정답지 렌더를 정한다(`ansTex`). `MD18`이 `fraction`으로 잘못 표시돼 있어
정답지에 **`71/71`로 찍히고 있었다 — √가 빠져 "1"로 읽히는 틀린 정답지였다.** 근호가 있는
답을 위해 세 가지를 추가했다: `radicalFraction`(√a/b) · `coeffRadical`(c√a) ·
`coeffRadicalFraction`(c√a/b). 새 유형을 만들 때 답에 근호가 있으면 `fraction`을 쓰지 말 것.


## 개념 노트 — 159개 스레드 전부 채움 (2026-08-29)

개념이 없던 53개 스레드(115레벨, 초등 전 범위 NS·AD·SB·ML·DV·FR·DC·MX)에 `concept`을
채웠다. 이제 **159개 스레드 전부가 개념을 갖는다.**

- 원장 확인: 드라이브 `창의수연/연산`의 초등연산 A~F 교재(`www.mathpro.co.kr`)는 원장이
  관리하던 회사 것이라 사용 권한이 있다. 다만 **원문을 그대로 옮기지 않았다** — PDF OCR이
  세로셈에서 깨지고, 교재는 지면 배치 기준이라 2~3문장짜리 `concept` 필드와 형식이
  다르며, 교재 단원(120개)과 스레드(159개)가 1:1이 아니다. 원장 지시("우리에 맞게
  만들어")에 따라 교재의 서술 구조(규칙 문장 + 예시)만 따르고 문장은 새로 썼다.
- 말투는 기존 concept과 같은 "~해요", 구조는 **규칙 한 문장 + 구체적인 예시 한 개**.
  3개 언어(ko/en/zh) 전부.
- 검사: 언어 혼입(zh에 한글, en에 한자 등) 자동 점검으로 2건을 잡아 고쳤다
  (`借` 자리에 영어 borrow, `运算`이 `운算`).

이 작업으로 앞서 손봤던 두 가지가 자동으로 정상화됐다:
- 인쇄물 QR 캡션이 전 유형에서 "개념 설명이 열려요"로 돌아왔다(개념이 없어 "다시 만들 수
  있어요"로 낮춰 두었던 초등 유형들).
- `?ws=` 학습지 도우미가 초등 학습지에서도 실제 개념을 보여 준다(예전엔 "준비되지
  않았어요" 한 줄이 전부였다).

## MD11L3 ÷1 무의미 항 수정 + 개념 노트 53개 검수 (2026-08-29)

**MD11L3(단항식 세 개 곱나눗 혼합, chain 모드)** — 나눗셈 단계에서 계수 1·지수 0을
동시에 뽑으면 "÷ 1"이라는, 계수도 지수도 안 바뀌는 무의미한 항이 나왔다(지수법칙
나눗셈을 전혀 못 가르침). `exp>=2`가 보장된 상태에서만 나눗셈 단계가 오므로 그 조합이
나오면 지수를 1 이상으로 다시 뽑도록 고쳤다(`engine/threads/mid2.js`). 2만 회 생성
스윕으로 재현 없음 확인.

**개념 노트 53개(전날 밤 작업분) 검수** — 언어 혼입(en에 한글/한자, zh에 한글) 자동
스캔 0건, 예시 문장 속 산술 재계산 0건 불일치(`3/6+2/6=5/6` 등 전부 맞음). 원장이
짚었던 창의수연 전략명 3개(`AD8` 짝 묶기·`SB5` 더 빼고 돌려받기·`ML8` 엑스맨)는 확인해
보니 **전부 기존 코드에 이미 있던 스레드·레벨 이름**이라 이번 개념 노트 작업으로 새로
만든 용어가 아니었다(`git log -S`로 도입 커밋 확인). 내가 새로 쓴 `concept` 문장은
그 이름이 가리키는 생성기 알고리즘(짝 지어 10 만들기 / 10 빼고 돌려주기 / 뒷수를
십·일로 쪼개 두 번 곱하기)을 정확히 설명하고 있어 용어 오용은 없었다.

## 분수 답 약분 정책 — CH5L4 예외 최종 확정 (2026-08-29)

`CH5` L4(순환소수→분수, `toFraction`)는 `answer:[반복마디, 10^k-1]`을 만드는데, 프롬프트가
"기약분수 이전의 분수로 나타내요"라고 명시적으로 요구한다(9·99·999로 나누면 반복마디가
그대로 분자가 되는 규칙 자체가 학습 목표). 여기에 5학년 이상 약분 정책을 적용하면 학습
목적과 어긋나는 **틀린 정답**이 된다. 코드는 그대로 두고 예외로 최종 확정 — 더 이상 열린
판단 사항이 아니다.

## 문제은행(drill.html) 미노출 195개 유형·레벨 노출 (2026-08-29)

`data/threads.js`(`NM_THREADS`)엔 이미 만들어져 검증된 생성기가 424개 스레드·레벨
조합으로 존재하는데, `drill.html`의 `TOPICS`(주제 선택기)엔 그중 229개만 노출돼 있었다
— **195개는 코드는 있는데 화면 어디서도 고를 수 없었다.** 새 생성기를 만든 게 아니라
기존 것을 UI에 노출만 하는 작업.

- **기존 카테고리에 추가(7개)**: `add`(+9) · `sub`(+7) · `mul`(+20) · `div`(+12) ·
  `creative`(+12) · `challenge`(+27) · `middle1`(+4).
- **새 카테고리 4개 신설**: `fraction`(분수, 20개, `div` 뒤) · `decimal`(소수, 8개,
  `fraction` 뒤) · `tools`(연산 도구, 14개, `decimal` 뒤) · `magicmul`(매직 계산법, 62개,
  `creative` 뒤, `section:'magic'`). 넷 다 `data/threads.js`엔 있었지만 어느 화면 카테고리에도
  속하지 않아 완전히 묻혀 있던 스레드들(FR1~FR12, DC1~DC5, EL1~EL5, ML10~ML24 대부분,
  MX1~MX6, DV9~DV11 등).
- `label`·`desc`는 각 스레드의 `data/threads.js` 레벨 라벨과 파라미터를 직접 읽어서
  기존 형제 항목(같은 카테고리·같은 스레드)과 같은 말투로 새로 썼다 — 자동 생성 placeholder
  라벨(`'스레드명 — 레벨라벨'`)을 그대로 쓰지 않음.
- **검증**: ①커버리지 재감사 424/424 노출 확인 ②`TOPICS` 블록 단독 `eval`로 문법·중복 id
  없음 확인 ③Playwright(사전 설치된 chromium)로 `drill.html` 구동 — 콘솔 에러 0건, 서랍장
  주제 개수 학교(115) + 매직(309) = 424 일치, `분수`·`매직 계산법` 카테고리 스크롤 렌더
  확인(레이아웃 깨짐 없음), 신규 항목(`ML10 L1 19단`) 실제 클릭 → 문제 생성·인쇄 코드 발급까지
  정상 동작 ④`scripts/check-print.js`·`scripts/check-answerable.js` 424건 전수 통과.
- 기존 `subs` 항목은 문구 하나도 건드리지 않음. `engine/threads/*.js`·`data/threads.js`도
  무변동(순수 UI 노출 작업).

## nl.js 유아 16개 생성기 등록 — "문장제 공백" 절이 가리킨 것과 같은 부류 (2026-08-29)

`engine/threads/nl.js`(유아 5~7세, `nl1_count`~`nl14_pattern` 16종)는 `index.html`(마을
게임)엔 로드되고 실제로 쓰이고 있었지만 `data/threads.js`(`NM_THREADS`)에 스레드로 등록된
적이 없었다 — 위 195개 노출 작업의 대상 목록(`NM_THREADS`)에 애초에 없었다는 뜻. 그래서
문제은행·인쇄엔 한 번도 나온 적이 없다. **생성기 코드는 전부 그대로**, 등록만 했다.

- `data/threads.js`에 `NL1`~`NL16` 16개 스레드, 총 **45레벨** 추가(생성기당 1스레드 —
  각 스레드의 `gen`은 문자열 하나뿐이라 두 생성기를 한 스레드로 묶을 수 없었다. 마을 게임
  쪽 로드맵(`data/roadmap.js`·`curriculum.js`)의 `N-01`~`N-15` 유닛 코드가 `nl4_ladybug`와
  `nl12_scale`을 한 유닛(N-12)으로 묶어 놓은 걸 보고 처음엔 그대로 따르려 했으나, `unit:`
  필드 값으로 그 코드를 재사용하면 완전히 다른 레지스트리(마을 유닛 id)와 이름이 겹쳐 헷갈릴
  거라 판단해 threads.js 스레드엔 `unit:` 필드를 아예 안 붙였다 — 이미 절반 이상의 기존
  스레드도 그렇게 비워 둔다).
- **카테고리**: `drill.html`의 `TOPICS`에 `preschool`(유아, 🧸, 45개) 신설, `section:'school'`
  (섹션은 화면 탭 두 개뿐이라 세 번째를 만들면 탭 버튼·CSS까지 손대야 해서 기존 값 재사용 —
  195개 노출 작업의 선례와 같은 판단).
- **큰 함정 하나 — nl.js가 drill.html엔 로드되지 않고 있었다.** index.html은 63번째 줄에서
  `engine/threads/nl.js`를 싣지만, drill.html은 스크립트 목록을 따로 관리하는데 거기엔
  없었다. 그 상태로 검사기를 돌리면 **다 통과한다** — `generateProblem()`의 `NM_TGEN[genKey]`
  미등록 폴백(`app/exam.js:882`)이 `a+b=□` 꼴 문제를 대신 만들어 주기 때문에, 검사기는
  진짜 nl.js 문항이 아니라 이 가짜 문항을 검사하고 있었다(작업 중 실제로 이 함정에 걸렸다 —
  Playwright로 미리보기를 찍어 보고서야 "97+6=?" 같은 엉뚱한 문제가 나오는 걸 발견함).
  `<script src="engine/threads/nl.js">`를 index.html과 같은 위치(`el.js` 뒤 `adv.js` 앞)에
  추가해 고침.
- **인쇄 결함 — nl.js는 다른 158개 스레드와 달리 `tex`를 아예 안 준다.** 화면은 위젯(town-game
  실습 화면)이 그리고, 문항은 `prompt` 문장 + `items`/`seq`/`rows`/`cells` 같은 원본 데이터로만
  존재한다. `app/exam.js`의 인쇄 파이프라인(`fillPrintGrid`)은 `p.tex`를 최우선으로 읽으므로
  손 안 대면 카드가 통째로 빈다 — 위 "학습지 인쇄·채점 전수 점검"(2026-08-28) 절이 예고한 바로
  그 부류(화면은 위젯인데 인쇄는 tex 한 줄)의 새 사례. `nl.js` 자체는 안 건드리고 `exam.js`만
  확장했다(이 인쇄 파이프라인은 원래도 생성기가 주는 부가 필드—`cubes`·`base10`·`numline`—를
  읽어 그리는 방식이라 같은 패턴을 이어감):
  - `printAskText`가 **tex가 아예 없으면** prompt 문장을 질문 줄로 싣도록 한 줄 확장(다른
    158개 스레드는 전부 tex가 있어 이 분기를 안 탄다).
  - prompt 문장에 숫자가 이미 다 있는 것(모으기 "4개와 2개를 모으면?", 수 기계 "3을
    넣어요! 규칙은 +2")은 질문 줄만으로 충분해 손 안 댐. **그림이 실제로 있어야 풀리는 것**
    (세기 장면, 몇째 찾기, 계단, 양팔저울, 수 피라미드, 십자 퍼즐, 수열 빈칸, 점 잇기, 숨은
    규칙 추리, 탤리 읽기, 분류 장면)만 `nlVisualHtml()` 하나로 분기해 12종 소형 SVG/HTML
    렌더러를 새로 짰다(`app/exam.js`, `bondSvg` 옆). 가르기(split)는 기존 `bondSvg`를
    그대로 재사용했고, 모으기(join)는 빈칸이 반대쪽(위)에 오는 거울 모양이라 `bondSvgTop`을
    새로 추가했다.
  - 왼쪽/오른쪽에서 몇째(`gridPaint`·`storyCard` lineup)는 정답이 **0부터 세는 배열
    인덱스**라, 칸에도 0부터 번호를 매겨 그 번호가 곧 정답이 되게 했다(직접 발명한 규칙이
    아니라 생성기가 이미 쓰던 인덱싱을 그대로 시각화한 것). 계단은 반대로 **아래에서부터
    1로 세는 답**이라 계단도 1부터 매겼다. 양팔저울(정답 0=왼쪽/1=오른쪽)·바구니 비교(정답
    0=A/1=B)도 그림에 그 번호를 직접 적어 범례 문장 없이 답 형식이 분명해지게 했다.
  - `scripts/check-print.js`의 "맨 식인데 단계 풀이도 없음" 검사(`bareNoSteps`)는 `p.tex`만
    보고 판정해서, tex가 아예 없는 nl.js류를 전부 "답 형식 불명"으로 오판했다(1)
    — `printAskText`와 같은 조건(`!tex && prompt.ko 있음`)을 인정하도록 한 줄 추가해 고침.
    검사 대상 필터는 건드릴 필요가 없었다(스레드·레벨을 도는 로직이라 등록만 되면 자동으로
    잡힌다) — 대신 판정 로직 자체가 이 새 부류를 오판하고 있었다.
- **정답이 상수인 레벨 2개(WARN, FAIL 아님)** — `NL7L3`(수-점 매칭)·`NL14L3`(수-탤리 매칭)은
  `matchLine` 위젯의 화면 채점용 숫자 답(`answer:N`)이 레벨당 고정값이라(요청한 매칭 개수 N),
  검사기의 "정답 쏠림" 경고가 뜬다. 실제 상호작용(선 잇기)은 화면 위젯 몫이라 nl.js 자체
  설계이고, 이 작업 범위 밖이라 손대지 않음.
- **검증**: ①`node scripts/check-print.js`·`node scripts/check-answerable.js` **전체
  469/469**(기존 424 + 신규 45) 통과, WARN 2건(위) 제외 FAIL 0 ②Playwright로 drill.html
  구동 — 서랍장에 "🧸 유아" 그룹·45항목 확인, `NL1`(tapCount)·`NL2`(numberBond)·
  `NL9`(storyCard)·`NL12`(crossSum)·`NL16`(seqFill) 5종 위젯을 실제로 생성→인쇄까지
  실행해 카드 5/5·질문 줄 5/5·그림 5~10/5 확인, `pageerror` 0건(콘솔의 폰트 CDN 접속
  실패 3건은 이 샌드박스의 외부망 차단 때문이고 이 작업 전부터 있던 것 — drill.html이
  이미 `fonts.googleapis.com`/`cdn.jsdelivr.net`을 참조하고 있었음, 무관) ③언어 오염
  자동 검사(threads.js concept·name·level label 전부 + drill.html의 새 45개 label·desc)
  — 한글 필드에 한자, 영문 필드에 한글, 중문 필드에 영어 단어 0건.

## 연산 로드맵 + 타이틀 모드 블록 + 진단하기 (2026-08-29)

원장 지시 여섯 가지를 한 번에 반영했다: ①과정 로드맵을 길처럼 보이게 하고 현 위치에 누미
②수학 실험실을 한자리에 모으기 ③내부 설계문서·참조모델 표현은 화면에서 금지
④**주 2회는 2배가 아니라 1.5배** ⑤집에 오는 학습지처럼 제대로 ⑥타이틀에 광택 블록 +
진단하기·게임 모드.

### ★ 주차 모델 — 다음 세션이 다시 틀리지 않도록

**주 2회반은 두 배가 아니다.** 주차가 **3분의 2**로 줄 뿐이고(약 1.5배), 그 기간에 두 배로
만나니 핵심 세션을 빼고 **남는 회차**가 생긴다. 그 회차를 **창의수연 개념 보강과 다지기**에
쓴다 — "더 빨리"가 아니라 "더 확실히"가 요점이다. 화면 어디에도 "두 배"라고 쓰지 않는다
(`app/main.js`의 `courseWeeks`/`courseExtraMeets` 주석에도 같은 말을 박아 뒀다).

```
주 1회 주차 = 세션 수
주 2회 주차 = 올림(세션 수 × 2 ÷ 3)
주 2회 보강 회차 = 주차 × 2 − 세션 수
```
- 세션 수는 `NM_COURSES['C'+n].sessions.length`에서 그때그때 읽는다(시험 세션 포함).
  현재 분포: 4세션 30개 · 5세션 7개 · 6세션 8개.
- 예) 4세션 과정 → 주1회 4주 / 주2회 3주(6회 만나 핵심 4 + 보강 2).
- **실제 합계**(계산값, 하드코딩 아님):

| 구간 | 세션 | 주 1회 | 주 2회 |
|---|---|---|---|
| 연산 구간 과정 1~25 | 106 | **106주 (약 27개월)** | **79주 (약 20개월)** |
| 전체 과정 1~45 | 203 | **203주 (약 51개월)** | **150주 (약 38개월)** |

합계 비는 1.34배다 — 설계는 3분의 2(1.5배)지만 **주차를 올림으로 세기 때문에** 합계는
그보다 완만해진다. 그래서 화면 문구는 배수를 숫자로 주장하지 않고 "주차가 3분의 2로 줄고,
남는 회차는 개념 보강에 쓴다"고만 쓴다. 개월은 **4주 = 1개월**로 세고 화면에도 그렇게 밝힌다.
학습 시간 **한 세션 40~50분은 권장치**이며(데이터에서 유도된 값이 아님) 화면에도 "권장"이라
적혀 있다 — 계산값처럼 보이게 쓰지 말 것.

### 새 화면 둘

### ★ 이 화면의 북극성 — "수를 정복하게 만드는 거지" (원장, 2026-08-29)

**연산 로드맵은 일정표가 아니라 정복 지도다.** 주차·세션 수는 부차적인 정보이고, 화면이
전달해야 할 감정은 "내가 여기까지 정복했다 / 다음은 저기다"이다. 위계를 바꿀 일이 생기면
이 문장을 기준으로 판단할 것.

- **큰 자리는 정복한 영역에.** 상단 정복 카드의 숫자가 34px, 주차 합계는 13px다.
  주차 토글은 그대로 살아 있지만 "한 과정에 걸리는 시간"이라는 부가 카드로 내려가 있다.
- **정복 구간 = `CONQUEST_TIERS`**(계산의 새싹·도약·정복 + 경시의 탑) = 현재 과정 1~28.
  **28을 박아 두지 않았다** — 등급 키로만 정하고 개수는 데이터에서 센다.
- **한 과정을 정복했다 = 그 과정의 마법 유닛을 전부 도장까지 마쳤다.** 마법 유닛이 없는
  **과정 25는 판정 근거가 없어 정복으로 세지 않는다**(그래서 분모 28은 현재 27까지만
  도달 가능하다). 지어낸 판정을 넣는 대신 그 노드를 **마무리 관문**으로 표시해 뒀다 —
  나중에 과정 시험 결과를 프로필에 남기게 되면 그때 이어 붙일 자리다.
- **상태 말은 셋뿐**: 정복함 / 지금 여기 / 다음 목표. "예정"·"진행 중"·"완료" 같은
  시스템 상태어는 화면에서 뺐다(스모크 테스트가 이 단어들의 재등장을 감시한다).
  나머지 노드는 말 없이 옅게 둔다.
- **지나온 길과 앞길이 색으로 갈린다.** 앞길은 옅은 점선(`.nm-cr-path::before`),
  지나온 길은 그 위를 덮는 금색 레일(`.nm-cr-rail`) — 높이는 렌더 후 **현재 노드의
  실제 위치에서 잰다**(추정값 아님). 정복한 노드는 금색으로 채우고 번호 배지 모서리에
  🏳️, 현재 노드는 확대+금테+누미, 다음 목표는 점선 테두리, 그 뒤는 흐리게.
- **티어 이름이 이미 정복 서사다.** 역(station)마다 그 구간을 정복하면 🏳️ 정복함 리본,
  오르는 중이면 `4/8`. 과정 25는 👑 마무리 관문, 26~28은 🗼 경시의 탑.
- **문장(紋章)은 새로 만들지 않았다.** `segmentEmblems()`가 `data/lineages.js`의 chain이
  그 구간의 마법 유닛을 포함하는 계보를 골라, `S.lineageBadges`(기존 완주 기록)로
  켜짐/꺼짐만 판단해 역에 붙인다.
- 신규 학생(진행 0)은 지금 여기/다음 목표 대신 **"🚩 과정 1에서 출발해요."** 한 줄만
  나온다 — 없는 진행 상태를 만들지 않는다.

**`S.view='courseroad'` — 연산 로드맵** (`screenCourseRoad`, CSS `.nm-cr-*`)
- 과정 1~45를 **번호 순서 그대로** 한 줄기 길로. 지그재그 노드 + 가운데 점선 척추.
- 등급 역(station)은 **연속 구간**으로 끊는다. "같은 등급을 전부 모으기"로 하면 대수(40·41·44)
  가 미적분Ⅰ(42·43·45)보다 먼저 몰려 **번호가 40→41→44→42로 뒤죽박죽**이 된다(실제로 한 번
  그렇게 만들었다가 고침). 지금은 대수·미적분Ⅰ 역이 두 번 서고 두 번째는 '이어서'로 표시된다.
- 노드마다 번호·제목·세션 수·주차(주2회면 보강 회차까지)·상태(완료/진행 중/예정/🔒).
  누미(`renderNumiChar`)가 `currentCourseKey()`의 과정 옆에 "현재 여기"로 서고, 진입 시
  그 노드로 스크롤한다.
- **노드 클릭 = 실제 학습 진입.** `enterContinueUnit(uid, true)`를 재사용한다(체험 게이트도
  그대로 통과) — 새 진입 경로를 만들지 않았다. 두 번째 인자는 `exitUnit`이 로드맵으로
  돌아오게 하는 표식(`S._fromCourseRoad`)이다.
- **마법 유닛이 없는 과정은 과정 25 하나뿐**(총정리, `magic:[]`). 이 과정은 학습지·시험
  화면(`S.view='exam'`)으로 보낸다 — 없는 유닛을 지어내지 않는다.
- **콘텐츠 준비 현황은 매번 데이터에서 센다**(`courseBuilt`: 마법 슬롯이 유닛이거나 스레드,
  드릴 레벨이 threads.js에 실존). 현재 **45/45 전부 준비됨**이라 "준비 중" 배지는 하나도
  안 뜬다. 상수로 박지 말 것 — 나중에 빠지면 화면이 스스로 정직해져야 한다.
- **수학 실험실 5개를 한 밴드에** 모았다(`ROAD_LABS`). 이전엔 `data/roadmap.js`의 링크 노드로
  `number-line-hole`·`why-calculus` **둘만** 연결돼 있었고 `rainbow-sum`·`square-friends`·
  `secret-1001` **셋은 앱 어디서도 열 수 없었다**. 설명 문구는 각 실험실 파일을 읽고 썼다.
- 주1회/주2회 토글은 모든 노드 주차와 합계를 즉시 다시 계산한다(스크롤 위치 유지).

**`S.view='placement'` — 진단하기** (`screenPlacement`, CSS `.nm-dg-*`)
- 이 앱엔 배치 진단이 **없었다**(유닛 안 "진단 스킵"은 그 유닛을 건너뛸지 묻는 별개 물건).
- 사다리 12칸(`PLACEMENT_LADDER`, 과정 1·3·4·5·7·9·11·12·13·16·17·19)을 낮은 칸부터
  한 문제씩. 틀리면 같은 칸에서 한 번 더, 그것도 틀리면 멈추고 그 과정을 시작점으로 권한다.
  전부 통과하면 `PLACEMENT_TOP`(과정 20).
- 문항은 **전부 기존 생성기(NM_TGEN)**가 만든다. 사다리 12칸은 정답이 전부 정수 스칼라임을
  브라우저에서 확인하고 골랐다(숫자패드 하나로 받을 수 있어야 한다).
- 결과는 `S.placement`에 저장 → 연산 로드맵 위에 "🧭 진단 추천" 칩으로 뜨고, "이 과정 보기"가
  그 노드로 스크롤한다. **어떤 과정도 잠그지 않는다** — 자유 선택 원칙 그대로.

### 타이틀 화면 (`screenTitle`, CSS `.nm-gloss`/`.nm-title-blk`)
- 버튼 줄을 **광택 블록**으로 교체. `.nm-gloss`의 `::before`가 위에 고이는 광택,
  `::after`가 천천히 지나가는 반사(`prefers-reduced-motion`이면 정지). 팔레트는 기존
  토큰만 씀(크림·네이비·금박) — 새 색을 들이지 않았다.
- 1차: **이어서 모험**(금박, 전폭) / 2×2: **진단하기 · 게임 모드 · 학습지 모드 · 연산 로드맵**
  / 2차 알약: 스토리 모드 · 기호 도감. 기존 '자유 탐험'이 **게임 모드**로, 인쇄 흐름이
  **학습지 모드**(`S.view='exam'`)로 이름을 얻었다.
- 타이틀은 `?enter=1`일 때만 뜨므로 마을 우상단에 🛤️ 아이콘 버튼을 더해 항상 로드맵으로
  갈 수 있게 했다. 진단하기는 로드맵 헤더에도 있다.

### 걸렸던 것
- **철도 이모지 🛤 는 기본이 텍스트 표현**이라 글꼴에 따라 네모로 나온다. 변이 선택자
  (U+FE0F)를 붙여 🛤️로 써야 한다. 🕳도 같다.
- `t('back')`이 이미 `'← 뒤로'`라 `← ${t('back')}`로 쓰면 **화살표가 두 개** 나온다.
- `.nm-btn-secondary`는 **CSS에 없다**(편지함이 쓰고 있지만 정의가 없어 1차 버튼과 똑같이
  보인다). 이번엔 건드리지 않고 진단 결과에만 `.nm-dg-again`을 따로 뒀다 — 정의를 새로
  넣으면 편지함 인쇄 버튼 모양이 같이 바뀐다.
- 한국어는 `word-break:keep-all`이 없으면 낱말 중간에서 잘린다("첫걸/음").

### 검증
- `node scripts/check-print.js` **469/469 통과**(WARN 2건은 기존 `NL7L3`·`NL14L3`),
  `node scripts/check-answerable.js` **469/469 통과**. 데이터·생성기·인쇄 경로는 무변동.
- Playwright(`/opt/pw-browsers/chromium`) 데스크탑 1280 + 모바일 430 양쪽에서:
  `pageerror` **0건**, 노드 45개 렌더, 역 13개 순서 정확, 누미가 현재 과정에 위치,
  주차 토글이 노드·합계를 실제로 바꿈(4주→3주·보강 2회 / 106주→79주), 노드 클릭이
  실제 유닛(A-10)으로 진입하고 뒤로가 로드맵으로 복귀, 실험실 링크 5개가 `labs/`의
  실제 파일과 일치, 학습지·게임 모드 라우팅 정상, 진단 12칸 흐름과 결과→로드맵 연결 정상.
  가로 넘침 0건(모든 자식 요소의 좌우 경계를 검사).
- 언어 오염 자동 검사(추가분의 3개국어 묶음 **109개**): 한글 필드 한자 / 영문 필드
  한글·한자 / 중문 필드 한글 **0건**. 사용자 문구 속 내부 문서 참조(§·.md·참조 모델 등)
  **0건**.
- 정복 연출은 프로필 세 개로 확인했다: ①신규(진행 0) → `0 / 28`·"과정 1에서 출발해요"·
  레일 0에 가까움 ②초반(과정 2·3 정복) → `2 / 28`·금색 노드 2개·레일이 과정 5까지
  ③레벨 3 중반(8과정 정복·계보 배지 2개) → `8 / 28`·바 29%·역 두 곳이 `4/10`·`4/8`·
  문장 8개 점등. 세 경우 다 `pageerror` 0건.

## 진단하기 — 나이를 먼저 묻고, 위아래로 좁힌다 (2026-08-29)

원장 지시: **"현재 나이에 따라 연산 정도를 물어보는 설문이 달라야 해."**

고치기 전 진단은 **나이를 보지 않았다.** 모두가 사다리 맨 아래 `AD1`(한 자리 덧셈)에서
출발해 한 칸씩 올라가다 한 칸에서 두 번 틀리면 멈췄다. 그래서 ①열 살 아이는 시시한 문제를
여덟 개 푼 뒤에야 자기 자리에 닿았고 ②여섯 살 아이는 **첫 문제부터 한 자리 덧셈**을 만났다
— 그보다 아래가 아예 없었다(사다리 12칸이 전부 교과연산 AD/ML/DV/FR/DC/MX였고, 이미
등록돼 있던 유아 `NL1`~`NL16`은 한 칸도 안 들어 있었다).

### 1. 나이 단계 (`d.stage==='age'`)

문항 앞에 나이 고르기 화면 하나를 넣었다(`screenPlacement` 안의 분기 — 새 라우팅을 만들지
않았다). **선택지 문구는 지어내지 않고 이 앱이 이미 쓰는 것을 그대로 읽어 온다** —
교과연산 구간은 `ROAD_TIERS`의 `name`/`band`(연산 로드맵 역 이름과 같은 문구), 유아 구간은
`data/curriculum.js`의 `numberland` tier `ageLabel`(`'5~6세'`). 그래서 로드맵에서 티어 문구를
고치면 진단 선택지도 같이 따라간다.

"잘 모르겠어요 · 건너뛰기"는 **예전 그대로 맨 아래 칸부터** 시작한다(`entry:0`).

고른 값은 `S._diag.age`(진행 중)와 `S.placement.age`(결과)에 남아 결과 화면이 "🌿 고른 나이 ·
6~7세 · 초등 1학년"으로 되짚어 준다.

### 2. 사다리 — 아래로 4칸 늘림 (`PLACEMENT_LADDER`, 12칸 → 16칸)

| # | 과정 | 스레드 | 레벨 | 이름 | 어느 나이의 출발점 |
|---|---|---|---|---|---|
| 0 | C1 | NL1 | 1 | 수 세기와 개수 | **🌱 5~6세** · 건너뛰기 |
| 1 | C1 | NL4 | 1 | 수의 순서 | |
| 2 | C1 | NL2 | 2 | 모으기와 가르기 | |
| 3 | C1 | NL5 | 1 | 이웃 수 더하기 | |
| 4 | C1 | AD1 | 1 | 한 자리 덧셈 | **🌿 6~7세 · 초1** |
| 5 | C3 | AD3 | 1 | 두 자리 덧셈 | |
| 6 | C4 | AD5 | 1 | 받아올림 덧셈 | |
| 7 | C5 | ML2 | 1 | 구구단 | |
| 8 | C7 | ML3 | 1 | 구구단 종합 | |
| 9 | C9 | ML6 | 1 | 두 자리 곱셈 | |
| 10 | C11 | ML8 | 1 | 두 자리×두 자리 | **🌳 초1 말 ~ 초2** |
| 11 | C12 | DV3 | 1 | 나눗셈 | |
| 12 | C13 | FR1 | 1 | 분수 | |
| 13 | C16 | MX1 | 1 | 혼합계산 | |
| 14 | C17 | DC1 | 1 | 소수 덧·뺄 | **⛰️ 초2 말 ~ 초3** |
| 15 | C19 | DV7 | 1 | 약수·배수 | **🗼 초등 심화 · 중등 준비** |

- **모든 칸은 `NM_COURSES`에 실존하는 과정 키를 가리킨다.** 유아 4칸은 아직 과정으로
  갈라지지 않는 구간이라 넷 다 `C1`이 시작점이다(C1 자체가 `N-06`·`N-07` 마법 유닛과
  `NS1~NS3` 드릴을 품은 입구 과정이라 거짓말이 아니다).
- 문항은 **전부 기존 생성기(`NM_TGEN`)**가 `NM_RNG` 시드로 만든다. 새 문제를 쓰지 않았고
  `data/threads.js`·`data/courses.js`·생성기·인쇄 경로는 손대지 않았다.

### ★ 유아 칸을 고른 기준 — 둘 다 만족해야 한다

1. **답이 정수 하나**여야 한다(배열·다중 빈칸 불가).
2. **틀릴 수 있어야** 한다.

2번에서 후보가 실제로 걸렸다. **`NL6`(10 짝꿍)은 `tenframe` 위젯이 칸을 다 채운 순간
`problem.answer`를 그대로 `onAnswer`에 넘겨서 오답이 나올 수가 없다** — 진단 칸으로 쓰면
누구나 통과한다. 그래서 뺐다. 같은 이유로 `matchLine`(NL7L3·NL14L3)과 `dotToDot`
(NL4L3·NL12L1)도 제외했다. **위젯 자체는 학습 화면에서 제 역할을 하는 것이라 고칠 대상이
아니다** — 진단에서만 안 쓴다. 대신 `NL5`(이웃 수 더하기, pyramid 3지선다)를 넣었다:
덧셈으로 건너가는 다리라 `AD1` 바로 아래 자리에 맞다.

### ★ 위젯 렌더 — 화면이 tex와 위젯 두 갈래를 받는다

유아 문제는 **`tex`가 없고 그림을 만져야 답이 나온다**(`prompt`만 읽으면 "사과는 모두 몇
개일까요?" — 사과가 어디 있는지 알 수가 없다). 그래서 `screenPlacement`에

```js
const useWidget = !cur.tex && cur.widget && cur.widget!=='numpad' && window.NM_WIDGETS;
```

를 두고 위젯이면 `NM_WIDGETS.render(cur, #dgWidget, onAnswer)`로 그린다 —
`runPracticeWidget`이 이미 쓰는 길 그대로다. **`tex`가 있는 교과연산 칸 12개는 예전과
한 글자도 다르지 않게 식 + 숫자패드로 받는다**(AD1의 `cubes` 위젯도 여기선 안 쓰인다).

### 3. ★ 바닥부터 오르기 → 위아래로 좁히기(bracketing)

`lo` = 풀 수 있다고 확인된 가장 높은 칸(초기 −1), `hi` = 아직 못 푼다고 확인된 가장 낮은
칸(초기 16). `hi − lo ≤ 1`이 되면 경계를 찾은 것이고 거기서 멈춘다.

```
첫 문제              → 나이의 entry 칸
아직 틀린 적 없으면  → lo + 1 + min(3, ⌊(15 − lo)/2⌋)   (한 번에 최대 네 칸까지만 위로)
아직 맞힌 적 없으면  → ⌊hi / 2⌋                          (절반씩 아래로)
둘 다 있으면         → ⌊(lo + hi)/2⌋                     (사이를 반씩 접는다)
```

- 위로는 **네 칸을 넘지 않게** 막았다. 이분탐색을 그대로 두면 한 문제 맞혔다고 여덟 칸을
  건너뛰어 아이에게 뜬금없는 도약이 된다.
- **최대 6문제**(`PLACEMENT_MAX_Q`). 진단은 시험이 아니다.
- 16칸 × 실력 17가지 = **272가지 경우를 전부 돌려 확인**했다: 최악 6문제, 그리고 **272건 전부
  경계가 정확히 나온다**(위 상한을 3으로 줄이면 6건이 한 칸씩 어긋난다 — 4가 맞는 값이다).
- **한 칸에서 두 번 묻던 재시도는 없앴다.** 위아래로 좁히는 방식에선 같은 칸을 다시 묻는 게
  경계를 흐리고 문항 수만 먹는다. 대신 틀린 칸이 곧 아래로 내려갈 신호가 된다.

### ★ `S._diag`는 저장된다 — 옛 형식 가드

`save()`가 `S`를 통째로 직렬화하므로 **진행 중인 진단 상태와 `S.view='placement'`가
localStorage에 남는다.** 이 변경이 나가는 순간 진단 도중이던 브라우저는 옛 형식
(`{i, attempt, failedAt}`)을 그대로 복원해 들어오는데, 새 `placementNext()`는 `lo`/`hi`가
없으면 `NaN` 칸을 가리켜 **`Cannot read properties of undefined (reading 'thread')`로
깨진다**(실제로 재현해서 확인). 그래서 `screenPlacement` 첫머리에서 옛 형식을 알아보고
나이 단계부터 다시 시작하게 했다. 옛 상태를 심어 놓고 새로고침하는 브라우저 테스트로
검증했다(선택지 5개 정상 렌더 · `pageerror` 0건).

**결과의 뜻은 그대로다** — 아직 넘지 못한 **첫 칸의 과정**을 시작점으로 권한다.
문항 수가 다 찼는데 경계를 못 좁혔으면 확실히 못 푼 칸(`hi`)을, 그것도 없으면 `lo+1`을 쓴다.
사다리를 전부 통과하면 `PLACEMENT_TOP`(과정 20). **어떤 과정도 잠그지 않는다** — 결과 화면에
"이건 권유일 뿐이에요. 과정은 언제든 자유롭게 골라도 좋아요."가 그대로 붙어 있다.

### 검증

- `node scripts/check-print.js` **통과**(WARN 2건은 기존 `NL7L3`·`NL14L3`),
  `node scripts/check-answerable.js` **469/469 통과**. 데이터·생성기·인쇄 경로 무변동.
- `node scripts/smoke-placement.cjs`(신규, Playwright) — 1280 / 430 양쪽에서
  `pageerror` **0건**, 나이 5개가 `<button>`으로 렌더되고 키보드 포커스 가능,
  **다섯 나이가 전부 다른 첫 문제**(수 세기와 개수 / 한 자리 덧셈 / 두 자리×두 자리 /
  소수 덧·뺄 / 약수·배수), 건너뛰기는 맨 아래 칸 그대로, 한 판을 끝까지 돌려 추천 과정 도달
  + 그 과정 키가 `NM_COURSES`에 실존, 문항 수 6 이내, 가로 넘침 0건.
- 3개국어 묶음 16개 자동 검사 — 한글 필드 한자 / 영문 필드 한글 / 중문 필드 한글 **0건**,
  사용자 문구 속 내부 용어(`§`·`.md`·`NM_`·bracketing 등) **0건**.

---

## 2026-08-29 — 연산 로드맵: 연산병행 단서 한 줄 + 목표 기준 5단계

### 왜 손댔나 — 숫자가 조용히 약속이 되고 있었다

로드맵의 주차·개월은 **연산 트랙만** 센 것이다. 원장이 준 GFIELD 사고력 진단 로드맵
리포트는 교과 / 사고력1 / 사고력2 / 연산을 나란한 줄로 놓고 연산 줄에 **"연산병행"**이라고
적는다 — 실제 학원 시간표에서 아이는 이 길만 걷지 않는다. 그런데 화면엔 그 말이 없어서
"연산 구간 111주 · 약 28개월"이 학부모에게 **이만큼이면 끝난다**로 읽혔다. 실제 진도의
두 배쯤 빠른 셈이다.

→ 주차 카드 맨 위에 한 줄로 밝혔다(`.nm-cr-caveat`, ko/en/zh):
"여기 주차는 연산 트랙만 센 거예요. 사고력·교과를 함께하면 그만큼 더 걸려요."
**"약속"이나 보장하는 말은 쓰지 않았다.** 이건 기능 추가가 아니라 정확성 수정이라
먼저 넣었다.

### 목표 기준(속도) 5단계 — 같은 길, 다른 속도

같은 리포트가 **동일한 연산 책 순서**를 목표에 따라 다섯 시기에 배치한다. 가장 빠른
기준을 0으로 놓았을 때 리포트의 연산 트랙 월 오프셋:

| 기준 | 오프셋 | 앱 표시 이름(ko/en/zh) | 키 |
|---|---|---|---|
| 가장 빠른 | 0개월 | 빠른 선행 / Accelerated / 快速先修 | `p0` |
| 그다음 | 3개월 | 선행 / Ahead / 先修 | `p1` |
| 중간 | 7개월 | 표준 / Standard / 标准 | `p2` |
| 그다음 | 12개월 | 차근차근 / Steady / 稳步 | `p3` |
| 가장 여유 | 17개월 | 여유 있게 / Relaxed / 宽松 | `p4` |

즉 **가장 빠른 기준과 가장 여유 있는 기준 사이가 같은 내용으로 약 17개월**이다.

**이름은 바꿔 달았다.** 원본 리포트는 기준마다 바깥 학원·프로그램 실명을 쓴다. 앱은
아이가 보는 화면이라 기관 이름을 넣지 않고, **아이의 상황을 그대로 말하는 중립적인
이름**으로 적었다. 원장이 학원용 이름으로 되돌리고 싶으면 `ROAD_PACES`의 `name`만
고치면 된다 — 오프셋·계산은 이름과 무관하다.

### 배수는 데이터에서 만든다

`ROAD_PACES`에는 **오프셋(개월)만** 적혀 있고 배수는 없다. 렌더할 때
`roadBaseMonths()`가 courses.js에서 연산 구간(과정 1~`ROAD_OP_LAST`)의 주 1회 기간을
재고, `roadPaceMult()`가 `(기준길이+오프셋)/기준길이`로 배수를 만든다. 세션 총합(111)도
과정 수(45·28)도 코드에 박혀 있지 않다 — 다른 에이전트가 과정을 늘리면 배수가 알아서
따라온다. 지금 값으로는 배수가 1 / 1.108 / 1.252 / 1.432 / 1.613이다.

- 과정 노드 주차 = `coursePaceWeeks()` = 반올림(기존 `courseWeeks()` × 배수), 최소 1주.
- 합계 주차는 **과정별 반올림을 더하지 않고** 구간 전체에 배수를 한 번 곱해 반올림한다
  (`roadTotals`). 과정마다 생기는 반올림 오차가 쌓이면 45개 과정에서 몇 주씩 어긋난다 —
  실제로 과정별 합산은 여유 기준에서 172주(43개월)가 나와 17개월 폭이 15개월로 줄었다.
- `courseExtraMeets(n, weeks)`는 이제 실제로 쓰는 주차에서 센다. 기간이 늘면 만나는
  횟수도 늘기 때문이다. **배수가 1이면 예전 값과 완전히 같다**(주 2회 과정1 = 보강 2회).

**기본값은 `p0`(빠른 선행)으로 뒀다.** 기존 화면 숫자가 곧 오프셋 0이라, 이걸 기본으로
두어야 이번 변경이 기존 숫자를 조용히 바꾸지 않는다. 이름표가 붙은 만큼 예전보다
정직하다 — 다만 **원장이 표준(`p2`)을 기본으로 하고 싶다면 `defaults()`의 `roadPace`와
로드 검증 줄 한 곳만 고치면 된다.**

### 주 1회/주 2회 계산은 그대로

`courseWeeks()`(주 2회 = 세션 수의 3분의 2, 올림)는 **한 줄도 안 건드렸다.** 배수는 그
위에 곱해질 뿐이다. 화면 어디에도 "두 배"라는 말은 여전히 없다.

### 자유 선택 원칙

어떤 기준도 아무것도 잠그지 않는다. 선택기 밑에 "같은 길을 어느 속도로 걷느냐만 달라요.
… 언제든 바꿔 볼 수 있어요."를 붙였다.

### 화면에서의 자리

정복 카드(34px 금색 숫자)가 여전히 주역이고, 목표 기준은 **13px 부가 카드
(`.nm-cr-cad`) 안**에 들어간다 — 2026-08-29 오전의 격하 결정을 그대로 지킨다.
칩은 데스크톱 5열 / 480px 이하 3열(3+2)로 접힌다.

### 검증 (Playwright, 1280 · 430)

- `pageerror` **0건**. (남는 네트워크 실패 3건은 이번 작업과 무관한 기존 것 —
  Pretendard CDN · 인트로 mp4 없음 · Supabase 프록시 차단.)
- 다섯 기준이 전부 렌더되고 Tab으로 순서대로 닿으며 Enter로 선택된다.
  **초점 테두리 3px**이 실제로 보인다(스크린샷 확인).
  ※ 처음엔 `transition:.14s`(all)를 걸어 둬서 `outline`까지 서서히 그려졌다 —
  `getComputedStyle`이 0px를 돌려주고 초점이 늦게 보였다. 색·그림자만 전이하도록 좁혔다.
- **다섯 기준의 합계가 전부 다르다.** 주 1회 연산 구간 111 / 123 / 139 / 159 / 179주
  = 28 / 31 / 35 / 40 / 45개월 → **가장 빠른 기준과 가장 여유 있는 기준 차이 정확히 17개월.**
  주 2회와도 조합된다(84 / 93 / 105 / 120 / 135주).
- 기준 전환·주차 전환 모두 **스크롤 위치 보존**(600 → 600 → 600).
- ko/en/zh 전부 실제로 그 언어로 나온다(언어 오염 0건). 430px 가로 넘침 0건.
---

## 진도표 대조로 찾은 빈 곳 6개 — 9개 레벨·새 스레드 1개 추가 (2026-08-29)

원장이 준 두 참고 자료(**기적의 계산법** 유아 P1~P6+초1~초6 120단계 · **소마 6세 A반
연산 진도**)의 **범위만** 우리 175스레드·471레벨과 대조했다. 두 자료의 **본문은 한 줄도
옮기지 않았다** — "몇 학년에 어떤 주제가 있는가"라는 사실만 참고했고, 문구는 전부 앱의
"~해요" 말투로 새로 썼다.

빈 곳은 6개였다. 전부 한국 초등에서 표준으로 다루는 주제인데 우리 문제은행에 유형이
없었다. **471 → 480레벨.**

| # | 주제 | 학년 | 어디로 | 왜 |
|---|---|---|---|---|
| 1 | 통분 | 초5 | **FR5 레벨 2** | 약분과 통분은 교육과정에서 한 단원이고 방향만 반대인 같은 조작이다. FR5의 prereq(DV7)가 최대공약수·최소공배수를 이미 대 주므로 전제 그래프가 안 바뀐다. 스레드 이름을 `약분·기약분수` → `약분·통분`으로 넓혔다 |
| 2 | 가장 간단한 자연수의 비 | 초6 | **MX3 레벨 3** | 비례식(EL5)이 아니라 **비 자체를 다루는 조작**이다. MX3의 prereq(FR8 분수↔소수·DC2)가 `0.6:0.8`·`1/2:1/3`을 자연수로 고치는 데 필요한 것 그대로다. EL5의 prereq가 MX3이므로 이 기술이 비례식보다 위에 놓인다 |
| 3 | 비례배분 | 초6 | **EL5 레벨 3** | 교육과정에서 비례식 바로 다음이고, 비를 분수로 바꿔 쓰는 EL5의 사고를 그대로 잇는다 |
| 4 | 비교하는 양·기준량 | 초6 | **MX3 레벨 4·5** | `비율 = 비교하는 양 ÷ 기준량`은 MX3 레벨1이 이미 쓰는 정의다. **두 레벨로 갈랐다** — 비교하는 양은 곱셈, 기준량은 나눗셈이라 서로 역연산이어서 한 자루에 담으면 연습이 안 된다 |
| 5 | 몫이 소수인 (자연수)÷(자연수) | 초6 | **DC3 레벨 2** | 레벨1((소수)÷(자연수))의 직계 형제다. 실제로 돌려 보니 레벨1은 몫이 **늘 `0.□` 꼴**이라 `3÷4=0.75`가 어디에도 없었다. DC5는 "나누는 수를 자연수로 만들기"라는 창의수연 전략 스레드라 자연수 나눗셈을 설명하지 못한다 |
| 6 | 연이은 덧셈·뺄셈 | 6~7세·초1 | **새 스레드 AD10** (레벨 3개) | 아래 참조 |

### 6번만 새 스레드인 이유 (코드를 돌려 보고 정함)
- `AD8 여러 수 덧셈(짝 묶기)`은 **덧셈만** 낸다(`3+1+4+7`). 게다가 기본 위젯이
  `selectPairs`라 "합이 10인 짝"이 있어야 성립하는 **전략 유형**이다 — 혼합 덧뺄을 넣으면
  위젯 계약도 개념 문장("10이 되는 짝부터 묶으면")도 어긋난다.
- `MX1 사칙 혼합계산`은 괄호 없는 레벨1조차 **곱셈이 섞여 나오고**(`5+9×5`) prereq가
  `ML7`·`DV4`라 초5 유형이다.
- 그래서 `8-3+2` 같은 **작은 수 세 항 혼합 덧뺄**을 낼 스레드가 하나도 없었다.
  `AD10 연이은 덧셈·뺄셈`(prereq `AD1`·`SB1`)을 새로 냈다. 레벨은 10까지(세 수) ·
  20까지(세 수, 받아올림·내림) · 20까지(네 수).
- 소마 쪽이 같이 다루는 `□가 있는` 꼴은 `EL1 역연산으로 빈칸 찾기 L1`이 이미 커버해
  **중복해서 만들지 않았다**(`□ + 72 = 124`가 실제로 나오는 것을 확인).

### tex 자족·유일해 — 이번에 실제로 막은 것
`printAskText`는 **tex에 관계식(`=` 등)이 있으면 질문 줄을 아예 붙이지 않고**, 붙일 때도
`prompt.ko`만 싣는다(영어·중국어 인쇄물엔 한국어가 나간다). 인쇄 헤더도 **스레드 이름만**
찍고 레벨 이름은 안 찍는다. 그래서 조건을 전부 tex 안에 넣어야 했다.

- **가장 간단한 자연수의 비** — `12 : 18 = □ : □`는 **답이 하나가 아니다**(2:3도 6:9도
  맞다). DV6가 `66□`로 겪었던 바로 그 사고다. → 간단한 비의 **한 항을 미리 보여 주고
  나머지 한 항만** 묻는다(`12 : 18 = □ : 3` → 2뿐). 보여 주는 항이 원래보다 작아
  "줄이는 문제"임이 드러나고, 소수·분수 비는 자연수로 고치는 과정이 그대로 남는다.
  어느 항을 비울지는 매번 바꾼다.
- **비례배분** — 비만 주면 2:3·4:6·240:360이 전부 맞다. → **합과 비를 함께** 적는다:
  `□ + ○ = 600 , □ : ○ = 2 : 3`. 두 조건이 묶이면 240·360 하나뿐이다. 빈칸 기호를
  □·○로 갈라 전항·후항을 못 박았다(EL3 크기 비교가 이미 쓰는 표기).
- **통분** — 분모까지 비우면 6·12·18 무엇이든 맞다. → 공통분모를 tex에 실어
  `1/2 = □/6 , 1/3 = □/6` 두 등식으로 낸다. 답(통분한 분자)은 **약분 대상이 아니다** —
  약분하면 통분이 도로 풀린다.
- **몫이 소수인 자연수 나눗셈** — `3 ÷ 4 = □`만 찍으면 `3/4`이나 "나머지 3"으로 답해도
  할 말이 없다. → 레벨1과 같은 표기로 몫의 정수부를 실어 `3 ÷ 4 = 0.□`(답 75).
  답이 정수로 떨어져 다칸 입력도 필요 없다. 소수 첫째 자리가 0인 몫(`3÷40=0.075`)은
  `0.□`에 `075`를 쓸 수 없으므로 생성에서 뺐다.
- **비교하는 양·기준량** — 정의식을 그대로 썼다(`□ ÷ 200 = 15%`). 말이 한 글자도 안 들어가
  3개 언어 어디서 인쇄해도 같은 문항이 되고, `printAskText`의 한국어 한계를 아예 피해 간다.

### 생성기에서 실제로 잡아 고친 것 (샘플을 눈으로 보고)
- FR5 통분이 `6/12 = □/12`를 냈다 — 한쪽 분모가 이미 최소공배수라 **그대로 베껴 쓰는
  빈칸**이었다. 두 분수가 다 바뀌는 분모 짝만 쓰고, 주어지는 분수도 기약분수로 제한했다.
- AD10이 `1 - 1 + 7`(중간 결과 0 → 앞 두 항이 통째로 사라짐)과 `9 + 9 - 9`(더했다 도로 뺌)를
  냈다. 둘 다 계산이 없는 식이라 생성에서 걸러낸다(마지막 값이 0인 `8-4-4`는 답이 0일
  뿐이라 그대로 둔다).

### 검증
- **`node scripts/check-new-levels-math.js`(신규)** — 레벨당 4,000개, **총 36,000문항**을
  생성해 tex에 적힌 관계를 직접 계산해 맞춰 봤다. 통분(두 분수가 원래 값과 같고 분모가
  공통이며 그 분모가 최소공배수인가) · 비(같은 비이고 서로소인가, **다른 자연수 답이
  없는가**를 1~200까지 훑어 확인) · 비례배분(두 몫의 합이 전체이고 주어진 비인가) ·
  기준량(비교하는 양 = 기준량 × 비율) · 자연수 나눗셈(몫 × 나누는 수 = 나누어지는 수) ·
  연이은 덧뺄(앞에서부터 계산한 값이 답이고 중간이 음수가 아니며 범위·단계 줄이 맞는가).
  **불일치 0건.** 정답 쏠림도 같이 본다 — 최빈값이 가장 높은 레벨도 20.4%(AD10L1)로,
  찍어서 통과할 수 있는 레벨은 없다.
- `node scripts/check-print.js` **480 통과**(WARN 2건은 기존 `NL7L3`·`NL14L3`).
- `node scripts/check-answerable.js` **480 통과**.
- 커버리지 **480/480**(`drill.html` TOPICS에 9개 전부 노출, missing 0).
- `node scripts/smoke-new-levels.cjs`(신규, Playwright, 1280 / 430) — 새 프로필 온보딩 →
  `drill.html`에서 **신규 9레벨을 실제 UI로 골라 10문항씩 끝까지 풀어 만점**(180문항),
  `pageerror` 0건. 콘솔의 리소스 실패 82건은 전부 이 샌드박스가 막는 외부 주소다
  (Pretendard·Google Fonts CDN · Supabase `nm_profiles` 동기화 · `?enter=1`이 지운 인트로 영상).
  ※ 인트로 영상이 전체화면 오버레이라 온보딩 카드를 덮는다 — 스모크는 `index.html?enter=1`로
  들어간다(`index.html` 21행의 `skip-intro`). 프로필은 비어 있어 온보딩부터 시작한다.
  ※ `drill.html`의 스크립트는 통째로 IIFE라 `getConfig`·`state`가 전역에 없다. 전역인
  `NM_EXAM.runExam`을 한 겹 감싸 화면이 실제로 쓰는 cfg(=seed)를 가로채 같은 문항을 다시 만든다.
- `node scripts/check-new-levels-lang.js`(신규) — 신규 스레드·레벨의 name·label·concept·prompt
  3개국어 혼입 **5,625묶음 0건**.
  `MX3L2`(할푼리)는 영어 프롬프트가 한국어 고유 용어를 일부러 병기하는 **기존** 레벨이라
  검사에서 제외했다(혼입이 아님).

## 문장제 WP1·WP3 — 상황 하나에서 두 스레드 (2026-08-29)

`문장제-설계.md`의 구현 1차. 6단계 중 **WP1(문제 이해)·WP3(연산 찾기)** 두 갈래만,
각 3레벨(A 자연수 `+ − ×` / B `÷` 추가 / C 분수·소수 `+ −`). **480 → 486레벨.**
원장 논리("연산만 빠르면 문장제가 무너진다")가 가리키던 빈 곳 — 유아 6레벨뿐이던
문장제에 초등 이상이 처음 생겼다.

### 상황 모델 — 이 작업의 핵심

문장을 손으로 쓰지 않는다. **상황이 데이터고 문장은 거기서 조립된다.**
`engine/threads/wp.js`의 `makeSituation()` 하나를 두 스레드가 같이 쓴다.

```
situation = { 주체(A·B), 대상(o), n1, n2, 연산(op), 의미유형(kind), 단위(unit) }
  → story{ko,en,zh}    본문 + 그 문제 자신의 물음
  → compact{ko,en,zh}  WP3 same 모드의 보기로 쓰는 짧은 꼴
  → targets{ko,en,zh}  '구하는 것' 1개 + '주어진 것' 2개 (WP1 target의 보기)
  → givens[]           주어진 값과 그걸 묻는 문장 (WP1 given의 답)
```

의미 유형 7가지: **합병·첨가(+) · 구잔·구차(−) · 배수(×) · 등분·포함(÷)**.
`kind → op`가 표로 못 박혀 있어서 **WP3의 정답이 사람이 쓴 문자열이 아니라 데이터에서
나온다.** 이게 채점 근거이자 검사기가 검산할 수 있는 이유다.

모드는 스레드마다 셋:
| | |
|---|---|
| WP1 `target` | 구하는 것 고르기 — 오답 둘은 **전부 문제에 이미 주어진 것**이다 |
| WP1 `given` | 주어진 값 하나를 찾아 쓰기(정수) |
| WP1 `need` | 필요 없는 수 찾기 — 잡음 문장(나이·층·버스 번호)을 끼워 넣는다 |
| WP3 `op` | 더하기/빼기/곱하기(/나누기) 고르기 |
| WP3 `expr` | 알맞은 식 고르기 — 차례까지 본다(`a − b` vs `b − a`) |
| WP3 `same` | **같은 연산을 하는 다른 문제** 고르기 |

### 구차를 어떻게 함정으로 세웠나

`구차`("~보다 몇 개 더 많은가")는 빼기인데 문장에 '주었다·먹었다·남은'이 하나도 없고
오히려 **'더'가 들어간다**. 신호어 표(§3-1)는 '더'를 `+`로 분류한다 — 그래서 신호어만
외운 아이가 반드시 틀린다.

- `첨가`("삼촌에게 3개를 **더** 받았어요" → +)와 `구차`("지우보다 몇 개 **더** 많을까요" → −)가
  **같은 낱말 '더'를 쓰도록 일부러 붙여** 놓았다. '더'만 보고 고르면 반은 틀린다.
- `same` 모드의 오답에는 **반드시 '더'가 들어가는 유형(첨가·구차)을 하나 우선 섞는다.**
  낱말을 맞춰 고르면 틀리고, 연산 구조를 봐야 맞는다.
- kind 가중치에서 구차만 3(나머지 2)이다. 실측 **레벨당 20~33%**로 나온다(검사기가 12%
  아래로 떨어지면 실패 처리).
- `same`의 정답은 **연산은 같고 의미 유형은 다른** 상황이다. 그래서 `배수`는 `same`의
  문두로 안 쓴다 — ×를 쓰는 유일한 유형이라 정답 보기가 문두와 판박이가 되어, 구조가
  아니라 겉모습만 맞춰도 풀렸다(실제 인쇄물에서 그렇게 나왔다).

### ★ 인쇄 경로 — `p.word`는 있었지만 **문장제용으로는 못 쓰는 상태였다**

설계서 §5-1이 "먼저 확인하고 시작하라"고 한 자리다. 확인해 보니 렌더 경로는 있었고
실제로 쓰이고도 있었다 — 다만 **생성기가 아니라 인쇄 시점의 후처리**(`applyWordProblems`
→ `wordifyProblem`)가 `a + b = □`를 한국어 한 문장으로 감싸는 용도였다. 생성기가 `word`를
채운 것은 이번이 처음이고, 그러자 네 군데가 무너졌다. **`app/exam.js`를 고쳐야 했다.**

1. **물음이 두 번 찍혔다.** `printAskText`는 tex가 아예 없으면 `prompt.ko`를 질문 줄로
   싣는다(nl.js 유아 스레드 때문에 생긴 분기). 문장제는 tex가 없고 `prompt.ko`가 본문
   전체라, 질문 줄에 본문이 통째로 한 번 더 나왔다. → `p.word`가 있으면 `printAskText`는
   아무것도 안 싣고, word 분기가 본문·물음·보기를 직접 그린다.
2. **보기를 그릴 곳이 없었다.** 인쇄 경로에 선택지 개념이 아예 없었다. 보기 없는
   선택형 문항은 인쇄물만으로 풀 수가 없다. → `p.choices`를 `1) 2) 3)` 목록으로 그리는
   `wordChoices()` 추가(`.nm-print-choices`). **보기 번호가 곧 답이다.**
3. **문장을 수식 크기로 찍었다.** word 본문이 `.nm-q-tex`로 들어가는데, 저학년 학습지
   (`nm-print-age-young`)에서 이 클래스는 **1.9em**이다(수식 한 줄을 전제로 잡힌 값).
   문장 두 줄이 그 크기로 나가면 한 장에 몇 문항 못 들어간다. → `.nm-print-word` /
   `.nm-print-wordask` 신설(1.02em / 저학년 1.15em, `word-break:keep-all`).
4. **정답지가 번호만 찍었다.** 보기형은 "② 3"만으로는 채점하는 사람이 그 3이 무엇인지
   모른다. → `p.answerNote`를 괄호로 덧붙인다("② 3 (빼기)"). 보기 문장이 긴 `same`
   모드는 문장 대신 `연산 — 의미유형`을 싣는다(정답지가 한 문항에 세 줄을 먹지 않게).

화면 쪽도 같이 뚫었다 — `runExam`은 `p.tex`(KaTeX)와 `prompt.ko` 힌트만 그려서 문장제가
**화면에 아예 안 보였다.** `.nm-ex-word`/`.nm-ex-wordask`/`.nm-ex-choices`로 그리고
(drill.html CSS), 온라인 그리드 학습지(`cellHtml`)와 미리보기에도 물음·보기를 넣었다.

**기존 문장제(wordify 후처리)는 무변동이다.** 그쪽은 tex에 `=`가 있어 `printAskText`가
원래도 빈 문자열을 돌려주고 있었고, 본문 글자 크기만 1.9em→1.15em으로 제자리를 찾았다.

### 3개 언어 — 번역이 아니라 따로 쓴 것

이름·수량사·양사가 언어마다 다르므로 표를 따로 뒀다: ko는 한국 이름과 수량사
(개·장·자루·권·송이·마리), en은 영어 이름과 복수형 명사구, zh는 중국 이름과 양사
(个·张·支·本·朵·只·条·块·颗). 레벨 C 단위도 나라별 초등 표기를 따른다 — 한국 `1.4 m`,
중국 `1.4米`, 영어 `1.4 meters`.

인쇄는 예전부터 한국어 한 벌만 찍으므로(`printAskText` 주석 참조) `word`·`wordAsk`·
`choices`는 한국어 문자열이고, 3개 언어는 `prompt{ko,en,zh}`가 지고 간다.

> ⚠️ **2026-08-30에 뒤집혔다.** 인쇄가 세 언어를 찍게 되면서 `word`·`wordAsk`·`choices`·
> `answerNote`는 전부 `{ko,en,zh}`가 됐다. 맨 아래 「학습지 인쇄가 세 언어를 찍는다」 절을 볼 것.

### 눈으로 읽어서 잡은 것 (기계가 못 잡은 것)

문장을 20개 넘게 소리 내어 읽어 고쳤다. 검사기로는 안 걸린다.
- `이런 상자상자가 5상자 있어요` — 그릇 이름에 조사 헬퍼를 또 붙였다.
- `하준가 가진` · `서연가 가진` — 이름은 받침이 있으면 **'이'를 끼운다**(하준이가·서연이는).
  사물 조사(은/는·이/가)와 이름 조사는 다르다. `NEUN/NGA/NUI/NBODA`를 따로 뒀다.
- `한 봉지에 스티커가 5장씩 들어 있어요. **재호는 7살이에요.**` — 배수·등분·포함은
  이야기에 사람이 안 나오는데 잡음 문장이 이름을 부른다. → `need`는 사람이 나오는
  네 유형(합병·첨가·구잔·구차)에서만 낸다.
- `한 묶음에 공책이 5권씩 **들어** 있어요` → 묶음은 `묶여` 있다.
- `블록 14개 중에서 7개를 주었어요` — 받는 사람이 빠졌다(→ `동생에게 주었어요`).
- `그중 **1 kg**을 썼어요` — 소수 첫째 자리가 0이면 소수 문제로 안 보인다.
- `큰 봉지에 든 설탕이 작은 봉지에 든 설탕보다 **더 무거운 무게**` — 겹말. → `~의 무게 차이`.
- 중국어 `**排子**的数量` — 양사(排)에 '子'를 붙여 없는 말을 만들었다. 양사와 명사를
  갈랐다(盒/盒子·袋/袋子·排·捆). 중국어 문장 사이의 **빈칸**도 없앴다.
- 영어 `the amount of **the** milk in the big bottle` — 관사 겹침. `of` 뒤 꼴을 따로 뒀다.

### 검증

- **`node scripts/check-wp-word-problems.js`(신규)** — 레벨당 4,000개, **총 24,000문항**.
  인쇄·화면 검사기는 "문항이 성립하는가"만 보지 **문장이 상황과 맞는지는 못 본다**
  (`2+3=□`이면 답이 5인 걸 기계가 알지만, "몇 개 더 많은가"가 뺄셈인 건 상황을 봐야 안다).
  그래서 이 검사기는 ①의미 유형↔연산 ②레벨 연산 범위 ③정답이 상황에서 나오는가(모드별로
  따로) ④**수량사 일치**("사자가 3송이"를 잡는다. 한국어 수량사·중국어 양사를 생성기와
  **따로 다시 적어** 대조한다 — 생성기 표를 읽어 오면 그 표가 틀렸을 때 검사기도 같이
  틀린다) ⑤3개 언어 채움·혼입(한국어의 m·L·kg는 단위 기호라 예외) ⑥정답 쏠림(45% 초과 실패)
  ⑦보기 중복을 본다. **불일치 0건.** 최빈 답 17~35%(보기 3개면 33%가 자연값),
  구차 19.9~32.7%.
  - 검사기가 실제로 잡은 것: 레벨 C에서 두 분자가 같으면(`1/8`, `1/8`) WP3 `expr`의
    보기 `t1 − t2`와 `t2 − t1`이 **같은 글자가 되어 정답이 둘**이 됐다. 1000개당 9건.
  - 회귀를 잡는지도 확인했다 — 생성기의 `구차`를 일부러 `+`로 바꿨더니 세 레벨에서
    "의미 유형 구차의 연산은 −인데 +로 적힘"으로 실패했고, 되돌리니 통과했다.
- `node scripts/check-print.js` **486 통과**(WARN 2건은 기존 `NL7L3`·`NL14L3`).
- `node scripts/check-answerable.js` **486 통과**.
- 커버리지 **486/486** — `drill.html` TOPICS에 `📖 문장제` 카테고리 신설(6항목), missing 0.
- **`node scripts/smoke-wp.cjs`(신규, Playwright, 1280 / 430)** — 새 프로필 온보딩 →
  여섯 레벨을 화면에서 10문항씩 끝까지 풀어 만점(120문항 × 2폭), 매 문항에서 본문·물음·
  보기가 실제로 그려지는지 확인. 인쇄도 렌더해 카드 8 / 본문 8 / 물음 8 / 보기칸 8 /
  정답 8 · **중복 질문 0** · 칸 넘침 0. `pageerror` **0건**, 가로 넘침 0건.
  인쇄물 스크린샷을 양쪽 폭에서 직접 봤다(2열 배치, 줄바꿈 정상, 정답지 읽힘).
- 기존 검사기 회귀 없음(`check-new-levels-math` 4,500건 · `check-new-levels-lang` 5,625묶음).

### WP5 점검하기 — 완료 (2026-08-30)

세 모드다. **틀린 풀이를 상황에 실어야 한다**는 예상은 맞았지만, 실으는 방식이
중요했다: 오답을 아무 데나 틀리게 만들면 훈련이 안 된다.

| 모드 | 묻는 것 | 오답 설계 |
|---|---|---|
| `spot` | 바르게 푼 것 고르기 | **한쪽씩만** 틀린다 — ②연산은 맞고 계산이 틀린 것 ③계산은 맞고 연산이 틀린 것(구차 함정). 둘 다 확인해야 답이 하나로 남는다 |
| `mean` | 이 답이 나타내는 것은? | `targets`를 그대로 재활용(오답은 '주어진 것'). 물음에 계산 결과를 찍어 준다 |
| `estimate` | 계산하지 말고 어림 | 방향만 묻는다 — 더하면 커지고 빼면 작아진다. ×·÷에서 둘째 수가 1이면 방향이 사라지므로 다시 뽑는다 |

- 레벨 C의 답은 분수·소수라 **표기로 되돌려야** 한다(0.6이 아니라 3/5). 상황이 분모를
  들고 다니게 `den`을 추가했다 — `t1`("3/5")을 파싱해 되짚으면 표기가 바뀔 때 조용히 깨진다.
- 한국어에서 **수 뒤의 조사는 읽는 소리를 따라간다**(5는 '오와', 1.6은 '육과'). estimate의
  세 번째 보기를 `${base}과 같습니다`로 쓰면 절반이 틀린 말이 되므로 '똑같습니다'로 바꿨다.
  mean도 같은 이유로 '입니다' 꼴만 쓴다.
- 검사기 확장: `check-wp-word-problems.js`가 WP5 세 모드를 본다. spot은 보기를 하나하나
  뜯어 **연산이 맞나·계산이 맞나를 따로 세어** 둘 다 맞는 보기가 정확히 하나인지, 한쪽씩만
  틀린 오답이 둘 다 있는지 확인한다. **역검사 3건**(오답을 양쪽 다 틀리게 / 물음에 다른 수를
  찍기 / 어림 방향 뒤집기) 전부 실패를 확인한 뒤 되돌렸다.
- 검산: 레벨당 800건 × 3레벨 통과, `check-answerable` 492, `check-print`,
  `check-print-lang`(ko/en/zh 492·문장제 인쇄 12), `smoke-wp.cjs`(PC 1280·모바일 430에서
  WP5 세 레벨 만점 10/10, 인쇄 카드 8·본문 8·물음 8·보기 8, pageerror 0),
  `check-new-levels-math` 36,000건·`-lang` 5,625묶음 회귀 없음.

### 다음에 만들 것 (WP2·6)

상황 모델은 이미 여섯 갈래를 다 먹여 살릴 수 있게 만들었지만, 갈래마다 **상황에 더
실어야 할 것**이 있다.

| 스레드 | 필요한 것 |
|---|---|
| `WP2` 그림으로 그리기 | 상황에 **수직선·묶음 좌표**가 있어야 한다. `numlineSvg`·`cubes`가 이미 있으니 상황에서 그 페이로드를 뽑는 함수만 붙이면 된다. 다만 **인쇄에 그림을 넣는 경로를 또 뚫어야 한다**(base10·nl.js 선례를 따를 것) |
| `WP6` 문제 만들기 | 가장 멀다. 식을 주고 **그 식에 맞는 상황을 고르게** 하는 것까지는 `compact`로 되지만, 설계서가 말하는 네 유형(합병·첨가·구잔·구차)을 **각각 따로** 만들게 하려면 낱말 빈칸을 받아야 한다 — 답 환원 원칙(정수·보기 번호)과 부딪힌다. 보기 고르기로 좁히는 것을 권한다 |

**레벨 C의 `given`(주어진 값 찾아 쓰기)은 일부러 뺐다.** 주어진 값이 분수·소수라 답이
정수가 아니게 되고, 분수는 숫자패드로 칠 수도 없다. C는 `target`·`need`만 낸다.
`need`도 C에서는 **소수로만** 낸다 — 분수를 쓰면 분모(3/8의 8)까지 "필요 없는 수"
후보로 읽혀 유일해가 깨진다.

---

## 2026-08-30 — 학습지 인쇄가 세 언어를 찍는다 (한국어 전용 해소)

**한 줄:** 앱에는 언어 토글이 있고 486레벨의 `prompt`가 이미 ko/en/zh 세 벌인데,
**인쇄만 한국어 한 벌**이었다. 중국어를 골라 둔 사람이 학습지를 뽑으면 한국어가 나왔다.
빠진 기능이 아니라 **틀린 동작**이라 고쳤다.

### 무엇이 한국어 전용이었나

`app/exam.js`는 스스로 "이 모듈은 처음부터 한글 전용"이라고 적어 두고 있었다(옛 437행).
실제로 세 군데가 걸려 있었다.

1. **문항 글**: `prompt.ko`를 직접 읽는 자리 4곳(`printAskText` 2곳, 화면 문항 카드,
   화면 힌트)과 `pickKo(field)` 헬퍼(개념 페이지 전용).
2. **하드코딩 라벨**: 이름/날짜/점수 칸, `정답지 / Answer Key`, QR 캡션 두 종,
   표지 전체(kicker·부제·이름/시작한 날/레벨·`혼합`·`외 N가지`), 개념 노트 머리글,
   `마법의 규칙`, `답: ____`, 인쇄 도형의 `aria-label` 5개.
3. **WP 문장제의 `word`·`wordAsk`·`choices`**: `engine/threads/wp.js`가 `meta.story.ko`·
   `ask.ko`·`choices.ko`만 실었다. 그 파일 주석이 이유를 정직하게 적어 두고 있었다 —
   "인쇄가 한국어 한 벌만 찍으니까". 그 전제가 이번에 없어졌다.

수식만 있는 문항에서는 이게 거의 안 보였지만, WP 스레드는 문항 자체가 **문장**이라 그대로 드러났다.

### 언어를 어디서 읽는가 — `S.lang`을 직접 못 읽는다

앱의 관례는 `main.js`의 `S.lang`(과 `lk(ko,en,zh)`)이다. 그런데 **`main.js`는 파일 전체가
IIFE**(`(()=>{ … })()`)라 `S`가 그 안에 갇혀 있다 — 브라우저에서 재 보면 다른 스크립트에서
`typeof S`가 `'undefined'`다. 그래서 **S가 실려 나가는 곳**을 읽는다.

```
examLang()  ① localStorage['nm_state_v1'].lang   ← main.js가 save()로 쓰는 그 값
            ② document.documentElement.lang       ← 앱 상태가 없는 페이지(drill.html)
            ③ 'ko'
```

`cycleLang()`이 `S.lang`을 바꾸고 **곧바로 `save()`한 뒤 `render()`**하므로(셋 다 main.js),
①은 언제나 화면에 보이는 그 언어다. 실제로 앱의 언어 버튼(`#langBtn`)을 눌러 가며
확인했다(ko→en→zh→ko, 인쇄가 그대로 따라옴).

`exam.js`는 `drill.html`에서도 로드되는데 그쪽엔 `main.js`가 없어 앱 상태도 없다 — ②가
그 자리다(`<html lang="ko">`). 헬퍼는 main.js 관례를 그대로 옮겨 왔다: `lk(ko,en,zh)`와
`pickL(field)`(= main.js의 `L(obj)`). `pickL`은 문자열도 받는다(호출부가 실어 보내는
`topicName` 같은 한국어 전용 값).

⚠️ **저장본 문자열이 그대로면 다시 파싱하지 않는다**(`_langMemo`). `S`에는 진도까지 들어
있어서, 메모 없이 두면 학습지 한 장 찍는 동안 수백 번 `JSON.parse`한다.

### WP의 word 계열 — 글을 또 만들지 않았다

`prompt`를 조립할 때 이미 쓴 **그 세 벌을 그대로 넘긴다**. 문장을 복제하지 않는다.

```js
word: meta.story,          // {ko,en,zh}  (전: meta.story.ko)
wordAsk: ask,              // {ko,en,zh}  (전: ask.ko)
choices: choices,          // {ko:[],en:[],zh:[]}  (전: choices.ko)
answerNote: {ko,en,zh}     // 정답지에 찍히는 메모도 언어를 따라간다
```

읽는 쪽은 `pickL(p.word)` / `pickChoices(p)`를 쓴다(둘 다 옛 문자열·배열 형태도 받는다).
**문항 내용·정답·`p.wp` 메타는 하나도 안 건드렸다** — 배관만 바꿨다.

`same` 모드의 정답 메모는 "연산 — 의미 유형"인데 의미 유형 이름이 한국어뿐이라
`KINDNAME`(합병·첨가·구잔·구차·배수·등분·포함 × 3개 언어)을 새로 뒀다. 교실 말로 적었다
(`putting together` / `taking away` / `comparing` / `equal groups`, `合并` / `求剩` / `求差` / `包含除`).

`exam.js`의 **옛 문장제 래퍼**(`wordifyProblem`, 조사까지 붙여 조립하는 한국어 전용
생성기)는 번역본이 없으므로 `{ko: …}` 한 벌만 싣는다 — `pickL`이 그 한 벌로 떨어진다.
WP 스레드는 이 경로를 안 탄다.

### 조판 — `word-break: keep-all`은 한국어 규칙이다

시트에 `lang`을 박고(`renderPrint`) 인쇄 CSS를 언어별로 갈랐다. **한국어는 기본값 그대로
두고 en·zh만 덮어쓴다** — 그래야 예전 인쇄물이 한 글자도 안 바뀐다.

- **중국어**: `keep-all`이면 CJK 안에서 줄바꿈이 **금지**된다. 글자 사이에 빈칸이 없으니
  문장 전체가 끊을 데 없는 한 덩어리가 되어 칸을 그냥 넘어간다. → `word-break: normal`
  + `line-break: strict`(구두점이 줄머리에 오지 않게).
- **영어**: 빈칸에서는 끊기지만 긴 낱말이 좁은 칸에 걸리면 삐져나온다. → `overflow-wrap: break-word`.
- **저학년 조판**(`nm-print-age-young`)은 한국어 글자 너비로 잡은 크기다. en·zh는 문장
  계열만 1.15em→1.06em으로 낮췄다(수식 크기는 안 건드림). 실측: 저학년 문장제 카드 최대
  높이 ko 255px / en 237px / zh 213px, 넘침 0.

### 검증

- `node scripts/check-print.js` **486 통과** (WARN 2건은 기존 `NL7L3`·`NL14L3`).
- `node scripts/check-answerable.js` **486 통과**.
- `node scripts/check-wp-word-problems.js` **24,000문항 통과**. 검사기에 **인쇄 계약
  검사**를 새로 넣었다 — `word`·`wordAsk`·`choices`가 세 언어를 다 갖췄는지, 영어·중국어
  쪽에 한글이 섞이지 않았는지. 기존 규칙은 한국어 본문의 수량사·조사를 보는 것이라
  `koView(p)`로 한 벌 눌러 두고 그대로 뒀다.
- **`node scripts/check-print-lang.js`(신규)** — 486레벨 × **ko·en·zh 전수**, 빈 카드 ·
  언어 오염(en·zh에 한글) · 중국어인데 한자 없음 · 문장제 본문/물음/보기 유실 · 칸 넘침 ·
  시트 `lang` · 페이지 에러. **1,458건(486×3) 전부 통과.**
  **회귀를 잡는지도 확인했다** — `wp.js`를 `meta.story.ko`로 되돌리고 `answerKeyTitle()`을
  다시 하드코딩 한국어로 바꿨더니 en·zh에서 16건이 "한글이 섞임"으로 실패했고(한국어는
  그대로 통과), 되돌리니 통과했다. `check-wp-word-problems.js`도 같은 되돌림에서
  "word가 3개 언어 객체가 아님"으로 24,000건 전부 잡았다.
  ⚠️ 이 검사기는 **프린트 미디어를 흉내 낸다**(`emulateMedia({media:'print'})`).
  `check-print.js`는 안 한다 — 인쇄 CSS가 전부 `@media print` 안에 있고 화면 미디어에서는
  시트가 `display:none`이라 **칸 너비가 0으로 잡힌다**. 그 상태로 재면 칸 넘침은 영영
  안 걸린다. 새로 인쇄 검사를 붙일 사람은 이걸 먼저 볼 것.
- **한국어 회귀 — 486레벨 전수 대조.** 변경 전 트리(`git archive HEAD`)를 따로 띄워 놓고
  표지·개념장까지 켠 채 시트의 글자를 통째로 비교했다. **486/486 완전히 같음.**
- Playwright 1280 / 430 × 세 언어 — 칸 넘침 0, `pageerror` 0. 스크린샷을 언어마다 눈으로
  봤다(중국어 줄바꿈, 영어 낱말 줄바꿈, 보기 들여쓰기, 정답지).
- `node scripts/smoke-wp.cjs` 통과 — 화면 120문항 만점(두 폭), 문장·물음·보기 렌더 정상.
  `word`가 객체가 되면서 화면 경로도 같이 바뀌었으므로 이게 그 회귀 검사다.

### 남겨 둔 것

- **`exam.js`의 시험 설정 화면은 아직 한국어다** — 학년·학기 목록(`GRADES`)의 주제명과
  `concept` 해설 80여 개, 갈래 칩, 버튼("확인 ✓" 등), 토글 라벨("📖 첫 장에 개념 넣기").
  이번 작업은 **인쇄물과 문항 글**을 대상으로 했다. 화면 chrome까지 하려면 저 커리큘럼
  해설을 세 언어로 새로 써야 해서 분량이 다르다.
- **표지 kicker가 WP에서 `Numbers of Magic 학습지`로 나온다.** `THREAD_PREFIX_THEME`에
  `WP` 항목이 없어 폴백이 걸린다(세 언어 공통, 예전부터 그랬다). 고치면 **한국어 인쇄물이
  바뀌므로** 이번엔 손대지 않았다 — 넣을 때 원장 확인을 받을 것.
- **430px 프린트 미디어에서 문서 가로 넘침**(438/430, 십진블록류는 548/430)이 있다.
  변경 전과 **숫자가 완전히 같고** 세 언어가 같다 — 표지 `nm-cv-meta` 3열과 수 묶음 카드가
  좁은 폭에서 밀리는 기존 문제다. 실제 인쇄는 A4 폭이라 종이에는 안 나타난다.


## WP4 문장제 — 식으로 나타내어라 (2026-08-30, 486 → 489레벨)

Polya 6단계(`문장제-설계.md` §2 Ⅳ)의 네 번째. **상황 하나에서 스레드가 파생된다**는 구조를
그대로 따라 `makeSituation()`을 소비만 하고 새 상황 모델을 만들지 않았다. 모드 셋:

| 모드 | 무엇을 묻나 | 답 | 하위 기능 |
|---|---|---|---|
| `fill` | `□ ○ □ = □`를 채워 식 완성 | 정수 여러 칸 | 말→식 · 곱셈식 |
| `info` | 필요 없는 수가 섞인 이야기에서 알맞은 식 | 보기 번호 | 적절한 정보를 찾아 식으로 |
| `box` | 뺄셈을 덧셈식으로, 나눗셈을 곱셈식으로 | 보기 번호 | 그림→□식 · 수직선→□식 |

레벨 C(분수·소수)는 **`fill`을 뺐다** — 빈칸에 들어갈 값이 정수가 아니라 답 환원 원칙
(정수 또는 보기 번호)을 어긴다. C는 `info`·`box` 둘로만 돈다.

### ★ 식이 인쇄물에 닿는 길 — `steps`가 아니라 `wordEqn`

`printSteps(p)`는 **`p.word`가 있으면 무조건 `''`을 돌려준다.** WP1·WP3에는 맞는 동작이었다
(문장제 레이아웃의 주인이 word 분기 하나여야 하니까). 그런데 그 탓에 **문장제가 `steps`에
식을 실으면 화면엔 나오고 인쇄물에서만 조용히 사라진다.** 설계 문서의 "재사용: `steps`"를
그대로 따랐으면 식 줄 없는 학습지가 나갔을 것이다.

그래서 `p.wordEqn`(문자열, 기호뿐이라 세 언어 공통)을 새로 두고 **word 분기가 식 틀도
직접 그리게** 했다 — 레이아웃 주인은 여전히 하나다. `printSteps`는 **손대지 않았다**(주석만
보강). 식 틀이 있는 칸은 답 줄(`답: ____`) 대신 식 틀을 그린다.

렌더 자리 셋: 인쇄 `fillPrintGrid`(`.nm-print-word-eq`) · 화면 시험 `runExam`
(`.nm-ex-word-eq`) · 온라인 학습지 칸 `cellHtml`(`.nm-vp-word-eq`).

### ★ 유일해 — 지시문이 아니라 산술로 (가장 크게 뒤집은 곳)

처음에는 `□ ○ □ = □`을 통째로 비우고 물음에 "문제에 나온 차례대로 쓰세요"라고 적어
차례를 못 박았다. **기계로 세어 보니 못 박은 것이 아니었다:**

- 13,384개 중 **6,266개(47%)**가 `4 + 7 = 11`과 `7 + 4 = 11`이 둘 다 참이었다.
  7+4로 쓴 아이를 정답 키가 오답 처리한다 — `DV6`에서 겪은 것과 같은 사고다.
- 같은 수를 두 번 써서 맞는 것도 801개 있었다(합병 3·6이면 `3 × 3 = 9`가 틀 안에서 참).

지시문으로 덮지 않고 **틀을 바꿨다**: 교환되는 연산(`+`·`×`)은 **첫 수를 미리 찍어 준다**
(`6 ○ □ = □`). `−`·`÷`는 차례가 산술로 이미 정해져 있어(4−7·7÷56은 답이 안 된다) 세 칸을
다 비운다. 생성기는 후보를 다 훑어 정답이 하나인 상황만 내보낸다(`uniqueFill`).
답 칸 수가 모드에 따라 다르다 — 찍어 준 쪽은 두 칸(`[n2, 결과]`), 아닌 쪽은 세 칸.

`info`·`box`는 애초에 **보기 번호**로 받는다. 식을 글자로 비교하지 않으니 교환법칙이
끼어들 자리가 없다 — 이것이 두 모드를 보기형으로 둔 이유다.

### 구차 함정 (§3-2)

- `info` 오답에 반드시 `t1 + t2`("몇 개 더 많은가"를 '더'만 보고 더한 식)를 넣는다.
- `box` 오답에 `t1 + t2 = □`를 넣는다.
- `fill`은 연산 기호 자리(○)를 비워 두고 **계산 결과까지** 답에 넣는다 — 더하기로 옮긴
  아이는 마지막 칸에서 걸린다. 구차 비중 L1 37% · L2 29% · L3 42%.

### ★ A4에서만 드러난 결함 — 식 줄이 다음 장으로 넘어갔다

1280·430 화면에서는 아무 문제가 없었다. **A4 실치수(794×1123)로 재 보니** 24문항짜리에서
문제 칸이 종이 경계를 걸치고 **식 줄만 다음 장으로 넘어가는 것**이 실제로 나왔다(L1에서 2건).
이야기와 채울 자리가 갈라지면 그 문항은 못 푼다.

→ 식 틀이 있는 칸에만 `break-inside: avoid`(`.nm-print-item-eq`). **일부러 문장제 칸 전체에
걸지 않았다** — 그러면 WP1·WP3 학습지의 쪽 나눔이 바뀐다.

측정은 화면 좌표로 하면 안 된다(그 CSS는 실제 페이지 조판에서만 듣는다). `page.pdf()`로
진짜 PDF를 뽑아 페이지별 글자 명령 수로 확인했다:
`WP4L1 ×24` 규칙 끔 `[1073, 957, 1129, 325, 442]` → 켬 `[885, 864, 841, 894, 442]`
(칸이 통째로 다음 장으로 밀렸고 **쪽수는 5쪽 그대로**). 같은 조건에서 **`WP1L1 ×24`는
규칙 켬/끔이 완전히 같다**(`[996, 1092, 1083, 304]`) — 기존 스레드에 안 닿는다는 증거.

> 남은 것(손대지 않음): **문장제 칸 일반이 A4 장 경계를 걸친다.** `WP1L1 ×24`에서 2칸,
> `WP3L1 ×24`에서 6칸이 걸린다. 고치면 기존 학습지 쪽 나눔이 바뀌므로 원장 확인이 필요하다.

### 검사기

- `scripts/check-wp-word-problems.js` — WP4 세 모드 규칙을 추가(식 틀↔답 칸 수 일치,
  결과가 kind→op의 계산인가, 오답에 잡음 수 식과 반대 연산 식이 다 있는가, 레벨 C가
  값이 아니라 표기로 찍히는가). **27,000문항 통과.**
- **`scripts/check-wp4-unique.js`(신규)** — 유일해 전수 증명기. 문항마다 **학생이 낼 수 있는
  답 후보를 전부 훑어** 정답이 정확히 하나인지 센다. 생성기 함수를 하나도 부르지 않고
  판정을 처음부터 다시 짠다. **18,000문항 · 후보 91,259가지 통과.**
  후보 공간은 **인쇄된 틀**이 정한다(생성기 의도가 아니라) — 이걸 op로 짐작하게 짰더니
  음성 대조에서 "틀과 키가 어긋난 채 나가는 사고"를 못 잡아, 틀을 읽도록 고쳤다.

### 음성 대조 (검사기가 헛돌지 않는다는 증거)

일부러 망가뜨렸다가 되돌렸다. 넷 다 잡혔다.

| 망가뜨린 것 | 잡은 검사기 | 나온 말 |
|---|---|---|
| `fill` 답 차례를 [n2,n1,r]로 | check-wp-word-problems | 불일치 69/200 |
| `info` 오답에서 반대 연산 제거 | check-wp-word-problems | 보기가 중복됨 77/200 |
| `fill` 첫 수 찍기 해제 + 유일해 가드 해제 | **check-wp4-unique** | `정답 후보가 2가지 — 4 + 7 = 11 / 7 + 4 = 11` (159/800·114/800) |
| `box` 정답을 합 오답으로 바꿈 | **check-wp4-unique** | `정답 키 1가 옳은 보기 3) 13 + □ = 18와 다름` (133~207/400) |

### 검증

- `check-print` **489 통과**(WARN 2건은 기존 `NL7L3`·`NL14L3`) · `check-answerable` **489 통과**
- `check-print-lang` **489 × 3개 언어 = 1,467건 통과**
- `check-wp-word-problems` **27,000문항** · `check-wp4-unique` **18,000문항** 통과
- `smoke-wp.cjs`에 WP4 세 레벨을 넣었다 — 1280·430에서 **아홉 레벨 × 10문항 만점**,
  인쇄 카드·본문·물음·정답지 정상, `pageerror` 0, 가로 넘침 0.
  답 칸 검사는 `답 줄 + 식 틀 = 문항 수`로 고쳤다(식 틀이 답 줄을 대신하므로).
- **A4** — 794×1123 print 미디어로 세 언어 × 12·24문항: 칸 넘침 0, 본문·식 틀·정답지 전부
  종이에 실림, 실제 PDF도 뽑아 확인(ko 492KB·en 226KB·zh 623KB, `pageerror` 0). 스크린샷을
  눈으로 봤다.
- **한국어 회귀 — 486레벨 전수 대조.** `git archive 6197692c`로 변경 전 트리를 따로 띄워
  표지·개념장까지 켠 채 시트 글자를 통째로 비교. **md5까지 완전히 같음**
  (864,831바이트, `de1fdf29…`). exam.js를 두 번 고친 뒤 각각 다시 떠서 두 번 확인했다.
- 생성 문항 **30개를 ko·en·zh 세 언어로 직접 읽었다**(설계 변경 전 15 + 후 15).

### 읽다가 발견한 것 (고치지 않음 — 기존 동작이라 손대면 WP1·WP3가 바뀐다)

**레벨 C 합병에서 "큰 병"이 "작은 병"보다 적게 든 경우가 나온다**
(예: 큰 봉지 2/6 kg · 작은 봉지 3/6 kg). `measureSituation()`이 합병·첨가에서 `n1 > n2`를
강제하지 않기 때문이고, **WP1L3·WP3L3에도 똑같이 있다.** 답에는 영향이 없지만 아이가
읽으면 걸린다. 고치려면 `measureSituation`을 손대야 하고 그러면 기존 두 스레드의 문항이
바뀐다 — 원장 확인 후 별도로 할 것.

---

## 2026-08-31 — 문장제 미결 2건 해소 (원장 승인)

바로 위 절이 "원장 확인 후 별도로"라고 미뤄 둔 두 가지를 승인받아 고쳤다. 둘 다
**기존 인쇄물이 바뀌는 수정**이다.

### 1. "큰 병"이 "작은 병"보다 적게 담기던 것

레벨 C 합병의 분수 갈래가 두 분자를 따로 뽑아(`a = R(1, d-2)`, `b = R(1, d-1-a)`)
**큰 병 3/10 L · 작은 병 5/10 L** 같은 이야기를 냈다. 그림으로 헤아린 아이가 바르게
생각하고도 틀리는 자리다. **WP1L3 · WP3L3 · WP4L3** 세 레벨에 있었다.

**고른 방법 — 이름은 그대로 두고 수의 자리를 바꿨다**(`measureSituation`에 swap 한 줄).
그릇 이름을 색·번호로 바꾸는 길도 있었지만 이쪽을 골랐다:

- **큰 그릇이 더 많이 든다는 단서를 없애지 않는다.** 이름을 중립으로 바꾸면 결함은
  사라지지만 그림으로 어림하는 훈련도 같이 사라진다.
- **rng를 한 번도 더 쓰지 않는다**(자리만 맞바꾼다). 같은 학습지의 다른 문항이 밀리지
  않아, 바뀌는 것이 결함 문항 하나로 한정된다.
- **정답이 안 바뀐다.** 레벨 C의 답은 보기 번호이거나 잡음 수이고, 합은 교환법칙으로
  그대로다. 실제로 **36,000문항 전수에서 정답이 바뀐 것 0건**이었다.
- 이름을 바꾸는 쪽은 `labA`/`labB`를 쓰는 합병·구차 양쪽의 본문·목표·물음을 3개 언어에서
  손대야 해 건드릴 면이 훨씬 넓다.

적용 범위: **합병 + 그릇(길이 아님) + n2 > n1**. 길이는 이름표가 빨강·파랑이라 크기를
말하지 않고, 구차는 위에서 이미 `n1 > n2`를 못 박아 둔다. 소수 갈래는 원래 범위상
`n1 ≥ 1.1 > 0.9 ≥ n2`라 이 가드가 걸리지 않는다(분수 갈래만 걸린다).

### 2. 문장제 칸이 A4 쪽 경계에 걸리던 것

WP4가 자기 식 칸에만 걸어 뒀던 `break-inside: avoid`를 **문장제 칸 전체**로 넓혔다.
범위는 `.nm-print-item-word` — `fillPrintGrid`가 `p.word`가 있는 칸에만 붙인다.
**`word`를 내는 생성기는 `engine/threads/wp.js` 하나뿐**이라(전 저장소 grep 확인)
다른 480여 레벨에는 닿지 않는다.

### 검사기 — 그릇 크기 규칙 추가

`check-wp-word-problems.js`에 **4b · 그릇 크기 ↔ 담긴 양**을 넣었다. 생성기 속값
(`w.n1`·`w.n2`)이 아니라 **인쇄물에 찍히는 문장**을 읽는다 — 렌더가 두 수를 맞바꿔
넣어도 잡히도록. 세 언어를 다 본다(`큰/작은` · `big/small` · `大/小`).

- ⚠️ 중국어 이름이 小으로 시작한다(小云·小雨). 작은 그릇은 **반드시 쉼표 뒤의 小**로 잡는다.
  그냥 `小`로 잡으면 이름을 물고 큰 그릇의 수를 읽어 온다.
- 못 읽으면 통과가 아니라 **실패**다. 조용히 건너뛰게 두면 이 규칙은 영영 아무것도 못 잡는다.
  실행 건수(`vesselChecks`)가 0이면 그 자체로 실패시킨다.
- 결과: **1,467건 × 3개 언어 통과.**

### A4 계측 — 진짜 PDF로

화면 좌표로는 못 잰다(`break-inside`는 실제 페이지 조판에서만 듣는다). `page.pdf()`로
A4 PDF를 뽑고 **쪽마다 카드 머리(동그라미 숫자)와 꼬리(답 줄 밑줄 또는 `○ □ = □`) 수를
세어** 누적이 어긋나는 만큼을 갈라진 카드로 셌다. DOM을 건드리지 않아 조판이 흔들리지 않는다.

- ⚠️ 식 틀 카드는 **물음 글에도 `○`가 나온다**("○에는 알맞은 계산 기호를"). `○`만 세면
  카드마다 두 번 세여 계측이 통째로 어긋난다 — 꼬리는 `○ □ = □`로 잡아야 한다.
- 머리 수와 꼬리 수의 총합이 안 맞으면 계측 오류로 따로 보고하게 해 뒀다(45장 전부 0).

**WP1·WP3·WP4 × 레벨 1~3 × 씨앗 5 = 45장(각 24문항):**

| 레벨 | 전 갈라진 카드 | 후 | 전 쪽수(씨앗5) | 후 쪽수 |
|---|---|---|---|---|
| WP1L1 | 14 | 0 | 5 5 6 5 5 | 5 5 6 **6** 5 |
| WP1L2 | 18 | 0 | 5 5 5 5 5 | 5 5 **6 6 6** |
| WP1L3 | 26 | 0 | 6 6 6 6 6 | 6 6 6 6 6 |
| WP3L1 | 22 | 0 | 6 6 6 6 6 | 6 **7 7** 6 **7** |
| WP3L2 | 21 | 0 | 6 6 6 6 6 | **7 7 7 7 7** |
| WP3L3 | 28 | 0 | 6 6 6 7 6 | **7 7 7** 7 6 |
| WP4L1 | 10 | 0 | 6 6 6 6 6 | 6 6 6 6 6 |
| WP4L2 | 12 | 0 | 6 6 6 6 6 | 6 6 6 6 6 |
| WP4L3 | 20 | 0 | 6 6 6 6 6 | 6 6 6 6 6 |

**갈라진 카드 171 → 0.** 쪽수는 **45장 중 15장이 정확히 한 쪽씩 늘었다**(총 262 → 277쪽).
줄어든 장은 없고, 는 경우는 전부 +1쪽이다. **WP1L3 · WP4 세 레벨은 한 쪽도 안 늘었다** —
WP4는 이미 식 칸이 보호돼 있어 밀 여지가 적었다. 영어·중국어도 24문항 A4로 재서 갈라진
카드 0(각 18장).

### 한국어 회귀 — 문장제 아닌 곳은 한 글자도 안 바뀌었다

`git archive HEAD`로 변경 전 트리를 따로 띄우고, 표지·개념장을 켠 채
**489레벨 × 12·24문항 = 978장**의 시트 글자와 **칸 class 목록까지** 떠서 대조했다.

- **문장제가 아닌 960장: md5 완전히 같음**(`a3fee045…`, 2,711,755바이트).
- 바뀐 18장은 전부 WP1·WP3·WP4. 그중 **16장은 칸 class만**(새 `nm-print-item-word` 표시),
  본문까지 바뀐 것은 **WP3L3 두 장뿐**이고 그것이 곧 그릇 수 맞바꿈이다.
  정답 번호는 그대로다: `㉒ 1 (3/10 + 6/10)` → `㉒ 1 (6/10 + 3/10)`.

정답 자체는 따로 전수 대조했다 — 두 트리에서 **36,000문항**의 `answer`·의미유형·모드·연산을
떠서 비교: **정답 0건 변경**, `n1`·`n2` 자리만 **195건**(WP1L3 57 · WP3L3 93 · WP4L3 45)
바뀌었고 전부 같은 두 수의 자리 맞바꿈이었다.

### 음성 대조 (검사기가 헛돌지 않는다는 증거)

| 망가뜨린 것 | 잡은 검사기 | 나온 말 |
|---|---|---|
| `measureSituation`의 크기 맞춤 해제 | check-wp-word-problems | `그릇: ko에서 큰 그릇(1/4)이 작은 그릇(2/4)보다 적게 담김` — WP1L3 57/4000 · WP3L3 93/4000 · WP4L3 45/4000 |
| `.nm-print-item-word`의 `break-inside` 해제 | A4 PDF 계측 | 갈라진 카드 0 → **197**. 규칙을 끈 채 잰 WP1·WP3 수치가 변경 전 트리와 **정확히 같다**(14·18·26·22·21·28) — 지문 수정이 쪽 나눔을 건드리지 않았다는 증거 |

### 검증

- `check-print` **489 통과**(WARN 2건은 기존 `NL7L3`·`NL14L3`) · `check-answerable` **489 통과**
- `check-print-lang` **ko 489 · en 489 · zh 489 통과**
- `check-wp-word-problems` **36,000문항 + 그릇 크기 1,467건 × 3개 언어 통과**
- `check-wp4-unique` **15,000문항 · 답 후보 75,909가지 통과**
- `smoke-wp.cjs` 통과 — 1280·430 아홉 레벨 × 10문항 만점, `pageerror` 0, 가로 넘침 0
- A4 PDF를 **실제로 래스터라이즈해 눈으로 봤다**(ko 변경 전/후, en, zh). 변경 전 WP3L3 2쪽은
  카드 ⑤·⑥이 종이 아래에서 잘려 있었고, 변경 후에는 통째로 다음 장으로 넘어갔다.

### 남은 것

- 쪽수가 는 15장은 **아래쪽 여백이 커진다**(카드가 통째로 밀리므로). 종이를 아끼려면
  24문항 대신 22문항으로 뽑는 쪽이 낫다 — 조판을 더 조이는 것은 별건이다.

---

## 2026-08-30 — 개념 애니메이션 2단계: 대표 3개 (A-05 · C-06 · M-11)

`개념애니-설계.md` §5의 2단계. 187유닛 중 186개가 `mathSteps`(문자열 배열)뿐이라 그림이
없던 것을, **계열별로 하나씩 세 개**만 실제로 움직이게 만들어 접근법을 판단받는 단계다.
나머지 84개로 번지기 전에 보는 것이 목적이라 프로토타입 품질이되, **진짜 앱 안에서
아이가 가는 길로 열린다**(마을 → PRIME초급 → 유닛 보러가기 → 100의 보수 찾기 → 마법 노트).

| 유닛 | 계열 | 무엇이 움직이나 |
|---|---|---|
| **A-05** 100의 보수 찾기 | 묶기 group | 합이 100인 짝을 호로 잇고 → 괄호로 다시 쓰고 → 100으로 접고 → 합 |
| **C-06** ×9 | 자리 이동 place-shift | 자릿값 칸에서 숫자가 통째로 한 칸 왼쪽으로 가고(×10) 일의 자리에 0, 그다음 원래 수를 한 번 뺀다 |
| **M-11** 단항식 곱셈·나눗셈 | 표기 바꾸기 notation | 묶은 표기 ↔ 펼친 표기를 세로로 나란히, 숫자 lane·문자 lane으로 갈라 보임 (§13) |

M-11은 discover 단계 ①(곱셈)·②(나눗셈) 둘 다 붙어서 **장면은 넷**이다.

### 무엇을 재사용했고 무엇을 새로 썼나 (§6-1)

`geometry/worksheet/render.js`(GW_RENDER)에서 **`fmt`·`polygon`·`wrapSvg`·`project`를
export에 추가**했다 — 그리기 코드는 한 줄도 안 건드린 순수 추가다. 개념 렌더러는 그중
`fmt`(소수 둘째 자리)·`polygon`(화살촉)·`wrapSvg`(bbox→viewBox)를 실제로 호출한다.
**없으면 그 자리에서 예외를 던진다** — 조용히 다른 코드로 그리면 "재사용했다"가 거짓이 되고
결함도 안 보인다. `project()`(등각투영)는 3D용이라 수 장면에는 쓰이지 않는다.

**새로 쓴 것은 `rect`/`text`/`line`/`path` 넷.** GW_RENDER는 이것들을 격자 함수 5개
(`renderNumberGrid`·`renderViewGrid`·`renderEmptyDottedGrid`·`renderMiniFilled`·
`renderSolveTable`) 안에 각각 문자열로 직접 적어 두었고 원시함수로 내보내지 않는다.
끌어올리려면 그 다섯을 다시 쓰고 도형 학습지를 다시 검증해야 해서 이번 범위 밖으로 뒀다
(아래 "85개로 넘어가기 전에" 참조). 좌표는 전부 인자로 받는다 — **이 파일에 눈대중 좌표는 없다.**

### 계열별 장면 모델 (`engine/scene-model.js`, 신규)

좌표는 글꼴 메트릭 상수 하나(`ADV = 0.62em`, 등폭 advance)와 칸 크기의 산술 결과다.

- **묶기** — 1차원 트랙(칩 폭 = 글자수×advance 누적) + 그룹 경계(짝의 두 칩 중심을 잇는 호).
  호의 높이는 span 폭 순위에서 계산한다. 짝이 엇갈릴 때(15…85 바깥, 38…62 안쪽) 두 딱지가
  겹쳐서, 단 간격을 딱지 높이(FS×0.84)에서 내도록 고쳤다.
- **자리 이동** — 자릿값 칸(column). 칸 폭 = 숫자 한 글자 칩 폭, x = 칸 index × 칸 폭.
  "한 칸 왼쪽"이 곧 이동량 `delta = COLW`이고, 등장 애니메이션의 시작 오프셋도 두 frame의
  차이에서 나온다(렌더러가 좌표를 다시 짐작하지 않는다).
- **표기 바꾸기** — lane 4개(묶은 식 / 펼친 식 / 숫자 lane / 문자 lane)를 같은 x 원점에 세로 정렬.
  표기 규약은 생성기 `monoTex`의 것을 그대로 따른다(계수 |1| 생략, 뒤항 음수는 괄호) —
  같은 유닛에서 문항과 그림의 표기가 다르면 그것부터가 오류다.

lane 표시는 **색 점**이다. 그림 안에 글자를 넣지 않아 3개 언어가 같은 SVG를 쓴다
(기존 story 삽화 규칙과 같다).

### `ml_x9`의 피연산자를 tex 파싱 없이 꺼낸 방법 (§4-1)

`NM_TGEN` 생성기는 `steps:[{tex,blank}]`만 내보내고 `n`은 tex 문자열 안에만 있다.
**생성기에 `scene:{}`를 덧붙였다** — 이미 계산해 둔 지역변수를 내보내기만 하면 된다.

```js
scene:{ archetype:'place-shift', n, shifted:n*10, back:n, result:answer, factor:9, shiftPlaces:1 }
```

`md11_monoMulDiv`도 같은 함정이라(계수·지수가 `monoTex()` 문자열 안에만 있음) mul·div 두
모드에 `scene:{op, a:{c,e}, b:{c,e}, coeff, exp}`를 더했다. **`prompt`·`tex`·`answer`·`steps`는
불변**이고, `check-answerable`(489) · `check-print`(489) · `check-print-lang`(489×3)이 그대로 통과한다.

### 칠판 원형 — 강조가 아니라 점진적 구성

`개념애니-설계.md` "계보" 절대로, 완성된 그림에 색을 입히는 대신 **빈 판에서 하나씩 그려
나가고 앞의 것은 지우지 않는다.** 그래서 마지막 beat 상태가 곧 `finalOverview`이고,
그 한 장이 그대로 A4로 나간다.

**시선 판단(beat마다 "새로 그려지는 것이 하나인가")** — 눈으로 본 결과:

| 장면 | beat별 새로 그려지는 것 | 판정 |
|---|---|---|
| A-05 | ①문제식 한 줄 ②첫 호+딱지 ③둘째 호+딱지 ④괄호식 한 줄 ⑤부분합 한 줄 ⑥답 한 줄 | 매 beat 한 덩이. ②③은 호가 색이 달라 두 번째가 그려질 때도 새 것이 어디인지 분명하다 |
| C-06 | ①문제+자릿값 칸+원래 수 ②옮겨온 줄(화살표 4개가 **한 방향 한 동작**) ③빼는 줄+가로선 ④답 줄 | ②의 화살표는 개수가 자릿수만큼이지만 전부 같은 방향·같은 거리라 하나의 이동으로 읽힌다 |
| M-11 | ①묶은 식 ②펼친 식 ③숫자 lane ④문자 lane ⑤답 | 매 beat 한 줄. lane 색 점이 "지금 어느 쪽 이야기인지"를 잡아 준다 |

기계 쪽도 같은 기준을 건다 — 한 beat가 서로 다른 y대 3개 이상을 처음 그리면 검사기가 잡는다.

### 검사 (`scripts/check-concept-scenes.js`, 신규)

G·MAP scene manifest를 그대로 내보내므로 **스킬의 `validate_scene_manifest.py`가 그대로 먹는다**
(샘플 8개 전부 통과). 그 위에 §6·§6-2를 얹었다: targetIds 실재 · **그린 수치 = 생성기 반환값**
(표기 장면은 숫자 칩 id별 대조표로 하나도 빠짐없이) · 부호·괄호 규약 · 계열별 보존식 ·
beat 순서 · 정답 조기 노출 · 3개 언어 + 언어 혼입 · **단일 정답 열거** · SVG 렌더 · 좌표가 장면 안 ·
인쇄 한 장에 모든 객체 · 시선(한 beat 한 덩이).

- **4장면 × 120시드 = 26,768건 통과.** (개발 중 60시드로 반복)
- **음성 대조 13종 전부 잡힘(13/13, 4/4 장면).** 처음엔 "그린 수를 바꾼다"가 표기 장면에서
  2/4만 잡혔다 — 숫자 칩 일부가 생성기 값과 안 묶여 있어서였고, 대조표를 만들어 메웠다.
- 단일 정답은 **열거로** 센다. 묶기는 짝 나누기를 전부 세고(수학적으로도 서로 다른 분할이
  둘일 수 없음을 확인했다), 표기는 `coeff·x^exp`를 x=2,3,5,7,11에서 전부 맞추는 (coeff,exp)를
  −200..200 × 0..20 격자로 훑는다.

### 검사기가 실제로 잡은 것 (자기보고가 아니라)

1. **답 beat 서술에 문장이 없었다** — `100 + 100 = 200.` 뿐이라 ko에 한글이, zh에 한자가 없었다.
2. **자리 이동량 검사의 부호가 뒤집혀 있었다** — 검사기 쪽 버그. 모델이 옳았다.
3. **표기 장면의 숫자 칩 절반이 생성기 값과 대조되지 않고 있었다**(위 음성 대조).
4. **음수 계수가 `-1x`, 괄호 없이 `× -1`로 그려졌다** — 생성기 `monoTex`와 표기가 어긋났다.

### A4에서만 나온 결함 — **인쇄하면 백지였다**

`html`·`body`·`#app`·`#screen`이 전부 `100dvh + overflow:hidden`인 화면 전용 껍데기라
그대로 인쇄하면 아무것도 안 나온다. **computed style로 "객체가 보이는가"만 보던 검사는 이걸
통과시켰다** — 화면에서 멀쩡했기 때문이다. 검사에 **실제 지면 위 위치·크기와 문서 높이**를
넣고 나서야 잡혔다.

- 잠금 해제는 **개념 장면이 화면에 있을 때만** 건다. `<html>`에 `nm-has-cscene`을 달고
  (MutationObserver가 화면 전환을 따라간다) CSS도 그 클래스 아래로만 푼다 —
  학습지·시험 인쇄 경로(`app/exam.js`·`print.html`)를 건드리지 않기 위해서다.
  검사에 "학습지 화면에는 표식이 안 붙는다"를 함께 넣었다.
- 인쇄에서는 `transition`까지 꺼야 한다. 매체가 바뀌는 순간 opacity 0→1이 전환으로 흐르면
  그 0.4초 사이에 찍힌 종이가 흐리게 나온다(검사에서 0.9999가 잡혔다).
- 재생 컨트롤·"다른 수로"는 숨기고 **대본(transcript)을 남긴다** — 종이에는 애니메이션이
  없으니 그 목록이 곧 설명글이다.

### 확인한 것

- **PC 1280 · 모바일 430 · A4** 전부. beat마다 스크린샷을 찍어 눈으로 봤다(`scripts/shot-concept-scenes.cjs`).
  콘솔·페이지 에러 0, 가로 넘침 0. A4는 print 미디어 + 실제 PDF.
- **클릭만으로 도달**(`scripts/smoke-concept-nav.cjs`) — localStorage를 심지 않고 온보딩부터.
  도착 화면에 **기존 mathSteps 블록 3개가 그대로 있고** 그 아래 애니메이션이 붙는다(덧붙이기).
- 기존 검사기 무회귀: `check-answerable` 489 · `check-print` 489 · `check-print-lang` 489×3 ·
  `check-new-levels-math` 36,000문항.
- `skills/concept-whiteboard-lesson/scripts/capture-demo.js`(다른 세션 것)가 **number_magic을
  웹루트로 띄운다.** `../geometry/…`가 그 루트에선 404라, index.html이 두 루트 모두에서
  받도록 했다(첫 태그가 실패하면 `document.write`로 다른 경로 한 번 더 — 파싱 중 동기 실행이라
  순서가 보장된다). 그 스크립트를 실제로 돌려 확인했다.

### 85개로 넘어가기 전에 바뀌어야 하는 것

1. **`rect`/`text`/`line`/`path`를 GW_RENDER로 끌어올릴 것.** 지금은 개념 렌더러에 따로 있다.
   격자 함수 5개를 그 위로 옮기고 도형 학습지 출력이 바이트 단위로 같은지 대조해야 한다 —
   안 하면 같은 도형 원시함수가 저장소에 두 벌 남는다.
2. **계열 5종이 아직 없다**(이사·쪼개기·보정·부분곱·무지개). 구현된 것은 묶기·자리 이동·표기뿐.
   `NM_SCENE.BUILDERS`에 추가하면 매핑 표는 그대로 쓴다.
3. **매핑을 유닛별로 손으로 적고 있다**(`NM_SCENE.MAP`). 85개면 생성기 → 계열이 대부분 1:1이라
   생성기 단위 매핑 + 유닛은 stage index만 적는 쪽으로 줄여야 한다.
4. **`scene:{}` 필드가 아직 2개 생성기에만 있다.** 설계 §5의 3단계(`NM_TGEN` 39개)가 남았고,
   검사기는 `scene`이 없으면 "tex 파싱 금지 — 생성기에 scene을 추가할 것"이라고 실패한다.
5. **시선 검사는 y대 개수라는 대용물**이다. "한 덩이"를 정말 판정하려면 beat가 그리는 객체가
   한 의미 단위인지 봐야 하고, 지금은 사람 눈이 최종 판단이다. 85개를 다 볼 수는 없으므로
   계열 단위로 대표만 보는 규칙이 필요하다.
6. `nm-has-cscene`의 MutationObserver는 `document.body` 전체를 본다. 유닛이 늘어도 비용은
   같지만(클래스 토글 한 번), 앱 전체에서 유일한 전역 관찰자라 다른 기능과 겹치면 정리할 것.

## 개념 노트 체감 개선 4종 + 다국어 마감 (2026-08-30)

원장 지시("개념이 너무 딱딱하다 · 수학사는 설명뿐 · 실험실이 더 필요 · 영중 버전 없음")로 한 세션에서 처리.

1. **mathSteps 403건 3언어화** — 비-kid 티어는 KaTeX 경로라 영어 다단어 주석은 반드시
   `\text{...}`로 감쌀 것(안 감싸면 공백 소실). kid(N) 티어는 textContent 평문.
   `{ko,en,zh}` 객체·순수 문자열 두 형태를 렌더러 3곳(main.js 2·exam.js 1)이 모두 받는다.
   **가드: `scripts/check-unit-lang.js`** — 유닛을 만들거나 고치면 돌릴 것(한글 잔존·언어 누락·중괄호 균형).
2. **drill.html(문제은행) 다국어화** — 언어는 `nm_state_v1`의 lang을 따른다(앱과 같은 규약).
   유형 라벨 1,030개는 재번역 안 하고 threads.js의 3언어 name/levels를 재사용(`subLabel/subDesc`).
3. **강조 타이포그래피** — `.nm-cdesc b` 등은 형광펜, `em`은 주황 밑줄(styles.css).
   유닛 desc에 이미 있던 `<b>` 1,938개가 살아났고, 없던 A·B·M 37개 파일 85곳에 핵심어 `<b>` 추가.
   **새 유닛 desc를 쓸 때 핵심어 1~2곳에 `<b>`를 넣는 것이 이제 집필 규칙.**
4. **수학사 네 컷 만화** — `data/story-comics.js`의 `NM_COMICS[유닛id]`에 등록하면 개념 노트의
   🏛 한 줄 대신 만화가 렌더(미등록 유닛은 종전대로). 1차 6편(N-01·A-10·B-01·M-01·M-15·M-45).
   그림은 원본 도형 SVG, 글자는 이야기 대상 기호·숫자만 — 3언어가 그림 한 벌 공유.
5. **루트 사냥꾼 실험실** — `labs/root-hunter.html`(넓이 슬라이더 + 이분법 조이기, 유일한 3언어 실험실).
   **`UNIT_LABS`(main.js) 신설**: 유닛 id → 실험실 파일을 적으면 개념 노트 하단에
   "🧪 실험실에서 직접 해보기" 버튼이 뜬다(M-15→루트, M-44/45→미적분). 새 실험실은 ROAD_LABS와 여기 둘 다 등록.

### 실험실 다국어 — 공용 레이어로 통일 (2026-08-31)

루트 사냥꾼만 3언어라 **로드맵에는 실험실 이름이 en/zh로 뜨는데 눌러 들어가면 한국어 화면**이던 것을 해소.

- **`labs/lab-lang.js`가 실험실 공용 언어 레이어다.** 언어는 앱과 같은 `nm_state_v1`의 lang.
  `LabLang.fill(STR)`=`[data-t]` 텍스트, `fillHtml(STR)`=`[data-th]` innerHTML(`<b>` 강조 유지),
  `T({ko,en,zh})`=인라인 분기, `title()`, `speak(SAY)`=읽어주기(언어별 보이스).
  **새 실험실은 STR 테이블만 쓰면 3언어가 따라온다** — 자체 언어 코드를 다시 짜지 말 것.
- 숫자를 섞는 캡션·피드백은 `[data-t]`로 못 빼므로 `T()`로 감싼다.
  **캔버스에 직접 그리는 문구**(number-line-hole·why-calculus)는 en/zh가 길어지므로 중심 좌표
  clamp 값을 함께 넓혀야 잘리지 않는다.
- **`UNIT_LABS`(main.js)는 값이 배열도 된다.** 한 유닛에 실험실 둘을 걸 수 있다(M-15=루트 사냥꾼+
  수직선의 구멍, C-05=무지개 덧셈+사각수 친구들). 버튼 라벨은 `ROAD_LABS`의 아이콘·3언어 이름을
  그대로 쓰므로 **새 실험실은 ROAD_LABS·UNIT_LABS 두 곳에만 등록**하면 된다.
- 현재 연결: A-28·C-05→무지개 / C-05·C-01→사각수 / H-04→1001 / M-15→루트+수직선 /
  M-16→수직선 / M-43·44·45·46→미적분.

## 수학사 네 컷 만화 95편 완성 (2026-08-31 — 설계 Fable · 저작 에이전트 · 검토 Fable)

story.history 보유 유닛 **95개 전부** 만화 완성(이전 6편 → 95편). 원장 지시로
설계·검토는 Fable, 그리기는 Sonnet 에이전트 14명(저작 10 + 누미 투입 4)이 수행.

- **파이프라인**: `data/story-comics-src/<유닛>.js`(유닛당 1소스) → `scripts/build-comics.js`
  → `data/story-comics.js`(생성 파일, 손대지 말 것). 저작 규칙은 `수학사만화-설계.md`,
  도형 어휘는 `scripts/comic-helpers.js`(stick·sheep·numi·pouch·arrow·paper·bubble·txt·ground).
  새 만화 = 소스 파트 추가 → `check-comics.js --part` 통과 → 빌드.
- **캐릭터 규칙(원장 지시)**: 이름 없는 질문자·관찰자는 마스코트 **numi()**(도형으로 그린
  고깔 마법사), 실존 인물·이야기 배역은 stick() 유지 — 누미가 가우스 행세 금지.
  양(sheep)은 뭉게 양털 버전. **flip은 scale(-1,1)만** — translate 덧붙이면 화면 밖으로
  날아간다(실측으로 잡은 버그).
- **검토 절차(재현용)**: `scratchpad/comic-review.js`가 95편을 유닛당 PNG 1장으로 렌더 →
  전수 육안 확인. 검사기가 못 잡은 결함은 5건(라벨 겹침 1·간격 붙음 1·우측 잘림 3) —
  전부 텍스트 배치 문제였다. **그림 속 txt는 중심 x ± (글자수×글꼴크기×0.55)/2가
  200 안에 들어오는지 확인할 것.**

## about·drill 리디자인 — 마감 검토 완료 (2026-08-31)

구현 자체는 병렬 세션이 리디자인-설계.md대로 이미 마쳤고, 이 세션은 §6 검증
체크리스트를 전 항목 실측했다. 발견·수정 2건:

- **통계 하드코딩 드리프트** — about의 stat 행이 159 유형·424 레벨(옛 값)이었다.
  설계서 §6-5가 정확히 경고했던 결함. 실데이터(180·492)로 정정하고
  `scripts/check-about-stats.js`를 신설 — data/units·threads를 실제로 로드해 세서
  about.html 숫자와 대조한다(어긋나면 exit 1). **유닛·스레드를 늘리면 이 검사기를
  돌려 about 숫자를 따라 올릴 것.**
- **캐릭터 캡션 i18n 누락** — 누미·포코·모모가 EN/中 모드에서 한글로 남아 있어
  `capNumi/capPoco/capMomo` 키로 연결(努米·波可·莫莫는 기존 zh 사전 표기 재사용).

검증 방법 메모: 스크롤 리빌은 fullPage 스크린샷에 빈 섹션으로 찍힌다(IO 미발화
아티팩트). 스크립트로 사람처럼 스크롤한 뒤 `getComputedStyle(el).opacity`를 읽어야
진짜 판정이 된다 — 13곳 전부 발화 확인. 드릴 미리보기는 `.katex` 텍스트를 비교해야
하며 `[class*=preview]` 같은 거친 셀렉터는 오탐을 낸다.

## 2026-08-31 야간 — 원장 지시 8건 일괄 (승인·로드맵·문장제·워터마크·적응형·소개·게임)

원장이 자며 승인 없이 진행하라 지시한 배치 작업. 설계=Fable, 구현 대부분=에이전트,
검토·검증=Fable. 전부 main에 푸시됨.

- **승인번호 체계** (`승인번호-설계.md`, c9dc6d5d) — 게이트는 열린 상태 유지(잠그는
  한 줄은 문서 §5). Supabase nm_codes에 발급용 코드 30개(NM-XXXX-XXXX, 혼동 글자
  제외). 발급·회수·재고 SQL은 문서에. **코드값은 절대 git 금지.** 개발 검증용 코드
  1개가 active로 남아 있음 — 게이트 켜는 날 비활성화할 것.
- **학습지 모드 연산 로드맵** (81462016) — 학습지 섹션 3번째 카드 🛤️. NM_COURSES
  45과정을 티어별 아코디언으로, 세션 단위 renderPrintMulti 인쇄(봉투코드 C{n}-S{m}).
  main.js가 currentCourseKey()·ROAD_TIERS를 examScreen 옵션으로 넘긴다.
- **문제은행 문장제** (81462016) — drill.html 벤치에 유형 세그먼트(숫자/섞기/문장제만).
  ⚠️ runExam이 wordType을 안 받던 구멍을 메움 — 인쇄(renderPrint)와 이제 동일 동작.
  applyWordProblems는 NM_EXAM에 노출됨(미리보기 재사용).
- **적응형 타이포·말투** (`적응형-타이포-말투-설계.md`, 81462016) — 인쇄 printAgeBand와
  같은 young/mid/senior 3밴드를 앱에 확장. computeBand()(진도 기반)가 render()마다
  html[data-nm-band] 세팅 → CSS 토큰(--nm-fs-body 등). ko 전용 VOICE_BANDS 오버레이가
  t()를 감싼다. **새 시스템 문자열을 추가하면 young/senior 두 벌도 고려할 것.**
- **인쇄 이름 워터마크** (65623554) — 프로필 이름을 모든 인쇄 페이지에 사선 6%로.
  fixed 요소는 인쇄에서 페이지마다 반복된다는 성질 이용. renderPrint·renderPrintMulti 둘 다.
- **소개페이지 2차 리디자인** (6cf47ad4) — 밤하늘 canvas 성좌 히어로(8+7→10+5→15
  파티클, reduced-motion 정적 폴백) + 5챕터(철학·사다리·숫자·친구들·입장) + 수학사
  캐릭터 12종 필름 스트립. stat-num 구조는 check-about-stats.js와 연동 유지.
  ⚠️ canvas는 absolute+inset만으론 300×150 고정 — width/height 100% 명시 필요(수정됨).
- **게임 확장** (0bc580a0) — ①프로필 슬롯 3개(nm_state_slot1~3+nm_active_slot,
  전환=백업→승격→reload — nm_state_v1 경로 무변경) ②아이템: colors12·bgs10·capes9·
  numbers22 + 모자 6종(신규 카테고리, numi-render hatSVG) ③지도 위로 확장(687→947px):
  원경에 중등 다리·경시의 탑 스팟(→courseroad). ⚠️ Playwright로 슬롯 검증 시
  addInitScript가 reload마다 시드를 재주입해 전환을 되돌린다 — 마커 가드 필수.
- **CHALLENGE(지시 2)** — 이미 9a1fc5a3(2026-08-25)에서 완전 구현돼 있었음(CH1~13·
  adv.js·H-01~13·courses 26~28 배치). check-answerable 492레벨 전 통과 재확인만 함.
- **레거시 프로토 6종 삭제** (35228ad5) — book/chapter/concept_proto/print/proto/
  town_proto.html. app.html은 index 리다이렉트 스텁이라 북마크 보호용으로 유지.

## 2026-09-03 — 마을세계관 §1/§3/§6 구현: 독쌤 안내·출석/주간 포인트·관문 표지판

`마을세계관-설계.md` 기준 3건. 사람 아바타(S.avatar)·동행(S.character)·마을 NPC
(`nbElder`/`nbDoc`)는 이미 이전 세션에서 main 반영돼 있었고, 이번엔 그 위에 얹었다.

- **독쌤(§1) — 편지함 발신인 + 학습 안내**: `screenMailbox()`(app/main.js) 봉투
  목록 위에 `.nm-doc-strip`(renderHumanChar('doc',64)+말풍선), 봉투 카드마다
  "From. 독쌤" 한 줄. 유닛 화면(`screenUnit()`)엔 `.nm-host.doc`(`docStripHtml`/
  `docUnitStripHtml`)를 유닛의 **첫 화면**에서만 띄운다 — `enterUnit()`이 유닛마다
  `intro`(introVideo)·`range`(u.ranges)·`practice` 중 하나로 곧장 진입시키므로
  (null 아님), 셋 다 "학습 흐름 시작 전"으로 보고 첫 화면 취급했다(check~stamp는
  전부 제외). `showGateModal()`(승인번호 모달)의 기존 🔒 아이콘 자리에
  `renderHumanChar('doc',64)` + 작은 잠금 뱃지를 얹었다(`.nm-gate-ico.doc`).
  ⚠️ **hostStripHtml()은 못 그대로 재사용** — 숫자/기호 캐릭터 PNG 전용이라 사람
  캐릭터(renderHumanChar)를 못 받는다. 같은 `.nm-host` 골격에 `.doc` 수정자만
  더한 `docStripHtml()`을 따로 만듦.
- **포인트(§6) — 출석 + 주간 보너스**: `todayKey()`(로컬 자정 기준, UTC 아님) +
  `checkAttendance()`가 `screenTown()`에서 아바타 이주 모달이 안 뜰 때만 호출됨
  (하루 첫 진입에만 🪙+3, `S.attend={last,days}`는 **defaults()에 없음** — 지시대로
  기존 저장본 마이그레이션 성격). 카드는 `.nm-attend-card`(브랜드 HUD 아래, 3.5초
  자동 소멸+탭 닫기) — render() 재호출 없이 DOM에 직접 붙였다 뗀다(재렌더로 화면이
  갈아끼워지면 "오늘 왔구나" 메시지를 놓칠 수 있어서). **주간 보너스 규칙**(코드
  주석에도 적음): 이 앱엔 드릴별 완료 상태가 없다(종이로 풀기 때문) — 그래서
  "봉투를 열었고(`S.mailbox.opened[weekKey]`) + 그 주 정체감지→보강이 필요 없거나
  이미 끝났으면(`boosterDoneThisWeek` OR `!boosterPick()`)" 완료로 보고
  `S.weeklyBonus[weekKey]`에 1회만 🪙+10. 두 지점(`screenMailbox` 봉투 열 때,
  `screenBoost` 완료 화면)에서 멱등 호출. 티어(`app/closet.js`)엔 코인 카운터
  아래 `.nmc-hint` 한 줄, 타이틀 칩 줄엔 `📅 N일`.
- **관문(§3) — 마을 표지판 3개**: `TOWN_GATES`(app/main.js, TOWN_SPOTS 옆) — 서쪽
  도형 나라(`../geometry/`)·동쪽 탐험대(`../world-explorer/`)·남쪽 항구(수학사
  퀴즈·NCP, 둘 다 `soon:true`). **원장이 작업 중간에 지시를 바꿨다**(2026-09-03):
  처음엔 GFIELD-ON config.js(`window.GFIELD_CONFIG`)를 읽어 열림 여부를 판정하는
  설계였는데, 필즈·하이퍼포커스를 넘버스에서 아예 빼고 동쪽을 탐험대 하나로
  단순화하면서 config.js 연동 자체를 걷어냈다 — 지금은 각 링크가
  `{open:true}`/`{soon:true}`를 직접 갖는다(config.js는 안 읽음, index.html에
  스크립트도 안 붙임). `.nm-gate`(짙은 알약 텍스트 칩, `.nm-zlabel`과 같은 톤,
  큰 그림 없음) 탭 → `showGateLinksModal()`(body에 직접 붙이는 오버레이,
  `.nm-tmodal`/`.nm-tmcard` CSS 재사용) → 열린 링크는 `window.open(url,'_blank',
  'noopener')`, 준비 중은 `disabled` 버튼. `computeContentBBox()`는 안 건드림
  (지시대로) — 그 결과 남쪽 항구(top:83%)는 초기 카메라 프레임 밖이라 아래로
  드래그해야 보인다(호수 선착장 자리라 위치 자체는 맞음, 스크린샷으로 확인).
- **Playwright 검증 함정(재확인)** — `page.addInitScript`는 매 네비게이션(reload
  포함)마다 실행된다. 시드를 무조건 `setItem`하면 **reload가 사용자 진행을
  지워버린다**(코인·출석 기록이 전부 초기값으로 되돌아감) — `if(!localStorage.
  getItem(...))`로 감싸 최초 1회만 심어야 한다. 게임 확장 세션(위 항목)의 "마커
  가드 필수" 메모와 같은 함정, 이번엔 출석 리로드 시나리오에서 재발. 유닛
  arena/stamp 스텝에서 독쌤 띠 부재를 검증하려면 `stepStamp()`가 이전 단계
  미완료 시 `gotoStep(missing)`으로 되돌리는 가드가 있어 — 시드 progress에
  practice/discover/(check)/lab을 미리 done으로 채워야 플로우 탭 클릭이 실제로
  그 스텝에 도달한다(안 그러면 조용히 practice로 튕겨 돌아가 "여전히 첫 스텝"이라
  오탐이 난다).

## 진단 v2 — 전 과정 사다리 + 세부 진단 + 시작점 직접 고르기 (2026-09-04)

원장 지시: **"진단 더 세밀하게. 그리고 시작 스스로 선택하기도."**

- **사다리는 데이터에서 만든다** (`app/placement-core.js` `buildLadder`): 수의 나라 4칸 + `NM_COURSE_SPEC`의
  과정 1~45 각 한 칸(그 과정 첫 드릴 중 답이 숫자 하나인 것, 없으면 첫 드릴). 예전 16칸 손글씨 표는 폐기.
  `courseBuilt`가 거짓인 과정은 칸에서 빠진다. 답이 배열인 드릴(C35·C38처럼 전부 배열인 과정)은
  숫자패드에 쉼표 키가 붙고 쉼표로 나눠 채점한다(`buildNumpad` `comma` 옵션).
- **나이 9개**: 기존 5 + 중1·중2·중3·고등(공통수학1). entry는 과정 키에서 실행 시 계산(`rungIndexOfCourse`).
- **위아래 좁히기**는 그대로, 최대 9문제. 연속으로 맞히면 위로 4→8→12칸씩 커진다(`[4,6,8]`은 9문제
  안에 경계를 못 맞히는 경우가 3건 있었다). `node scripts/sim-placement.js` — 459가지(나이×실력) 전부
  최대 9문제·평균 6.06·경계 오차 0건이어야 PASS(아니면 exit 1).
- **세부 진단(`d.stage==='fine'`)**: 경계 과정 K와 K−1의 자기 드릴 재료를 스레드마다 한 문제씩, 최대
  8문제, 초 단위 시간 측정. 3문제 뒤부터 "그만하고 결과 보기". 판정: 맞고 25초 이내 ✅ 익숙 · 맞았지만
  느림 🟡 · 틀림 ❌. K−1 재료에 ❌가 2개 이상이면 K−1을 추천. 결과 화면은 영역(수와 덧셈/뺄셈/곱셈/
  나눗셈/분수/소수/혼합·응용/경시/중·고등)별 칩. `S.placement`에 `profile/weak/slow` 저장.
- **시작점 직접 고르기 (`S.view==='startpick'`, `screenStartPick`, CSS `.nm-sp-*`)**: 등급별 접이식 섹션 →
  과정 카드(제목·자기 드릴 이름·예시 문제 1개·"여기서 시작"). 고르면 `S.placement={course,self:true}`.
  들어가는 곳: 진단 나이 화면 버튼 · 로드맵 헤더 🎯(`#crPick`) · 진단 결과의 "다른 곳에서 시작할래요".
- **`currentCourseKey()`**: 진도가 하나도 없을 때 `S.placement.course`가 있으면 그 과정을 "지금 여기"로
  쓴다(로드맵 위치·다음 목표가 따라온다). `syncProgressUnlocks`는 일부러 그대로(진짜 진도만 봄).
- 검증: `scripts/smoke-placement.cjs` 재작성(1280/430 — 나이 9개, 세부 진단 진입, 결과 스킬 칩, 로드맵
  칩 "연습 필요"/"내가 고른 시작점", 셀프픽 스크롤) 전부 통과·`pageerror` 0. `check-answerable` 492/492.
- 미검증: 쉼표(배열 답) 입력 경로는 실제 플레이로 C35/C38 경계까지 가기 어려워 코드 검토만 했다.

---

## 2026-09-04 — 학습지 v2: 유형별 회차 · 개념 패널 · 빨간 예시 · 박스 없는 배치

원장 지시 원문과 설계 전문은 `학습지-v2-설계.md`. 원장이 준 교재 샘플(초등 A01 · 중등 G24 ·
고등 K29, Drive)의 구조를 따랐다 — **한 회차 = 한 유형**, 첫 장에 개념·풀이 예제, 이후 같은 유형만
번호 연속, 문항 박스 없음.

- `app/exam.js` `/* ── 학습지 v2 · 유형별 회차 ── */`: `renderRoundPages(item, opts)`가 유형(스레드·
  레벨) 하나의 회차를 A4 고정 높이 페이지들로 만든다. 머리띠(학원명·유형 제목·`AD5-L1 · 1/3`) →
  개념 패널(`concept` + 마법의 규칙 한 줄) → **★예시**(생성기 `steps`가 있으면 빈칸을 채운 과정을
  빨간 글씨로, 없으면 답만 빨강 + 개념의 숫자 예문) → `■ 계산을 하시오.` → 문항.
- 배치는 회차 단위로 **한 번** 판정(`classifyRoundLayout`): 세로셈 4×5(음수 피연산자·MD/CH/EL/MX
  제외) · 짧은 식 2×10 · 중간 2×8 · 긴 식 1×8 · 문장제 1×6 · 그림형 2×4. 2열은 세로 방향 번호
  (샘플 K29). 길이는 `texVisibleLength`(LaTeX 명령을 벗긴 눈에 보이는 길이)로 잰다 — 처음엔
  "steps 3단 이상=긴 식"으로 했다가 MD4·FR1이 전부 1×8로 가서 폐기.
- `renderMixedSheet`(로드맵 세션·편지함 봉투)는 드릴마다 회차를 이어 붙인다. **`opts.mixed`의 뜻이
  세션 총량 → 유형당 문항 수로 바뀌었다**(피커 문구 "유형당 20문항"). `proportionalSplit`·
  `buildMixedProblemSet`는 호출처가 없어져 export만 남음. `renderPrint`(단일 유형)도 같은 렌더러.
- 기본값 뒤집힘: 표지 **끔**, 개념 패널 **켬**(옛 "첫 장에 개념 넣기"는 별도 장이 아니라 패널).
- 온라인: 로드맵 세션 카드 `💻 화면으로 풀기` → `runSessionTabs` — 드릴별 탭에 개념·예시·문항·
  채점, `🔁 새 문제로 다시 (n회째)` 항상 표시(n = `NM_STATS.sessionsOf` 길이+1), 최고 점수. 채점
  셀 HTML은 `gridCellHtml`로 빼서 `runGridExam`과 공유(복사본 없음).
- 잡은 버그: ①`parseVert`를 칸마다 돌리면 `-4×(-2)`가 부호 없는 세로셈으로 둔갑 → 회차 단위 판정.
  ②배열 답 대입 시 `+ -11x` → `fixNegSigns`. ③KaTeX가 한글 사이 공백을 먹음 → `wrapHangul`이
  `\text{}`로 감쌈.
- 검증: C1·C4·C13·C30·C36 세션 A4 캡처, 모든 `.nm-w2-page` 1046.9px ≤ 1123, 박스 0, MD4 회차에
  세로 마크업 0, `check-print.js` 492/492(기존 WARN 2), 온라인 탭 3·채점·새 문제 2회 → 3회째.
- 남은 일: MD 스레드 62개 중 `steps`가 5개뿐이라 중고등 예시는 대부분 "답 강조" 수준 — 풀이
  단계 저작이 다음 과제. 개념 패널 55mm 넘침은 CSS `overflow:hidden`(말줄임 없음).

## 2026-09-04 — 학습지 v2(유형별 회차) + 중·고등 풀이 단계

원장 지시: "개념학습이 없고 유형이 섞여 연습이 안 된다. 샘플 구조를 따르고, 박스 없이 한 장 가득,
빨간 예시 문항, 새 문제로 반복. 중고등은 짜맞추기." 설계 전문은 `학습지-v2-설계.md`.

- **회차 구조**: 세션 = 드릴별 회차. 첫 장 = 머리띠 · 개념 패널 · ★예시(빨강) · 문항, 둘째 장부터
  문항만. 문항 수는 **유형당** 10/20/40(예전엔 세션 총량). 표지 기본 끔, 개념 패널 기본 켬(별도
  개념 장 폐지). 코드 `exam.js` `/* ── 학습지 v2 · 유형별 회차 ── */` (`renderRoundPages` 등).
- **배치**: A4 고정 높이 `.nm-w2-page` + `grid-auto-rows:1fr`. 회차 단위로 한 번 판정 —
  세로셈 4×5 / 짧은 식 2×10(세로 진행) / 중간 2×8 / 긴 식 1×8 / 문장제 1×6 / 그림형 2×4.
  판정은 **보이는 길이**(`texVisibleLength`, `\frac`·`\sqrt` 등 정리 후)로만. 세로셈은 MD/CH/EL/MX
  제외·음수 피연산자 제외. 답 상자는 NL 스레드만. 회차 안 정렬은 쉬운 것부터(`sortRoundProblems`).
- **예시 문항**: `p.steps`(드릴 위젯) 또는 **`p.solution`**(예시 전용, 위젯·채점에 안 쓰임)을
  빨간 풀이 줄로. `texSubstituteAnswer`가 `\square`를 답으로 채우고(배열은 순서대로),
  `fixNegSigns`가 `+ -11` → `- 11`로 정리. 한글은 `wrapHangul`이 `\text{}`로 감싸 띄어쓰기 보존.
- **화면 풀기**: 로드맵 세션 카드 `💻 화면으로 풀기` → `runSessionTabs`(유형별 탭, 개념+예시+문항,
  채점, `🔁 새 문제로 다시 (n회째)` 항상 표시, 최고 점수는 `NM_STATS.sessionsOf`에서).
- **중·고등 풀이 단계**: MD1~62·CH1~13 생성기 전부에 `solution:[{tex,blank}]` 추가(에이전트 4개
  병렬). 검사기 `scripts/check-solution-steps.js` — 같은 시드로 HEAD와 비교해 `solution` 외 출력이
  한 글자도 안 바뀌었는지 + 마지막 blank = answer. **4,580문항 · 실패 0**, check-answerable 통과.
- 캡처 검증: C1·C4·C13·C27·C30·C36·C41 전 페이지 ≤ A4, 박스 0, pageerror 0.

### 회차 안 난이도 램프 (2026-09-05, 원장 "개념은 받아내림인데 연습문제엔 하나도 없어")
`buildProblems()`가 스레드의 **다음 레벨이 같은 연산의 한 단계 위**(params 키가 같고
`mode`/`level`/`digits` 키가 없음 — SB4 borrow:false→true, AD5 carries:1→2, ML8 easy→하드)이면
회차의 **뒤 30%를 그 레벨에서** 뽑는다(`rampLevelFor`/`rampCount`, 8문항 미만은 제외). 같은 rng
흐름에서 이어 뽑으므로 학습지 코드(시드)만으로 인쇄물·정답지·`?ws=` 도우미가 같은 문항을 다시
만든다. 램프 문항은 `__ramp`로 표시돼 `sortRoundProblems`가 뒤에 모으고, 개념 패널에 "뒤 N문항은
한 단계 어려운 문제예요" 한 줄이 붙으며, **★예시는 램프 레벨로** 만든다(개념 문장이 설명하는
기술을 예시가 실제로 보여 주도록). 다음 레벨이 다른 연산(MD4 mul2→div2)이면 램프 없음.
58개 레벨 쌍이 해당. 검증: C4-S1 SB4 회차 (15)~(20)이 받아내림 문항, 예시 80−72,
check-print·check-answerable 통과.

## 2026-09-05 — 학습지 v2.1: 개념은 필수, 첫 장 세분화 + 회차 난이도 램프

원장 지시 두 가지. ① "개념은 받아내림인데 연습문제엔 하나도 없다" ② "개념이 있어야 한다고 했잖아
왜 학습지에 개념이 없어 · 이걸 세분화해".

- **회차 난이도 램프**(`rampLevelFor`/`rampCount`, exam.js `buildProblems`): 다음 레벨이 같은 연산의 한 단계
  위(params 키가 같고 mode/level/digits 키 없음 — SB4 borrow, AD5 carries, ML8 easy 등 58쌍)면 회차 뒤 30%를
  그 레벨에서 뽑는다. 8문항 미만은 없음. 같은 rng 흐름이라 코드(시드)로 재현된다. 예시(★)는 램프
  레벨로 만들어 개념이 말하는 기술(받아내림)을 실제로 보여 준다. 첫 램프 문항에 "도전" 표시.
- **개념 필수**: 옛 "첫 장에 개념 넣기" 토글(`nm_ws_concept_page`)이 꺼짐으로 저장된 브라우저는 개념이
  통째로 빠졌다 → 토글 UI 삭제, 항상 렌더. 개념 패널은 개념 문장 + 마법 유닛 discover 1~2단계 한 줄씩 +
  마법의 규칙 + 램프 안내.
- **따라 풀기**(`w2GuidedHtml`): 예제 다음에 (가)(나)(다) 3문항 — 식 + 풀이 과정을 검게 쓰되 값 자리는 빈 칸.
  회차 N에 안 세고 정답지 맨 앞에 (가)(나)(다)로 실린다(`.nm-ak-guide-item`; check-print의 `.nm-ak-item` 수
  검사를 깨지 않기 위해 클래스 분리). 시드는 `'guide'+code+i`로 회차 rng와 독립.
- 첫 장 용량 = 행 절반(세로셈 12·짧은 식 10·중간 8·긴 식 4·문장제 3·그림 4), 이후 장은 그대로.
- 풀이 단계(`solution`) 저작: 에이전트 8개로 MD 62 + CH 13 + 초등 43 = **표현식 유형 160개 전부**.
  `scripts/check-solution-steps.js`(--all/스레드 id)가 HEAD와 같은 시드로 비교해 solution 외 출력 불변·마지막
  값=정답을 검사. 남은 MISS는 NL 16·WP 4(그림·문장 유형, 설계상 제외).
- 검증: C4·C13·C30·C36 A4 캡처 전 페이지 ≤1123px, 박스 0, check-print 통과, 화면 풀기 탭 0 오류.
  ⚠️ 캡처 전 `localhost:8767` 서버 생존 확인 — 죽은 서버로 캡처하면 옛 PNG가 그대로 남아 "안 바뀐 것처럼"
  보인다(이날 한 번 겪음).

## 2026-09-05 — 학습무대 배경 4장 + 동행 표정 6장 연결 (작화 Drive 도착)

- 자산: `assets/stages/stage-{numberland,prime,advance,challenge}.jpg`(1024×1536 JPEG q82, 아래 60%는 빈 바닥),
  `assets/characters/{numi-0,poco-3,momo-8}-{happy,think}.png`(투명, 여백 잘라 기본 그림 높이의 2배).
- 배경: `screenUnit`이 `.nm-unit-view`에 `data-stage`를 단다(`stageKeyForUnit` → `tierIdForUnit`). N-* 유닛은 과정1에
  얹혀 있어도 numberland. level1/2→prime, level3→advance, challenge·중·고→challenge. CSS는 하늘 그라데이션 위에
  `background-image` 두 겹(폴백 유지).
- 표정: `renderNumiChar(char,size,{mood})` — 0·3·8만 표정 파일(`IMG_HAS_MOOD`), img에 `data-mood`/`data-mood-base`.
  유닛 안 동행은 전부 think로 그리고, `feedbackFx(true)`가 happy로 바꾼 뒤 1.3초 후 think로 복귀(`window.feedbackFx`
  노출은 검증용). 유닛 진입 시 두 장 프리로드.
- 검증(Playwright 390×844): A-01→prime · N-06→numberland · M-01→challenge, 기본 연산 탭에서 think→happy→think,
  pageerror 0. ⚠️ 마법 노트 탭엔 `.nm-numi`가 없다 — 표정 검사는 기본 연산 탭에서.

## 2026-09-05~06 — 학부모 문자 알림 가동 + 주간 학습지 PDF 링크 (설계 Fable, 구현 Fable)
> 상세는 `알림서비스-설계.md` §8. 여기는 다음 세션이 알아야 할 것만.

- **문자는 실제로 나간다.** 알리고 SMS, 함수 `weekly-notify` **v18**(Supabase Edge). 키·아이디·발신번호·호출암호는 **Vault**
  (`vault.secrets`, RPC `nm_notify_secret`은 service_role 전용). git·앱·채팅에 키 없음. 알리고 호출은 **DB(pg_net)** 가 한다 —
  DB 외부 IP `54.116.72.251`이 알리고에 등록돼 있음(함수 IP는 매번 바뀌어 등록 불가). 이 IP가 바뀌면 문자가 `-IP` 인증오류로
  전부 실패한다 → `select net.http_get('https://api.ipify.org')`로 확인해 알리고 관리자에 재등록.
- **비동기**: 함수는 큐에 넣고 즉시 반환, `nm_notify_reconcile()`(pg_cron 2분)이 결과를 `nm_notify_log`에 채움. 동기 폴링은
  pg_net 자기대기 때문에 **안 된다**(§8-3).
- **스케줄**: pg_cron `nm-weekly-notify`가 **매시** 함수를 깨우고, 함수가 `nm_notify_settings`(send_dow 기본 1=월, send_dow2 기본 4=목,
  send_hour 기본 8 KST)와 `nm_contacts.send_dow/send_dow2`로 보낼지 정한다. 주 2회반(`roadCadence==='w2'`)은 k=1,2 두 번.
- **문안(단문 89바이트)**: `[numbers of magic] 김도윤 8월 5-1주차⏎https://docssam1.github.io/lete-on/w/?2636.e0bd95a5`.
  넘치면 이름 없이, 그래도 넘치면 LMS. 짧은 링크는 저장소 루트 `/w/index.html`이 풀어 준다.
- **학습지 PDF**: GitHub Actions `NM weekly worksheets`(월 00:30 KST)가 `number_magic/ws.html`을 헤드리스 크롬으로 열어 학생별 PDF를
  Storage `nm-worksheets`에 올리고 `nm_weekly_pdf`에 기록. ws.html은 앱 편지함 봉투와 같은 규칙(주차+과정 → 시드)으로 문항을 만들고,
  **표지**(Numbers of Magic · 선행부터 창의연산, 문장제까지 · 학생 이름 · 회차 목차 · 홈페이지 QR)와 **문장제 회차 6문항**을 붙인다.
  둘째 장 이후 배치는 첫 장과 같은 행 간격(`grid-template-rows` 명시 + 열 흐름 부분 페이지 자리 지정).
- **수동 점검**: SQL 편집기에서 pg_net으로 함수 호출(§8-0-1). `{test_phone, dry:true}` → 문안 확인, `probe:'aligo'` → 인증 확인.
  PDF 한 명만: Actions → Run workflow(name/course/cadence).
- **미완**: 앱 편지함 인쇄(`envelopeForWeek` → `openPrintEditor`)에는 문장제 회차·새 표지가 아직 없다(편집기가 유형당 문항 수를
  10/20/40으로만 받아 6문항 회차를 못 실음). 붙이려면 편집기에 항목별 `count` 지원부터.
- **오늘 시험 발송**: 원장 번호로 6통(장문 4·단문 2). 실제 학부모 발송은 앱에서 알림 등록한 뒤 첫 지정 요일부터.

## 2026-09-07 — 주간 학습지 전면 검토(7관점 비평 → 반박 검증 → 적용), 21건 고침

원장 "네가 최선을 다한 거야?"에 답으로 C34(중등·만화 있음)·C4(초등·문장제 있음) PDF를 7관점(인쇄 타이포·교사 채점·학부모
첫인상·인쇄 제작·콘텐츠 무결성·아동 필기·경쟁 교재 비교)으로 뜯어 81건 → 28건으로 묶고, 건마다 3명(재현/실현성/원장 가치)이
반박을 시도해 **22건 중 21건이 살아남아 전부 적용**. 유일하게 죽은 것은 "@page 없어서 집 프린터에서 빈 장"(PDF는 서버에서 만든다
— 전제 오류). 재검 3명 통과, 잔여 지적 5건은 손으로 마무리.

- **가장 컸던 것 두 가지.** ① **같은 문제가 한 회차에 2~3번**(C34: √49·√484 두 번, √448·√480·√1470 등 15/60문항) —
  `buildProblems`에 중복 재추첨(`drawUnique`, 같은 rng로 최대 40회) + 예시·따라풀기도 채점 문항과 안 겹치게(`exclude`).
  ② **'도전' 알약이 폭 전체 빨간 막대**로 인쇄 — `.nm-w2-item`이 flex-column이라 inline-block이 늘어난 것. 번호+알약을
  `.nm-w2-numrow`로 묶고 남색 외곽선 "여기부터 도전"으로.
- **표지**: 총 쪽수 실제와 일치(전엔 7쪽이라 쓰고 9쪽), 목차에 수학사·정답지 행, 점수 칸 `/ 60`, 발치 `GFIELD · DOCSSAM 영재 트랙`
  (landing.html 발치와 같은 표기 — 문구 확정은 원장), 액자가 종이 끝까지. 매 쪽 `n / 총` 쪽번호.
- **회차 지면**: 머리띠 전부 남색(파랑·빨강·보라 Tailwind 색과 이모지 제거) + 회차 번호 "1. 제곱근의 값". 둘째 장이 반 이상 비던 것 →
  유형별 첫 장 행수 고정(짧은 식은 20문항 한 장), 남는 자리는 "풀이 · 검산" 점 격자. 뺄셈도 세로셈(`hasNegativeOperand` 정규식이
  모든 이항 −를 걸러 세로셈이 안 됐음 — parseVert가 이미 막으니 삭제). 세로셈 숫자 22px + 받아올림 줄 + 답 칸. 이름은 찍혀 나가고
  날짜·점수는 회차 첫 장만. Pretendard(인쇄 CSS가 sans-serif로 덮고 있었음). 워터마크는 쪽마다 한 장(만화 사이·정답 위엔 없음).
- **문장제 회차**: 문형 3종×(+,−), 이름·물건 중복 없이, "식: ___ 답: ___ 단위", 드릴 개념판 대신 문장→식→답 예시 한 장. 6문항 한 장.
  C34처럼 문장으로 못 바꾸는 과정은 **표지에 적지 않고** console.warn + `data-nm-dropped-word`만(표지에 "없어요"는 태그라인과 충돌).
- **내용**: AD5 램프(15~20번)에 올림이 없어 아래 레벨보다 쉬웠음 → 일의 자리 올림 필수, 절반은 100 넘김. 예시 "6 + 8 = 4"(거짓 등식) →
  "6 + 8 = 14 = 10 + □"(빈칸 값 불변, 채점 불변). SB4 십의 자리 줄에 피연산자. NS1 "십의 자리 =" → "십의 자리 숫자 =". 회차 레벨에
  맞는 개념문(`W2_LEVEL_CONCEPTS`, threads.js `levels[].concept`이 생기면 그쪽 우선). MD15 개념 예시는 생성 범위 밖 √10000.
- **정답지**: 머리띠·발치 있는 한 장, 회차 쪽별 10열 격자(따라풀기는 따로 한 줄), 근호 답 `3√2`(전엔 "3, 2"), 문장제 답에 단위.
- **수학사 지면**: 그림 55mm·캡션 12.5px·실험실 2열·QR 26mm·링크 주석(PDF에서 탭 가능)·URL 표기. C4도 지면 생김(ws.html이 과정의
  마법 유닛을 넘겨 A-07 가우스 만화, 제목은 과정 제목).
- **주의**: 중복 재추첨·AD5 범위 변경으로 **이전 시드의 학습지는 같은 코드로 다시 만들어지지 않는다**(이미 보낸 PDF는 Storage에 정적).
  `scripts/check-solution-steps.js`는 HEAD와 비교하므로 AD5·SB4에서 "solution 외 출력이 HEAD와 다름"이 뜨는데 이번엔 의도한 변경
  (다음 커밋부턴 사라짐). check-print(24레벨)·check-print-lang(492×3)·check-answerable(492)·check-wp-word-problems 전부 통과.
- 검토 스냅샷은 세션 스크래치(`wsreview/base` → `after3`)에만 있음. 재현: `DRY=1 node scripts/nm-weekly-worksheets.cjs --name 김도윤 --course C34`.

## 매거진(읽을거리) — 유닛에 안 붙는 수학의 자리 (2026-09-20)

> 원장: **"도형이 여기 있을 리는 없어 — 매거진인 거야."**
> 상세·창간호 목록은 `수학이야기-목차.md` §15.

「수의 마법」은 연산 앱이라 평균·도형·확률 이야기는 붙일 유닛이 **앞으로도** 없다. 억지로 유닛에
넣으면 유닛이 망가지므로, 그런 읽을거리는 **기사**로 싣는다.

- **데이터 한 벌** `data/magazine.js` = `window.NM_MAGAZINE.articles`.
  기사 하나 = `{id, kicker, title, lede, art, body:[{h,p,art}], close, source, fit, age}`.
  세 언어(ko/en/zh) 전부 필수. `index.html`·`ws.html` 둘 다 스크립트로 싣는다.
- **마을** — 빌리지 툴바 📰 · 타이틀 화면 알약 📰 → `S.view='magazine'`
  (`screenMagazine()`, CSS `.nm-mzl-*`/`.nm-mza-*`). 읽은 기사는 `S.magazine.read`.
- **학습지** — 주간 학습지(표지가 있는 것)에만 한 장. `w2MagazinePageHtml`, CSS `.nm-mz-*`.
  만화 지면 다음·종이 교구 앞. 한 학습지의 읽을거리는 만화 + 매거진 **둘까지**다.
- **고르는 규칙** — ①회차 스레드·유닛에 `fit` 이 닿는 기사 ②없으면 `age` 맞는 것 중 **봉투 코드**로
  회전. **과정 번호(주차)로 고르지 않는다**(원장 지시). 봉투 코드라야 재인쇄가 같은 기사를 준다.
- **검사기** `node scripts/check-magazine.js` — 12칸 3언어·영중 한글 혼입·**절마다 그림이 있는지**·
  viewBox·팔레트·태그 균형·그림 속 한글·id 중복.

### 기사를 새로 쓸 때 지킬 것
1. **글만 있으면 안 된다** — 표제 그림 1장 + 절마다 그림 1장(검사기가 막는다).
2. 그림 속 글자는 **숫자·기호·단위만.** 세 언어가 그림 한 벌을 공유한다.
3. viewBox 고정: 표제 `0 0 320 170` · 본문 `0 0 320 130`. 색은 파일 맨 위 `C` 팔레트만.
4. `source` 에 출처와 **전해지는 이야기인지**를 밝힌다. 수치는 지어내지 말고 계산해서 적는다.

### 함정 (실제로 밟았음)
봉투 코드를 `h*31+c` 해시의 `%4` 로 돌렸더니 **C13·C30·C36 이 전부 같은 기사**를 받았다.
31 ≡ 3 (mod 4) 라 낮은 두 비트가 마지막 글자에 끌려간다. FNV-1a + 섞기 단계로 교체했다.

---

## 중등 교과 연산 3차 (2026-09-20) — 없던 다섯 기둥을 채움

원장: *"난 교과연산과 창의연산이 같이 되어야 한다. 교과 연산 후 문장제·창의연산 혼합
컨셉이었는데."* 그리고 이미 있는 것들에 대해서는 *"정수의 계산 유리수의 계산 곱셈공식
학습지 좋잖아"* — 그래서 **그 셋과 똑같은 모양**으로 빈자리를 채웠다.

### 무엇이 비어 있었나 (측정)
중등 구간(과정 29~35)이 **50주**밖에 안 됐다. 압축해서가 아니라 **유형이 없어서**였다.
- 과정 33 은 유형이 **둘**(MD13·MD14)뿐이라 **3회차**짜리 과정이었다.
- 중2 교과 연산의 기둥 셋 — **연립방정식·일차부등식·일차함수** — 이 스레드 표에 아예 없었다.
- 중3 은 인수분해(MD20)까지 와 놓고 **그 식을 =0 으로 놓는 한 걸음**이 없었다.
  이차방정식은 '판별식'(MD26) 하나뿐, 이차함수는 없었다.

### 넣은 것
| 스레드 | 유닛 | 레벨 1·2·3 | 편성 |
|---|---|---|---|
| MD63 연립방정식 풀이 | M-63 | 대입법 · 가감법 · 혼합(실전) | 과정 33 |
| MD64 일차부등식 | M-64 | 양수 계수 · 음수 계수(뒤집힘) · 양변 x·정수해 | 과정 33 |
| MD65 일차함수의 기울기와 절편 | M-65 | 두 점→기울기 · 기울기+점→y절편 · 두 점→식 | 과정 33 |
| MD66 이차방정식 풀이 | M-66 | 인수분해 · 완전제곱꼴 · 계수≠1 | 과정 35 |
| MD67 이차함수의 꼭짓점 | M-67 | 표준형 읽기 · 완전제곱 · 계수 있을 때 | 과정 35 |

생성기는 `engine/threads/mid9.js`(MD47~62 의 mid8.js 를 잇는 번호). 로드맵 마디는
**W9-3**(연립·부등식·일차함수) · **W10-3**(이차방정식·이차함수) 신설.

결과: 과정 33 **3→10회차**, 과정 35 **5→9회차**, 중등 **50→60주**.
`stages.js`·`landing.html`·`about.html` 의 하드코딩 숫자도 따라 고쳤다(검사기가 잡는다).

### 답 환원 — 나눗셈이 안 떨어지는 자리를 아예 안 만든다
전부 **답을 먼저 고르고 상수를 역산**한다. 연립은 해 (x,y) 를 먼저 뽑고 우변을 계산,
부등식은 경계값을 먼저 뽑고 c=ax₀+b, 일차함수는 m·b 를 먼저 정하고 두 점을 그 직선
위에서 뽑는다(그래서 (y₂-y₁)/(x₂-x₁) 이 언제나 m 으로 떨어진다). 이차는 두 근 p≤q 를
먼저, 꼭짓점형은 y=a(x-p)²+q 를 전개해서 낸다.

### ⚠ 이 파일들을 Bash 로 고치지 말 것 — `\;` 가 조용히 망가진다
작업 중 **Bash heredoc 을 지나면 `\;`(백슬래시 둘 + 세미콜론)이 한 겹 먹혀 `\;` 가 됐다.**
그 상태로 자동 치환을 돌렸더니 이번에는 **JS 문장 끝의 세미콜론까지 전부 `\;` 가 되어**
파일 7개가 한꺼번에 문법 오류가 났다(`'use strict'\;`). `\\Rightarrow`·`\\square`·`\\,`
는 멀쩡했고 **`\;` 만** 그랬다.
- 그래서 `mid9.js` 와 `M-63`~`M-67` 의 tex 는 간격 명령으로 **`\quad` 만** 쓴다. 보이는
  결과는 같다. 다른 파일(mid1~8·M-01~62)은 `\;` 를 쓰고 있으니 **그 파일들을 Bash 로
  일괄 치환하지 말 것.**
- 고칠 일이 있으면 Write/Edit 도구로 파일을 통째로 쓰는 쪽이 안전하다.

### 검증
`check-answerable`(MD63~67 15레벨 전부 화면으로 풀림) · `check-solution-steps`(4,880문항
실패 0 — 마지막 단계의 blank 가 정답과 같아야 한다는 규칙에 MD63·MD67 이 처음에 걸렸다) ·
`check-tex-hygiene` · `check-unit-lang` · `check-level-concept` · `check-level-coverage` ·
`check-print` · `check-print-lang` · `check-stages` · `check-ladder` · `check-about-stats`
전부 통과. 검사기 두 개(`check-solution-steps`·`check-step-equations`)는 로드 파일 목록이
하드코딩이라 `mid9.js` 를 **직접 추가**해야 했다 — 새 스레드 파일을 만들 때마다 잊기 쉽다.

---

## 좌표평면 위젯 — "일차함수 그래프는" (2026-09-21)

원장 한마디: **"일차함수 그래프는"**. 바로 앞 세션에서 일차함수(MD65)를 넣었는데,
**좌표를 숫자로만 주고 그림이 없었다** — `(1, 5), (3, 11) ⟹ y = □x + □`. 기울기가
"오른쪽 1칸에 위로 몇 칸"이라는 건 격자 위에서만 보이므로, 그림이 없으면 공식만 남는다.

### 넣은 것
- **`widget:'graphPlane'`**(`app/widgets.js` `renderGraphPlane`) — 격자 한 칸 = 정수 1인
  좌표평면. `problem.graph = {kind:'line'|'parabola', m,b | a,p,q, pts, xr, yr}`.
  답이 숫자 하나든 배열이든 둘 다 받는다(기울기 1칸 · 식 2칸 · 꼭짓점 2칸).
- **인쇄 `graphSvg(g)`**(`app/exam.js`) — 화면과 **같은 좌표 규약**으로 다시 그린다.
  흑백 프린터 전제라 색 없이 굵기로만 나눈다(격자 .5 · 축 1.1 · 곡선 2).
- **새 레벨 셋** — MD65 L4 `readSlope`(그래프 → 기울기) · MD65 L5 `readEquation`
  (그래프 → y=ax+b) · MD67 L4 `readVertex`(포물선 → 꼭짓점).
  M-65·M-67 의 `practice` 를 이 그래프 모드로 바꿨다 — **그림이 먼저고 식이 나중**이다.
  과정 33 에 `MD65@4`·`MD65@5`, 과정 35 에 `MD67@4` 편성(적용 회차도 MD65@5).

### 학습지 쪽에서 세 군데가 걸렸다 (전부 실측으로 발견)
1. **`classifyRoundLayout` 이 식 길이로만 판정** — `y = □x + □` 가 **짧은 식**이라
   한 줄짜리 큰 글씨 칸(`nm-w2-grid-big`, 칸 높이 **16px**)에 들어가 그래프가 통째로
   잘렸다. `graphRound` 판정을 먼저 두고 `visual` 2열×3행으로 보낸다.
2. **창의(적용) 회차의 `train` 배치와 `예시`·`따라풀기` 는 `p.tex` 만 그린다** —
   그래프가 빠지고 `(가) y = □x + □` 만 찍혀 **종이로는 풀 수가 없었다**.
   이미 있던 `pictureOnly`(유아 NL) 와 같은 이유라 같은 자리에서 함께 막았다.
3. **flex 칸 안에서 `height:auto` 만으로는 SVG 가 눌린다** — 실측 174×0·174×84
   (viewBox 비 190:168 이면 174×154 여야 한다). `aspect-ratio` + `flex:0 0 auto` 로 고정.

그 밖에: 그래프 문항은 `printAskText` 가 prompt 를 물음 줄로 실어 **같은 문장이 한 쪽에
6번** 찍혔다(MD67) → 그래프 문항은 물음 줄을 빼고 개념 패널이 설명을 맡는다.
`\text{꼭짓점} (□, □)` 의 괄호가 답 상자 높이를 못 따라가 잘려 보여 `\left(`·`\right)` 로
바꿨다(MD67 전 모드 — 문제·정답은 그대로, 괄호 크기만).

### 검증
`check-answerable`(MD63·65·67 12레벨 전부 화면으로 풀림) · `check-print`(588 유형·레벨) ·
`check-print-lang`(ko/en/zh 588) · `check-tex-hygiene` · `check-unit-lang` ·
`check-level-concept/coverage` · `check-ladder` · `check-stages` · `check-about-stats` 통과.
A4 지면을 실제로 렌더해 **눈으로** 확인했다(그래프 6개가 한 쪽에, 정답지 값 일치) —
위 세 결함은 전부 검사기가 아니라 그 그림에서 나왔다. 검사기는 "칸 안에 들어갔나"는 보지만
"칸이 그림을 자르고 있나"는 못 본다.

---

## 중등 교과 연산 4차 — 한 단원씩 세우고, 활용을 채웠다 (2026-09-21)

원장: **"한단원씩이 아니잖아 어떻게 일차함수 그래프를 한번에 배워 정비례 반비례는
이차함수도 세부화해야지 일차방정식의 활용도 거리속력시간 원가정가 등 놓치지마 과정 확인"**

### 과정 확인 — 진단 결과
3차(mid9.js)가 넣은 다섯 스레드는 **한 단원을 한 스레드에 뭉쳐** 둔 것이었다. 교과서는
일차함수만도 함숫값 → 그래프·평행이동 → 절편 → 식 구하기 → 일차방정식과의 관계 → 활용으로
여러 차시에 걸쳐 가르친다. 그리고 **활용(문장제)이 통째로 없었다** — 문장제는 WP1·3·4·5뿐인데
전부 초등 사칙이라 중등 활용은 한 문항도 없었다.

| 빠져 있던 것 | 새 스레드 |
|---|---|
| 좌표평면·사분면·대칭점 | MD68 |
| 정비례·반비례 **그래프**(MD51 은 값만) | MD69 |
| **일차방정식의 활용**(수·나이 · 거리속력시간 · 원가정가) | MD70 |
| **일차부등식의 활용**(최대 개수 · 평균 조건 · 요금 비교) | MD71 |
| **연립방정식의 활용**(개수와 금액 · 거리속력시간 · 농도) | MD72 |
| 함수와 함숫값 f(x) | MD73 |
| 일차함수의 그래프·평행이동·절편 | MD74 |
| 일차함수와 일차방정식(교점·평행) | MD75 |
| **일차함수의 활용**(물통 · 양초 · 요금) | MD76 |
| **이차방정식의 활용**(연속하는 수 · 넓이 · 쏘아 올린 물체) | MD77 |
| 이차함수 y=ax² 의 그래프 | MD78 |
| 이차함수의 평행이동(위아래 · 좌우 · 둘 다) | MD79 |
| 이차함수의 최대·최소와 축과의 교점 | MD80 |
| 이차함수의 식 구하기 | MD81 |

생성기 `engine/threads/mid10.js`, 유닛 `data/units/M-68.js~M-81.js`.
로드맵 마디 **W8-6·W8-7·W9-4·W10-4** 신설(W9-3·W10-3 은 내용을 나눠 가졌다).

### 과정 재편 — 7과정 → 9과정
한 과정에 한 단원씩 서도록 중등을 다시 짰다. **고등 36~45 가 38~47 로 밀렸다**
(stages.js 범위·landing.html·about.html 숫자 전부 함께 고침 — 검사기가 잡는다).

| 과정 | 이름 | 회차 |
|---|---|---|
| 29 | 정수의 세계 | 12 |
| 30 | 부호의 규칙과 방정식 (+ 일차방정식의 활용) | 11 |
| 31 | 유리수와 좌표평면 (+ 좌표·비례 그래프) | 10 |
| 32 | 지수와 식의 계산 | 8 |
| 33 | 부등식과 연립방정식 (+ 두 활용) | 10 |
| **34** | **일차함수** (신설) | 11 |
| 35 | 제곱근의 세계 | 6 |
| 36 | 인수분해와 이차방정식 (+ 활용) | 10 |
| **37** | **이차함수** (신설) | 11 |

중등 **60 → 89주**(주 2회면 약 60주). 전 구간 343 → 372주.

### 좌표평면 위젯 확장
`kind` 에 **`points`**(곡선 없이 점만 — 좌표·사분면)와 **`hyperbola`**(y=k/x, 두 가지를
따로 그린다 — 이어 그리면 원점을 가로지르는 가짜 선이 생긴다)를 더했다.
곡선 식 `curvePath` 는 **exam.js 한 곳**에만 둔다 — `drill.html`·`ws.html` 은 widgets.js 를
싣지 않고 exam.js 만 싣기 때문이다(반대로 두면 학습지에서 곡선이 통째로 빠진다).

### 전수 점검에서 나온 것 — 눈으로는 못 봤을 것들
문장제 1,500문항 · 그래프 660문항을 기계로 훑어 다음을 잡았다.
- **원가·정가 문항의 답이 0·음수·소수** — 20% 올리고 20% 내리면 1.2×0.8=0.96 이라 손해이고,
  2500원에 25% 올려 10% 깎으면 2812.5원이 된다. (원가, 이익률, 할인율) 조합을 **전부 미리
  훑어 정수이고 이익이 남는 것만** 쓴다.
- **소금물 농도가 9.5%** — 섞은 농도까지 정수로 떨어지는 (농도쌍, 양쌍)만 쓴다.
- **"지호이(가)"** — 이름 뒤 조사. 이름마다 주격 조사를 함께 든다.
- **양초 길이가 정확히 0cm** — 다 타 버리면 물어볼 것이 없다.
- **예산이 4667원** — 100원 단위로 끊는다.
- **y절편 (0, ±12) 가 상자 밖** — 눈으로 읽을 수 없다. 기울기를 먼저 고르고 x절편을 범위 안에서.
- 등산 문항의 오르내림 거리가 달랐다 → "다른 길"임을 문장에 밝혔다.

### 학습지 렌더로 나온 것
- **개념 문장의 `**강조**` 가 별표째 인쇄되고 있었다** — 데이터 수십 곳이 마크다운 굵게 표기를
  쓰는데 인쇄은 `esc()` 만 했다. 데이터가 아니라 `escEmph()` 한 곳에서 푼다(**전 스레드에 적용**).
- 그래프 아래 분수식 `y=□/x` 의 x 가 칸 밖으로 잘려 `.nm-gp` 를 42mm → 38mm 로.
- `check-print.js` 의 "그림이 곧 문제" 목록(`.nm-bond, .nm-b10, .nm-nl`)에 `.nm-gp` 를 더했다.

### 검증
`check-answerable`(새 14스레드 42레벨 전부 화면으로 풀림) · `check-print`(630) ·
`check-print-lang`(ko/en/zh 630) · `check-tex-hygiene` · `check-step-equations` ·
`check-solution-steps` · `check-unit-lang` · `check-level-concept/coverage` ·
`check-ladder` · `check-stages` · `check-about-stats` 전부 통과.
A4 지면을 실제로 렌더해 활용(문장제)·반비례 그래프·평행이동을 눈으로 확인했다.

---

## 모눈 좌표평면 · 수직선 위의 위치 · 주 2회 기본 (2026-09-21)

원장: **"그래프는 정확히 모눈에 좌표평면 그려줘 / 정수 또는 유리수도 위치 찾기 연습도
있어야 하고 절댓값도 위치 찾기가 되어야지 / 양과 난이도에 따라 2개 유형일 수도 있고
1개 단원일 수도 있고 / 기적의 계산법 커리도 살펴봐 / 하루에 하나니까 우리는 일주 2번이
컨셉이야"**

### ① 모눈이 정사각형이 아니었다
처음 판은 **상자 크기를 고정하고 범위를 거기 욱여넣었다** — 가로 한 칸 13.2px, 세로 한 칸
8.5px(**1.55 : 1**). 기울기는 "오른쪽 한 칸에 위로 몇 칸"인데 칸이 옆으로 길쭉하면
그 감각 자체가 어긋난다. 원장 지적이 정확했다.
- 이제 **한 칸의 크기를 고정하고 상자가 범위를 따라 자란다**(`GP_CELL_MM = 2.8`).
  폭·비율을 SVG 가 인라인 style 로 직접 준다 — CSS 한 줄로는 그래프마다 다른 비율을 못 준다.
- 모눈종이답게 **테두리**를 두르고, 격자선에 `shape-rendering:crispEdges` 를 줘 픽셀 경계에
  붙게 했다(이게 없으면 선이 번져 '모눈'으로 안 보인다).
- geometry·모눈·곡선을 **exam.js 한 벌**로 모으고 화면 위젯이 그것을 불러 쓴다
  (`graphGeom`·`graphPaperSvg`·`curvePath`·`numberLineSvg`). 두 벌로 두면 갈라진다.
- 상자가 커져 한 쪽 6문항이면 답 칸이 잘렸다 → 좌표평면 회차는 **한 쪽 4문항**(2열 2행).

### ② 수직선 위의 위치 — MD82 (M-82, 과정 29)
MD1 은 절댓값을 **계산**만 시켰고 수직선 위 어디인지를 묻는 자리가 없었다. 좌표평면(MD68)의
바로 앞 단계이기도 하다 — 1차원에서 자리를 읽을 줄 알아야 2차원에서 (x, y) 를 읽는다.
- L1 정수의 위치 · L2 **유리수의 위치**(한 칸을 2·4·5 등분, 답 [분자,분모]) ·
  L3 **절댓값이 같은 두 수**(|x|=k 의 두 자리를 찍어 두고 왼쪽 수를 묻는다)
- 그림은 `graph.kind:'numberline'` — 좌표평면과 **같은 페이로드·같은 렌더 경로**.
- 수직선은 가로로만 길어 좌표평면과 같은 2.8mm 를 쓰면 전체가 20mm 로 쪼그라들고 5등분
  눈금이 붙어 버렸다(실측) → **정수 한 칸 = 11mm**, 배치도 **한 열 4문항**으로 따로 둔다.
- 유리수 레벨의 범위는 −2~2 — −3~3 이면 5등분에서 눈금이 30개라 인쇄에서 붙는다.

### ③ "양과 난이도에 따라 2개 유형일 수도, 1개 단원일 수도"
쪼개는 기준을 못 박지 않는다는 원장 방침. MD82 는 정수·유리수·절댓값 셋이 **한 스레드
3레벨**로 충분했고(같은 그림, 같은 읽기), 반대로 일차함수는 다섯 스레드로 갈랐다(§19).
**기준은 "같은 그림·같은 손동작이면 한 스레드, 푸는 방식이 갈리면 새 스레드"** 로 적어 둔다.

### ④ 주 2회가 기본
원장 "하루에 하나니까 우리는 일주 2번이 컨셉이야". landing.html 의 안내를 **주 2회를 앞에
두고** 다시 썼다(연산 구간 132주 ≈ 2년 6개월 · 전 구간 267주 ≈ 5년 2개월, 주 1회는 그
뒤에 병기).

**(2026-09-21 마저 함)** 합계 줄만 주 2회였고 **단계 카드 7장은 여전히 "주 1회 기준 N주"**
혼자였다 — 기본 주기가 카드마다 다르게 읽혔다. 7장 전부 `주 2회 기준 W주(주 1회 N주)` 로
바꿨다(13·56·24·39·22·64·49 / 19·78·32·52·90·70). 한국어·영어·중국어 세 벌 모두.
검사기는 첫 `N주` **하나만** 보고 있어서 괄호 안 숫자가 틀려도 통과했다 — 두 숫자를 따로
잡도록 고치고, 일부러 한 글자씩 틀려 양쪽이 실제로 걸리는지 확인했다.
⚠ 주 2회 환산은 `÷2` 가 아니라 **`ceil(n×2/3)`** 다(`main.js:courseWeeks`) — 회차 3개에
2주. 숫자를 손으로 고치지 말고 `node scripts/check-stages.js` 가 찍는 값을 쓸 것.

### ⑤ 기적의 계산법 — 스캔은 못 읽었고, 웹으로 뼈대만 얻었다 (2026-09-21)
Drive PDF 는 텍스트 레이어 없는 스캔이고, 길벗스쿨·교보·예스24·알라딘·인터파크와
출판사 파일 서버까지 **이 환경의 egress 에서 전부 막혀 있다**(WebFetch·curl 403).
남은 통로가 웹 검색 요약뿐이라 **권마다 따로 질의해 서로 어긋나지 않는 것만** 받아 적었다
— 실제로 한 번은 요약이 예비초등 단계 번호를 초등 2학년 권 답변에 섞어 내보냈다.
정리는 `CURRICULUM-SOURCES.md` §9. 요지 셋:
- **12권 × 10단계 = 120단계**, 하루 한 장 · 한 단계를 2유형으로 5일 반복 → 약 600일 ≈ 6년.
- **권 끝마다 "N학년 방정식"** — 역연산(□ 찾기)을 학년마다 새 연산으로 다시 훑는다.
- 우리 초등은 **279 (스레드,레벨) · 213 회차**로 기적의 120단계보다 잘게 쪼개져 있고,
  권 주제 가운데 **빠진 내용은 없다**(약수배수 DV7 · 소인수분해 DV8 · 혼합 MX1 · 비율 MX4 …).

**남은 판단 하나(원장 몫)**: 우리 EL1(역연산)은 과정 12·16 **두 자리뿐**이다. 분수·소수로
넘어간 과정 17~25 에 "거꾸로 생각하기" 재방문이 없다. 회차를 늘리면 stages·광고 주차가
전부 따라 움직이므로 임의로 넣지 않았다.
여전히 **단계 제목 전문은 git 에 옮기지 않는다** — 출판사 커리큘럼이다.

### ⑥ 기적의 중학연산 대조 → 얇던 두 곳을 메웠다 (2026-09-21)
같은 조건(스캔·서점 전부 차단, 웹 검색 요약만)으로 6권 단원 축을 모았다. 정리는
`CURRICULUM-SOURCES.md` §10. **학년당 2권 = 1A·1B·2A·2B·3A·3B**, 단원 로마숫자는
A·B 권을 이어서 붙고, **대수만** 다룬다(도형·통계는 별책 『기적의 중학 도형』).
우리 과정 29~37 과 맞춰 보니 **단원이 통째로 빠진 곳은 없었다.** 대신 코드를 열어 보니
두 군데가 이름보다 얇았고, 원장 지시("D와 분모 1 2번 진행")로 둘 다 메웠다.

**새 레벨 5개**
- `MD66 L4 근의 공식(D와 분모)` — 앞의 세 레벨이 전부 "어떻게든 인수분해되는 식"이라
  인수분해가 안 되는 이차방정식이 한 번도 안 나왔다. 근이 무리수라 숫자 칸으로 못 받는
  것이 걸림돌이었는데, 원장이 형식을 정해 줬다: **D=b²−4ac 와 분모 2a 두 정수만** 받고
  근의 모양(`x=(−b±√□)/□`)은 문제 tex 가 보여 준다. 근호를 [계수,근호안] 두 정수로 받는
  MD16·MD18 과 같은 환원이다. **D>0이고 제곱수가 아닌 식만** 낸다 — D가 제곱수면
  인수분해로 풀려 공식을 쓸 이유가 없다.
- `MD20 L3 완전제곱식 · L4 합차 · L5 공통인수 묶어내기 · L6 십자곱셈` — MD19 는 전개를
  세 꼴로 가르치는데 역방향이 한 꼴뿐이었다. L3·L4 는 같은 손동작(공식 거꾸로 읽기)이라
  레벨로 붙이고, L5·L6 은 손동작이 갈려 뒤에 뒀다(§③ 기준 그대로).

**⚠ 회차가 늘었다 — 안 늘 줄 알았는데 틀렸다.** 드릴 슬롯은 **회차마다 2개뿐**이라
과정 36 의 9회차(18슬롯)에 19개 항목이 안 들어간다. `minSessions` 9→11 로 올렸고,
그만큼 **단계·광고 주차가 전부 따라 움직였다**: 중등 90→92주(주 2회 64→65),
전 구간 373→375주 · 주 2회 267→268주, about.html 레벨 633→638.
레벨을 더할 때는 `node scripts/check-stages.js` 와 `check-about-stats.js` 를 같이 볼 것.

**검사기 두 개를 손봤다**
- `check-solution-steps` 가 **레벨을 새로 만들 때마다 무조건 실패**했다(이번에 100건).
  HEAD 생성기에 새 레벨의 params 를 넣어 비교하는데 HEAD 는 그 모드를 모르니 기본
  갈래로 떨어진다. **같은 id·같은 params 인 레벨만** 대조하도록 고쳤다. 고치고 나서
  기존 레벨의 출력을 일부러 흔들어 여전히 걸리는지 확인했다(12건 검출).
- `check-new-levels-math` 에 새 레벨 5개의 **되곱 검산**을 붙였다(20,000건).
  인쇄·화면 검사기는 "문항이 성립하는가"만 보지 **답이 수학적으로 맞는지는 안 본다.**
  일부러 `D+1`·`mq−p` 로 틀려 200/200 이 걸리는 것까지 봤다.
  `check-new-levels-lang` 에도 MD20 L3~6 · MD66 L4 를 추가.

**남은 것**
- **drill.html 서랍장에 MD47~MD82(중등 교과 36개)가 한 줄도 없다.** MD20 은 있어서 새
  레벨 4개를 나란히 넣었지만, MD66 하나만 끼우는 건 자의적이라 안 했다. 학습지 경로로는
  다 나가므로 내용 누락은 아니고, 문제은행 화면에서만 안 보인다. 36개를 한 번에 넣는
  별도 작업.
- 지난 세션의 미결 두 건은 그대로다: **역연산 재방문**(과정 17~25 에 EL1 이 없다)과
  소인수분해·최대공약수가 중등 진입(과정 29)에서 안 보이는 편성 문제.

### ⑦ 분수 빈칸 — 어디에 쓰는지가 종이에서 안 보였다 (2026-09-21)
원장 "단 분수인 경우 정확히 어디부터 쓰는지 가이드 선이 있어야 돼 해당 박스를 표시하던지".

근의 공식을 인쇄해 보니 **위 상자의 아랫변과 아래 상자의 윗변이 분수선에 붙어** 세 줄이
한 덩어리로 보였다. 종이만 보고는 어느 칸이 분자이고 어느 칸이 분모인지 알 수 없다.
원인은 `WRITE_BOX` 가 `\boxed` 라 글자보다 높은데 `\dfrac` 의 분자·분모 간격은 보통
글자 기준으로 잡히는 것. 실측으로 **선 아래 여백이 0.3px**(MD36 은 −0.8px, 겹침)이었다.

두 가지를 같이 넣었다 — 원장이 말한 "가이드 선"과 "박스 표시" 둘 다에 해당한다.
- **`\vphantom` 으로 상자 위아래 자리를 벌려** 분수선이 드러나게 했다. 값은 눈이 아니라
  자로 맞췄다: 위 10~13px · 아래 10~12px 이 되는 `\rule[-0.9em]{0pt}{2.9em}` 을 골랐다
  (2.3em 은 아래가 0.3px, 2.65em 은 5.9px 이었다).
- **상자마다 ①②③ 순번**(`texDisplay` 가 `\htmlClass` 로 붙이고 CSS `.nm-wb*::before` 가
  그린다). 순번은 **tex 의 `\square` 순서 = 생성기 answer 배열 순서**라 앱 숫자판 입력
  순서와 언제나 같다.
  ⚠ DOM 위치로 매기면 안 된다 — KaTeX 는 분수를 **분모 먼저** 내보내고, 인쇄 시트는
  화면에서 `display:none` 이라 `getBoundingClientRect` 가 전부 0 이다. 둘 다 순서를 못 준다.
  ⚠ 배지는 상자 **안쪽** 왼쪽 위다. 바깥 모서리에 두면 근호(√) 빗금과 겹치고, 겹침을
  피하려 흰 바탕을 깔면 따라풀기 카드(민트 배경)에 흰 얼룩으로 찍힌다.
- 대상은 **분수이면서 빈칸 2개 이상**인 22개 레벨뿐이다(`hasNumberedBlanks`). 가로로 늘어선
  빈칸은 읽는 순서가 이미 분명하고, 상자를 키우면 줄 높이만 늘어 인쇄 배치가 흔들린다.
- 정답지도 같은 말을 하게 했다 — 학습지에 ①② 가 찍혀 있는데 정답지가 "61, 6" 이면
  채점하는 사람이 다시 맞춰 봐야 한다. `answerShape` 가 있는 것은 이미 `√71/71` 처럼
  조립돼 나오므로 건드리지 않았다(순번이 필요한 것은 FR5L2·MD55L2·MD66L4 셋).

**⚠⚠ 곁가지로 나온 큰 것 — `check-print` 의 기하 검사가 한 번도 돌지 않고 있었다.**
인쇄 시트는 화면에서 `display:none`(@media print 로만 보인다)이라 `scrollWidth`·
`clientWidth`·`getBoundingClientRect` 가 **전부 0** 이다. 그래서 이 검사기의 간판이던
`c.scrollWidth > c.clientWidth + 2`("브라우저에서 실제로 렌더해 봐야 칸 넘침을 안다")가
늘 `0 > 2` = 거짓이었다. 재기 전에 시트를 띄우도록 고쳤고, **고친 뒤 638개 전수 통과**라
숨어 있던 칸 넘침은 없었다. 새로 넣은 분수선 검사도 같은 자리에 붙였다(여백 3px 미만이면
실패). 일부러 2.3em 으로 되돌려 7개 레벨이 걸리는 것까지 확인했다.

**KaTeX 미로딩 폴백(`texToPlain`)도 같이 손봤다.** 새 상자는 `\htmlClass{…}{{…\boxed{…}}}`
라 껍데기 중괄호가 남아 `\dfrac{{{□}}}{{{□}}}` 가 되고, 그러면 `\dfrac` 치환의 `[^{}]*`
가 안 맞아 `dfrac□□` 로 찍혔다. 한 겹씩 벗기게 고쳤다 — `\}+` 로 한 번에 여러 겹을 먹으면
탐욕 매칭이 `\sqrt`·`\dfrac` 의 괄호까지 가져가 `\dfrac{-7 ± √□{□}` 가 된다(실제로 그렇게
깨졌다). HEAD 와 출력이 글자 단위로 같아진 것을 확인했다.

### ⑧ "개념도 없이 그리고 이동한다고" — 일차함수 그래프 재편 + 학습지 개념 이관 (2026-09-21)
원장 지적 둘. ①"일차함수 그래프 그리려면 두 점을 찾는 것부터 하고 대입하거나 기울기를 구하고
대입하기 이렇게 해야지. 개념도 어색하고 단계도 건너뛰고" ②"연산 학습지의 중등 과정 개념을 가져와".

**① MD74 를 두 점 찾기 순서로 다시 짰다.** 인쇄해 보니 첫 레벨이 평행이동(`y=2x 를 8만큼 아래로`)
뿐이라 **그래프를 어떻게 그리는지가 없었다.** Drive 『일차함수 단원테스트』 해설의 절차 그대로
L1 두 점 대입 → L2 두 절편 → L3 y절편에서 기울기만큼 → L4 그래프 읽기 → L5 평행이동(성질).
풀이 줄은 `x=2 ⇒ y=−4×2−4=−8−4=□` 처럼 한 줄도 건너뛰지 않는다. `M-74` 유닛의 마법 노트도
같은 세 단계로 다시 썼다(근거: `CURRICULUM-SOURCES.md` §12). 과정 34 드릴에 `MD74@4·@5` 를
넣었고 20슬롯에 19항목이라 회차는 안 늘었다. 레벨 638→640(about.html).
- 곁가지: **MD65 L3 풀이 줄에 `b = 2 − −(5)` 이중부호**가 찍히고 있었다(m 이 음수일 때
  `coefLead(m)` 이 '-' 를 내놓아서). 해설 순서대로 "y=ax+b 에 (x₁,y₁) 대입 → b" 두 줄로 고쳤다.
- `check-solution-steps` 가 MD74 L2 에서 20건 걸린다 — 절편 문항의 **안내 문장만** 바꿔 HEAD 와
  달라진 것(tex·answer 같음을 대조). 커밋하면 사라진다.

**② 교과 중등연산 학습지(mathpro G01~G26)의 개념 문장을 가져왔다.** Drive 26회차를 다 읽으니
**전부 중1 정수·유리수 연산**이다(일차함수 없음). ▶ 규칙 문장을 원문 그대로 옮기고 어미만
"…해요" 로 바꿔 **MD1·MD2·MD3·MD4·MD5·MD7·MD82 의 개념(스레드·레벨)** 에 넣었다 — "절댓값의
합에 공통인 부호", "빼는 수의 부호를 바꾸어 덧셈으로", "부호를 먼저 결정하고 절댓값의 곱에",
"음수의 개수가 짝수 개이면 (+)", "두 수의 곱이 1이 될 때 역수". 전에는 같은 내용을 내가 지어
쓴 문장이었다. 원문 표는 `CURRICULUM-SOURCES.md` §11. **G25·G26 은 스캔이라 못 읽었다.**
MD6(사칙 혼합)은 학습지에 없어 그대로.


### ⑨ "이건 과정에 따라 어울리도록" — 중등·고등 말투를 합니다체로 (2026-09-21)
원장 지시. 앱 전체가 "…해요"로 말하는데 중학생이 보는 지면에서는 어리게 들리고, 우리가 개념
문장을 가져온 학습지·디딤돌 개념연산이 전부 "…합니다"체라 원문과도 어긋났다.

**경계는 유닛 `tier` 하나** — `middle`·`high`·`algebra`·`calculus` 계열이면 합니다체, 초등·유아는
그대로. 평서문만 올리고 **질문(…할까요)과 권유(…세요)는 그대로 둔다**. `…니까요`는 질문이 아니라
평서문이라 바꾼다.

- 새 도구 `scripts/tone-middle.js`(미리보기 → `--write`) · 새 검사기 `scripts/check-tone.js`.
- **표에 없는 종결은 바꾸지 않고 보고**한다. 한국어 종결은 어간을 알아야 바꿀 수 있어(고르다→
  고릅니다, 늘다→늡니다) 규칙으로 일반화하면 불규칙에서 반드시 틀린다. 보고 목록이 빌 때까지
  표를 더하거나 문장을 고쳐 쓴다.
- 결과: ko 문자열 **1,480개**(유닛 82 + `data/threads.js` 의 MD1~MD82 + `engine/threads/mid*.js`).

**두 번 데인 곳 — 둘 다 "다 됐다" 고 본 뒤에 나왔다.**
1. **닫는 태그.** 콘텐츠는 `<b>커요</b> —` 처럼 강조가 종결을 감싼다. 문장 끝을 `…요` 바로
   뒤로만 보면 표에 멀쩡히 있는 낱말이 조용히 안 바뀐다(첫 판에서 40종 중 절반이 이 이유).
2. **따옴표 종류.** `ko: '…'` 만 보면 미분 단원이 통째로 빠진다 — 본문에 `f'(x)` 가 들어가서
   그 문장들은 큰따옴표로 적혀 있다. 1차 반영 뒤 M-44·M-45·M-60·M-62 의 11문장이 해요체로
   남았고 **`check-tone.js` 가 잡았다**(변환기 자신의 보고는 "남은 것 없음"이었다 — 보지 않은
   문자열은 보고에도 안 나온다). 지금은 작은따옴표·큰따옴표·백틱 셋을 다 본다.
- 연결 종결(…거든요·…인데요·…대요·…고요·…니까요)은 어미만 갈면 어색해 **23곳을 손으로 다시
  썼다**("나머지만 남거든요" → "나머지만 남기 때문입니다").

**수학은 안 건드렸다는 증거.** 생성기의 `prompt.ko` 도 대상이라 같은 시드로 HEAD 와 12,800문항을
대조했다 — `prompt.ko` 만 다른 것 4,692건, **그 밖에 다른 것 0건**. `check-solution-steps.js` 는
HEAD 대조라 커밋 직전에만 그 4,692건을 실패로 올리고, 커밋 뒤에는 0이다. 나머지 검사기
(인쇄 640레벨·answerable·print-lang·unit-lang·tex-hygiene·ladder·stages·level-concept) 전부 통과.

### ⑩ "이미지로 다 변환했어 개념도 가져와 확인해" — 디딤돌 개념연산 9권 대조 (2026-09-21)
원장이 `창의수연/중등연산` Drive 폴더를 교재 전 페이지 이미지(9권, `page-NNNN.jpg`)로
채워 줬다. 상세 근거·페이지 번호·다음 후보는 `CURRICULUM-SOURCES.md` §15.

- **핵심 발견**: 이 교재는 이미지 파일명 번호가 인쇄 쪽수와 그대로 일치한다
  (`page-0012.jpg`=인쇄 12쪽). 이미 캐시돼 있던 정답과 해설 3권의 "본문 N쪽" 표기로
  유형별 위치를 먼저 찾고, 에이전트 3개를 병렬로 띄워 그 근처 페이지의 **개념 상자만**
  옮겨 오게 했다(문제·정답은 안 베낌).
- **MD83(제곱근의 덧셈과 뺄셈) 신설** — 가장 큰 구멍이었다. MD15~18은 "정리하는 법"만
  가르치고 "더하거나 빼는 법"이 스레드 자체로 없었다. 6레벨, course35 편입(5→8회차).
- MD19(+5, 곱셈공식의 활용) · MD66(+3, 중근·근의 개수·방정식 구하기) · MD10(+1, 지수의
  분배) · MD12(+2, 분수 계수·여러 괄호). 총 657레벨(640→657), 중등 100주(92→100주).
- **검증 중 실물 버그 둘**: ①`${S}^2`처럼 음수를 괄호 없이 거듭제곱 자리에 넣으면
  `-10^2`가 −100(표준 우선순위)과 100(의도)을 다르게 읽혀 `check-step-equations`가
  잡았다 — `par()`로 고침. ②분수 빈칸이 분모 하나뿐이면(`\dfrac{...}{\square}`)
  인쇄 파이프라인의 다칸 간격 보정이 안 걸려 분수선에 붙었다 — MD18처럼 분자도 함께
  물어 빈칸 2개 이상으로 맞춰 고침(`hasNumberedBlanks`는 한 분수 안 `\square`가
  2개 이상일 때만 켜진다).
- **√A²의 성질은 이미 있었다** — MD15 L3(`absValue`)가 정확히 그 개념을 가르치고
  있어 새로 만들지 않았다(에이전트가 다시 찾아왔지만 중복이라 스킵).
- **범위 밖으로 남긴 것**(근거는 §15): 제곱근 대소관계·부등식(MD15에 붙이면 됨),
  제곱근표(표 위젯 신설 필요), 순환소수 n번째 자리(모듈러 연산, MD9와 다른 손동작),
  도형 활용·□ 안에 알맞은 식(MD11 소관), 이차함수 그래프 a·p·q/a·b·c 부호(graphPlane
  위젯 신설 필요).
- 검증: check-unit-lang·level-concept·level-coverage·ladder·stages·tex-hygiene·
  answerable·step-equations·new-levels-lang·new-levels-math(68,000문항)·tone·
  about-stats·print-lang·print(657레벨)·solution-steps(6,320문항) 전부 통과.

## GPT 검수 반영 — 세 층 동기화 (2026-09-23)

GPT(Codex) 검수가 로컬 작업트리에서 멈춘 채(푸시 안 됨) 넘어온 발견을 코드로 하나씩 확인하고 고쳤다.
상세는 `인수인계서.md` §4·§5·§8(8~11번), 남은 일은 `앞으로-진행할-것.md`.

- **주간 학습지 중2·중3 생성기 누락** — `ws.html`이 `mid9`·`mid10`을 안 실어 과정 29·30·31·33·34·36·37의
  MD63~MD82 문제가 `exam.js`의 조용한 덧셈 대체로 `88+8=`처럼 찍혔다. 태그 추가 + 대체 제거
  (`[MDxx 생성기 없음]` + 콘솔 에러). 실제 발송분은 없었다(`nm_weekly_pdf`는 C4 테스트뿐, 9/20 배치는 mid9 이전 커밋).
- **문제은행 92레벨 누락** — `drill.html`에 `fillMissingLevels`: 손 목록에 없는 레벨을 과정 tier로 주제에 붙인다. 657/657.
- **A-35~38 앱 지도 누락** — A-35 → R6, A-36~38 → T15.
- **학생 위치 불일치** — `roadStartChapterIdx()`: `S.placement.course`의 마법 유닛이 처음 나오는 챕터부터 "여기부터!"·"이어서:"를 찾는다(끝나면 앞쪽으로 돈다). 잠그지 않는다.
- **`scripts/check-roadmap-sync.js`** 신설 — 배포(`deploy-pages.yml`)와 주간 학습지(`nm-weekly-worksheets.yml`) 전에 실행, 실패하면 멈춘다.
- GPT가 맞았고 내 목록이 틀렸던 것: 유아 확인·도전 생략은 정책(`BASIC_FLOW_KEYS`), G0·G1은 이미 게임.

## 속도 · 양 조절 1~1.5배 + 교과 레벨 상한 실측 (2026-09-25)

원장 "고정하고 속도 양 조절하기 기능 추가하자 기본값을 두고 1.5배까지" · "둘을 따로 조절". 상세 `docs/course-structure-2026-09-25.md`.
- 연산 로드맵에 속도·양(1 · 1.25 · 1.5배, 기본 1). 속도는 주차·개월 ÷ 배수, 양은 그 주 교과 드릴 문항 × 배수(6단위, 상한 지킴).
- `COUNT_CAP` 을 교과 전 레벨 실측으로 44개(`scripts/report-count-cap.js`). 유아 NL6@1·NL4@3·NL5@3 은 기본에서도 넘쳐 회차 인쇄가 실패하던 것.
- 검사 `check-amount-sheets`(모든 회차 × 3배수) 신설, `check-weekly-sheets --amt=`.

## 중등 한 학기 2달 — 회차에 교과 최대 3개, 중2·중3 40분 (2026-09-25)

원장 "보통 2달에 한학기 끝내기" → 30분으로는 중2·중3이 모자라 원장 선택 "1"(중2·중3 40분). 상세 `docs/course-structure-2026-09-25.md` 「기간」.
- 중등(middle1~3)만 회차 수 = 교과 항목 ÷ 한 회차에 들어가는 수(`PACK_TIERS`·`packCapacity`: 항목마다 12문항 + 창의 6 + 적용 6
  또는 그리기가 회차 시간 안, 최대 3). 회차 시간 중1 30분(+15%) · 중2·중3 40분(+5%, `SESSION_SEC_BY_TIER`·`SESSION_OVER_BY_TIER`).
  레벨은 하나도 안 뺌. 그리기 차례 회차는 복습에서 넘어온 적용을 빼고 그리기를 싣는다.
- 주 2회(보강 포함): 중1 28→20주 · 중2 24→16주 · 중3 29→21주. 매번 새 회차로 세면 15·12·16주.
  전 구간 주 2회 269주 · 주 1회 375주(375회차). 화면의 주 2회 셈법(보강 포함 vs 매번 새 회차)은 원장 확인 대기.

## 과정 0~37 정본 통합 — 교과 → 창의 → 적용, 하루 30분 (2026-09-25)

GPT(Codex) 인수인계 ③ P0 · 원장 "문항수는 하루 30분 풀 분량 난이도 별로 연습도 되어야지". 상세 `docs/course-structure-2026-09-25.md`.
- 중등 정본 = C29~C37. `data/middle-pacing.js` 는 그 회차에서 계산되는 보기(옛 번호 42개는 정규 회차로 연결). 옛 편성에만 있던
  DV8·DV7(→C29 「소인수분해와 정수의 세계」)·MD11@4·MD64@4·MD15@4~6·그래프 그리기 4종을 정규 과정으로 옮김.
- `courses.js composeSession`: 과정 0~37 모든 회차(295)가 교과·창의·적용 세 칸. 중등 창의는 그 단원과 같은 구조의 창의 전략
  (COURSE_STRATEGY), 적용은 활용·자료·그래프(COURSE_APPLY). 초등 적용은 그 주 교과 드릴의 같은 계산 문장제(110회) — 바뀌지 않는
  드릴만 있는 56회는 WP 문장제로 대체. 복습은 같은 학교 구간의 최근 8유형에서만(중등의 초등 복습 제거).
- `planCounts`: 쉬운 12 · 핵심 18 · 어려운 24(뒤 30% 한 단계 위), 창의·적용 6, 회차 30분(유아 20분) ±15%. `COUNT_CAP` MD82@3=12.
- 화면에 보이던 원본 분류(「초급 · A~I단계」 등 마을 부제, 유닛 노트의 "고급 과정에서는")를 넘버스 매직 말로 바꿈.
- 검사: `check-session-roles` 회차 단위로 강화(+`--browser`), `check-middle-pacing`(-ui·-print·md11·md64·md78·md9) 새 계약으로.

## 문장제 WP2·WP6 + 언어사고력 이해편 지면 (2026-09-30)

원장: "수학 이야기 밀고 우리 언어사고력 넣자. A-1부터 6까지. 유아는 유아 연산 중반 정도부터." → "이해편을 하려고." →
"웹에서는 선택 또는 고르기, 학습지는 쓰기. 유아니 크게. 나눠서 중요한 것만." → "문제 만들기는 영어처럼 고르기. '무엇으로
만들래?' 이렇게." → "(A-2는) 그림으로 표상하는 거니까 물체들을 여러 개 놓고 선택하게 하면 되지. 색깔 바꾸기 해도 되고."

- **학습지** `data/lang-think.js` — 유아·초1~2(readingAgeBand young) 주간 학습지의 읽을거리 자리에 이해편 A-1~6 한 장
  (회차 순환, 유아 과정 0은 10회차부터). 상황은 `NM_WP.makeSituation`(wp.js 내보내기) — 문장제 회차와 같은 이름·사물·말투.
  한 장 = 상황 하나 + 활동 둘. A-6 둘째 활동은 ① 무엇으로 만들래?(단위가 같은 사물 셋 중 ○) ② 어떤 이야기가 식에 맞을까?(셋 중 ○).
  ws.html 은 `&s=N`(1부터 세는 회차)으로 회차를 받는다 — 링크에 없으면 코드 해시로 고른다.
- **앱 WP2 그림으로 나타내기** `wp2_picture` + 위젯 `wpScene`(app/widgets.js·widgets.css `.nm-ws-*`). 합병·첨가=색칠(파랑 잠김 +
  빨강 탭, 여분 2~4개), 구잔=×지우기, 구차=두 줄 격자에서 짝 없는 것 표시, 배수=상자 채우기. **답은 정수 하나**(그림에서 센 수)라
  인쇄·문제은행(위젯 없음)에서도 같은 문항이 숫자 답으로 성립한다. 레벨 A 하나, 판에 놓을 수 있는 수만(구잔·구차 n1 ≤ 12, 배수 5×5).
- **앱 WP6 문제 만들기** `wp6_make` — 식과 사물을 주고 이야기 셋 중 고르기. 오답은 기호가 다른 유형(구잔·구차는 둘 다 −라 서로
  오답 불가 — 검사기가 "같은 기호 유형 정확히 하나"를 본다). 레벨 A(+−×)·B(÷ 등분·포함까지)·C(분수·소수, `measureStory` 가 measureSituation 의 문장 규칙을 같은 값으로 다시 씀).
- 배치: `courses.js` APPLY_THREADS·WP_BY_TIER 에 추가, 과정 2 creative 에 WP2@1, 과정 12 에 WP6@1, 과정 22 에 WP6@2
  (check-ladder 미배치 방지). drill-topics 문장제 묶음에 세 항목. about.html 유형 304·레벨 973.
- 검사: `check-wp-word-problems.js` 에 picture(장면↔상황)·make(정답 유일) 모드, `smoke-wp.cjs` TARGETS 에 WP2@1·WP6@1·@2.
- 인쇄: WP2 장면은 종이에서 ○●(`wpSceneHtml`, exam.js — 카드·예시·따라풀기·온라인 학습지·문제은행 다섯 자리). 새 유형은
  `data/print-head.js` 에 첫 장 높이 값이 없어 따라풀기 장면이 첫 장을 넘쳤다 → 빌더에 `ONLY=WP2,WP6` 옵션을 넣어
  그 유형만 다시 쟀다(전체는 한 시간 이상, 기존 값 변동 0). **새 스레드를 넣으면 `ONLY=…` 로 꼭 재고 커밋할 것.**

## 문장제 2.0 — WP7~WP10 (2026-09-30)

원장: "문장제는 너무 약하다 — 그냥 연산을 이야기로 넣은 것뿐이라." 지금까지 WP1~6은 상황 하나 = 계산 하나(결과가 늘 모르는 수)라
낱말("받았다=+")만 찍어도 맞았다. 문장제가 실제로 어려운 다섯 축을 스레드로 넣었다. 답은 전부 정수(또는 정수 두 칸)라 기존 계약 그대로.
- **WP7 모르는 수 찾기** `wp7_unknown` — 모르는 수가 변화량·처음 수·비교 대상으로 옮겨 간다. "몇 개를 더 받아 13개가 됐다"는 13−8, "몇 개 있었는데 5개를 주고 3개 남았다"는 3+5, "지우보다 3개 더 많다"도 지우 수를 알면 더하기. pos = part·change·start·hi·lo. 레벨 1 작은 수 · 2 큰 수.
- **WP8 두 단계 풀기** `wp8_twostep` — 답 두 칸 [중간값, 마지막 답], 틀 `① □   ② □`. 사슬 5종: 합병→구잔 · 배수→합병 · 배수→구잔 · 첨가→구차 · 구잔→첨가. 레벨 1은 중간값 이름을 알려 주고, 레벨 2는 "중간에 구한 수"만.
- **WP9 정보 판단** `wp9_info` — judge(바로 풀 수 있다 / 정보 모자라 못 푼다 / 필요 없는 수 있지만 푼다, 본문 수 개수 2·1·3으로 가름) · missing(풀려면 무엇을 더 알아야? 정답 = 모르는 수, 오답 둘 = 나이·층·버스 번호·가게 이름).
- **WP10 생활 문제** `wp10_life` — ceil(올림: 보트·승합차) · twoans(끈 자르기 몫·나머지 [q, r]) · unit(m·cm, 시·분, 1000원·100원 단위 맞추기) · table(요일별 판매 글표: 두 날 합 / 최다−최소). 레벨 1 ceil·unit·table, 레벨 2 twoans 추가·큰 수.
- 배치: courses.js APPLY_THREADS·WP_BY_TIER + 과정 6·12 근처(WP7), 15(WP8@1·WP9@1), 22(WP8@2·WP9@2·WP10@1). prereq 사슬 WP3→WP7→WP8→WP10, WP7→WP9. drill-topics 문장제 묶음 확장. about.html 유형 308·레벨 982.
- 검사: check-wp-word-problems.js 에 unknown·two·info-judge·info-missing·life-* 모드(각각 **생성기와 따로 다시 계산**), 레벨 C 그릇 규칙, WP10 은 구차 비율 검사 제외. smoke-wp TARGETS 에 WP7~WP10. 새 스레드는 `ONLY=WP7,WP8,WP9,WP10 node scripts/build-print-head.js` 로 첫 장 높이 재측정 완료.
- 검수에서 잡아 고친 것: WP6 이야기 주어 누락, 조사 오류("도윤은(는)"·"사과은"·"몇 개개를"), 중국어 양사 어순, 영어 단위 누락. **앞으로 새 유형은 생성 문장을 ko/en/zh로 실제 뽑아 읽고 checker 를 통과시킬 것** — 검사기는 문장이 자연스러운지는 못 본다.

## 언어사고력 이해편 — 진행과 문장제 2.0 연결 (2026-10-01)
원장 "언어사고려 잘 구성되었어?"에 약점 6가지를 답했고 "진행"으로 1·2번을 고쳤다(`data/lang-think.js`).
- **진행**: 여섯 회차(한 바퀴)마다 한 칸. 첫 바퀴는 작은 수(레벨 A), 둘째 바퀴(회차 12~)부터 큰 수(레벨 B). 유아(과정 0)는 늘 작은 수·더하기 빼기만.
- **문장제 2.0 연결**: 둘째 바퀴부터 A-3 = WP7 모르는 수 찾기, A-5 = WP9 정보 판단(○ 고르기); 셋째 바퀴부터 A-4 = WP8 두 단계(① □ ② □). 앱 생성기(`NM_TGEN.wp7_unknown`·`wp9_info`·`wp8_twostep`)를 그대로 써서 문장·정답·3개 언어가 문장제와 같다. 앱 쪽 "알맞은 번호를 쓰세요"는 종이에서 ○ 이므로 뗀다(`cleanAsk`).
- 아직 안 한 것: 언어 활동(문제 다시 말하기·이야기 순서), 단계당 활동 셋(지금 둘), 앱의 말하기 활동.


## 언어사고력 이해편 v2 — 실제 책 구조로 다시 짬 (2026-10-01)
원장: "실제 언어사고력 이해편은 이런 구성이 아닌데" → Drive 『이해편A 上·下』 + 소개 PT 를 직접 읽고 `data/lang-think.js` 전면 교체(v1 은 PT 의 여섯 단계 제목만 보고 만든 것).
- **실제 구조**: 여섯 단계(Polya) × 단계마다 주제 6~10개 = **50주제**(Ⅰ 10·Ⅱ 6·Ⅲ 10·Ⅳ 7·Ⅴ 10·Ⅵ 7). 한 쪽 = 짧은 문제 하나 + 그것을 한 걸음씩 쪼갠 **물음 사다리** 5~6개. Ⅰ 쪽은 "♣ 생각 길잡이" 상자. 상수 `TOPICS`(차례와 같은 순서).
- **회전**: 주간 학습지 회차마다 한 주제, `idx mod 50`(유아는 곱셈 주제 5개를 건너뛰어 45). 한 바퀴 돌면 숫자가 큰 수(레벨 B)로. 주제마다 허용 상황 유형(`kinds`)이 있다.
- **구현**: 사다리 한 칸 = 원자(`ATOM.*`, `(c)=>{q,x,a}`), 상황은 `NM_WP.makeSituation`, 미지수 주제는 WP7(`NM_TGEN.wp7_unknown`), 5-10 은 WP9 정보 부족. 책의 지문·그림·문항은 옮기지 않았다(방법·구조만).
- 검증: 3언어 × 유아/초 × 110회차 660쪽 undefined/NaN/조사 스캔 0건, ws.html 실제 렌더 넘침 스캔, check-session-roles 통과.
- CSS: `app/exam.js` `.nm-lt-ladder`·`.nm-lt-qi` 등. 인터페이스(`NM_LANG_THINK.pageHtml`)는 v1 과 같다.
- 아직 안 한 것: 쇼릴/앱 쪽 이해편 활동, 문항 표현 다듬기(어색한 문장), 주제별 상황 유형 세분화, 음성(마지막).

## 언어사고력 유아편 — 별도 프로그램으로 분리 결정 (2026-10-01)
원장: 독셈 안에서 언어사고력까지 키우면 힘들다 → **독셈에는 이해편 v2(주간 학습지 한 쪽)만 남기고, 유아편은 별도 저장소·세션에서 이어 간다.** 이 저장소에서는 더 키우지 않는다.
- **대상**: 한글을 읽을 수 있는 **5세 중반~7세**. 연산 능력에 맞추되 철학(읽기 → 그리기 → 연산 고르기 → 식 → 점검 → 만들기, 한 쪽에 한 걸음)은 이해편과 같고 **디자인은 바꾼다**.
- **단계**: K1 5세 중반(수 5 이하·합병/첨가) · K2 6세(10 이하·구잔/구차 추가) · K3 7세(20 이하·묶음/□ 추가). 식 쓰기는 7세부터.
- **글·쓰기**: 한 문제 2~3문장, 쓰기보다 세기·○·잇기·색칠·스티커. 한 쪽에 물음 3~4개, 한 주제 한 쪽.
- **디자인(시안 확정 전)**: 노란 띠·큰 번호 동그라미·누미 말풍선·점선 이야기 상자, 글씨 큼. 청록 띠·얇은 선은 쓰지 않는다. 정답은 학부모용으로 뒤에 모은다.
- **시안 코드**: `data/lang-kids.js`(엔진, `window.NM_LANG_KIDS`) + `kids-preview.html?lv=K1|K2|K3`. 사이트·과정·인쇄 콘솔에는 연결하지 않았다.
- **남은 것**: 쪽 아래 40% 비어 있음(장면 그리기 칸·물음 추가), 확인·만들기 단계, 단계별 주제표(단계당 15개 안팎), 진도 저장, 인쇄 묶음, 시안 승인.
- 시안 승인 전에는 원장이 분위기(색·글씨 크기·누미)와 물음 개수를 아직 확정하지 않았다.

## GPT 인수인계 — 남은 작업 (2026-10-01, 원장 "남은 작업들은 GPT에 맡기자")
이 세션에서 끝낸 것(전부 main 반영·검사 통과): 이해편 v2 · DC1 큰 소수(레벨 5~8) · FR3 큰 대분수(레벨 3~4) · FR4 부분분수(레벨 3~4, C20) · 기호 도감 49개 · 팩토리얼(ML11 레벨 6, MD111 레벨 4).
**새 레벨을 넣을 때의 순서(어기면 배포가 깨진다)**: ① 생성기 모드 추가 ② `data/threads.js` 레벨(offLadder:true) ③ `data/courses.js` drills 끝에 `T@n` ④ `ONLY=T node scripts/build-print-head.js` ⑤ `about.html` 레벨 수 ⑥ `check-answerable·print-lang·ladder·stages·about-stats·roadmap-sync·session-roles·weekly-sheets` 전부 통과. **한 레벨의 서로 다른 문항이 적으면 print-lang·weekly-sheets 가 "중복 없는 새 문항을 확보하지 못했습니다"로 실패한다**(ML11 레벨 6 이 n=3~7 뿐이라 걸렸다 — 문항 꼴을 넓혀 42개로).
남은 일:
1. **개념 그림(개념도)**: 새 레벨(큰 소수·큰 대분수·부분분수·팩토리얼)에 글 개념 설명만 있다. 개념 애니 장치(`engine/scene-model.js`)는 A-05·C-06·M-11 셋만 연결돼 있고 크다 — 레벨별 작은 정적 SVG 를 개념 옆에 붙이는 쪽을 추천(인쇄에도 나간다).
2. **언어사고력 유아편**(5세 중반~7세): `lang-kids.js` 시안 + 위 "분리 결정" 절. 시안 승인 전.
3. 쇼릴 영상 "창의 연산" 표기 재렌더 · 이해편 v2 문항 표현 다듬기 · 음성(OmniVoice 복제)은 맨 마지막.
4. 기호 캐릭터 그림은 10종뿐(`assets/characters/sym-*.png`) — 도감 새 기호 39개는 글자만. 작화 지시서 확장 필요.
5. 이해편(독셈 안): 원장 지시로 더 키우지 않는다.
6. **그림 품질 전반(원장 2026-10-01 "이런 그림들도 다 고퀄로 수정하도록")**: 수학사 퀴즈·개념 화면의 SVG 그림(손 그림 9=10−1, 열 칸 타일, 숫자 막대 등)이 선과 도형만의 단순한 도해다. 같은 화풍의 고급 일러스트로 다시 그린다. 작화 지시서는 `UI부품-작화지시서.md`·`캐릭터-작화지시서.md`·`학습무대-작화지시서.md` 참고.
7. **"절라맨 같은 캐릭터"**: 수학사 퀴즈의 안내자(마법사 모자 쓴 작은 인물, 이모지 수준)와 도해 속 막대 인물처럼 **졸라맨 수준의 단순한 사람 그림**이 곳곳에 있다. 누미·포코·모모 숫자 캐릭터와 한 세트로 보이는 정식 캐릭터로 교체한다(투명 PNG 512×512, 같은 젤리 질감).

### GPT 후속 진행 — 2026-10-02

브랜치: `codex/numbers-handoff-20261002`. main 병합·배포는 별도 확인 단계입니다.
이번에는 새 레벨을 추가하지 않았습니다(유형 308·레벨 998 유지). 기존 새 레벨에 개념도를 연결했고,
변경된 DC1·FR3·FR4·ML11·MD111의 인쇄 머리 높이를 다시 측정했습니다.

1. **개념도**: 위 다섯 스레드의 대상 10레벨에 공통 모델 `data/concept-visuals.js`를 연결했습니다.
   소수점 정렬·분수의 받아올림/내림·부분분수 약분·팩토리얼 약분은 코드로 정확히 그립니다.
   `index.html`·`drill.html`·`ws.html`과 A4가 같은 모델을 씁니다. 기존 기초 단계 예시는 중복 표시하지 않습니다.
2. **유아편**: 독셈 안에서는 확장하지 않았습니다. 별도 로컬 시안
   `E:/Codex/prototypes/numbers-language-kids-20261002/index.html`에 확인·만들기, 물음 3개,
   K1/K2 선택형, 구차 두 줄 짝짓기, 묶음 그림, 여섯 단계 동일 이야기, 15회차 시안,
   브라우저 진도 저장·6장 인쇄·별도 학부모 정답을 구현했습니다. 별도 원격 저장소는 아직 만들지 않았고,
   색·폰트·크기·물음 수·이름은 원장 승인 전입니다. 완성 교재 15주제라고 보고하지 않습니다.
3. **영상·교사·음성**: 쇼릴 촬영의 고정 쪽번호를 역할 선택으로 바꿨습니다. 잘못된 쪽을 찍어
   풀이 칸 5개가 나오던 것을 잡고, 실제 FR11 두 문항과 손글씨를 대조한 6칸 장면을 재촬영했습니다.
   전체 130.233333초 검수용 재렌더는 E:에 저장했습니다. 기존 공개 영상은 교체하지 않았습니다.
   최종 검수본에는 기존 공개 영상의 음성·배경음 스트림을 그대로 사용했습니다(디코딩 음성 SHA-256 일치).
   이해편 v2 660쪽 생성 스캔과 한국어 50주제 교사 검수 자료를 준비했습니다. 빈칸 뒤 `을(를)` 등
   조사 선택 표기는 24쪽에서 확인되며 오류라고 일괄 치환하지 않았습니다. 교사 표현 검수·새 음성 복제는 승인 전입니다.
4. **기호**: 도감 49개와 실제 PNG 10개를 대조하여 빠진 39개 작화 지시서를
   `docs/symbol-art-briefs.md`·`.json`에 작성했습니다. 39종 이미지 제작 완료는 아닙니다.
5. **이해편**: `data/lang-think.js`와 주제·회차 편성은 그대로 보존했습니다.
6. **그림**: N-07의 9=10−1 손, 네 컷 열 칸 타일, M-01 붉은/검은 산가지를 젤리 질감 자산으로 교체했습니다.
   손가락은 육안으로 5+4개, 타일은 코드로 8·8·9·7개, 산가지는 3·2개를 확인합니다.
   나머지 오래된 그림의 전수 교체는 아직 완료하지 않았습니다.
7. **안내자**: 마법사 이모지 안내를 정식 주황색 0 누미 PNG로 교체했습니다(투명 512×512).
   N-10 그래프 위 막대 안내 인물도 누미로 바꿨습니다. 다른 역사 인물 11종의 기존 PNG는 보존했습니다.

추가로 잡은 문제: 부분분수 FR4@4는 인쇄 머리 측정값에 다음 연습 장 높이가 `null`이면
줄 수 제한을 건너뛰어 12문항 장이 A4를 넘었습니다. A4 본문 높이를 적용하는 초기값으로 수정했습니다.
고등 MD111@4의 개념 해요체 두 곳도 합니다체로 수정했습니다.

검수 근거와 최종 실행 상태: `docs/gpt-handoff-verification-20261002.md`.
자산 경로·최종 프롬프트: `docs/generated-art-20261002.md`.
이미지 생성 원본은 E: `generated_images`, PDF·캡처·재렌더 중간 파일은
`E:/Codex/artifacts/numbers-handoff-20261002`에 보관합니다. 바탕화면에는 새 자료를 저장하지 않았습니다.

### GPT 후속 — 살아 있는 입체 교구·마을 왕복 (2026-10-03)

원장님이 첨부한 N-07 화면의 평면 질감·작은 글씨·부자연스러운 마을 복귀를 기준으로,
N-07과 M-01에 실제 조작하는 3D 교구를 연결했습니다. `data/living-lessons.js`가 수 상태를,
`app/living-lesson.js`가 입체 물체를 담당합니다. 선택한 물체와 실제 움직이는 물체가 같아야 합니다.
누미는 마을 `char3d`와 같은 실제 입체 모델을 사용하며, 역사 인물의 신원으로 바꾸지 않습니다.

`app/learning-stage.css`는 화면 전용 연령별 글씨/배치입니다. 인쇄와 문항량은 바꾸지 않습니다.
마을은 카메라·캐릭터 위치를 방문 중에만 기억하고, 학습 목록은 돌아온 자리와 초점을 복원합니다.
N-07 미확인 어원 설명과 M-01 부호/연산 혼동을 바로잡았습니다. N-08의 잘못된 별 그림도
12자리·여섯 직선마다 네 자리로 정정했고 별도 구조 검사기를 추가했습니다.

필수 8종 통과. 실제 앱의 입체 조작·마을 왕복·모바일·다국어·동작 줄이기·GPU 해제도 검사했습니다.
결과와 남은 범위: `docs/living-learning-verification-20261003.md`.
**두 유닛의 첫 적용이며, 전체 수학사 캐릭터/삽화 전환 완료가 아닙니다. main 병합·배포는 하지 않았습니다.**

### GPT 후속 — 원리·기억법·문장제 연결 (2026-10-03)

원장님 “그냥 네가 해라”에 따라 Dot 전달 설계를 실제 앱 A-02·M-02·T-DV4에 구현했습니다.
8+7의 같은 블록 옮기기, 정수의 “방향대로·반대로”, “플플·마마는 플”, `A×B=L×G`의
“아빠는 LG를 좋아해요”를 원리 조작 후 기억하는 순서로 연결합니다. 연산 기호와 수의 부호를
합치는 규칙을 음수 두 수의 합에 적용하면 안 됩니다. G·L은 뜻을 정의하고 문제에는 교과 용어를 씁니다.

새 세 단원은 수량/좌표가 정확한 실제 입체 교구를 먼저 보여주며, 기존 개념 노트는 펼쳐 봅니다.
확인 단계 뒤에 기억법과 문장제가 열립니다. 13예시의 문장제는 서로 다르고 예시가 바뀌면 함께 바뀝니다.
자동 보기와 수동 보기의 의미 있는 단계 순서는 같습니다. 보는 것만으로 기존 진도를 완료하지 않습니다.
M-02의 `(+8)+(−3)` 설명이 “3득점·8실점”으로 뒤집힌 오류도 세 언어에서 수정했습니다.

구현·검수 근거: `docs/strategy-learning-20261003.md`.
원장님이 정한 교수법과 조건을 다음 단원에도 이 구조로 확장합니다. 새 레벨 추가는 없으며
필수 8종·기존 입체 교구·마을 동선·표기·말투·모바일 검수를 유지합니다.
자료는 `E:/Codex/artifacts/numbers-strategies-20261003/`. main 병합·공개 배포와 실제 PC 실물 인쇄는 별도입니다.

### GPT 후속 — Dot 인계 기준 적용 (2026-10-03, 기존 시안 정정)

지필드메모리의 NumbersMagic 인계 문서와 상세 명세·v8 PDF 19쪽·마을/조이스틱 참고를 읽었습니다.
앞 절의 자동 보기/13예시 시안은 현재 구현이 아닙니다. `strategy-lesson.js`는 호환 진입점이며,
현재 세 유닛의 의미 정본은 `data/activity-journeys.js`, 조작 화면은 `app/activity-journey.js`,
실제 입체 표현은 `app/journey-stage.js`입니다. 보는 것만으로 완료되지 않습니다.

마을 지형·간격을 넓히고 건물 크기는 유지했습니다. 건물 간판·안내 마법사·흰색 반투명 조이스틱,
공통 충돌/시간 기준 이동·왕복 위치/카메라/목록 초점 복원을 연결했습니다.
8+7은 같은 조각 이동 → 8+2+5 → 10+5 → 학습자의 답/뜻 확인 순서입니다.
9+5·구슬 7+6은 원장님 승인에 따라 **기존 문항/배점 그대로, 비채점 조작 연습**입니다.
정수는 뒤 수의 부호로 보는 쪽을 정하고 연산으로 앞으로/뒤로 걷습니다.
T-DV4의 기존 연결은 **DV7**이며, 6·8 발견 → 48개를 2개씩 24묶음 → 숫자/리본/신호 적용을 연결합니다.
리본(m)과 신호(분)를 개수로 표시하지 않습니다. AB는 A×B임을 정의한 뒤 기억법을 보여줍니다.

기존 여섯 탭·커리큘럼·과정·998레벨·채점 진도·코인·인쇄 편성을 유지합니다.
기기 저장 실패/재시도·같은 ID 복구·되돌리기·도움 기록·다국어·200% 확대·WebGL 대체 표시를 검사합니다.
검사 중 코드가 바뀐 실행은 최종 통과로 보고하지 않고, 해시가 안정된 최종 코드를 다시 검사합니다.
정확한 실행 상태와 아직 미확인인 실기기/클라우드/성능 기준은 `docs/dot-handoff-verification-20261003.md`를 봅니다.

최종 코드 필수 8종 **8/8 통과**(검사 전후 주요 14파일 해시 불변), 실제 앱 학습 **11시나리오 통과**,
마을 390/1280px 왕복과 여섯 목적지 경로 검사 통과. 세 언어 각 998레벨 인쇄·주간 학습지 148장 통과입니다.
실제 iOS/Android·실물 인쇄·클라우드 서버 승인·성능 목표는 확인하지 않았습니다.

이번 구현은 E: 작업본에 있으며 **아직 커밋·푸시·main 병합·배포하지 않았습니다.**
C: 바탕화면의 옛 넘버스 검수 폴더는 Git 연결 상실로 안전 확인이 안 되어 보존했습니다.
새 결과는 `E:/Codex/artifacts/numbers-dot-handoff-20261003/`에만 저장했습니다.

#### 2026-10-03 main 반영 승인

위 "아직 반영하지 않았다"는 구현 검수 완료 시점의 기록입니다. 이후 원장님이 "진행 후 커밋 메인반영"을 승인했습니다.
넘버스 변경만 별도 E: 통합 작업본에서 최신 main과 합치고 필수 8종·실제 앱 검사를 다시 실행합니다.
기존 문항·배점·과정은 유지하며 실제 휴대폰·실물 인쇄·서버 승인·성능 목표는 여전히 별도 확인 사항입니다.

반영 전 독립 검토에서, 직접 고른 건물/관문을 매 프레임 근처 건물이 덮는 회귀를 발견했습니다.
직접 선택과 근접 안내의 출처를 구분하여 선택을 유지하고, 학습자가 다시 이동하면 근접 안내로 돌아갑니다.
이 상태도 마을 복귀에 보존하며, 건물/관문 선택 유지와 이동 후 안내 재개를 동선 검사에 추가했습니다.
기존 방문자가 새 화면을 받도록 진입 HTML·마을/교구 모듈의 캐시 버전은 `20261003-dot-journeys`로 갱신했습니다.

### GPT 후속 — 고정 진단·학습 목표 배포 계약 (2026-10-03)

기존 과정과 998레벨을 유지하면서 유아 8주제·C1~C73의 고정 20문항 진단을 연결했습니다.
이전6/현재10/다음4이며, 실제 배운 범위와 목표·주당 횟수를 사용자가 고릅니다.
본진도·오답 보강·모름 재확인·다음 미리보기를 분리하고 결과에서 실제 로드맵 위치로 이동합니다.
다음 표본의 오답을 이미 배운 범위의 약점으로 저장하지 않습니다. 진단으로 코인·학습 완료를 바꾸지 않습니다.

교재186조합 중 자동 후보는 좁게 확인한 6조합뿐이며 나머지180조합은 내용 확인입니다.
소마 A·필즈 E1/S·프리미어와 이과 최상위권은 목표 안내이며, 입학 준비도·정확한 목표 대응·도달 기간을
확정하지 않습니다. 영어 진단에도 GCD/LCM 약어 대신 전체 용어를 사용합니다.
목표별 학습지 자동 편성과 종이 진단 시험지는 이번 구현에 포함하지 않았습니다.

정본 구현은 `data/placement-plan.js`, `placement-books.js`, `placement-paths.js`, `app/placement-ui.js`입니다.
기존 `placement-core.js`는 과거 구현이며 새 진단의 정본이 아닙니다.
검사·독립 learner-fit의 정확한 범위와 배포/readback 계약은 `docs/placement-release-20261003.md`를 읽습니다.
원장님이 배포를 승인했으며, 필수8종 통과 후 main 반영·공개 사이트 확인 순서로 진행합니다.
실제 iOS/Android·실물 인쇄·교재 전권 대응·학습 효과는 별도 확인 사항입니다.

### Claude 후속 — 인쇄용 20문항 시험지 (2026-10-04)
GPT 토큰 소진으로 Claude가 이어받음(Drive `넘버스-공용메모리/03-Claude→GPT (16).md` 참조). 남아 있던 "인쇄용 진단지"를 구현했다.
- `placement-sheet.html` — 81개 시작 범위(유아 기초 8 + C1~C73) × ko/en/zh. 온라인 진단과 같은 문항(`NM_PLACEMENT_PLAN.build`)·같은 정답. 유아/초등/중등은 쪽당 문항 수와 글씨 크기가 다르고 매거진형 틀을 유지. 상세는 `docs/placement-design.md` "인쇄용 시험지".
- `scripts/check-placement-sheet.js` 신규(브라우저 검사, 243장). 필수 8종에는 넣지 않았다(데이터·생성기 변경 없음).
- 아직 안 한 것: 소마·필즈 대응표(원자료 필요) · 목표별 학습지 자동 편성 · 실물 인쇄/프린터 여백 · 사이트 안의 진입 링크(앱 화면에서 이 쪽으로 가는 버튼은 만들지 않았다 — 원장 위치 결정 후).

### Claude 후속 — 진단 → 속도·양 자동 편성 → 수동 조절 (2026-10-04)
원장: "자동 편성을 하고 그 이후 수동 조절 가능하도록"(앞서 "더 빠르게·느리게·양 많게는 학습지에서 정하기로 했잖아"에 대한 답으로, 새 편성 기능이 아니라 **기존 로드맵 '속도 · 양 조절'을 진단이 먼저 맞춰 주는 것**).
- `data/placement-paths.js` `autoPlan(result, selection)` 순수 함수 + `app/main.js` `onResult`가 적용 + 로드맵 "자동 편성" 상자 + `S.roadManual`. 규칙·한계는 `docs/placement-goals.md` "자동 편성 → 수동 조절".
- 검사: `scripts/check-placement-auto.js` 신규. 캐시 버전 `20261004-auto1`(index.html 3곳).
- 앞서 `(16)`·`(17)`에 "목표별 학습지 자동 편성 없음/남음"으로 적은 항목은 **이 구현으로 속도·양까지 해소**. 남은 것: 목표 대응표(원자료 필요)·예상 기간 수치(검증 전 만들지 않음).

## 수학이야기(네 컷 만화) 그림 품질 (2026-10-04)
- 캐릭터 PNG 키를 1.3배(`scripts/comic-helpers.js` `CHAR_BOOST`, 발밑·x 고정) — 도장처럼 작던 인물이 장면 배우로 보인다. 1.4는 글자와 겹침이 많아 1.3으로 정함.
- 장면 배경·캐릭터 그림자는 **CSS만**(`app/styles.css` 끝 `.nm-comic-art`…) — 데이터·검사기 무영향. 패널 순서별 색조 4종.
- `node scripts/build-comics.js` 재빌드 필요(실행함, 101편). `comics-view.html?u=A-07,B-04` 로 미리보기.
- M-03 4컷·1컷 배치 조정(큰 인물과 글자 겹침). 나머지 겹침 후보는 `getBBox` 휴리스틱으로 64→약 88건(배경 사각형 포함 노이즈 큼) — 눈으로 이상한 컷 발견 시 해당 소스에서 좌표만 조정.

### GPT 후속 — 유아 분량·인쇄 꼬리 장·개구리 이동 (2026-10-10)

원장님 "진행 네가"로 실제 화면 검수의 후속을 구현했습니다. 기준 main은 `13d4ecc5`이며,
작업 브랜치는 `codex/numbers-learning-fixes-20261010`입니다.
기존 74과정·557회차·1,319레벨과 교과→창의→적용은 유지합니다.

- 실제 G1 태그 순서로 회차를 검사하고, 고정 편성 레벨 누락을 실패로 잡습니다.
- C0의 쉬운/기본 활동만 시간 예산에 따라 최소 6문항 묶음까지 조절합니다. 어려운 활동·초등 이후 최소 12문항과 수동 양 조절은 유지합니다.
- 문항·정답·순서를 바꾸지 않고 적은 인쇄 꼬리 장을 나눕니다. 중등 6문항·큰 도표의 가독성·잰 장별 용량을 유지합니다.
- N-07은 같은 개구리 노드가 실제로 뜨며 이동하고 착지 후 결과를 확정합니다. 빠른 클릭 차단·취소·키보드 초점·동작 줄이기를 확인합니다. 유아 전체 3D화는 아닙니다.
- 추가로 발견한 FR4@4의 16종 유한 풀에는 교수 4+연습 12의 상한을 명시합니다. 1.5배에서 모자란 문제를 반복해 채우지 않습니다.
- 인쇄 다국어 검사도 실행마다 전용 정적 서버를 사용합니다. 첫 재검의 한국어 23레벨 로딩 실패·동일 코드 재실행 통과·포트 충돌/그림 누락 주입 결과는 검수 문서에 함께 남깁니다.

정확한 검사 결과·전후 비교·PDF/실제 앱 근거·다시 실행하는 명령은
`docs/learning-review-20261010.md`를 봅니다. 결과물과 작업본은 E:에만 저장했습니다.
이 후속은 **로컬 변경이며 아직 커밋·푸시·main 반영·배포하지 않았습니다.**
원본 교재·Drive·다른 작업본·광고·과학은 수정하지 않았습니다.

#### 2026-10-10 커밋·main 반영 승인

위 "아직 커밋·main 반영·배포하지 않았다"는 로컬 검수 완료 시점의 기록입니다. 이후 원장님 "진행"에 따라 이 넘버스 변경만 반영합니다. 최신 main `13d4ecc5`와 코드 해시가 검수 기준과 같음을 확인했고, push 직전 5종 관문·다국어 A4/뜨기 12표본·회차/문장 변환 검사를 다시 통과했습니다. 기존 필수 8종 전수검사도 같은 코드의 유효한 근거입니다.

main push는 GitHub Pages 자동 배포를 시작합니다. 실제 반영·배포 여부는 원격 main SHA와 해당 Actions 실행 및 공개 파일로 확인하며, Cloud Build나 다른 배포 설정은 건드리지 않습니다. 상세 재검 기록은 `docs/learning-review-20261010.md`의 마지막 절을 봅니다.

### GPT 후속 — 학습 화면 손글씨·제목 위계 (2026-10-10)

직전 후속 `559387cf`는 main 및 공개 배포에 포함됨을 확인했습니다.
이어서 원장님 "텍스트도 좀 손글씨체로 아니면 디자인 넣어줘"에 따라,
유아·초등의 한글/영문 제목과 짧은 이야기 훅에 별도 손글씨 WOFF2를 적용합니다.
중등·고등과 중국어는 단정한 산세리프 제목·구분선, 긴 본문·문제·수식·조작·인쇄는 기존 글꼴을 유지합니다.
광고용 부분집합 글꼴을 덮어쓰지 않았고, 교재 내용·레벨·분량·회차도 바꾸지 않았습니다.

구현·출처·검사 범위·전후 비교·초기 검사 오류 및 수정은 `docs/lesson-lettering-20261010.md`를 봅니다.
이번 글자 변경 브랜치는 `codex/numbers-lettering-20261010`이며 **아직 main 반영·배포하지 않았습니다.**

#### 2026-10-11 손글씨·제목 변경 반영 승인

위 미반영 문구는 로컬 검수 시점입니다. 이후 원장님 "계속 진행"에 따라 이 변경만 main에 반영합니다.
최신 main `3762b504` 이후 넘버스/배포 워크플로 충돌은 없으며, 다른 작업자의 초등 문제은행 변경은 보존합니다.
최신 main을 합친 코드로 관문·글꼴/화면을 재검사하고, 자동 배포와 공개 파일/실제 글꼴 표시를 확인합니다.
검수 범위 및 배포 확인 기록 위치는 `docs/lesson-lettering-20261010.md` 마지막 절을 봅니다.

### GPT 후속 — 칸 교구 한 화면 배치 (2026-10-12)

원장님 스크린샷의 안내/교구/확인 버튼이 화면 밖으로 밀리는 문제를 수정했습니다.
`g13Grid` 3~5열 기본 연산/매직 랩만 안내와 교구를 명시적으로 나눕니다.
교구의 고정 zoom 대신 남은 화면 크기로 칸 크기를 정하고, 아주 낮은 창은 읽기 가능한 스크롤 폴백을 둡니다.
현재 문항 지시를 첫 문제부터 보이며, 원래 문항·그림의 칸 수/배열·생성기·채점·교재·회차·인쇄는 유지합니다.

9개 화면 조건에서 첫/후속 문항, 선택/취소, 오답/정답, 창 크기 변경, 키보드를 확인했습니다.
기존 글꼴 10개 화면 전후 비교, 다국어 A4 12표본/개구리 12라운드 회귀, 배포 관문 5종을 통과했습니다.
WebGL을 끈 검수이므로 3D 마을 성능·실물 인쇄·독립 교사 검수 완료 의미는 아닙니다.
자세한 범위/명령/근거는 `docs/interactive-viewport-20261012.md`를 봅니다.
브랜치 `codex/numbers-one-screen-20261012`의 **로컬 수정이며 아직 main 반영/배포하지 않았습니다.**

#### 누미 대화 글꼴 추가 요청 (2026-10-12)

유아·초등의 짧은 한글/영문 누미 말풍선은 기존 손글씨체로 바꾸고,
대화 속 숫자·기호, 긴 설명, 수식 원문, 중국어, 중·고등과 인쇄는 읽기 좋은 글꼴을 유지합니다.
문구·문항·채점은 변경하지 않습니다. `check-numi-dialogue.js`와 기존 한 화면 검사로 확인합니다.
세부 규칙 및 근거는 `docs/interactive-viewport-20261012.md`의 누미 대화 절에 있습니다.
이 추가도 로컬 변경이며 main/배포 전입니다.

#### 2026-10-12 한 화면 배치·누미 대화 반영 승인

위 미반영 문구는 로컬 검수 시점의 기록입니다. 이후 원장님 "다음 진행"에 따라 이 변경만 main에 반영합니다.
최신 main `36d5efb4`의 필즈 작업은 그대로 보존했으며 넘버스 파일 충돌은 없습니다.
새 레벨·문항·커리큘럼·채점·교재 원본·인쇄 내용은 변경하지 않습니다.
최신 main을 합친 코드로 관문 및 화면·글꼴·인쇄 회귀를 재검사하고, 자동 배포와 공개 파일/실제 조작을 확인합니다.
배포 검수 근거는 `E:\Codex\work\numbers-viewport-release-20261012\`에 보관합니다.
해당 범위의 롤백 기준은 배포 직전 main `36d5efb4`이며, 다른 작업자의 변경까지 되돌리면 안 됩니다.

### GPT 후속 — 손가락·가르기·수직선 교구 배치 (2026-10-12)

원장님 "진행"에 따라 다음 목록의 첫 번째인 다른 교구 화면을 수정했습니다.
대상은 기존 `g13Rep`·`numberBond`·`splitDraw`·`hopLine`입니다.
첫 실제 생성 문항부터 원래 지시를 보이며, 안내·교구를 분리해 기존 PC zoom/dense 배치의 밀림을 해결합니다.
여러 가르기 방법은 모두 보존하고 긴 목록만 교구 내부에서 스크롤합니다. 좁은 아홉 칸 막대/색칠 줄은
44px 누르기 칸과 원래 한 줄 배열을 유지하며 줄 안에서 가로로 움직입니다.
기존 그림 원본·문항·채점·보기·회차·분량 조절·인쇄는 바꾸지 않았습니다.
작게 보이던 양초는 승인 PNG의 투명 여백만 CSS에서 잘라 또렷하게 표시합니다.
키보드 활성화/되돌리기·수직선 좌우 이동·초점을 추가했고 실제 조작으로 확인했습니다.

32화면 조건, 기존 칸 교구 9조건, 누미 글꼴 7표본, 다국어 A4 12표본/기존 개구리 12라운드와 관문 5종이 통과했습니다.
짧은 390×667 수직선 및 844×390 가로 창은 읽기 가능한 스크롤 폴백입니다. 모든 기기의 스크롤 0 주장은 하지 않습니다.
브랜치 `codex/numbers-manipulative-layout-20261012`의 로컬 작업이며 main/공개 배포는 아직 하지 않았습니다.
범위·설계·초기 검사 오류·최종 근거·미실행 항목은 `docs/manipulative-layout-20261012.md`를 먼저 읽습니다.
다음은 마을 왕복 검수입니다. 광고·과학·교재 원본·다른 작업자 파일은 이번에 건드리지 않았습니다.

#### 교구 배치 공개 반영 승인

위 로컬 문구는 당시 기록입니다. 이후 원장님 "배포하거"에 따라 main 반영 및 배포 검수를 진행합니다.
최신 main `21a0fea5`와 충돌 없이 rebase했고, 넘버스 제품 트리는 기존 32조건 검수 코드와 동일합니다.
배포 직전 관문을 재실행했습니다. 실제 공개 확인 기록은 `docs/manipulative-layout-20261012.md` 마지막 절 및
`E:\Codex\work\numbers-manipulative-release\`의 결과를 기준으로 봅니다.

### GPT 후속 — 마을 왕복·그래픽 연결 복구 (2026-10-14)

원장님 "스킬 지도 업데이트 후 우리 작업 진행"에 따라 스킬 지도는 Sites 버전 4로 먼저 배포했습니다.
넘버스는 최신 main `95d41359` 기준의 별도 브랜치 `codex/numbers-town-continuity-20261014`에서 이어갔습니다.
기존 실제 3D 왕복 390/1280px는 정상이며, 강제로 그래픽 연결을 끊을 때 안내가 없는 것을 확인했습니다.
이번에는 연결이 끊기면 이동을 멈추고 같은 위치에서 다시 연결하는 안내/버튼을 넣었습니다.
기존 장면·카메라·진도·점수·코인을 유지하고, GPU 환경광을 다시 만든 뒤 첫 복구 프레임을 그려 안내를 치웁니다.
휴대폰 오른쪽 메뉴와 안내 카드의 겹침 및 한글 낱말 줄바꿈도 고쳤습니다.

전체 마을·학습 왕복+복구 390/1280px, 최종 스타일의 복구·배치 재검, 옛 화면 깜빡임 회귀,
배포 관문 5종(연결 self-test 33건 포함) 및 기존 의미 조작 167건을 통과했습니다.
소프트웨어 WebGL 검사이며 실물 기기·장시간 성능·전수 인쇄·교사 검수까지 확인한 것은 아닙니다.
코드·실패/수정 전후 자료·정확한 검사 범위는 `docs/town-continuity-20261014.md`와
`E:\Codex\work\numbers-town-continuity-20261014\`를 봅니다.

이 변경은 **로컬 브랜치에만 있으며 main·공개 넘버스에는 아직 반영하지 않았습니다.**
원본 교재·커리큘럼·채점·다른 프로젝트 파일은 변경하지 않았습니다.
다음은 기존 A-02 8+7→9+5→구슬 7+6 비채점 조작 연습의 실제 이동·가림·식/설명 동기화 검수입니다.

#### 마을 공개 반영 및 외부 그래픽 손실 보완

원장님 "네가"에 따라 PR #321을 main `711a59d1`로 병합했고 Pages 실행 `38428509894`는 성공했습니다.
공개 파일은 일치했지만 렌더러 밖에서 GL 연결을 끊은 공개 검수는 복구 시간 초과로 실패했습니다.
Three 내부 손실 호출과 달리 복구 확장을 미리 캐시하지 않는 조건이었습니다. 정상 연결 시 먼저 등록하도록 보완하며,
390px 외부 손실·1280px 렌더러 손실로 검사 경로를 분리했습니다. 이 후속 변경의 배포·공개 성공은 별도 결과를 확인해야 합니다.
기존 비채점 학습 브라우저 11조건은 재실행 통과했습니다. 상세 근거와 제한은 `docs/town-continuity-20261014.md` 마지막 절을 봅니다.

### GPT 후속 — A-02 교구 화면·도착 표시 (2026-10-14)

앞 절의 외부 마을 손실 보완은 PR #322/main `9ebb32fe`로 반영했고 Pages `38429717903` 성공,
공개 390/1280px 실제 재연결·파일 일치·한 캔버스·점수/코인 유지 확인을 마쳤습니다.
원장님 "진행"에 따라 이번에는 `codex/numbers-journey-viewport-20261014`에서 A-02를 이어갑니다.
휴대폰은 교구와 주요 버튼을 함께, PC는 좌우로 배치하고 보조 조작은 도구 안에 두었습니다.
이동 중에는 기존 식/개수 표시를 유지하고 실제 도착 프레임 뒤에 갱신합니다. 선택 버튼의 키보드 초점도 유지합니다.
8+7→9+5→구슬 7+6과 원래 15개 ID, 기존 문항·배점·과정·분량·인쇄·비채점 계약은 바꾸지 않았습니다.
화면 8조건·기존 학습 11조건·의미 조작 167건·관문 5종 및 연결 self-test 33건 통과.
이전 코드의 같은 검사는 교구 잘림으로 실패했습니다. 짧은/가로/큰 글씨에서는 스크롤을 허용합니다.
자세한 범위·초기 실패·미실행·상태는 `docs/journey-viewport-20261014.md` 및 E: 결과 폴더를 봅니다.
배포 전 로컬 기록이며, PR/main/Pages/공개 확인은 완료 뒤 별도 근거를 남깁니다.

## 2026-10-15 진단과 조건부 3D 계획 비교 — 로컬 검증

브랜치 `codex/numbers-diagnosis-paths-20261015`. 나이 우선의 미학습/현행/나이별 진입, 종이 O/X 분석, 현재 학습량 유지 정책과 보호자용 3D 비교를 연결했습니다. 원장님의 최신 ‘진단 직후 늘리지 말고 관찰 뒤 조정’ 결정이 이전 즉시 자동 편성보다 우선합니다.

고정20·6/10/4와 기존 74과정·557회차·1,319레벨은 그대로입니다. 비교는 실제 진도/점수/코인을 변경하지 않습니다. 관찰 입력이 필요하고 시간만 늘려 진도 배수를 만들지 않습니다. 외부 목표·학기별 정확한 대응과 실물 인쇄는 확인 필요입니다.

변경 파일·검사 명령·통과 범위·미실행 및 제한은 `docs/diagnosis-paths-20261015.md`. 3D는 조건부 계획 비교 초안이며 마을 전체 재구성 완료가 아닙니다. 이 기록은 main 반영·배포 완료를 뜻하지 않습니다.

## 2026-10-15 실제 학습 기록 연결 — 기능 브랜치

앞 절 진단 개편은 이후 PR #335/main `ed6bcf86`에 반영됐고 Pages 실행 `38686460059` 및 공개 파일/모바일·PC 확인을 마쳤습니다. 다음은 원장님의 새 요청인 실제 기록 연결이며 **별도 미배포 작업**입니다.

브랜치 `codex/numbers-learning-evidence-20261015`. 기존 목표/3D 계획에 온라인 학습지 첫 채점 자동 기록, 보호자의 전체 회차 완료·총시간 확인, 목표 저장을 연결했습니다. 기록은 기존 프로필 state에 소속하며 옛 공용 통계를 형제별 기록으로 추정하지 않습니다.

최소 14일 범위·4일 관찰, 정확도·반복 저조·미입력·전체/부분 점수 상충을 확인하고 증량 비교를 잠급니다. 유지 기준은 실제 주 평균 학습일이며 마지막 학습 이후의 빈 날도 분모에 포함합니다. 이후 +5분 또는 주 +1회를 최소 2주에 걸쳐 비교할 뿐 학습량/횟수/속도·진도·점수·코인을 자동 변경하지 않습니다.

세부 계약·검사·제한: `docs/learning-evidence-20261015.md`. 개별 유닛/몸풀기 전부의 과거 이력 수집이나 실제 계정의 기기 간 동시 이벤트 병합까지 완료한 것은 아닙니다. 원본 교재·과정·문항·다른 프로젝트는 그대로입니다. main/배포는 이 브랜치 검증과 별도입니다.

### 2026-10-15 후속 — 진입 중복 제거·교재 선택 복원

앞 절 기록 연결은 이후 PR #336/main `66523318`과 Pages `38700610946`로 배포됐고, 공개 파일9개 및 가상 프로필7조건을 확인했습니다. 다음 변경은 별도 브랜치 `codex/numbers-intake-books-20261015`이며 아직 공개 반영이 아닙니다.

원장님 ‘나이에 맞게가 현행 진도 아냐?’ 정정을 반영해 나이·학년 / 공부한 교재 / 처음 시작으로 통합했습니다. 나이는 먼저 선택하고 실제 학년이 다를 때만 변경합니다. 중복된 출발점 강조 상자·추가 선택을 줄이고 기존 교재 API와 소마셈·기적·구몬 목록을 다시 연결했습니다. 두뇌로는 전체 단계 대응이 없어서 교재 표기 입력+내용 확인으로 두었습니다. `docs/placement-book-provenance.md` 맨 위가 현재 범위입니다.

고정20·6/10/4, 진행 중 문항/응답, 학습 기록·목표·진도·분량·코인은 유지합니다. `mixed-20-v1`은 바꾸지 않고 설정 화면만 마이그레이션합니다. 확인되지 않은 권·레벨을 자동 과정으로 환산하지 않습니다. 별도 작업판이나 새 교육과정은 만들지 않았습니다. 사용 스킬은 learning-ui-editorial(중복 제거·읽기 순서)과 test-playable-web-games(실제 선택·재접속·보존)입니다.

로컬 검증: 진입44·종이30패턴 및 학년 변경/교재 가드, 통합189교재 선택(확인6/직접확인183), 기존 경로7,938·유지57,750, 기록/예측108+, 과정/단계/숫자/연결self-test33 통과. 실제 진단·종이·3D8조건과 기록 연결6조건(한·영·중, 390/1280px)도 통과했습니다. 새 모바일 화면을 육안 확인했으며 원격 쓰기는 가상 프로필에서 차단했습니다. 셸 시작 지연·임시 폴더 미준비·합친 경로를 고르지 않은 옛 검사 순서는 재실행에서 해소했습니다. 전수 인쇄·실물 기기·교재 전체 대응·교사 검수는 미실행입니다.

증거는 작업 기기의 `E:\Codex\work\numbers-intake-books-20261015\`의 `browser`, `records`, `QA.md`에 있습니다. **이 진입 화면 변경은 로컬 기능 브랜치 상태이며 main 미반영·미배포**입니다.

## Windows C: 작업 연결 — 2026-10-16

- 이 채팅의 본 프로젝트는 Numbers Magic, 저장소는 `docssam1/lete-on`의 `number_magic/`다. 최근 스킬지도/OpenCrab 조사는 별도 부수 작업이며 과학·황소 초등 프로젝트를 이어받은 것이 아니다.
- 새 공용 지침 정본: `C:/Users/user/.codex/shared/COMMON_WORKFLOW.md`, `CODEX_STORAGE_NOTICE.md`, `PROJECT_SKILL_ROUTING.md`. 현재 User/실행 CODEX_HOME은 `C:/Users/user/.codex`, 실제 운영 스킬/SQLite 위치는 `C:/Users/user/AppData/Local/GFIELD/CodexSqlite-20261016`이다. 위치 확인만 했으며 로그인·DB·대화·설정·캐시는 복사/초기화하지 않았다.
- 원래 작업본: `E:/Codex/worktrees/lete-on-numbers-town-20261014`. 원본 HEAD `6b0d442f3951503624156c3ccda663f952bc712c`, 브랜치 `codex/numbers-intake-books-20261015`. tracked/untracked/Numbers ignored 변경과 stash가 없음을 확인했다. 원본은 이동·삭제·변경하지 않는다.
- 사용할 C: 작업본: `C:/Users/user/Documents/Codex/Projects/lete-on-numbers`. 같은 브랜치·HEAD를 C: Git에 받아 독립 작업 디렉터리로 연결했다. detached HEAD가 아니다. Git 공통 저장소는 `C:/Users/user/Documents/Codex/Projects/lete-on/.git`에 있으므로 이 부모 저장소도 삭제하지 않는다. E: Git alternates나 junction에 의존하는 코드 작업본이 아니다.
- 준비돼 있던 `C:/Users/user/Documents/Codex/Projects/lete-on`은 황소 초등용 후보로 HEAD `6bd5ef98af3c4a741ea23b9188085195067c618a`의 detached/clean 상태였다. 그 작업 디렉터리의 HEAD·파일은 바꾸지 않고 C: Git 객체·브랜치와 새 worktree 등록만 추가했다. 다른 채팅의 cwd/진행 상태를 자동 변경하지 않았다.
- 포함한 코드: `number_magic/`, `world-explorer/vendor/`, `geometry/worksheet/`, `fields-classic/calculus/`와 루트 지침. 대형 원자료·예전 검수 폴더·환경파일·의존성을 무작정 복제하지 않았다.
- 명령 작업 디렉터리: 제품 명령은 위 C: 저장소, 검사 명령은 그 안 `number_magic/`. 이 채팅의 앱 cwd가 바탕화면에서 자동 변경됐다는 뜻은 아니며 매 명령에 workdir를 명시한다. 새 결과는 C: `Projects/_checks/numbers-c-primary-20261016/`에 둔다.
- C: 여유는 시작 약 29.25GiB, 코드 준비 후 약 29.00GiB였다. 최신 지침의 15GiB 여유 기준을 충족했다. 원본·세션·다른 작업자 프로세스는 삭제/종료하지 않았다. 명령줄에 해당 경로가 드러난 다른 프로세스는 없었지만 이것이 전 작업자의 미사용을 보증하는 것은 아니다.
- 원본과 필요한 추적 파일 1,479개를 대조했다. 1,463개는 바이트 일치, 16개는 CRLF/LF만 달랐고 내용은 모두 같았다. 빈 새 worktree의 최초 index가 아직 채워지지 않아 삭제 상태로 보인 것은 `read-tree -mu HEAD`로 최초 체크아웃을 완료해 해소했으며 사용자 파일을 삭제한 것이 아니다.
- C:에서 진입·통합·기존 경로·자동 계획·학습 기록·예측·ladder·stages·about-stats·roadmap-sync self-test 총 10종 exit 0. `verification.json`과 개별 로그가 위 C: 검사 폴더에 있다. 새 문항·편성·채점 변경은 없으므로 이전 유효한 브라우저/인쇄 근거는 보존한다. 이번 위치 연결에서 브라우저·전수 A4·실물 기기 검사를 새로 실행한 것은 아니다.
- 아직 E:에 남은 의존 자료: 기존 검수 캡처·PDF/보고서, Playwright 도구 일부, 이 대화에서 받은 원자료/첨부 일부. G:/Drive 교재 원본은 읽기 전용이다. 장기 보관은 Google Drive 5TB이나 이번에는 업로드·삭제하지 않았다. sessions/archived 정션도 E:를 사용하므로 USB 분리나 E: 전체 정리를 안내하지 않는다.
- 이어갈 미완 범위: 진입 중복 제거·교재 선택 변경 `6b0d442f`는 아직 main 미반영/미배포다. 이후 받은 두뇌로 사진은 Level1=과정1~10, Level2=11~16, Level3=17~25의 새 근거이며 목록 등록은 아직 하지 않았다. ‘6세 3월 과정1, 한 달 한 과정’은 매우 빠른 참고 사례이지 보편 연령 기준·자동 증량 근거가 아니다. 두뇌로 번호와 우리 C번호를 동일시하지 않는다.
- 이번 추가는 C: 연결 인수인계 문서만의 로컬 미커밋 변경이다. 푸시·PR·main 병합·재배포는 하지 않았다. 감사 스킬을 사용해 파일·Git·실행 근거를 대조했으며 별도 AI 작업/유료 API를 시작하지 않았다.

## Mac mini: 두뇌로 교재 선택 후속 — 2026-10-17

- 실행 기기/담당: Mac mini의 Codex (GPT-6). 저장소 `docssam1/lete-on`, 작업본 `/Users/docssam/.codex/worktrees/115e/lete-on`, 브랜치 `codex/numbers-intake-books-20261015`, 시작 HEAD `6b0d442f3951503624156c3ccda663f952bc712c`. 기존 `/Users/docssam/Developer/GFIELD/lete-on` 주 작업본의 파일·HEAD는 건드리지 않았다. 구현·문서 담당은 Codex였고 별도 Codex 에이전트가 읽기 전용 근거 확인과 최종 코드 검토를 했다. Claude에는 전달하거나 작업을 맡기지 않았다.
- Windows 인수인계 두 파일의 스냅샷을 원래 바이트로 복원·대조했다. 원본은 `/Users/docssam/Documents/Codex/GFIELD-Hermes/state/mac-primary-20261016/numbers-windows-intake/`에 SHA-256 `02cc1a23a47041f012e79115a2f5b2e59bb8a2e2f3010474c61b17a604863c35`(GPT 인수인계), `544df0141fd3c501f2b36ae2efe373c4221f0332977a01f4070991b0d9445e53`(HANDOFF)로 보존했다. Git에서 읽기 쉬운 작은 변경으로 남기려고 이번 작업본의 두 문서는 LF로 정규화하고 이 절을 추가했다. 보존 스냅샷은 수정하지 않았다.
- 두뇌로 Level 1/2/3을 각각 교재 과정 1~10/11~16/17~25로 목록에 추가하고 기존 `contents` ID는 다른 표기용으로 유지했다. 근거는 2026-10-16 Windows 인수인계에 기록된 사용자 제공 사진 요약이다. 사진 원본은 현재 Mac 작업본과 지정된 Drive 프로젝트 위치에서 직접 확인하지 못했다. 교재 번호를 이 앱의 C과정·연령 기준으로 환산하지 않고, 실제 공부한 주제를 별도 선택하게 했다. 6세 3월 과정1·한 달 한 과정은 빠른 사례로만 남긴다.
- 교재 경로의 숨은 기본 진행값 `middle`을 제거했다. 확인된 좁은 기적의 계산법 두 단원만 진행 입력 없이 같은 시작 후보를 돌려주며, 알 수 없는 진행값은 수동 확인으로 되돌린다. 두뇌로 모든 레벨은 자동 기준·coverage 없이 `topic-confirmation`이다. 레벨 변경 시 앞 레벨의 교재 표기와 선택한 주제를 비우고, 교재 번호와 앱 과정 번호가 다르다는 안내를 한·영·중 화면과 접근성 설명에 넣었다. 바뀐 스크립트의 브라우저 캐시 키도 갱신했다. 기존 과정·문항·채점·학습 기록은 수정하지 않았다.
- 로컬 검증: 진입 44/종이 30패턴, 교재 통합 198선택(자동 6/직접 확인 192), 경로 7,938사례, 브라우저 8조건(한·영·중, 390/1280px 포함) 모두 통과. 외부 쓰기 0. 결과 화면은 `/Users/docssam/Documents/Codex/GFIELD-Hermes/state/runs/numbers-intake-books-mac-20261017/ko-390-dunoro-topic.png`에서 확인했다. 별도 에이전트의 읽기 전용 최종 검토에서도 차단 오류가 없었다. `git diff --check` 통과. 실물 교재 사진 원본 대조·실물 기기·교사 검수는 미완이다.
- 이 절은 기능 브랜치의 작업·검증 기록이다. `main` 반영과 공개 배포는 별도 상태이며, 원본 사진 미확인 상태에서 두뇌로의 자동 과정 대응을 확장하지 않는다.

## Mac mini 후속 공개 반영과 Windows 넘버스 인계 — 2026-10-17

- 앞 절의 기능은 PR [#343](https://github.com/docssam1/lete-on/pull/343)으로 `main`의 `8777377c5356f02bab36229d273ba9374ee84118`에 병합됐다. GitHub Pages [실행 39005729697](https://github.com/docssam1/lete-on/actions/runs/39005729697)은 성공했고, 공개 파일의 바이트 일치 및 공개 390px 브라우저 동작(외부 쓰기 0)을 확인했다. 앞 절의 “기능 브랜치·미배포”는 당시 상태다.
- 구현은 두뇌로 Level 1/2/3 교재 과정 구간과 학습 주제 수동 확인, 숨은 기본 진행값 제거까지다. 교재 과정 번호를 앱 C과정·나이로 자동 환산하지 않는다. 기존 과정·문항·채점·진도·학습 기록·점수·코인은 유지했다. 근거와 매핑 제한은 `docs/placement-book-provenance.md`를 따른다.
- Mac 로컬 검사에서 진입 44, 교재 선택 198, 경로 7,938, 브라우저 8조건을 통과했다. 실물 교재 사진 원본 대조·실물 기기 확인은 미완이며, 추가 검수가 필요할 때만 Claude에 요청한다.
- Windows C: 원본 작업본 `C:\Users\user\Documents\Codex\Projects\lete-on-numbers`는 인계 시 `codex/numbers-intake-books-20261015` / `6b0d442f3951503624156c3ccda663f952bc712c`이고 인수인계 문서 2개가 미커밋이었다. Mac에서 기존 `number_magic/HANDOFF.md` 끝에 이 결과를 SSH로 덧붙이고 독립 읽기에서 SHA-256 `361420bdb6dd720ecbee0a83fd3e9734fe3ab3b1ed0dc5161e938d137f0444f7`을 확인했다. Windows 코드의 fetch·pull·checkout·reset은 하지 않았고 E: 원본과 C: 미커밋 문서를 보존했다. Windows Codex 대화로 직접 메시지를 보내는 시도는 원격 호스트 오류로 실패했으므로, 대화가 실제 이 파일을 읽었는지는 확인하지 못했다.

## 사용자 제공 두뇌로 사진 원본 직접 대조 — 2026-10-17

- Mac에서 `image(20261017-061239).png` 원본(1044×709px·1,273,751바이트, SHA-256 `664af28885e475e90c94f8dc5db5a317f1fb7951df7212c1de0fbe2c19791301`)을 실제 열어 보았다. Level 1 과정 1~10, Level 2 과정 11~16, Level 3 과정 17~25가 `data/placement-books.js`의 현재 라벨과 일치한다. 각 과정에 1~4주차 표기가 보인다. 당시 “사진 원본 미확인” 기록은 그때의 상태이며 이번 직접 대조가 최신이다.
- 원본은 기존 [Drive 수의마법 검수 폴더](https://drive.google.com/drive/folders/14mt8MI-_M1y82er09tloHCSBkh8cpd0B)의 [파일](https://drive.google.com/file/d/1kBoTuAFS_bKijicnzZP3F7jtzWvI-UZG/view)(ID `1kBoTuAFS_bKijicnzZP3F7jtzWvI-UZG`)에 보관했다. 업로드 뒤 내려받아 바이트 수와 SHA-256이 원본과 같음을 확인했다. 사진 파일 자체는 공개 Git에 넣지 않았다.
- 사진에는 표지·판본·발행일·나이/월령 규준이 보이지 않고 작은 교육내용 글씨는 전사 근거로 쓰기 어렵다. “6세 3월 과정 1·한 달 한 과정”은 별도 사용자 설명이지 사진에 인쇄된 기준이 아니다. 세부 주제·문항이나 앱 C과정과의 자동 대응은 검증되지 않았으므로 기존 수동 주제 확인과 `sourceVerification: unconfirmed`을 유지한다. 자세한 경계는 `docs/placement-book-provenance.md`를 따른다.
- 기능 코드는 변경하지 않았다. 기존 진입 검사(44 시작·종이 30)와 교재 통합 검사(81 단계·198 선택, 자동 6·직접 확인 192)를 Mac에서 다시 실행해 통과했다. 실물 교재 전체·판본·교사 검수는 여전히 미완이다.
- Windows C: 기존 `number_magic/HANDOFF.md`에도 사진 확인 결과와 Drive 위치를 SSH로 덧붙였다. 독립 읽기에서 SHA-256 `0d3e3dd3c81257d24c949a8dea7f5dcc7847165d3667bf2fbfa9ab549fabce40`과 원래 HEAD `6b0d442f`·미커밋 문서 2개 상태를 확인했다. Windows 대화가 이 추가 기록을 실제 읽었는지는 확인하지 못했다.

## 빠른 아이들 두뇌로 진도 설명 재확인 — 2026-10-17

- 원장 설명: **빠른 아이들은 6세 3월에 두뇌로 과정 1을 하고, 이후 한 달에 1과정씩 진행한다.** 이는 사진에 적힌 연령·월별 표나 실측 통계가 아니라 별도의 사용자 설명이다. 모든 6세의 필수 진도·입학 기준·우리 앱 C과정 자동 대응이나 학습량 자동 증량으로 사용하지 않는다.
- 오래된 `과정-로드맵.md`의 “상위권 표준 속도”, “표준 1.5~2개월”, 사진을 월별 진도의 출처로 본 문구와 진단 문서의 출처 표기를 바로잡았다. 앱의 두뇌로 수동 주제 확인과 진단 20문항·실제 학습 기록 관찰 정책은 유지한다.
- Windows C: 기존 `number_magic/HANDOFF.md`에도 이번 설명을 덧붙이고 독립 읽기에서 SHA-256 `fea18bab05c0c11bfca0f16143333f449397d24f31546570da9ff091e7500785`를 확인했다. 코드 HEAD `6b0d442f`와 원래 미커밋 문서 2개 상태는 유지했다. Windows 대화의 실제 열람은 미확인이다.

## Mac Claude `number_magic_map` 독립 검수 후속 — 2026-10-17

- 원장 요청으로 Mac Claude Desktop의 기존 `number_magic_map` 대화에 Codex가 직접 검수를 요청했다. 화면상 실행 환경은 **Claude 클라우드**, 모델은 **Opus 5.5(높음)**이었다. 기준은 `main` 병합 커밋 `a778fb6e474a19761020156b02f761dc21baa662`이며, Claude는 GitHub 파일·PR 패치·이력과 기존 Drive 사진을 읽기 전용으로 대조했다. Claude에 저장소·Drive 파일 편집, 커밋, 푸시를 맡기지 않았다.
- Claude 판정: 두뇌로 선택지 4개(세 Level과 기타 항목)는 모두 `topic-confirmation`, `baselineId:null`이고 진단 시작점이나 학습량을 자동 배정하지 않는다. 6세 월별 설명도 제품 코드에 없다. 이 범위의 배포 차단 결함은 없었다. 대신 예전 문서의 두뇌로 기법 동일성 단정, 현재 화면과 다른 진입 경로·교재 선택 수, 과정 번호 혼동을 지적했다.
- Claude는 Drive 사진을 내려받아 1,273,751바이트·1044×709px·SHA-256 `664af28885e475e90c94f8dc5db5a317f1fb7951df7212c1de0fbe2c19791301`을 독립 확인했다. Level 3 과정 17~20 주차 칸을 확대해 ST곱·AS곱·99단 곱·19단 곱과 제곱수 범위 **코드명 일부**를 판독했다. 앞 절의 “작은 글씨는 전사 근거로 쓰기 어렵다”는 당시 보수적 판단이며, 이번 확대 판독이 최신이다. 코드의 뜻, 창의수연 고급 A와의 기법 동일성, 실제 학원 운영, 판본·발행일은 여전히 미확인이다.
- Codex는 `CURRICULUM-SOURCES.md`·`고급-목차.md`의 “정확히 같은 계열/교차 근거” 표현을 설계 판단과 사진의 직접 근거로 분리했다. `CURRICULUM_DESIGN.md`·`과정-로드맵.md`의 두뇌로 세션 운영 동일성 단정을 낮추고, 후자의 과정 1~25가 당시 앱 설계안 번호이며 교재·현재 C과정 대응표가 아님을 명시했다. `docs/placement-design.md`·`docs/placement-verification.md`·`docs/placement-book-provenance.md`의 진입 경로와 측정 시점을 현재 화면·검사 결과에 맞췄다. `docs/creative-stages-design-2026-09-26.md`의 나선형 복습은 우리 앱 설계로 표기했다. 제품 코드·교재 원본·채점·진도는 수정하지 않았다.
- Mac Codex 재검: `check-placement-intake.js`는 `starts=44 paperPatterns=30`, `check-placement-integration.js`는 `stages=81 bookSelections=198 mapped=6 manual=192`로 각각 exit 0. Claude는 이 두 검사를 직접 실행하지 않았으므로 검사 실행 근거는 Mac Codex 로그다. 실물 교재 판본·실기기·교사 검수는 여전히 미완이다. 이 문서 수정의 원격 반영·배포 상태는 해당 PR과 Actions 기록으로 확인한다.

## 두뇌로 교재 과정 번호 직접 선택 — 2026-10-17

- 원장 후속 요청: 두뇌로의 실제 **교재 과정 번호**를 Level 안에서 선택·기록하고, 이후 로드맵 비교에 사용한다. Level 1은 1~10, Level 2는 11~16, Level 3은 17~25만 제공한다. `contents` 및 다른 교재에는 이 번호 선택을 표시하지 않는다.
- 선택값은 진단의 `selection.bookCourseNumber`에 숫자로 저장하며 미선택은 `null`이다. 교재·Level 변경 시 지우고, 진단 완료 뒤 `placement.selection`에 보존한다. 결과·로드맵에서는 교재 Level/번호와 이 앱의 과정 번호를 따로 표시한다. 교재 번호만으로 자동 시작점을 배정하지 않고 실제 배운 내용을 계속 직접 확인한다. 월별 진도 계산과 두 번호 간 자동 대응은 후속 로드맵 비교에서 근거를 갖춰 결정한다.
- 로컬 검수: `check-placement-intake.js`와 `check-placement-integration.js` 통과. `check-diagnosis-observe-browser.js`는 한·영·중 × 390/1280 화면, Level 변경 시 번호 초기화, 숫자 저장, 시작점 수동 확인, 결과·로드맵 표시 및 재진입 보존을 포함해 `cases=8 externalWrites=0`으로 통과했다. 공개 배포 여부는 해당 PR과 Pages 기록으로 확인한다.

## 그림으로 보는 연산 지도 — Mac mini, 2026-10-17

- 사용자 요청에 따라 기존 길 로드맵 옆에 이미지형 그림 지도 보기를 추가했다. Mac mini Codex 작업본 `/Users/docssam/.codex/worktrees/115e/lete-on`, 브랜치 `codex/visual-growth-map-20261017`, 시작 기준 `origin/main` `cebc4729b4ed4a8e410b3412bc22f97ee8d42360`이다. 진행 중인 두뇌로 제안 회신 PR #349의 문서는 이 브랜치에 가져오지 않았다.
- 오리지널 5섬 그림 배경 `assets/growth-map-20261017.webp`와 실제 `NM_STAGES` 10단계 기반 버튼·설명 카드를 더했다. 현재 위치는 앱 과정에서 읽고, 단계 선택은 기존 과정 길로 연결한다. 외부 교재 원본이나 첨부 참고 화면을 공개 저장소에 넣지 않았다. 상세 구현과 이미지 생성 프롬프트는 `docs/visual-map-20261017.md`에 기록했다.
- 로컬 검사: 새 그림 지도 브라우저 검사에서 1280px/390px, 한·영·중, 이미지 로딩·길 전환·실제 과정 이동·키보드·가로 넘침을 통과했다. WebGL2를 켠 Chromium에서도 그림 지도에서 돌아온 기존 3D 길의 마운트와 페이지 오류 0건을 확인했다. 단계 정합성 검사, JS 구문, diff 공백 검사도 통과했다. 기존 속도 비교 검사는 15항목 통과·기존 `C2` 제목 기대치 1항목 실패이며 새 지도 변경과 무관한 교육과정 기준표 검수가 필요하다.
- 이 절은 로컬 구현·검증 상태를 뜻한다. PR/병합/공개 배포는 각각 후속 기록으로 판정한다.

## 그림 지도 배포 및 길잡이 캐릭터 후속 — Mac mini, 2026-10-17

- 앞 절의 그림 지도는 PR [#350](https://github.com/docssam1/lete-on/pull/350)으로 `main`의 `904c68fc80df6e5e0239866daa6ec71d9b9c638a`에 병합됐다. GitHub Pages [실행 39022445229](https://github.com/docssam1/lete-on/actions/runs/39022445229)은 성공했고 공개 URL `https://lete-on.gfieldacademy.net/number_magic/`에서 지도 이미지 디코딩·5개 지점·길 전환·페이지 오류 0건을 브라우저로 확인했다. 앞 절의 “로컬 상태”는 당시 기록이다.
- 원장 후속 요청은 각 표지판 아래 캐릭터가 해당 과정들을 설명하게 하는 것이다. Mac mini Codex (GPT-6)가 기존 작업본 `/Users/docssam/.codex/worktrees/115e/lete-on`의 새 브랜치 `codex/visual-map-guides-20261017`에서 구현했다. 기준은 위 `main` 병합 커밋이다. 파일 담당은 Codex가 `app/main.js`, `app/styles.css`, `index.html`, `scripts/check-visual-map.js`와 이 문서이며 별도 에이전트는 캐릭터 자산·과정 문구·코드를 읽기 전용으로 검토했다. Windows·Claude 작업본은 수정하지 않았다.
- 기존 캐릭터 누미·포코·모모·루트·무한의 승인 PNG를 다섯 지점 아래에 재사용했다. 표지판 또는 캐릭터를 누르면 실제 단계·과정 범위에 맞춘 한·영·중 말풍선과 기존 단계 카드를 보여 준다. 캐릭터 그림은 장식 대체텍스트를 비우고 선택 버튼·설명 알림으로 의미를 전달한다. 자동 음성·학습 완료·연령별 도달 시기·두뇌로 번호 대응은 추가하지 않았다. 외부 학원 원자료나 사용자가 준 참고 이미지는 공개 저장소에 넣지 않았다.
- 로컬 검증: `check-visual-map.js` 한/영/중·1280/390px에서 캐릭터 5명 디코딩·그림 내부 배치·44px 이상 터치·설명 선택/알림·키보드·단계 10개·기존 길 왕복을 통과했다. `check-stages.js`의 10단계·74과정·557회차, JS 구문, `git diff --check`도 통과했다. 적용한 UI 참고는 GFIELD 공용 디자인 규칙과 `ui-ux-pro-max`의 버튼 의미·초점·터치 지침이며 이미지 생성 도구는 이번 후속에 사용하지 않았다. 실물 모바일 기기와 음성 낭독기는 아직 검사하지 않았다. 이 후속 절의 원격 반영·배포는 PR과 Actions 기록으로 판정한다.

## 마지막 완료 교재 선택·진단 범위 구분 — Mac mini, 2026-10-17

- 원장님 최신 요청: 교재 권·레벨을 자유 입력하지 않고 목록에서 고른다. ‘진행 중’ 대신 **마지막으로 완료한 권/과정**을 기록하고, 그 경험을 토대로 후행·현행·선행을 확인하는 시험지를 제공한다. 사용자가 보낸 모바일 화면은 종전 자유 입력의 확인 근거로만 사용하며 공개 Git에는 넣지 않는다.
- 작업 환경: Mac mini Codex 작업본 `/Users/docssam/.codex/worktrees/115e/lete-on`, 브랜치 `codex/completed-book-placement-20261017`, 시작 `origin/main` `849ab18d2d6f9dabcecb253c24204c5688adf93f`. Codex 본 작업자가 제품 코드·검사를 담당하고 별도 에이전트가 이 인수인계 및 `docs/placement-design.md`, `docs/placement-book-provenance.md`, `docs/claude-codex-proposal-20261017.md`의 회신 절만 담당했다. Windows·Claude 작업본과 비공개 교재 원본은 수정하지 않았다.
- 소마셈 P/K/A/B/C 각 1~8권과 D 1~6권의 **선택지 범위**는 판매처 세트 표기로 확인했다. P·K·A·C·D 판매처 페이지에는 권별 목차도 있으나, 실제 판본과 앱 문항 참조 풀의 정밀 대응을 검증한 것은 아니다. 두뇌로는 사용자 제공 사진으로 확인한 Level 1 과정 1~10, Level 2 과정 11~16, Level 3 과정 17~25 중 마지막 완료 과정을 고른다. 교재 번호를 앱 C과정 번호로 환산하지 않으며, Level/교재 변경 시 이전 선택을 비운다.
- 검증된 권별 문항 참조 풀과 판본별 앱 대응표가 아직 없다. 따라서 교재의 직전권/완료권/다음권에서 정확히 6/10/4를 출제하는 기능으로 설명하지 않는다. 현재 고정 20문항은 보호자가 실제 완료 내용에 가까운 **앱 진단 범위**를 확인한 뒤 그 앱 범위의 이전 6/중심 10/다음 4문항으로 생성한다. 종이 시험지에도 선택 교재와 앱 진단 기준 주제를 서로 다른 표기로 둔다. 기존 Claude 제안의 A안 표는 *진행 중 과정의 새 주제* 기준 초안이므로 완료 과정의 자동 진단 매핑으로 사용하지 않는다. 해당 제안 문서 끝에 Codex 회신을 적었다.
- 새 선택에만 `bookStatus: completed`를 저장한다. 이전 버전의 ‘공부한 교재’ 입력은 완료 기록이 아니므로 미응답 설정 화면에서는 재선택을 요구한다. 이미 답한 계획과 결과는 그대로 보존하고, 과거 결과의 교재는 ‘완료 여부 미확인’으로 표시한다.
- 로컬 검사: `check-placement-intake.js`는 진입 44·종이 채점 패턴 30·소마 권 46, `check-placement-integration.js`는 앱 진단 범위 81·교재 검사 321(자동 6/내용 확인 315), `check-placement-sheet.js`는 전체 243장과 변경 뒤 quick 8장, `check-diagnosis-observe-browser.js`는 한·영·중 390/1280px을 포함한 8조건(`externalWrites=0`)으로 통과했다. `git diff --check`도 통과했다. 실물 단말기/교재 판본별 학습자 적용은 확인하지 않았다.
- 이 절과 문서 변경은 현 작업 브랜치의 **로컬 검증 상태**다. 커밋, PR, `main` 병합, Pages 배포는 별도 기록으로 판정한다. 공개 Git에 외부 교재 주차별 전사·문항 원문을 넣지 않는다.

## 마지막 완료 교재 선택 PR과 교재 기준 시험지 검수 — 2026-10-17

- 위 기능은 Mac mini Codex의 로컬 커밋 `6fcd5d355de41b7e4ae485527238ad447a748e04c`에서 GitHub 원격 브랜치 `codex/completed-book-placement-20261017`의 동일 트리 커밋 `12d3c1e1ce6544f85d21e1e19de8f690932e3b8d`로 올렸다. [PR #352](https://github.com/docssam1/lete-on/pull/352)는 **draft**다. `main` 병합·Pages 배포는 하지 않았다. 앞 절의 로컬 상태 기록은 당시 상태다.
- Mac의 Claude `number_magic_map` 대화에 PR과 Codex 회신을 전달해 **읽기 전용 교육내용 검수**를 받았다. Claude는 두뇌로 전사본에서 과정별 주제 태그 후보를 제시했고, 과정 11·22·23의 풀이 방식이나 빠진 문제 형식, 숫자 범위·판본이 확인되지 않았다고 밝혔다. 코드·공개 저장소·Drive 원본은 변경하지 않았다. Codex의 별도 읽기 검수도 기존 앱 생성기가 계산 문제 10개를 만들 수 있는 것과 교재 내용·풀이 방식의 동등성 검증은 다르다고 확인했다.
- 구체적 위험: 두뇌로 완료 과정 18을 앱 C20에 곧바로 연결하면 아직 배우지 않은 분수 곱셈 `FR6`이 중심 10문항에 섞인다. 완료 과정 22에서 앱 C22의 다음 단계 4문항을 쓰면 과정 23의 수열합·분수/소수 혼합 나눗셈을 대표하지 못한다. 과정 25에는 확인된 교재 과정 26이 없다. **25과정 전체의 완료 과정별 6/10/4 참조 풀은 검증되지 않았다.**
- 소마셈 46권도 권별 검증 풀이 0권이다. 서로 다른 P세트 판본의 같은 권 번호에 다른 범위가 있어 표지·목차로 실제 판본을 확인해야 한다. 일부 앱 문제 생성기는 책의 고정 피연산자·숫자 상한을 보장하지 않는다. 원장님께 실제 사용하는 소마셈 표지·목차를 요청해 두었으며 회신 전에는 특정 권의 직전/해당/다음 내용을 정확히 출제한다고 표시하지 않는다.
- 다음 구현에는 교재 과정별 새 내용·반복 내용, 숫자 범위·문제 형식·풀이 방식, 검증 상태를 최소 태그로 만들고, 이전/완료/다음 6/10/4 참조와 출제 결과를 각각 검증해야 한다. 결과 추천도 앱 단계 전제에서 교재 기준 계획을 처리하도록 바꾸어야 한다. 비공개 주차별 전사 원문은 공개 Git으로 옮기지 않는다.

## 여러 완료 교재·학교 진도만 선택 — Mac mini, 2026-10-17

- 원장님 추가 설명: 한 아이가 **기적의 계산법과 소마셈을 병행**할 수 있고, 교재 없이 **학교 교과 진도만** 따라갈 수도 있다. Mac mini Codex의 기존 작업본 `/Users/docssam/.codex/worktrees/115e/lete-on`, 브랜치 `codex/completed-book-placement-20261017`에서 PR #352 후속을 구현했다. Codex가 진입·경로·문서·통합을 맡고 별도 에이전트가 서로 겹치지 않는 교재 목록, 인쇄본, 로드맵/브라우저 검사를 맡았다. Windows와 Claude의 파일은 수정하지 않았다.
- `selection.completedBooks[]`로 교재별 마지막 완료 권/과정을 최대 8개 기록하고, 재진단·결과·로드맵·종이 시험지에 여러 교재를 보존한다. 교재 추가/삭제, 소마셈 발행본 선택, 두뇌로 Level 안의 완료 과정 선택을 제공한다. 새 선택은 완료 상태만 기록하며, 구형 ‘공부한 교재’ 입력은 완료로 추정하지 않는다. 이미 답한 고정 계획은 마이그레이션하지 않고 보존한다.
- 교과 진도만 고르면 학년·학기를 기록하고 **실제로 배운 앱 연산 내용**을 따로 선택한다. 나이나 교재 입력은 필수가 아니다. 학년은 내용 선택을 돕는 후보일 뿐 학기별 숙달 판정이 아니다. 교과 전용 인쇄본은 교재 목록을 싣지 않는다.
- [소마셈 P 2019년 발행 세트](https://www.yes24.com/product/goods/75530645)와 [2013년 발행 세트](https://www.yes24.com/product/goods/8653849)의 같은 P권 주제 표기가 달라 발행본을 구분했다. P는 미상/2019/2013/기타, K/A/B/C/D는 미상/2019/기타다. 확인한 공개 서지와 짧은 주제 단서만 코드에 두고 교재 원문·문항·비공개 두뇌로 전사는 넣지 않았다. 발행 연도는 실제 소장 책의 판본을 자동 판별하지 않는다.
- 이번 20문항의 이전 6/중심 10/다음 4는 **직접 확인한 앱 진단 범위** 기준이다. 병행 교재들의 직전권/완료권/다음권에서 문항을 배분한 기능이 아니다. 두 교재의 순서·판본·실제 앱 생성기 숫자 범위가 서로 맞는지 검증된 풀과 병행 가중치가 없어 자동 합성하지 않았다. 인쇄본 첫 쪽·보호자 정답표에 완료 교재들과 앱 기준을 분리해 표기한다. 정확한 교재 상대 편성은 앞 절의 검증 항목이 남아 있다.
- 로컬 검증: 진입 `starts=44 paperPatterns=30 somaVolumes=46`, 통합 `stages=81 bookSelections=321 mapped=6 manual=315`, 경로 `cases=7938`, 인쇄 `243`장, 브라우저 한·영·중/390·1280px `cases=8 externalWrites=0`, `git diff --check` 통과. 브라우저는 두 권(두뇌로 17, 소마셈 P 2019 1권) 선택과 학교 단독 경로, 결과/로드맵/인쇄 전달·390px 가로 넘침을 확인했다. 실물 교재별 문항 등가성·실물 모바일 기기 검증은 하지 않았다.
- 이 절은 후속 변경의 **로컬 작성·실행 검증** 기록이다. 새 커밋·PR 원격 반영·`main` 병합·Pages 배포 상태는 별도로 확인한다.

### PR #352 원격 반영 확인

- 위 후속의 Mac 로컬 커밋은 `bbcc5f08cc7416676dee1fbb45add203523cf0d9`다. GitHub 연결 도구로 동일 트리 `86b68c7ad1b72ff359fd0f0fa9171a56743951dd`를 만든 원격 커밋 `14deafe3fac10b06e8d102a6f260b16698c12300`을 기존 PR [#352](https://github.com/docssam1/lete-on/pull/352)의 브랜치에 fast-forward 반영했다. PR 제목·설명을 여러 교재/학교 단독 경로와 남은 교재 기준 편성 검증에 맞게 갱신했다.
- PR은 계속 **draft/open**이며 `main` 병합·Pages 배포는 하지 않았다. 공개 서비스에서 이 새 화면이 보인다는 뜻은 아니다. 여러 교재의 마지막 완료 권 기록과 앱 기준 진단은 검증됐지만, 교재 상대 6/10/4 문항 편성은 검증 자료와 구현이 남아 있다.

## 소마셈 2019 기준과 두뇌로 과정 직접 선택 — Mac mini, 2026-10-18

- 원장님이 소마셈 발행본을 **2019년**으로 지정했다. Mac mini Codex 작업본 `/Users/docssam/.codex/worktrees/115e/lete-on`, 브랜치 `codex/completed-book-placement-20261017`에서 새 소마셈 P/K/A/B/C/D 선택만 2019년을 기본값으로 둔다. 저장된 2013년·미상·기타 기록은 자동 변경하지 않는다. 판매처의 2019년 세트 목차로 확인한 46권의 짧은 주제 단서를 선택지에 보인다. 이는 교재 문항 범위나 앱 출제와의 동등성 검증이 아니다. 출처와 주의점은 `docs/placement-book-provenance.md`에 기록했다.
- 두뇌로는 부모가 **완료한 교재 과정 1~25**를 한 목록에서 바로 고르게 했다. 과정 번호로 Level 1(1~10)·2(11~16)·3(17~25)을 자동 결정해 `completedBooks[]`의 `bookCourseNumber`와 `step`에 함께 보존한다. 다른 과정 표기 선택지도 유지한다. 교재 번호를 앱 C과정 번호로 환산하거나 나이·월령에 따른 진도를 가정하지 않는다.
- 제품 코드와 2019년 목록은 Mac Codex가 수정했고, 독립 에이전트가 판매처 목차 확인 및 브라우저 검사를 맡았다. Windows·Claude의 작업본과 Drive 비공개 두뇌로 전사본은 수정하지 않았다. 공개 저장소에는 외부 교재의 주차별 원문이나 문항을 넣지 않았다.
- 로컬 검증: 진입 `starts=44 paperPatterns=30 somaVolumes=46`, 통합 `stages=81 bookSelections=321 mapped=6 manual=315`, 경로 `cases=7938`, 인쇄 시험지 전체 `243`장, 브라우저 한·영·중 390/1280px `cases=8 externalWrites=0`, JS 구문과 `git diff --check` 통과. 브라우저는 두뇌로 1/10/11/16/17/25의 Level 경계, 2019년 새 선택, 기존 2013년 선택의 새로고침 보존을 확인했다. 실물 모바일·실제 교재 판본과 앱 문항의 등가성은 미검증이다.
- 이전 6·완료 10·다음 4문항은 아직 **보호자가 별도로 확인한 앱 진단 범위** 기준이다. 두뇌로 25과정이나 소마셈 46권별 교재 상대 문항 편성을 구현·검증한 상태는 아니다. 이번 절의 커밋·PR 원격 반영, `main` 병합, Pages 배포는 각각 별도 상태로 확인한다.

### PR #352 후속 반영 확인

- 위 변경의 Mac 로컬 커밋 `019d66c26da7af283069d9c937078697844f48d0`과 동일한 트리 `5e87141d218934564fbf7fb4aa835421063c03eb`를 GitHub 연결 도구로 원격 커밋 `8d1a0b0ce6dea0774e585c29f18a48b925d2e958`에 올렸다. 기존 [PR #352](https://github.com/docssam1/lete-on/pull/352)의 브랜치를 fast-forward하고 PR 설명을 갱신했다. PR은 **draft/open**이며 `main` 병합·Pages 배포는 하지 않았다. 이 확인 문단 자체의 커밋과 원격 상태는 다음 이력에서 따로 확인한다.

## 두뇌로 25과정 주제 후보와 출제 가능성 감사 — Mac mini, 2026-10-18

- 원장님이 두뇌로 세분화 작업을 계속 진행하라고 했다. Mac mini Codex 작업본 `/Users/docssam/.codex/worktrees/115e/lete-on`, 브랜치 `codex/completed-book-placement-20261017`에서 Codex가 공개 가능 후보 데이터·문서를 작성하고, 별도 에이전트가 비공개 전사 대조, 앱 생성기·여러 교재 경로 검토, 감사 스크립트 작성과 독립 검토를 분담했다. Windows·Claude 작업본과 비공개 Drive 파일은 수정하지 않았다.
- 비공개 전사본 `1Tqig1MPh5a84xa33UbWlXJehTY2s_2Ui`의 Level 1~3, 과정 1~25의 1~4주 칸을 확인했다. 원본 사진 `1kBoTuAFS_bKijicnzZP3F7jtzWvI-UZG`은 파일 정보만 이번에 확인했고 픽셀을 독립 재판독하지 않았다. 공개 `data/dunoro-review-candidates.json`에는 과정별 이전·완료·다음 앱 유형 **후보 코드와 보류 사유만** 기록했다. 주차별 전사 문장·외부 교재 문항은 옮기지 않았다. 근거와 첫 시범 검수 항목은 `docs/dunoro-book-diagnostic-review.md`에 있다.
- `scripts/check-dunoro-review-candidates.js` 검사: 25과정·Level 경계·실존 유형/레벨/생성기·생성 재현성·앞뒤 과정 참조 관계를 통과했고, 주제 후보 표기 수는 이전 41·완료 134·다음 35, 생성 표본 630개다. 이전 범위 빈 행 8, 다음 범위 빈 행 1, 범위 간 반복 후보 6이다. 이는 **주제 수준 후보** 검사로, 교재 문제와 앱 문제의 숫자 범위·올림/내림·표상·풀이·답 형식 동등성은 확인하지 못했다. 교재 상대 6·10·4를 안전하게 자동 출제할 수 있는 과정은 **0/25**다.
- 첫 검증 후보는 과정 7이다. 과정 6·7과 과정 8 첫 내용의 실제 문제 예시를 앱 `SB6@5`, `ML3@2`, `ML4@1/2`, `ML2@3`, `ML3@3`, `ML5@1` 생성 문항과 대조해야 한다. 과정 19의 제곱근은 앱 하한이 넓고, 과정 25에는 확인된 다음 과정이 없다. 여러 교재 병행 시 어떤 교재를 이번 검사 대상으로 삼을지와 배분 규칙도 남아 있다. 실제 사용하는 두뇌로 과정표 판본과 과정 6~8 문제 사진을 원장님께 요청했다.
- 이번 추가 파일은 **감사 자료**이고 제품 진입 화면·온라인 진단·인쇄 시험지·결과 추천에는 연결하지 않았다. 이미 검증된 앱 범위 기준 진단의 동작은 그대로다. 이 절은 로컬 작성·감사 검사 상태이며 커밋·PR 원격 반영, `main` 병합, Pages 배포는 별도로 확인한다.

### PR #352 두뇌로 주제 후보 감사 반영 확인

- 위 감사 자료의 Mac 로컬 커밋 `bbe008920fdef8ce0063edd57901073126e4c820`과 동일한 트리 `909de08163aabf9f506577c0f73a501dc225aa24`를 GitHub 연결 도구로 원격 커밋 `bb0ee76742a93156c4a00a7ab347ebda3bfe4959`에 올렸다. 기존 [PR #352](https://github.com/docssam1/lete-on/pull/352)의 브랜치를 fast-forward하고 PR 설명에 출제 가능 0/25와 남은 검증을 명시했다. PR은 **draft/open**이며 `main` 병합·Pages 배포는 하지 않았다. 이 확인 문단 자체의 커밋·원격 반영은 다음 이력에서 확인한다.

## 두뇌로 과정 6~8 사진 재대조와 과정 7 앱 문항 형식 — Mac mini, 2026-10-18

- 앞 절에서는 비공개 원본 사진 픽셀을 독립적으로 읽지 않았으나, 이번에는 사진 `1kBoTuAFS_bKijicnzZP3F7jtzWvI-UZG`의 과정 6~8을 다시 보고 전사본 및 공개 후보표와 **주제 흐름**을 대조했다. 과정 6의 네 자리 뺄셈·식 변형·구구단, 과정 7의 구구단·빈칸·네 자리 계산, 과정 8의 몇십×한 자리·두 자리÷한 자리 도입은 주제 수준에서 일치했다. 사진에는 실제 문제나 판본·발행일이 없어 피연산자 범위, 받아내림·나머지, 빈칸 위치, 풀이·답 형식은 확인하지 못했다. 원자료는 계속 Drive에만 보관한다.
- 과정 7 후보 앱 유형 7개를 유형당 결정적 시드 1,000개로 메모리 감사했다. 현재 진단 어댑터는 모든 표본을 가로식·최종 답 하나로 바꾸며, 앱 학습 유형에 있는 세로셈·배열·중간 풀이 줄은 표시하지 않는다. `ML4@2`의 빈칸은 첫째·둘째 인수 양쪽에 생겼다. 이 유형들은 공개 후보표에만 있고 실제 두뇌로 선택에 따른 출제에 연결되지 않았다.
- 제작사 공개 Level 안내와 학원 공개 안내를 확인했지만 이번 탐색에서 과정 6~8의 실문항이나 판본 근거를 얻지 못했다. `docs/dunoro-book-diagnostic-review.md`에 조사 범위와 형식 차이를 기록했다. 교재 기준 6·10·4 출제 가능 과정은 여전히 **0/25**다. 실제 사용하는 과정 6~8 책의 문제 예시가 있어야 교재와 앱 문항의 숫자·형식 대조를 끝낼 수 있다. 이 절은 로컬 문서 검수 상태이며 PR 원격 반영, `main` 병합, Pages 배포는 별도로 확인한다.

### PR #352 사진·문항 형식 감사 반영 확인

- 위 문서 변경의 Mac 로컬 커밋 `140cf987`과 동일한 트리 `af45d65f8541f61cf082bee1374dc44ac118d8fe`를 GitHub 연결 도구로 원격 커밋 `5d6eabcc76a2a539526dac37737c124a433ebff7`에 올렸다. 기존 [PR #352](https://github.com/docssam1/lete-on/pull/352)의 설명도 갱신했다. 이 확인 문단은 다음 커밋에 포함되며 PR은 **draft/open**이다. `main` 병합·Pages 배포는 하지 않았다.

## 두뇌로 과정표 기준 진단 설명 검수 — Mac mini, 2026-10-18

- 최신 `origin/main`에서 시작했다. 그림 지도와 다섯 캐릭터 길잡이는 PR #350·#351로 이미 반영된 것을 확인하고, 후속 두뇌로 진단의 표시를 검수했다.
- main의 두뇌로 25과정 `buildBook()`은 과정표 연산 주제를 앱 문항으로 6·10·4 출제한다. 실제 교재 문항과 숫자 범위·풀이 형식이 같다는 검증은 없으므로, 진입 화면·결과·인쇄본의 기준 설명에 그 한계를 표시했다. 다른 교재를 함께 기록한 경우 두뇌로 과정이 출제 기준이고 나머지는 기록임을 밝힌다.
- `docs/dunoro-book-diagnostic-review.md`의 이전 0/25 후보 감사가 후속 구현 전 상태임을 명시하고 현재 검증 범위를 덧붙였다. 소마셈 2019년 권별 동형 출제와 병행 교재 문항 배분은 아직 별도 검증이 필요하다. 이번 변경은 출제 유형·비율·추천 알고리즘을 바꾸지 않는다.
- 로컬 검증: `check-dunoro-placement.js --quick` 25과정×5시드=125장, `check-diagnosis-observe-browser.js` 한·영·중/390·1280px 8조건(`externalWrites=0`), `check-placement-sheet.js --quick` 인쇄 12장(A4), JS 구문과 `git diff --check`를 통과했다. 실제 교재 문제와 앱 문항의 등가성은 이 검사로 입증되지 않는다.

## 소마셈 P 2019년 발행본 주제 진단 — Mac mini, 2026-10-18

- 시작: Mac mini Codex 작업본 `/Users/docssam/.codex/worktrees/115e/lete-on`, 브랜치 `codex/soma-2019-volume-diagnostics-20261018`, 시작 `origin/main` `cd141d33ff648baff48e79ead393be4fc6e34d01`. 이번 파일은 Codex가 단독 수정했다. Windows·Claude 작업본과 Drive 교재 원자료는 수정하지 않았다.
- [2019년 소마셈 P 세트 판매처](https://www.yes24.com/Product/Goods/75530645)의 8권 목차를 다시 읽었다. `data/soma-p-2019.js`와 `placement-plan.js`에서 P1~P4는 30 이하에 5/6/10/9를 더하고 빼기, P5·P6은 9/10 가르기·모으기, P7·P8은 10을 건너는 덧셈·뺄셈으로 앱 자체의 숫자식을 생성한다. 이전 권 6·완료 권 10·다음 권 4문항이며 P1 이전은 앱의 10까지 수 순서, P8 다음은 같은 P8 추가 확인이다. 책의 실제 문항·그림·풀이 방식은 확인되지 않았으며 이 시험을 교재와 동형이라고 표시하지 않는다.
- 2019 P권 하나를 고르면 해당 권 진단이 바로 준비된다. 두뇌로와 P권 등 지원되는 기준 교재를 여러 개 기록하면 `이번 진단 기준 교재`를 고른다. 선택한 한 교재만 20문항을 결정하고 다른 교재는 기록·결과·인쇄본에 남는다. K/A/B/C/D·다른 발행본·학교 진도 단독은 기존 앱 주제 선택 경로를 유지한다. P권의 책 번호와 앱 C과정 번호는 별개다.
- 로컬 검사: `check-soma-p-placement.js` P1~P8×60시드=480장(연산·범위, 중복 없음, 6/10/4, 채점·추천), 기존 두뇌로 125장 quick, 진입·통합·기존 계획·경로 검사, 한·영·중/390·1280px 브라우저 8조건(`externalWrites=0`, 390px P1 인쇄 링크 포함), 전체 인쇄 342장(A4) 통과. 실제 2019년 소장 교재 문제와 앱 문항의 등가성·실물 모바일 학습자 적용은 검증하지 않았다.

### PR #356 병합과 배포 확인

- 로컬 구현 커밋 `618046df`와 동일한 트리 `1daeae36438cae5f51170594d1b40f4d725e5da1`을 GitHub 연결 도구로 원격 커밋 `be1b34fadf287a3edf6a04b4f98c90746d1f4ee0`에 반영했다. [PR #356](https://github.com/docssam1/lete-on/pull/356)은 main 병합 커밋 `bccd005be16f4f7083b213ab390816ec3f77cd7b`로 **병합 완료**했다. 작업본과 병합된 main의 `number_magic` 파일 차이는 0건이다.
- GitHub Pages [배포 실행 39108719803](https://github.com/docssam1/lete-on/actions/runs/39108719803)이 `success`로 끝났다. 공개 `number_magic/data/soma-p-2019.js`, `index.html`, `data/placement-plan.js`, `app/placement-ui.js`, `placement-sheet.html`을 다시 받아 로컬 병합 파일과 SHA-256이 모두 일치함을 확인했다.
- 구현 범위는 2019년 소마셈 **P1~P8의 표제 주제 기반 앱 진단**이다. K/A/B/C/D, 다른 발행본, 기적의 계산법 권별 6/10/4 및 여러 교재를 한 장에 가중 혼합하는 편성은 아직 구현하지 않았다. 그 경로는 보호자가 배운 내용과 가까운 앱 주제를 직접 골라야 한다. 실제 교재의 문제와 앱 문항의 동형성은 검증하지 않았다.

## 추가 권별 진단과 여러 완료 교재 한 장 편성 — Mac mini, 2026-10-18

- Mac mini Codex의 기존 작업본 `/Users/docssam/.codex/worktrees/115e/lete-on`에서 최신 `origin/main`을 기준으로 `codex/book-volume-diagnostics-20261018` 브랜치를 만들었다. 이번 절은 이전 P권 배포 절 뒤의 **후속 변경**이다. Codex가 `number_magic`의 교재 주제 데이터, 진단 코어·화면·인쇄, 검사와 이 인수인계를 담당했다. Windows·Claude 작업본 및 Drive 비공개 교재 원자료는 수정하지 않았다.
- 소마셈 **2019년 발행본 K/A/B/C 각 1~8권, D 1~6권(38권)**과 기적의 계산법 **예비초등 2023판 1~5권·초등 2021판 1~12권(17권)**을 공개 목차의 연산 주제 기반 앱 20문항에 연결했다. 이전 6·완료 권 10·다음 4를 유지하며, 소마 단계 첫 권의 이전은 앞 단계 마지막 권 주제를 쓴다. 해당 시리즈 마지막 권은 다음 권이 없어 같은 권 추가 확인으로 표시한다. K권은 표제의 10/20/7 이하 수 제한을 적용한다. 초기 권의 수 세기·순서·가르기·모으기는 기존 유아 응답 방식을 이용한다.
- 완료한 교재 2~8개가 모두 지원되면 한 권 선택 외에 「완료한 교재 함께 확인」을 제공한다. 6·10·4 각각에서 교재를 번갈아 뽑고 동일한 화면 문항을 중복하지 않는다. 완료 10문항은 8권까지 한 권당 최소 1문항을 담을 수 있지만, 이전 6·다음 4는 모든 교재를 항상 담을 수 없다. 어떤 교재가 각 문항의 출처인지 `sourceBook`에 남긴다. 미지원 판본/교재가 섞이면 이 선택을 제공하지 않고 기존 한 권 또는 앱 주제 직접 선택 경로를 유지한다. 교과 진도만의 경로도 그대로 둔다.
- 교재 권별 실제 문제·그림·숫자 범위·풀이 방식 전체와 앱 문항의 동형성은 검증되지 않았다. 제품 화면·인쇄본·결과에 **공개 주제 기반 앱 진단**임을 설명한다. 공개 Git에는 짧은 주제와 앱 코드만 기록했고 외부 교재 실문항·비공개 주차별 전사 원문은 넣지 않았다. 세부 근거와 경계는 `docs/placement-book-provenance.md` 후속 절에 있다.
- 로컬 검사: `check-book-volume-placement.js` 55권×20시드=1,100장 및 병행 3구성×20시드=60장, 6·10·4·중복·채점·앱 연습 위치·주제 사용 및 K 표제 숫자 상한 통과. 기존 P 480장, 두뇌로 quick 125장, 계획 2,800장, 진입·통합·경로 검사도 통과. 인쇄 전체 510장(A4) 검사 후 K 숫자 상한 필터를 보완했고, 영향 받는 K2를 포함한 인쇄 quick 32장을 다시 통과했다. 화면 브라우저 한·영·중/390·1280px 8조건(`externalWrites=0`)에서 권 선택·병행 온라인/인쇄·결과 문구까지 확인했다. `git diff --check` 및 변경 JS 구문 검사도 통과했다.
- 위 내용은 **로컬 작성·실행 검증** 상태다. 커밋, 원격 PR, `main` 병합, Pages 배포 여부는 각각 후속 기록으로 판단한다.

### PR #358 병합과 배포 확인

- 구현 작업의 Git 트리 `ccc99120767edac7042a621e1bd08652fd0d360b`을 원격에 반영했다. [PR #358](https://github.com/docssam1/lete-on/pull/358)은 `main` 병합 커밋 `eba13ab6f9cf1f6845664c227eff39ab68b94101`로 병합 완료했다. 병합된 `number_magic` 파일과 로컬 검증본의 차이는 0건이다.
- GitHub Pages [배포 실행 39112575538](https://github.com/docssam1/lete-on/actions/runs/39112575538)이 성공했다. 공개 URL `https://lete-on.gfieldacademy.net/number_magic/`에서 교재 주제 데이터, 진단 계획·교재 판별, 진단 화면, 첫 화면, 인쇄 화면의 파일 6개를 다시 받아 로컬 검증본과 SHA-256이 모두 일치함을 확인했다.
- 외부 교재 실문항과 앱 문항의 동형성 및 실물 모바일 기기 사용성은 미검증이다. 공개 목차 주제 기반 진단이라는 안내를 유지한다.

### 원장님 후속 기준 — 2026-10-18

- 교재끼리 공통 주제가 있거나 앱 문항이 교재와 같은 주제일 필요는 없다. 완료 교재는 학습 진도를 파악하는 단서이며, 진단의 목적은 후행·현행·선행 6·10·4문항으로 현재 연습 위치를 찾는 것이다. 현재 여러 교재 한 장 편성도 공통 주제 교집합을 요구하지 않는다. 교재 실문항과의 주제·형식 일치 여부를 기능 완료 조건으로 두지 않는다.

### 교재 주제 일치 조건 제거 — Mac mini, 2026-10-18

- Codex가 `codex/book-topic-flexibility-20261018`에서 진단 화면·인쇄본의 기준 설명을 완료 교재 진도 중심으로 고쳤다. 출제 코어의 6·10·4와 권별 진도 단서는 유지하되, 교재와 동일한 주제·문항 형식을 진단 요건으로 표시하지 않는다. 소마셈 P1과 D6처럼 공통 주제 코드가 전혀 없는 두 완료 권도 한 장에 담는 검사를 추가했다. 코드·검사 범위는 `number_magic`에 한정했고 Windows·Claude 작업본이나 비공개 교재 원자료는 수정하지 않았다.
- 로컬 검증: 권별 1,100장과 병행 80장(20시드), 인쇄 quick 32장(A4), 브라우저 한·영·중/390·1280px 8조건(`externalWrites=0`), JS 구문 및 `git diff --check`를 통과했다. 인쇄 전체 510장 검사는 이번 문구 변경 뒤 반복하지 않았으며, quick에는 두뇌로·소마셈·기적의 계산법·병행 교재의 대표 장이 포함됐다. 변경 전 출제 코어는 유지됐다.

### PR #359 병합·공개 확인

- [PR #359](https://github.com/docssam1/lete-on/pull/359)을 `main` 병합 커밋 `60c5c1c3d26eb8da1525d6b175ff1e60d824fb7f`로 반영했다. 병합 트리 `da734ac76d20f5b0926ac3c05630df687728c000`은 로컬 검증본과 일치한다. GitHub Pages [배포 실행 39117478641](https://github.com/docssam1/lete-on/actions/runs/39117478641)이 성공했고, 공개 진단 계획·화면·첫 화면·인쇄 화면 파일 4개가 로컬과 SHA-256으로 일치했다.
- 공개 사이트의 390px 브라우저에서 공통 주제 코드가 없는 소마셈 P1+D6 병행 진단을 직접 생성했다. 20문항, 이전 6·완료 10·다음 4, 두 교재의 완료 문항 기여, 새 안내 문구, 페이지 오류 0건을 확인했다. 실물 모바일 기기 조작감은 별도 확인 대상이다.

### C4 주간 학습지 매거진형 시범 지면 — Mac mini, 2026-10-18

- 작업 브랜치 `codex/nm-magazine-worksheet-20261018`는 `origin/main`에서 시작했다. 담당 파일은 `app/exam.js`와 이 인수인계다. Claude의 미추적 디자인 검수 문서는 보존하고 수정·커밋하지 않았다.
- 과정 4의 한국어 주간 학습지 표지에 호별 질문과 승인된 독쌤 그림을 넣었다. 첫 개념 지면은 두 묶음·전체 수, 둘째는 수직선 3칸 뛰기, 독셈 지면은 십·일의 자리값을 같은 역할의 수끼리 같은 색으로 보여 준다. 첫 지면에 초등 1~2학년군 곱셈구구 연결과 곱하기 기호의 역사 한 칸을, 독셈 지면에는 두 자리 덧셈의 교과 연결을 배치했다. 기호 역사 문장은 [MacTutor](https://mathshistory.st-andrews.ac.uk/Miller/mathsym/operation/), 학년군 표기는 2022 개정 성취기준 `[2수01-11]`·`[2수01-06]`에 근거한다. 문항·시드·정답 생성은 바꾸지 않았다.
- 사용 스킬: `ui-ux-pro-max`(필수 GFIELD 디자인 시스템 포함), `pdf`. 로컬 브라우저에서 `2026-W42/C4` 22쪽·문항 54·정답 54, 그림 누락·콘솔 오류·개념 지면 3쪽 넘침 0을 확인했다. A4 PDF 22쪽의 표지와 개념 지면을 렌더링해 겹침을 고쳤고, `check-editorial-print.js`가 통과했다. 적용 범위는 과정 4 한국어 주간 학습지의 표지·개념 지면 3쪽이다. 다른 과정·다국어의 확장은 별도 디자인 검수 뒤 진행한다.
- 이 절은 로컬 작성·검증 상태다. 원격 반영과 공개 배포는 별도 확인한다.

### C4 학습지 수직선·빈칸·저학년 문구 교정 — Mac mini, 2026-10-18

- 원장님이 보내 준 C4 PDF 사진에서 수직선의 뛰는 선이 검은 덩어리로 채워지고 기준선·눈금이 보이지 않는 문제, 「호의 수」라는 낯선 풀이 표현, 독셈 풀이 상자가 식의 흐름을 끊는 문제를 확인했다. `app/exam.js`의 인쇄 수직선 SVG에 별도 클래스와 기준선·방향 화살표·같은 간격의 눈금·채우지 않은 뛰는 선을 적용했다. 개념 그림도 같은 수직선을 쓴다. ML25 과정 1단계의 2·5단 범위에 맞춰 예시를 2씩 3번, 0→2→4→6으로 통일했다.
- `engine/threads/ml.js`와 `data/threads.js`의 학생용 문장을 「뛴 횟수」·「몇 번 뛰었나요?」와 해요체로 고쳤다. 한국어 풀이 글씨는 산세리프를 사용한다. C4 독셈의 한 줄 풀이에는 큰 네모 대신 식의 기준선에 맞는 쓰기 밑줄을 쓰고, 기호·식의 열을 맞췄다. 다른 과정의 쓰기 상자는 유지한다. C4 마법 노트 글씨와 세로 배치를 조정하고, B-01의 학생용 한국어에서 초등 저학년에 이른 문자식 `n×2` 및 어색하게 이어 붙은 계산 문장을 구체적인 수의 설명으로 바꿨다.
- 사용 스킬: `ui-ux-pro-max`의 지필드 디자인 시스템, `pdf`. 로컬 검증: `check-c4-numberline-print.js`에서 수직선 19개 기준선·눈금·곡선, 쓰기 밑줄, 예시 숫자, 54문항/54정답, 개념·창의·마법 노트와 바닥글의 겹침 0 확인. `check-editorial-print.js`, `check-creative-process.js`(창의 회차 2,976개·주간 학습지 148장), `check-weekly-sheets.js`(148/148), `check-worksheet-uniqueness.js` 통과. 22쪽 A4 PDF를 생성해 수직선·교과 설명·독셈 풀이 쪽을 눈으로 확인했다. `git diff --check`와 변경 JS 구문 검사도 통과했다. Claude의 미추적 디자인 검수 문서는 그대로 보존했다.
- 이 절은 로컬 작성·검증 상태다. 원격 반영과 배포 여부는 후속 기록에서 확인한다.

### 주간 학습지 전체 구성·기본문항량 세트 검수 — Mac mini, 2026-10-18

- 제너레이터 학습지는 서체·문항 배치·세트 규칙이 템플릿에 반복 적용되므로 대표 PDF와 전체 과정 인쇄 검사를 함께 한다. C4 W42 22쪽 전체를 살폈고, 일반 산술식 일부가 로드되지 않는 Fredoka/Jua 글꼴을 지정해 수식 글꼴과 달라 보이는 문제를 찾았다. 큰 연산식·마법 노트의 일반식·세로 나눗셈을 KaTeX 수학 서체로 맞추고, 한글 설명은 Pretendard 역할을 유지했다.
- C4의 6문항 연습 중 끝 2문항이 직전 쪽에 들어갈 공간이 있는데도 다음 쪽에 몰려 보이던 것을 확인했다. 부분 장 균형 규칙을 고쳐 문항을 3+3으로 나누고, 균형 배치된 연습 쪽에는 쓰기 공간을 균등하게 준다. 문항 순서·정답·시드는 바꾸지 않았다.
- 주간 PDF 생성기가 프로필의 `roadAmount`를 읽지 않고 기본 1배만 만들던 경로를 고쳤다. 프로필 양 설정 및 수동 `--amount 0.7|0.85|1|1.25|1.5`가 `ws.html`까지 전달되고, 교과 드릴 수에 반영된다. 기본은 1배, 줄인 분량은 표지에 「적은 연습량」, 늘린 분량은 「많은 연습량」과 배수로 표기한다. 로드맵 UI에서도 연습량을 기본·적게·많이로 알아보게 했다. 횟수(`주 1회/주 2회`)와 속도·문항량은 별도 설정이다.
- 실제 A4 출력: C4 W42 기본 1배 22쪽·54문항, 0.7배 22쪽(해당 드릴 12문항), 1.5배 27쪽(해당 드릴 30문항). 표지에 분량 표시, 문제·답 생성 정상. 수식 글꼴 통일과 3+3 배치 쪽을 렌더링해 확인했다. `check-c4-numberline-print.js` 54문항/54정답·겹침 0, `check-editorial-print.js`, `check-creative-process.js`(창의 회차 2,976개·주간 학습지 148장), `check-weekly-sheets.js`(148/148), `check-weekly-sheets.js C4 --amt=0.7`, `--amt=1.5`(각 2/2), `check-worksheet-uniqueness.js --browser`, `check-placement-sheet.js --quick` 통과. 전체 교재 진단 인쇄 510장 검사는 이번에 재실행하지 않았다.
- Claude의 미추적 `docs/claude-design-review-20261018.md`는 사용자의 파일로 그대로 보존했다. 범위는 생성기 공통 스타일·분량 전달과 C4의 시범 전수 검수다. 48과정·유아/중등/고등 및 모든 언어의 실제 PDF 전 페이지를 눈으로 검수 완료했다고 주장하지 않는다.
- 이 절은 로컬 작성·검증 상태다. 원격 반영과 배포 여부는 별도 기록으로 판단한다.

## 학습지 10분 일차 표기·그림 지도 상태 구분·공개 안내 정리 — Mac mini, 2026-10-19

- 시작: 최신 `origin/main` `385dabdf`, 브랜치 `codex/nm-review-map-stats-messaging-20261019`. 이전 Claude 검수 파일 `docs/claude-design-review-20261018.md`는 미추적 상태 그대로 보존했고 수정·커밋하지 않았다.
- 주간 학습지 표지 목차와 각 문제 쪽에 1일차·2일차 표식을 추가했다. 기존 과정 회차를 새로 쪼개거나 문항·정답·시드를 바꾸지 않고, 세션의 예상 시간과 문제 회차를 기준으로 약 10분씩 나눠 안내한다. 실제 푸는 시간은 아이와 문제에 따라 달라지므로 타이머·시간 보장은 아니다.
- 학습지 랜딩 섹션과 주간 표지의 핵심 문구를 한·영·중으로 "하루 10분으로 연산 공부"에 맞췄고, 랜딩 설명은 표지의 1일차·2일차 분량 표시와 연결했다.
- 그림 지도에서 최근 학습 기록과 진단/직접 선택 시작점을 구분했다. 학습 기록이 없을 때는 실제 학습 위치를 표시하지 않는다. 청록색 실선은 실제 학습 위치, 금색 점선·이름표는 시작점으로 표시하고 범례·버튼 이름에 뜻을 함께 넣었다. 사용자가 철회한 나이별 기본 경로 제안은 구현하지 않았다.
- 공개 랜딩의 이전 통계 199/181/45를 실데이터 확인값 295유닛·351유형·74과정으로 맞췄다. 소개 페이지의 295·351·1,320은 검사상 이미 정확했다. `check-about-stats.js`가 소개·랜딩 주요 수치를 자동 대조한다. 랜딩의 문자 안내는 "준비 중"을 제거하고 보호자 연락처 등록과 동의 조건을 설명한다. 공개 서버에 새 문자 발송을 요청하지 않았고, 링크 도달성을 확인하지 않았다.
- 랜딩과 소개 첫 화면은 같은 하늘색·종이 배경과 남색·금색 텍스트 계열로 맞췄다. 데스크톱 1280px·모바일 390px 화면을 로컬 브라우저에서 확인했으며 가로 넘침은 없었다.
- 검사: `check-about-stats.js` (295·351·1,320 + 랜딩 5개 문구), `check-stages.js` (10단계·74과정·558회차), `check-visual-map.js` (1280/390px, 한·영·중, 실제 학습 위치·선택 시작점 분리), `check-weekly-sheets.js C0 C4 C36` (6/6장, 10분 날짜·표지·문제 쪽 표식 및 A4 넘침 검사), 브라우저 폭·스크린샷 확인을 통과했다. 전체 과정 PDF 전수 검사는 아직 다시 돌리지 않았다.
- 이번 상태는 로컬 수정·검증만이다. 커밋·원격 푸시·PR·main 병합·Pages 배포는 하지 않았다.


## 전체 프로그램 검수·보호자 이메일 인증 — Mac mini, 2026-10-21

- 범위: 음성 제작을 제외한 수의 마법 소스·진단·학습 기록·지도·학습지·다국어·모바일 흐름. 브랜치 `codex/nm-program-review-20261021`, 작업 경로 `/Users/docssam/.codex/worktrees/115e/lete-on`. 시작 후 최신 main `3439f132`, 이후 `0b54ed24`를 병합했다. 마지막 병합의 다른 서비스 변경은 이 작업에서 수정하지 않았다. 기존 미추적 `docs/claude-design-review-20261018.md`도 보존했다.
- 역할: Claude CLI의 실제 모델 `claude-sonnet-5-5`가 소스·대표 화면/PDF·인증 위험을 검수하고 인증 모듈과 모의 단위 검사를 작성했다. Codex가 확인된 결함을 대조하고 앱·서버 정책·인쇄 수정 및 실행 검증을 맡았다. 초기에 Haiku가 다른 서비스까지 읽은 결과는 채택하지 않았다. 음성 생성·완료 여부는 이번 검수에 포함하지 않는다.
- 사용 스킬: `ui-ux-pro-max`와 필수 GFIELD 디자인 규칙, `pdf`, `supabase`, `email-best-practices`의 트랜잭션 메일 지침. 외부 원문·학생 정보·인증 비밀은 공개 자료로 추가하지 않았다.

### 적용한 수정

1. `ws.html`의 잘못된 URL·생성 오류 메시지가 HTML로 실행될 수 있던 경로를 textContent로 변경했다. 주간·진단 인쇄 도구와 오류를 한국어·영어·중국어에 맞췄다.
2. 손상된 저장본(문자열·배열·null 등)을 기존 승인 사용자로 취급하지 않고 `_recovery`에 원본을 보관한다. 클라우드 이어하기에도 기존 상태 정규화를 적용하고, 계정 정보가 없는 클라우드 복원본은 체험으로 시작한다. 기기의 기존 승인 상태는 유지한다.
3. 보호자 이메일 인증을 `app/profile-auth.js`로 추가했다. 인증번호와 메일 링크를 지원하고, 링크는 실제 Auth 사용자 확인 후 이메일 주소를 보여 주며 명시적으로 확인해야 로그인된다. 이름만으로 이어하기·클라우드 쓰기를 하지 않는다. 새 기기 첫 화면의 「보호자 이메일로 이어하기」에서 인증과 기존 학생 선택이 가능하다. 이메일 인증과 학원 이용 승인은 별개다.
4. 새로고침 복구·토큰 갱신·다른 탭 로그아웃·늦은 로그인/로그아웃 응답을 구분한다. 로그인 중 보호자가 바뀌면 클라우드 응답을 적용하지 않고, 클레임 요청의 실제 owner를 유지한다. 클라우드 이어하기 전 기기 상태를 `nm_state_v1_preresume`에 보관하며 보관 실패 시 복원을 중단한다. 클라우드 저장 실패를 성공으로 표시하지 않는다.
5. 전 과정 주간 표지의 일차 배분에서 1일차만 반복되는 경우를 수정했다. 긴 정답은 실제 글꼴 폭으로 열을 확보하고, 정답지를 A4 페이지로 나눠 바닥글만 다음 쪽에 남는 현상을 없앴다. C1 서술형 답 겹침·C26 여섯 자리 답 잘림·C29 바닥글 단독 페이지를 대표 PDF에서 재확인했다. 개념용 지면의 여백 전체를 재디자인한 것은 아니다.
6. NL12 3단계에 빠진 개념 설명을 한·영·중으로 추가했다. 긴 한국어 카드 제목의 단어 중간 줄바꿈과 지도 전환 막대의 비치는 배경을 조정했다. 오래된 검사 파일 로더 두 곳과 Mac에서 실행되지 않던 Windows 전용 경로 판정도 고쳤다.

### 서버 적용 상태 및 기존 기록 연결

- 실제 Supabase 프로젝트 `fgahqumaldheqettmvqg`에 `20261021020639_nm_guardian_email_profile_ownership` 마이그레이션을 적용했다. 저장한 SQL은 `../supabase/migrations/20261021020639_nm_guardian_email_profile_ownership.sql`이다.
- `nm_profiles.owner_id`와 소유자 RLS를 추가하고 익명 조회·생성·수정을 막았다. 문자 수신 등록도 인증한 보호자 소유 학생에 대해서만 허용한다. 익명 REST 조회 HTTP 401, 자기 기록 조회·수정 허용, 미연결 기록 조회·수정 거절, 타 보호자 소유권 지정 거절, 자기 학생 연락처 등록만 허용을 확인했다. 검증 데이터는 트랜잭션 롤백했다. 해당 두 표의 보안 advisor 지적은 없었다.
- 기존 행은 삭제하지 않았으며 owner가 없는 상태로 보존했다. 기존 이름을 아는 것만으로 소유권을 배정하면 안 된다. 학원이 보호자·학생 관계를 확인한 뒤 **이메일 인증이 완료된 `auth.users`의 id**를 해당 학생의 `owner_id`로 연결해야 한다. 기존 owner가 있으면 임의 교체하지 않는다. 실제 학생의 연결 작업은 아직 하지 않았다.
- Auth API에서 이메일 사용 가능·가입 허용을 확인했다. 실제 보호자 메일 발송/수신, 메일 링크의 운영 도메인 redirect 허용 목록, SMTP 발송 설정·수신 제한은 이번에 실수신 검증하지 않았다. 운영 첫 인증 전에 확인이 필요하다. 실제 이메일·문자 발송과 결제 요청을 보내지 않았다.

### 실행 증거와 한계

- 모의 인증 단위 검사 25개, 브라우저 보안·인증·복원 20조건(`externalWrites=0`) 통과. 클라우드 복원 전 기기 기록 보관, 신규 기기의 링크 확인·이어하기까지 확인했다.
- 전 과정 74 × 첫째/둘째 세트 × 분량 0.7/1/1.5 = **444세트** 생성·일차 표기·A4 넘침·정답 폭 통과. 교재 진단 시험지 **510장**, 다국어 인쇄 **1,320레벨 × 3언어 = 3,960조건** 통과.
- 신규 수학 생성 68,000문항·언어 25,304묶음, 진단·교재 병행·학습 기록·활동 복귀·지도·뷰포트·수식 풀이 등 기존 검사를 실행했다. 최초 실패는 수정 후 해당 검사를 다시 실행했다. 전체 실행 집계는 55건 모두 통과이며 quick/부분 재검사도 이 집계에 포함된다.
- 주요 7화면 × 한·영·중 × 390/1280px = 42화면과 신규 온보딩을 확인했다. 유아~고등 10단계 대표 PDF에서 40쪽을 추려 Claude가 시각 검수하고 발견 부분을 재렌더링했다. 모든 언어·모든 PDF의 전 페이지를 사람이 눈으로 확인한 것으로 표현하지 않는다. 실제 모바일·프린터 조작, 실제 이메일 수신 및 제작 중 음성은 남은 확인 대상이다.
- 실행 로그·PDF·대표 그림은 `/tmp/nm-program-review-20261021`에 있다. 이 절 작성 시 코드는 로컬 작성·검증 상태이며, 아래 배포 기록이 추가되기 전에는 main/Pages 완료로 간주하지 않는다.


### main 반영·배포 확인 — 2026-10-21

- 로컬 검증 커밋 `7519a76a`와 동일한 트리 `41c08b51e53d45417c80c13c3433027132148638`를 연결된 GitHub 도구로 main `820d6bbc6d52a356ec0bf87266fe4fd2bb24ed22`에 반영했다. 터미널의 HTTPS 인증은 없어 직접 push는 실패했고, main의 기대 SHA를 지정한 갱신으로 다른 작업자의 변경을 보호했다.
- Pages [실행 39532904557](https://github.com/docssam1/lete-on/actions/runs/39532904557)이 성공했다. `https://lete-on.gfieldacademy.net/number_magic/`의 index·main·profile-auth·exam·threads·styles·주간 인쇄·진단 인쇄 8파일이 로컬 검증본과 SHA-256으로 일치했다.
- 마지막 모바일/데스크톱·한영중 42화면 재검사도 가로 넘침·브라우저 오류 0이었다. 모의 인증 25개 및 브라우저 20조건이 통과했다. 실제 인증 메일 수신과 기존 학생의 검증된 보호자 연결은 아직 미확인이다. 메일 실수신 검증용 이메일 주소를 사용자에게 요청했다.
- 최종 집계·대표 PDF/그림·배포 파일 대조는 `/Users/docssam/.codex/visualizations/2026/10/16/01a14653-1a0f-7d62-937e-9a804956f658/nm-program-review-20261021`에 보관했다. Drive에는 이번에 새로 업로드하지 않았다. 음성은 제작 중이므로 완료로 표시하지 않는다.


### 실제 보호자 인증 메일 수신·로그인 확인 — 2026-10-21 11:34 KST

- 사용자가 지정한 본인 이메일에 인증 메일 1건을 요청했고 Auth API 200을 확인했다. Gmail 받은편지함에 도착했으며 발신 도메인의 SPF·DKIM·DMARC가 통과했다. 실제 공용 Auth 템플릿은 링크가 아닌 8자리 인증번호 방식이었다. 따라서 수의 마법의 인증번호 라벨과 발송 후 안내를 실제 메일에 맞춰 한·영·중으로 수정했다. 공용 메일 템플릿과 다른 서비스 설정은 바꾸지 않았다.
- 공개 사이트의 새 390px 브라우저에서 받은 번호로 실제 인증 요청 1회·로그아웃 요청 1회를 수행했다. 인증된 이메일 일치, 세션 생성 및 로그아웃 뒤 기기 세션 제거, 페이지 오류 0을 확인했다. 새 학생 프로필 생성·기존 기록 연결·문자 발송은 하지 않았다. 인증번호·JWT·수신 주소는 공개 기록에 남기지 않는다. 시험에 사용한 번호는 한 번 사용돼 소진됐으므로 실제 이용 시 「인증 메일 받기」로 새 번호를 받는다.
- 실제 운영 확인 결과는 `/tmp/nm-program-review-20261021/live-email-browser.json`과 기존 로컬 검수 산출물 폴더에 보관했다. 이제 메일 실수신·번호 인증은 확인됐으며, 기존 학생 기록과 보호자 소유권의 개별 연결은 여전히 학원의 본인 확인 후 진행해야 한다.

### 가입·이용권·관리자·개인별 로드맵 — 2026-10-21 후속

- 사용자 확정: **학생별 이메일 1개**, 형제는 **같은 보호자 전화번호 허용**, 학생별 진도·이용기간 분리. 가입 순서는 이메일 인증번호 → 비밀번호 지정·확인 → 보호자 휴대폰·필수 수집 동의·선택 문자 동의 → 학생 기록 연결이다. 이후 이메일·비밀번호 로그인, 잊었을 때 이메일 번호로 다시 확인한다. 비밀번호·원문 전화번호는 브라우저 학습 상태에 저장하지 않는다.
- 최초 인증 계정 등록 때 서버 기준 30일 체험을 한 번 시작한다. 정식 이용권은 `six_month`(6개월)·`annual`(1년), 원장 수동 승인·연장·해지다. 결제·가격·자동 청구는 구현하지 않았다. 기존 기기의 로컬 승인 상태는 보호자 연결 전까지 보존하며, 보호자 연결 후에는 자기 학생 소유권·전화 등록·서버 이용기간을 함께 확인한다. 정적 학습지의 열람·인쇄물을 회수하는 DRM은 아니다.
- `admin.html`에서 서버 로그인, 회원 조회, 확인 후 이용 승인·해지, 미연결 기존 학생의 보호자 연결, 개인별 시작 과정·회차·속도·분량·주당 횟수·학년·시작일을 설정한다. 관리자 실제 승인값은 비공개 서버 해시에만 초기 등록했다. 공개 소스·마이그레이션·검사에는 실제 승인값을 넣지 않았다. 관리자 세션은 2시간이며 로그아웃 시 서버에서도 무효화한다.
- 개인 설정은 기존 `progress`·진단을 덮어쓰지 않는다. 관리자·학습자 로드맵에서 같은 `learning-plan.js`로 12개월의 과정·회차·학년/월을 계산한다. 학년 전환은 3월, 속도·주당 횟수·남은 시작 회차를 반영하는 예상치다. 유아 빠른 속도는 원장이 준 **6세 3월 과정1·한 달 한 과정**을 참고로 표시하고, 필즈·소마의 공식 합격/연산 속도 기준으로 표현하지 않는다. 공식 과정 안내 링크를 함께 제공한다.
- 관리자 학습지 문자 버튼은 번호 마스킹·정확한 문안·단문/장문·링크를 먼저 보여 주며 별도의 전송 버튼을 눌러야 1건을 보낸다. 미리보기는 10분, 학습지 공유 링크는 14일이다. 설정·수신 동의·이용기간을 발송 시 다시 확인하며 선점 후 한 번만 dispatch한다. 애매한 실패를 자동 재전송하지 않는다. 테스트에서 실제 문자는 보내지 않았다.
- `/w/?m=…`는 신원을 담지 않는 임의 토큰으로 맞춤 `ws.html`을 연다. 개인 시작 회차는 새 `p=1` 경로에서 실제 문제·개념 회차 선택에도 반영한다(기존 `s`만 있는 링크의 읽을거리 동작 보존). 과정 점검 회차는 그 회차의 pool로 구성한다. 기존 `?YYWW.C4`·`C4-2` 링크도 유지한다.
- 자동 문자도 같은 번호의 형제를 학생별 해시 kind로 구분하고, 로그를 먼저 선점한 다음 발송한다. 보호자 연결 계정은 서버 이용기간·개인 설정을 읽고 만료/해지 시 발송하지 않는다. 소유자 없는 기존 기록의 발송은 기존 흐름을 보존했다. 발송 시각·릴레이·Vault 설정은 변경하지 않았다.

#### 서버 적용·검증

- 실제 Supabase 마이그레이션 `20261021030330_nm_membership_admin_personal_learning` 적용. `nm_private`의 회원·개인 설정·연락처·관리자·세션·미리보기는 RLS를 켜고 공개 권한을 없앴으며, 서비스 역할 전용 RPC만 접근한다. `nm_profiles.owner_id` 부분 unique로 이메일당 1명을 보장한다. 연락처에는 전역 전화번호 unique를 만들지 않았다. 신규 프로필과 관리자 연결 모두 자기 보호자 연락처만 동기화한다.
- Edge `nm-membership` v1은 JWT를 Auth 서버에 직접 확인하거나 별도 관리자 세션/공유 토큰을 검증한다(`verify_jwt=false`인 이유). `weekly-notify`는 기존 배포 v19와 로컬 원본 차이(기존 시험 과정 옵션·주석)를 대조한 뒤 v20으로 갱신했으며 기존 JWT 설정을 유지했다. 새 원시 SMS/OTP 발송은 실행하지 않았다.
- SQL 검사는 합성 사용자·학생·연락처를 트랜잭션 롤백해 시험했다: 30일 재시작 방지, 형제 번호 공유와 독립 수신 해지, 이메일당 1명, 관리자 연결 충돌, 진도 보존, 6개월·1년 연장, 비공개 링크, 발송 선점·재사용 차단, 해지 차단·로그아웃·권한 거절. 실제 학생 행을 연결하거나 삭제하지 않았다.
- 실제 운영 HTTP: 미인증 401, 잘못된 관리자 승인값 401, 지정 관리자 로그인·목록 200, 내부 전용 action 거절 400, 없는 공유 링크 404, 다른 Origin 403, 로그아웃 후 세션 401. 학생 정보·JWT·관리자 승인값은 검수 출력에 남기지 않았다.
- 검사 통과: 인증 단위 37, 회원 클라이언트 17, 서버 핸들러 27, 가입/복원 브라우저 기존 25+회원 2, 관리자 브라우저, 개인 로드맵·공유 링크 브라우저 20(390/1280px·한영중), 개인 회차 선택 1,102조건·대표 5세트 실제 렌더, 자동 문자 모의 검사, 달력·학년·속도 순수 검사, 기존 주간 C0/C4/C29 6세트. 모든 이메일/문자/회원 변경 브라우저 검사는 모의 요청만 사용했다. 실제 비밀번호 설정·보호자 전화 입력은 사용자가 직접 하는 단계다.
- 보안 advisor의 새 비공개 8표는 정책 없이 RLS로 전부 거절하도록 의도한 INFO 항목이다. 공개 테이블/함수 권한 차단은 SQL 검사로 따로 확인했다. 공용 Auth의 기존 유출 비밀번호 보호 설정과 다른 서비스는 변경하지 않았다.
- 이 절은 서버 적용·로컬 검증 기록이다. main·Pages 반영 상태는 후속 완료 기록으로 확인한다. 음성 제작은 이번 범위에서 제외했다.

- 후속 로그인 전환 검사: 보호자 이메일·연락처·학생 소유권 연결이 끝난 로컬 기록에는 전환 표시를 보존한다. 이후 로그아웃이 예전 로컬 승인을 되살리지 않으며, 원래 진도와 승인 원본 값은 지우지 않는다.

#### main·운영 사이트 완료 확인

- 기능 코드 `f567680d`와 로그인 전환 보완 `d5a596ee`가 main에 반영됐다. Pages [실행 39537333560](https://github.com/docssam1/lete-on/actions/runs/39537333560) 성공을 확인했다. 앞선 실행 39537160750은 후속 커밋 배포로 취소됐으므로 실패로 집계하지 않는다.
- 운영 도메인의 index·main·profile-auth·membership·learning-plan·styles·exam·admin HTML/JS/CSS·ws·짧은 링크 **12파일이 HTTP 200이며 로컬 검증본과 SHA-256 일치**했다. 관리자 주소는 `https://lete-on.gfieldacademy.net/number_magic/admin.html`, 학습자 주소는 `https://lete-on.gfieldacademy.net/number_magic/`이다.
- 마지막 로그아웃 회귀 포함 브라우저 25+2조건, 개인 로드맵/링크 20조건, 관리자 브라우저도 통과했다. 근거는 기존 로컬 검수 산출물 폴더의 `live-membership.json`·`membership-deployment.json`·각 검사 로그와 개인 로드맵 스크린샷에 보관했다. 사용자 미추적 Claude 디자인 검수 문서는 그대로 남겼다.

### OmniVoice 제작·업로드 완료 확인 — 2026-10-21

- 사용자 확인에 따라 음성을 **제작 중 목록에서 제외**했다. 생성·업로드는 기존 작업에서 완료됐으며, 이번에는 음성을 재합성하거나 유료 TTS를 호출하지 않았다. 제작 대상 55유닛의 정적 안내/피드백 813항목은 중복 제거 후 **764문장(한국어259·영어254·중국어251)**이며 현재 OmniVoice 연결표가 모두 포함한다. 다른 동적 문장까지 전부 녹음한 것으로 표현하지 않는다.
- 실제 운영 도메인의 764개 MP3를 읽어 모두 HTTP 200, 로컬 업로드본과 SHA-256 일치, 누락 0을 확인했다. Chromium에서 764개 전부 디코딩했고 빈 파일·무음 기준 실패 0이었다. 세 언어 대표 안내의 실제 MP3 재생·재생 시간 진행을 확인했다. 기존 수식 읽기 보완(`162a70cd`, `1ed109cb`)도 현재 업로드본에 포함돼 있다.
- 기능 검사에서 다음 안내로 빨리 넘어가면 이전 MP3가 계속 재생되는 겹침을 재현했다. 새 안내가 시작되기 전 기존 MP3와 기기 음성을 멈추고, 취소된 이전 재생의 늦은 실패가 옛 안내를 다시 말하지 않게 했다. 마을 음소거·마을 퇴장·언어 변경도 같은 정지 함수를 사용한다.
- 새 `scripts/check-voice-browser.js`는 실제 파일 디코딩, 제작 대상 연결 범위, 3언어 재생, 빠른 안내 전환, 정지, 이전 실패 무시를 확인한다. 대사 목록은 기존 생성기의 `DUMP_TASKS`만 이용하며 합성·업로드·이메일·문자 요청을 하지 않는다. 기존 가입/복원 브라우저 25+2조건도 재검사했다.
- **발음 품질 범위:** 기존 `report.json`에는 자동 ASR 기준 미통과 표시 74개가 남아 있다. 숫자·수식 읽기와 중국어 동음이의어도 포함돼 있어 이를 실제 오독 74개로 단정하거나 임의로 통과 처리하지 않았다. 이번 확인은 업로드 무결성·디코딩·재생 연결 검수이며, 전 문장의 자연스러움·수학 용어 발음을 사람이 전수 청취한 것은 아니다. 이 환경에서는 음성을 직접 청취할 수 없어 기존 ASR 결과를 독립 청취 결과로 표시하지 않는다.
- 검수 근거는 `/tmp/nm-voice-review-20261021`의 `public-files.json`, `browser.json`, `browser.log`, `program-browser.log`에 있다. 코드 배포 상태는 이 절 이후 완료 기록으로 확인한다.

- **운영 반영 완료:** 기능 수정은 main `6aaf0bc5`에 반영됐고, Pages [실행 39539139268](https://github.com/docssam1/lete-on/actions/runs/39539139268)이 성공했다. 운영 index·main·OmniVoice 연결표가 로컬 검증본과 SHA-256으로 일치했다. 음성 파일 764개는 앞서 전수 대조했으며 이번 수정에서 재생성하지 않았다. 배포 결과도 기존 로컬 검수 산출물 폴더의 `nm-voice-review-20261021/deployment.json`에 보관했다.


### 캐릭터 모음·의상·코인·마을 조작 확장 — 2026-10-21

- 요청: 유준·유빈 두 종류 이외의 캐릭터와 직접 정하는 이름, 더 다양한 꾸미기/포인트 안내, 실제 마을 입장·조작 확인. Mac mini의 기존 `codex/nm-program-review-20261021` 작업본에서 진행했다. `ui-ux-pro-max` 및 GFIELD 디자인 기준을 적용했고, Claude CLI `sonnet`(실제 claude-sonnet-5-5)에게 렌더러/카탈로그와 옷장 파일을 서로 겹치지 않게 맡긴 뒤 Codex가 상태·마을 통합과 브라우저 검증을 수행했다. 추가 Claude 읽기 검수의 복원 관련 두 지적을 보완했다.
- 사람 외형 8종(기존 그림 2종 유지), 의상 9종(무료 3종 포함), 학생당 저장 캐릭터 최대 24개, 캐릭터 이름 최대 16 Unicode 글자. 캐릭터 추가는 학생 계정을 추가하는 동작이 아니다. `S.name`·보호자 소유권·학습 진도·회원 기간은 그대로 두며, `S.avatar`/`S.avatarCollection`에서 외형/이름/의상을 관리한다. 온보딩·기존 사용자 선택 화면·상단 칩·마을·3D 로드맵·그림책이 같은 선택을 사용한다.
- 새 초상화 70장은 기존 마을 Three.js 모델과 팔레트를 로컬 Chromium에서 직접 그린 투명 PNG(240×300)다. 외부 이미지 API를 호출하지 않았다. `scripts/build-human-portraits.js`로 재현하며, 옷장 카드마다 별도 WebGL 컨텍스트를 만들지 않는다. 기존 기본 그림 두 장과 학습용 그림은 교체하지 않았다.
- 기존 옷장의 누적 `dirty` 금액이 저장할 때마다 중복 차감되던 문제를 없앴다. 미리 입어 보기 → 가격·잔액 확인 → 구매/적용으로 변경했다. 취소·무료·보유 항목에는 차감이 없고, 실제 저장에 실패한 구매는 코인/해제를 되돌린다. 구매 뒤 외형 저장만 실패하면 보유 상태를 유지해 추가 차감 없이 다시 적용할 수 있다. 다른 창의 잔액/보유 변경을 발견하면 구매하지 않고 최신 기록으로 새로고침한다. 이후 화면 전환도 다른 창의 진도를 덮어쓰지 않는지 검사했다.
- 실제 획득 지점(출석·주간 봉투/필요 보강·수학사·훈련·보강·단원·짝 맞추기)을 코인 이력에 연결했다. 최근 100건을 프로필에 보관하고 옷장에서는 최근 20건의 획득/사용 이유·금액·변경 후 잔액을 보여 준다. 기존 잔액은 유지하며 과거 이력을 만들어 내지 않는다. 코인은 기존 앱 안 꾸미기 보상이며 실물 결제나 서비스 승인 권한으로 쓰지 않는다. 배경 꾸미기는 초상화용이라는 안내도 넣었다.
- 이전 `{kind}` 저장본은 계속 읽고, 일부 복원본에 의상 보유 키가 빠졌으면 이름/캐릭터를 유지한 채 기본 의상으로 복원해 이름 변경·캐릭터 추가가 막히지 않게 했다. 이름은 정규화하고 제어문자 제거·출력 이스케이프를 적용했다. 2D/3D 마을의 말풍선도 `textContent`로 표시함을 대조했다.
- 마을에 조작 없이 입장하는 ‘바로 들어가기’ 메뉴(수의 나라·초급·중급·고급·학습지/시험·옷장)를 넣었다. 기존 입장 가능 범위는 유지한다. 메뉴·구매·탭 버튼은 최소 44px, 입력은 16px, 키보드 포커스/Enter/Escape 조작을 지원한다. PC 옷장은 미리보기와 선택 목록을 나란히 두고 휴대폰은 한 열로 표시한다.
- 검증: `check-character-state.js`(8외형/9의상/70서로 다른 초상화, 마이그레이션·정확한 차감·소유권·부분 복원·기록 보존), `check-character-closet-browser.js`(390/1280px·한영중, 이름/여러 캐릭터/재접속·취소·중복 차감·잔액 부족·저장 실패·다른 창 갱신 후 진도 보존·코인 이력·44px/16px·가로 넘침), 기존 `check-program-safety-browser.js`(25+회원2, 외부 쓰기0)가 통과했다.
- 실제 WebGL `check-town-navigation.js`는 390/1280px에서 여섯 목적지 실제 입장/복귀, 선택한 이름/의상, 건물까지 왕복 충돌 경로, 조이스틱 두 손가락/화면 밖 드래그/취소/blur, 방향키, 카메라/학습 목록/포커스 유지, GPU 해제/컨텍스트 복구를 확인했다. 터치 입력은 Chromium CDP 모의 입력이며 실물 휴대폰 사용자의 전수 사용성 평가라고 표시하지 않는다.
- 검수 근거: `/tmp/nm-characters-20261021`의 `closet/closet.json`, `town/town-navigation.json`, 화면 캡처 및 로그. 코드와 재현 검사는 Git에 보관한다. 실제 문자·이메일·회원 변경·음성 재생성·Drive 업로드는 하지 않았다. 사용자 미추적 `docs/claude-design-review-20261018.md`는 수정·스테이징하지 않았다. 운영 배포 결과는 후속 기록으로 구분한다.

- **운영 반영 완료:** 기능은 main `c24189d9`에 반영됐고 Pages [실행 39542552069](https://github.com/docssam1/lete-on/actions/runs/39542552069)이 성공했다. 운영 도메인의 변경된 화면·스크립트·스타일·카탈로그·초상화 **81파일 전부 HTTP 200 및 로컬 검증본과 SHA-256 일치**를 확인했다. 결과는 기존 검수 산출물 폴더의 `deployment.json`에 보관했다. 핵심 결과와 화면도 이 채팅의 기존 시각화 폴더 아래 `nm-character-review-20261021`에 복사했다. 배포 확인 뒤 이 완료 문구만 추가하며 기능 코드는 그대로다.

- 후속 소개 문구 수정(2026-10-21): `characters.html`의 남자아이/여자아이와 `about.html`의 소년/소녀 표기를 기존 캐릭터 이름 유준/유빈으로 맞췄다. 영어 Yujun/Yubin·중국어 宥俊/宥彬 및 소개 그림 대체 텍스트도 언어 변경에 맞춘다. 학생이 옷장에서 직접 정한 이름에는 영향을 주지 않는다. 한영중 언어 전환을 실제 로컬 브라우저에서 두 페이지씩 확인해 6조건 통과했다.


### 학습 점검 전용 마스터 계정 · 소개 뒤 승인 화면 — 2026-10-21

- 원장님이 지정한 아이디/확인 코드로 **전체 학습 점검 전용** 계정을 만들었다. 사용자 답변에 따라 학생 관리 권한은 주지 않았다. 실제 아이디·확인 코드·해시·세션은 공개 Git/검사/문서에 적지 않는다. 기존 관리자 계정과 보호자 계정은 변경하지 않았다.
- 소개의 상단 ‘넘어가기’와 하단 입장 버튼은 `access.html` 승인·로그인 화면으로 간다. 보호자 이메일 로그인·가입, 마스터 점검 로그인, 가입 전 둘러보기를 선택한다. `index.html?auth=1&enter=1`은 이미 온보딩한 사용자도 보호자 인증/승인 상태 화면을 연다. 기존 OTP→비밀번호→연락처 등록 흐름을 그대로 사용한다.
- 마스터 인증은 `nm-review` Edge v1과 서비스 역할 전용 `nm_review_rpc`로 분리했다. 비공개 `nm_private.review_accounts`에는 bcrypt 해시, `review_sessions`에는 임의 256비트 토큰의 SHA-256만 저장한다. IP당 8회·아이디당 20회/15분 제한, 2시간 만료, 계정 비활성화/로그아웃 시 검증 실패를 적용했다. JWT 자동 확인을 끈 이유는 이 함수가 점검 전용 opaque 세션을 직접 검증하기 때문이다. 관리자 토큰·회원 승인·학생 명단·연락처·문자 API에는 쓸 수 없다.
- 마이그레이션 `20261021060000_nm_learning_review_access`를 적용했다. CLI `migration new`로 만든 로컬 파일의 버전은 실제 서버 migration 목록으로 확인한 적용 버전에 맞췄다. 원격 반영 전 DDL과 DB 기능 검사를 트랜잭션에서 실행 후 rollback했고, 실제 적용 후 보안 advisor와 권한을 확인했다. 새 비공개 2표의 RLS 정책 없음 INFO는 공개 권한 없이 전부 거절하는 설계이며 anon/authenticated의 표 조회 및 RPC 실행은 차단돼 있다.
- `?review=1`은 URL만으로 활성화되지 않는다. 먼저 서버 세션을 검증하고 실패/만료/연결 오류면 승인·로그인 화면으로 돌려보낸다. 토큰은 탭의 sessionStorage에만 저장하며 비밀번호를 저장하지 않는다. 점검용 진도·캐릭터·코인은 `nm_review_state_v1_<계정>`에 따로 저장한다. 기존 `nm_state_v1`, 형제 슬롯, 보호자 로그인 값은 읽어서 복사하거나 덮어쓰지 않는다. 점검 모드는 실제 보호자·회원·클라우드 저장 연결과 계정 설정/학생 슬롯을 사용하지 않는다.
- 점검 모드에서는 상단에 ‘학습 점검’과 로그아웃을 계속 보여 준다. 전체 학습 유닛의 잠금을 열며, 점검용 초기 코인 1,000은 실제 학생 잔액과 관계없다. 실제 결제·회원 기간·승인 정보에 변화가 없다. 일반 접속의 기존 저장 키와 승인 판단은 그대로 유지한다.
- 담당: Codex가 서버/세션/앱 통합·검증, Claude CLI Sonnet이 승인 화면 HTML/JS/CSS 3파일을 분담했다. 공개 코드에 실제 확인 코드를 적지 않았으며, 계정 생성/라이브 인증은 별도 비공개 서버 작업으로만 실행했다.
- 검사: Edge 핸들러 4그룹(행동/필드 허용 목록·요청 제한·오류 비노출·역할 검사), DB 트랜잭션 검사(잘못된 코드·정상 로그인·상태·관리자 접근 불가·비활성화·로그아웃·분산 IP의 아이디 제한·권한 차단), 실제 운영 Edge 로그인/상태/관리자 행동 거절/로그아웃 후 토큰 무효화를 통과했다. 실제 토큰은 출력하지 않았다.
- `check-review-access-browser.js`는 390/1280px·한영중, 소개→승인→마스터 로그인, 전체 유닛 접근, 별도 진도/포인트, 기존 학생/슬롯/보호자 세션 보존, 실제 학생 관련 백엔드 호출 0, 로그아웃/가짜 세션 거절, 기존 온보딩 사용자의 보호자 인증 진입을 확인했다. 기존 가입/인증 브라우저 25+회원2와 소개 통계 검사도 통과했다. 브라우저 검사는 모의 API만 쓰고 실제 이메일·문자를 보내지 않는다.
- 근거: `/tmp/nm-review-access-20261021`의 JSON·로그·화면. 기존 미추적 Claude 디자인 문서는 보존했다. 서버 반영은 완료됐으며 정적 화면의 main·Pages 상태는 배포 확인 기록과 구분한다.

- **운영 반영 완료:** 기능은 main `6f687650`에 반영됐고 Pages [실행 39553228284](https://github.com/docssam1/lete-on/actions/runs/39553228284)이 성공했다. about·access HTML, 로그인 JS/CSS, 점검 세션, main·styles·index **8파일 모두 운영 HTTP 200 및 로컬 파일과 일치**를 확인했다. 옆 브라우저에서 소개를 새로고침하고 실제 ‘넘어가기’를 눌러 승인 화면으로 이동한 뒤, 요청한 점검 계정으로 로그인해 모드 선택 화면과 ‘학습 점검’ 표시를 확인했다. 계정에는 학생 관리 권한이 없다. 결과·화면은 이 채팅의 기존 시각화 폴더 아래 `nm-review-access-20261021`에 보관했다.

### 음성 중첩·작은 화면·자동 접속 재검수 — 2026-10-21

- 사용자 실제 제보에 따라 앞선 검사의 누락을 수정했다. 앞선 음성 검사는 안내 MP3끼리의 전환/실패만 확인해, 별도 성공 음성·900ms 강제 후속 안내·화면을 떠난 뒤의 예약 호출을 놓쳤다. 화면 검사도 점검 띠로 줄어든 실제 높이와 일부 비격자 위젯을 충분히 다루지 않았다. 전수 청취/전체 프로그램 무결점으로 표현하지 않는다.
- `app/voice.js`가 현재 `NM_TTS_OMNI`만 재생한다. index의 예전 Google 연결표 로딩, 기기 TTS fallback, 예전 성공 안내 MP3 재생 경로를 제거했다. 성공 피드백은 말 없는 짧은 합성음이며, 녹음이 없는 동적 문장은 화면 글을 유지한다. 기존 녹음 자산은 삭제/재합성/재업로드하지 않았다. 안내 교체·화면 전환·학습 단계 전환·탭 숨김/퇴장 때 정지하며, BroadcastChannel로 같은 사이트 탭의 중복 낭독을 막는다. 늦은 재생 실패가 다른 목소리를 시작하지 않는다. 실험실의 다시 듣기도 같은 재생기를 이용한다.
- 연습의 첫 설명을 ‘설명 다시 듣기 → 문제 풀기’로 분리했다. 문제 화면은 안내/문제·숫자판을 명시적으로 묶으며 작은 화면에서도 주요 응답 버튼이 보이도록 한다. 위젯은 안내와 작업 구역을 분리하고 무조건 확대되던 장면 대신 실제 가용 높이에 맞춘다. 3D 메뉴는 작은 화면에서 고정 행에 배치해 투영 좌표를 보정한 뒤 다시 겹치던 문제를 막는다. 아주 낮은 가로 휴대폰·긴 읽을거리/큰 활동판의 읽기 가능한 스크롤 fallback까지 무조건 없앤 것은 아니다.
- 원장님 명시 답변: **다시 열 때마다 승인·로그인부터**. `app/entry.js`는 직접 index 접근·새로고침·이전 방문 복구를 access로 돌린다. 둘러보기/마스터는 사용자가 방금 선택/로그인한 1회·60초 진입 표만 소비한다. 마스터 권한은 그 뒤에도 기존 서버 세션으로 별도 검증한다. 보호자 로그인 화면은 저장된 인증을 자동 복원하지 않고 다른 탭의 로그인도 가져오지 않는다. 학습 기록·캐릭터·학생 슬롯은 삭제하지 않는다. 둘러보기로 예전 로컬 승인 권한을 재사용할 수 없다. index의 옛 자동 인트로 재생도 제거했다. 소개 페이지와 수업별 영상/자산은 유지한다.
- `?ws=`와 언어는 승인 진입을 거쳐 이어갈 수 있게 전달한다. 로그인하지 않은 보호자 화면의 학습 복귀 버튼은 승인 화면으로 돌아가며, 로그인·비밀번호 지정·연락처 등록 뒤 학습으로 이동한다. `auth=1&review=1` 조합으로 옛 점검 토큰을 자동 재사용하는 경로도 막았다. 서버/회원 기간/승인 권한·문항·정답은 변경하지 않았다.
- 검사 근거는 `/tmp/nm-audio-entry-20261021`이다. 현재 OmniVoice 764개 전부 디코딩 통과, 3언어 재생·빠른 전환·과거 실패 무시 검사 통과. 새 브라우저 검사는 390×667·603×673·1280×720 및 390×844 한영중에서 모드 버튼 충돌·44px 터치·실제 학습 숫자판/확인·정답 제출·화면 이탈/예약 음성/다중 탭 정지·재진입 로그인 정책을 확인한다. 별도 WebGL 검사 결과/운영 반영은 후속 완료 기록으로 구분한다.
- 기존 profile-auth 38건(신규 자동 복원 차단 포함), 가입/회원 브라우저 25+2건, 교구/격자 화면 회귀 검사도 실행했다. 기존 비진입 회귀 검사에는 로컬 서버에서만 entry fixture를 주입해 그 검사 대상과 새 진입 정책 검사를 분리했다. 운영 쓰기·실제 문자/이메일 발송은 하지 않는다. 기존 사용자 미추적 Claude 검수 문서는 수정/스테이징하지 않는다.

- 로컬 완료 확인: 실제 WebGL 3D 메뉴 5조건과 대체 2D 메뉴 5조건, 각 조건의 N-01/N-06/A-01 활동 15화면씩에서 버튼 충돌·응답 위치·가용 영역을 검사했다. 셈 그림은 작은 판에서 물건 끝이 잘리지 않도록 48px 누름 영역의 행으로 정렬하며 그림/종류/개수/정답은 유지한다. 숫자판 정답 제출 후 다음 문제로 넘어가는 동작도 확인했다. 9개 격자 화면 조건 및 32개 교구 조건의 입력/전환 검사가 통과했다. 음성 재생/가입·회원/학습 점검 계정 회귀 검사도 최종 통과했다. 정식 배포 확인은 아래 후속 기록에 남긴다.

- 배포 캐시 보완: 본체/CSS뿐 아니라 동적 3D 메뉴 import와 실험실 6페이지의 공용 음성 스크립트에도 버전 주소를 붙였다. 재접속 시 이전 캐시와 수정된 재생/배치 코드가 섞이지 않게 한다. 내용/문항 변경은 없다.

- **운영 반영 완료:** 기능 main `d9ae39a4` 및 캐시 보완 main `b7c00f70`을 반영했다. Pages [실행 39603411620](https://github.com/docssam1/lete-on/actions/runs/39603411620) 성공. 변경된 운영 화면·스크립트·스타일·실험실 HTML **17파일 전부 HTTP 200, 로컬 검증본과 SHA-256 일치**를 확인했다. 운영 index에 점검 URL로 새로 접속해도 승인·로그인 화면으로 이동함을 옆 브라우저에서 확인했고, 그 화면을 열어 두었다. 기존 열린 학습 창은 이전 JS가 실행 중일 수 있으므로 새 접속 화면에서 다시 시작해야 한다. 이 완료 기록 외 기능 소스는 검증본 그대로다. 증거는 이 채팅의 기존 시각화 폴더 아래 `nm-audio-entry-20261021`의 `deployment.json`, 화면 및 검사 결과에 보관했다.


### 승인·로그인 창의 마스터 점검 통합 — 2026-10-21

- 사용자 요청에 따라 승인·로그인 한 카드 상단에 보호자 로그인 / 마스터 점검 탭을 배치했다. 접혀 있던 별도 점검 메뉴를 없애고, 같은 창에서 마스터 입력칸을 바로 열 수 있다. 마스터는 기존 서버 검증·학습 전용 권한을 사용하며 이메일 인증을 요구하지 않는다. 보호자 안내는 기존 회원 이메일/비밀번호와 최초 가입 인증을 구분한다.
- 한영중, 390/1280px, 방향키·Home/End 탭 이동, 44px 이상 입력/버튼, 탭 변경 시 코드 폐기, 오류 후 재시도, 점검 진도/포인트 분리·로그아웃·잘못된 세션 차단 및 보호자 진입 검사를 통과했다. 기존 음성/재접속/학습 화면 브라우저 검사도 실행했다. 모의 인증만 사용하며 실제 이메일/문자 전송과 서버 변경은 없다.
- 담당 Codex, 기존 ui-ux-pro-max/GFIELD UI 기준 적용. 증거 `/tmp/nm-unified-login-20261021`. 운영 배포 완료 여부는 후속 검증으로 구분한다. 기존 미추적 Claude 디자인 문서는 보존한다.

- **운영 반영 완료:** main `c264d504` 및 Pages 실행 [39605015268](https://github.com/docssam1/lete-on/actions/runs/39605015268) 성공. 로그인 HTML/JS/CSS 3파일 운영 HTTP 200, 검증본과 SHA-256 일치. 옆 브라우저에서 새로고침하고 마스터 점검 탭을 열어 같은 창의 입력 화면을 확인했다. 증거 `nm-unified-login-20261021`을 이 채팅의 기존 시각화 폴더에 보관했다. 실제 로그인 정보는 입력/저장하지 않았다.


### 공통 로그인 입력창으로 단순화 — 2026-10-21

- 사용자 정정: 점검 선택 버튼 자체가 불필요하다. 직전 두 탭 설계를 대체하고 이메일 또는 아이디 / 비밀번호 / 로그인 한 폼만 표시한다. 이메일은 기존 보호자 비밀번호 인증, 아이디는 기존 학습 점검 서버 인증으로 보낸다. 별도 마스터 버튼·탭·안내는 로그인 화면에서 없앴다. 서버 검증 전 클라이언트의 아이디만으로 권한을 부여하지 않는다.
- 가입/비밀번호 복구는 기존 이메일 OTP→비밀번호 설정→연락처 등록 경로를 이용한다. 정상 이메일 로그인 직후의 단일 진입 표(60초·1회)에 사용자 id만 담아, 같은 id의 로그인 세션을 한 번 연결한다. 비밀번호/토큰은 진입 표나 URL에 담지 않는다. 재접속·새로고침에는 기존 로그인 창 우선 정책을 유지하며 다른 탭 로그인 자동 수용도 차단한다. 점검 권한/진도 분리는 기존대로 서버가 검증한다.
- Codex가 기존 UI 및 Supabase 스킬 기준으로 구현했다. Supabase 공식 비밀번호 인증 문서와 현재 변경 로그 확인, 신규 서버 API/DDL/권한 변경 없음. profile-auth 39건과 기존 가입/회원 브라우저 25+2건, 음성/재접속/활동 화면 5조건 검사를 통과했다. 공통 폼의 양쪽 인증과 이메일 로그인 후 중복 로그인 방지, 실제 발송 없는 회귀 검사 결과는 `/tmp/nm-single-login-20261021`에 둔다. 기존 사용자 미추적 Claude 문서는 보존했다. 배포 상태는 후속 기록으로 구분한다.

- **운영 반영 완료:** main `d64a5a4a`와 Pages [39606095075](https://github.com/docssam1/lete-on/actions/runs/39606095075) 성공. 런타임 7파일 전부 운영 HTTP 200/로컬 검증본과 SHA-256 일치. 공통 폼에서 마스터/보호자 양쪽 인증, 한영중 이메일 로그인 직후 두 번째 로그인 없음·재접속 로그인 요구·가입/복구 링크 통과. 옆 창에서 별도 점검 선택 버튼 없이 이메일 또는 아이디 / 비밀번호 / 로그인만 표시됨을 확인했다. 결과·실제 화면은 이 채팅의 기존 시각화 폴더 아래 `nm-single-login-20261021`에 보관했다.


### 마법책 첫 화면·책 펼침 로그인 — 2026-10-21

- 사용자 정정: 기존 네모 로그인 폼을 첫 화면으로 쓰지 않고 수의 마법다운 입구로 디자인하며, 둘러보기를 누르면 책이 열리며 로그인이 나타나도록 한다. 파랑 표지·기존 유준/유빈 PNG를 사용한 마법책 입구와 두 쪽 속지를 구현했다. 표지/둘러보기/상단 로그인은 동일한 책을 연다. 가입 전 실제 체험은 책 안의 별도 링크로 유지한다. 방금 만든 공통 이메일/아이디 로그인·서버 권한은 그대로 이용한다.
- 표지가 경첩을 중심으로 넘어가고 오른쪽 속지에 입력칸이 나타난다. 좁은 휴대폰은 오른쪽 속지를 넓게 보여준다. native dialog와 키보드 초점 순환·ESC/닫기·닫은 뒤 입력 비밀번호 폐기·reduced motion을 적용했다. 애니메이션이 끝나야만 인증을 할 수 있는 추가 대기는 없다. 자동 음성/영상 재생은 없다.
- Codex가 기존 GFIELD 디자인/UI UX 스킬을 적용했다. 기존 승인 캐릭터 원본과 마을/3D·문항은 변경하지 않는다. 375/390/734/1280px와 667×375 가로 화면, 한영중, 실제 표지 전환·대체 정지 화면·포커스/44px/16px·가짜 API의 기존 계정 인증 회귀·5조건 학습 화면 검사를 통과했다. 실제 외부 인증/메일/문자 호출 없음. 근거 `/tmp/nm-book-entry-20261021`.
- 마을에 대한 의견은 사용자에게 전달했다: 현재 완성도/길 찾기는 기존 만화풍, 조작 재미는 3D가 좋고 기본 만화풍+선택 3D를 제안했다. 마을 기본값은 이 의견만으로 바꾸지 않았다. 기존 미추적 Claude 디자인 문서는 보존했다. main/배포 완료는 후속 검증으로 구분한다.

- 표지 전환의 초반이 너무 빠르게 사라지지 않도록 회전 가속을 조정하고 CSS 캐시 주소를 갱신했다. 7조건 실제 애니메이션/정지 화면 검사를 다시 통과했다. 기능 main `8e3e8728`와 회전 보완 `a937b946`까지 원격 반영됐으나 자동 Pages 실행이 아직 생기지 않아 운영 반영 확인을 계속한다.


### 원래 초록 마법책 복구·로그인 연출 / 만화풍 마을 기본 전환 — 2026-10-21

- 사용자 지적 수용: 기존에 힘들게 만든 디자인을 확인하지 않고 새 파랑 책/캐릭터 입구를 만든 것은 잘못이었다. 그 입구를 걷어내고 `promo/index.html`의 실제 초록 가죽 마법책 표지 구조, `promo/book.css`, `promo/front-page.css`, `grimoire-emerald.webp`, `promo/cover-math.js`를 그대로 재사용한다. 해당 원본 자산/스크립트/소개는 수정하지 않았다. 언어 선택과 영중 표지 문구도 원래 것에 맞췄다.
- 둘러보기/책 클릭 시 기존 표지의 실제 위치·별 캔버스·현재 숫자 모습을 복제해 책등을 축으로 1.4초 동안 펼치며 같은 책 속 로그인으로 이어진다. 비디오·새 음성은 재생하지 않는다. 원래 수식 `8+7→8+2+5→10+5→15`는 클릭 전 자동 반복, 로그인 중 일시정지, 닫으면 재개한다. 왼쪽 속지의 기존 표어는 마법사가 글을 쓰듯 글자별로 보이며, 입력칸/로그인 동작은 글쓰기 완료를 기다리지 않는다. 닫기/ESC/초점 순환/동작 줄이기/크기변경·탭 숨김 정리를 유지했다.
- 사용자 새 지시: 3D 마을 이동이 어려우므로 기존 만화풍 마을을 개선해 기본으로 바꾼다. 기존 `assets/map.jpg`, 건물 위치·캐릭터·분수는 유지한다. 최초 카메라는 전체 지도, 건물/큰 하단 6개 버튼은 이동·확인 모달 없이 직접 입장(잠긴 학습은 기존 제한). 마을 메뉴에 로드맵·도감·잡지·우편·리포트·외부 관문 3개를 모으며 작은 화면에서도 접근 가능하다. 확대/지도 전체 보기는 선택 조작이다. 3D 마을 모듈과 학생 데이터는 보존하고 자동 3D 전환만 멈췄다.
- 검증: 마법책 375/390/734/1280 및 가로 화면 7조건, 실제 자동 숫자 이동·동치식 4단계·표지 회전·글자쓰기·로그인 양쪽/중복 로그인 없음·별도 점검 권한 검사 통과. 마을 한영중·6조건에서 전체 지도/6곳 한 번 입장·키보드·외부 관문 보존·포인트/진도 유지 통과. 옷장 한영중 4조건의 이름/꾸미기/정확히 1회 결제/실패 롤백 회귀와 배포용 roadmap-sync self-test 33·ladder·stages·about-stats 통과. 실제 이메일/문자/프로필 서버 쓰기 없음.
- 담당 Codex, 기존 UI UX/GFIELD 스킬 적용. 근거 `/tmp/nm-original-book-20261021`; 이전 파랑 책 이미지는 현행 디자인이 아니다. 사용자 미추적 Claude 디자인 문서는 보존한다. 자동 Pages 실행이 재개됐으므로 앞선 GitHub 로그인 요청은 더 이상 필요하지 않다. 최신 수정의 운영 반영은 후속 배포 확인으로 구분한다.

- 복구·마을 기능 main `0ecb6d82` 반영. 원래 표지 자산/수식 코드/지도 원본을 수정하지 않았음을 diff로 확인했다. 실제 숫자 반복→물리 표지 열림→글자쓰기·로그인을 녹화한 `original-book-preview.webm`과 6조건 마을 화면을 이 채팅의 기존 시각화 폴더 아래 `nm-original-book-20261021`에 저장했다. 현재 최신 배포 실행 생성은 기다리는 중이며, GitHub 공식 상태의 Actions/Pages는 정상이다.

- **운영 반영 완료:** 기능 main `0ecb6d82`, 배포 대상 `acb3c4a2`, Pages [39613924267](https://github.com/docssam1/lete-on/actions/runs/39613924267) 성공. 운영 런타임 6파일과 기존 표지/CSS/숫자 애니메이션/지도 5파일 모두 HTTP 200·로컬 검증본과 SHA-256 일치. 운영 브라우저에서 원래 표지→둘러보기→책 펼침/글자쓰기→기존 마스터 서버 로그인→만화풍 마을 입장을 실제 확인했다. 점검 계정은 실제 학생 데이터와 분리되며 첫 출석 점검 코인 3만 반영됐다. 운영 마을 창을 유지하고 임시 GitHub/로컬 미리보기 탭과 전용 로컬 서버는 정리했다. `deployment.json`, `cover-live.png`, `open-live.png`, `town-live.png`, 원래 책 연출 영상은 기존 시각화 폴더의 `nm-original-book-20261021`에 보관했다. 이 기록 외 런타임은 검증본 그대로다.


### Original desk and compact village panel — 2026-10-21

- User confirmed restoration of the original wizard desk, then specified the bright forest / white desk background from the attached photo. Restore book, green leather mat, props, paper tags, brass controls and original logo from `2fda3cc63`; retain the existing bright forest, sill, ash desk and daylight. Keep compact 44px control rows, all nine routes, keyboard/reduced-motion behavior and scene cleanup. No new art or voice.
- Additional request: remove the village's duplicate six-button building toolbar and large lower banners. Buildings open directly from the original map. Learning Journey and Grade Rooms move into a small right panel; existing tools, outside gates, zoom and mute are under More. The portrait phone panel starts closed and supports keyboard/Escape. Account permissions, student data and point/progress rules are unchanged.
- Codex used the existing GFIELD / UI UX guidance. Local evidence: `/tmp/nm-original-desk-20261021`. Passed six village viewport/language cases (all buildings, keyboard, whole map, no duplicate toolbar, preserved progress/coins), four closet regression cases, five actual WebGL app/layout/voice/entry cases, desktop 3D props and nine controls, and roadmap-sync self-test 33 / ladder / stages / about-stats. No production emails, SMS or student writes. The user untracked Claude review document is preserved. Main publication and actual Pages deployment are recorded separately after verification.

- Feature published to main `474cd2809ca0eb67ba27f07f8e9d8f72f70a6374`; remote tree matched the verified local tree `67737994d9870d0e8c1b752757b7c35ec01c631c` before publication. Five actual WebGL app cases, desktop nine-button/prop/keyboard checks, six map cases and four closet cases all passed. Artifacts are in the chat visualization folder under `nm-desk-panel-20261021`. Pages completion is still pending; source publication is not deployment confirmation.

- Latest user correction supersedes the contain/whole-map presentation above: the village illustration must fill the entire screen, with no flat blue margins. The camera now starts at cover scale and the viewport reaches all screen edges. The small side panel overlays the map. On narrow screens the More panel retains text entries to reach cropped buildings without joystick/walking. Six viewport/language cases passed again for full image coverage, map/menu routes, keyboard and preserved coins/progress. Final map proofs are `full-town` (earlier `town` images show the superseded letterboxed layout).

- Final full-screen map source is main `619939d8e85644f5fc28a24db3e8db9593f3d4c9` (tree matched locally before publication). At 2026-10-21 14:48 UTC Pages run 39619947274 started for the earlier `c75cdfc2` revision; that is not proof of the final cover-scale map deployment. Verify the final four runtime file SHA-256 values, then the actual UI. Current `nm-desk-panel-20261021/deployment.json` records pending status until those match.


### Restore the attached pearl desk photo / UX copy review — 2026-10-22

- Latest photo `3398.jpg` supersedes the preceding leather/brass desk interpretation. Restored the complete bright forest/white ash desk, pearl cards, serif wordmark, constellation mat and pale book from `3e33e1bdb`. Wide/normal-height screens retain object-adjacent labels as in the photo; portrait/small/very short screens keep stable 44px rows. Updated dynamic module/main cache URLs. The full-screen illustrated village and its small side panel are retained.
- Local title proofs: 1280x735 photo reference, 960x552 landscape phone, desktop props/nine buttons/keyboard, plus 390px Korean/English/Chinese and short landscape bounds. Actual-WebGL app/entry/audio/layout regression passed in five viewport/language cases; roadmap-sync self-test 33 / ladder / stages / about-stats also passed. Evidence `/tmp/nm-pearl-copy-20261022` and `/tmp/nm-pearl-restore-20261022`. Publication/deployment are separate from local checks.
- User also supplied Toss `ux-writing/SKILL.md`. Read the complete linked skill and its design quality-bar G6/G7/G8 reference. Built an AST inventory of Korean literals/template text in 37 app JS sources (3,335 entries, including content/developer text to classify). Proposed 13 groups of visible UI wording corrections, including learner-facing unit/thread jargon, mixed tone, missing recovery actions and the report's actual trailing-seven-day period. Following that skill's explicit before/after approval requirement, requested confirmation before changing copy. No copy replacements are applied at this point. The proposal/inventory JSON is local, not a new project task board.
- Codex, existing GFIELD/UI UX guidance plus the user-linked Toss writing guidance. Math questions/answers, membership rules, voice recordings and the user's untracked Claude review file are preserved. No production email/SMS/student writes.

- Photo restoration feature published to main `282ebfccd7e2717662d15b6facaf56edf97f573a`, matching verified local tree `0a14ca417c2046798839b463b40e1d2efff8a58d`. All local gates above passed. Copy proposals remain awaiting user confirmation; no copy replacements were included. Main publication is complete; actual Pages verification follows separately.

- **Deployment verified:** Pages run [39649360257](https://github.com/docssam1/lete-on/actions/runs/39649360257) succeeded for `d399315d` (feature `282ebfcc`). Runtime index/main/title3d and the retained map CSS all return HTTP 200 and match the local SHA-256 values. Actual production book login and the restored pearl desk were verified with the existing learning-only master account; evidence is in the chat visualization folder `nm-pearl-copy-20261022/deployment.json`, `desk-live.png` and `title/photo-ko.png`. The displayed master coin count remains 1003; no student progress was edited. The 13 copy proposal groups still await the user confirmation requested by the linked Toss skill; they have not been applied.

### Correct the remaining desk composition mismatch — 2026-10-22

- The user's repeated 3398.jpg correction supersedes the compact-row exception recorded above. Merely restoring the pearl palette did not restore the small in-app pane: forced portrait selection below 760px and fixed bottom rows shrank the central book and detached controls from the props. Removed that toolbar entirely. Use the actual aspect ratio for the original scene; retain the photo's bright forest, white desk, large book/constellation ring, four corner props and four small prop labels. In near-square panes the greeting stays at upper right, with a bounded text width so the central wordmark remains visible.
- Labels separate within viewport bounds instead of separating then clamping back over one another. Placement is cached between layout changes and refreshed after late font loading. Where space permits, retain an exposed selection spot on each 3D prop. Very short portrait layouts prioritize the full 44px labeled controls. All nine routes and original approved assets remain. The illustrated full-screen village, book login, narration and curriculum were not changed; main/index changes only refresh the title module cache URLs.
- Added screenshot cases for the actual review pane (734x686), small tablet (603x625) and short portrait (390x619), with central-book size and no-wide-toolbar assertions. Existing 9-button, 3D prop and keyboard checks now also exercise the actual review pane and small tablet. Diagnostic output records any blocked prop separately. All three full interaction cases (review pane, small tablet, portrait phone) passed; reference-landscape and short-phone layout checks also passed. The final actual-WebGL app/entry/audio regression passed in all five Korean/English/Chinese viewport cases, with no control overlap, activity scrolling or external writes. Deployment gate checks roadmap-sync self-test 33 / ladder / stages / about-stats passed.
- Codex, using the existing GFIELD/UI UX guidance. Evidence: this chat's existing visualization folder under `nm-spatial-desk-20261022`. The Toss wording proposal remains pending the already requested user confirmation; no proposed copy changes are applied. The protected untracked Claude design document is untouched. Main publication and actual deployment verification follow separately.

- **Deployment verified:** feature main `82b1c264cd69c28972bf0d2c156763f5e0eefb74`, verified tree `16ca116d911d4aa52a7acd22478ac7f1d694d799`. Pages [39658997924](https://github.com/docssam1/lete-on/actions/runs/39658997924) succeeded. All three changed runtime files return HTTP 200 and match local SHA-256. Reload correctly required login; the existing learning-only master account then displayed the large central book and separate prop-adjacent buttons in the actual 734px in-app pane, with no bottom mode toolbar. Saved `nm-spatial-desk-20261022/desk-live.png` and deployment evidence; left that operating screen open. Master coins remain 1003, with no student data edits or messages. The previously requested wording confirmation is still pending. This final verification entry changes documentation only.

### Apply all 13 approved UX wording groups — 2026-10-22

- The user explicitly approved every group in the previously presented before/after proposal. Applied the linked Toss ux-writing guidance after that confirmation: clearer character/grade/name prompts; the same clear skip question across age overlays and explicit next/practice actions; visible unit/thread jargon becomes 학습 단원/학습 유형; worksheet help drops generator jargon; empty/error states explain the next action; registration failure identifies the student; login success names the destination; report labels reflect the actual trailing seven days. Report period translations also match that same existing calculation. Existing math content, identifiers, comments, auth/membership rules, recordings and restored desk/village composition are unchanged.
- A longer learning-type label exposed the existing intrinsic-width overflow of the exam select on mobile. Added only min-width:0 to its flex sizing so the selector stays within its existing row. Updated cache URLs for the affected shared scripts/styles and their app/standalone HTML consumers. No new dependency, service or asset.
- Codex in this Mac worktree; existing user-linked Toss guidance, with approval now received. Syntax/diff checks and roadmap-sync self-test 33 / ladder / stages / about-stats passed. Focused local browser checks cover 390/734/1280px: character and grade flow, empty-name recovery, both skip actions still reach practice/discover, report seven-day fixture yields 14 problems/50% and excludes an older 999-problem record, and exam type selection uses the new label. External services are blocked/mocked; no production registration, email/SMS or student writes. Evidence is in this chat's existing visualization folder under `nm-copy-approved-20261022`. The protected untracked Claude review document is untouched. Publication/deployment verification follows separately.

- **Approved copy deployment verified:** feature main `cff7c199d34053afd74a40bd1d669e8136f114de`, tree `11bbfe3ae0bf5eee8e9d7653e054e928ef47cae3`; Pages [39704335779](https://github.com/docssam1/lete-on/actions/runs/39704335779) succeeded. All nine affected runtime files return HTTP 200 and match local SHA-256. Actual existing master login then opened the restored desk and worksheet type picker, showing 학습 유형 직접 선택 / 학습 유형 and a bounded select. Saved `nm-copy-approved-20261022/copy-live.png` and deployment evidence; the operating picker is left open. Master coins remain 1003, no worksheets/messages/registrations were sent. All 13 approved groups are applied; the earlier waiting-for-copy-approval notes are superseded. Final verification entry changes documentation only.


### Age-required diagnostic intake, monthly plan and adjustable pace — 2026-10-22

- Codex on Mac, `codex/nm-program-review-20261021`. User asked for a simpler intake, required age, independent actual grade versus studied math, middle/high topics for accelerated elementary learners, current-month/year forecasts, reference academy paths, and arithmetic preparation two calendar months before new curriculum study. Latest request explicitly authorizes manually increasing/decreasing pace against the supplied references. Original book/login/desk/cartoon-town design is preserved.
- Intake is now common birth year + actual grade, then three sources: studied topic / completed books / first steps. Study band (foundation/elementary/middle/high) is independent of actual grade. Age is required on all routes. Existing completed multi-book choices (SOMA 2019, Miracle, Dunoro) and fixed 20-question 6/10/4 generation are preserved. An already answered fixed run is never regenerated; a legacy result can add missing profile information while retaining answers.
- After the result: 12/24/36-month forecast from today, actual age/grade, course/session spans and all-course finish milestones. January age and March grade transitions are separate. Every arithmetic-start month shows the corresponding preparation connection month +2; already-studied school content is retained and gaps/next topics are addressed. These are preparation forecasts, not completion claims or automatic advancement.
- Pace 0.7/0.85/1/1.25/1.5 and weekly frequency can be previewed with before/after completion dates. Only explicit Apply stores actual learner pace/frequency (existing road settings); answers, course/session progress, point balance and workload amount stay intact. A director-managed plan remains controlled by existing administration; the diagnostic preview cannot replace that plan. Diagnosis scores never automatically increase pace.
- User Drive references read: folder `1wIVY-wXuEtq9zHikM377z5j5YD8P-U6Q`; new folder `1yQvP_416MstDfmsm3oQI0iJ94jzYAAG_`, index document `1Tpcm6vWT00gDm4I3jxrE4pt6cKeevP1g`, updated roadmap README `1UsK7wDAwalNYzfzdS5vnrUWDHTymt3Sq`. Build 35 public manifest matches local v31 source-monthly/reference-index/standard-preschool SHA-256. No large zip download or Drive mutation.
- Reference versions differ: current `roadmap/index.html` ROAD_L0/LEVELS has L0 SOMA K, Miracle 2–6, then composite arithmetic, shifted by 0/3/7/10/12 months for L0–L4. v31 S1 uses a different sequence, so it is not silently substituted. New read-only reference uses current root S1 and provenance-separated Build 35 S2–S4 (Fields S2, Premier/SOMA cases, middle/high and advanced science pathway). Full out-of-grid dates are preserved; a clipped original boundary is not inferred to be completion. Rebuild script and source hashes make this reproducible. The new Drive document’s sentence that SOMA volume papers are not implemented is historical: the verified app already supports them.
- Exact academy-level ↔ app-course equivalence remains unverified. Reference dates and user-adjusted app forecasts are shown separately, with no invented admission/class assignment. Only reference labels/intervals are included; private weekly transcripts and licensed originals remain untouched. `roadmap/` source is read-only.
- Skills: existing UI UX Pro Max / GFIELD layout guidance; Google Drive read workflow; prior user-approved UX wording retained. Pure checks passed: diagnostic-roadmap, learning-plan, placement-plan (2,800 plans), placement-paths (7,938 cases), placement-intake, placement-integration (including explicit pace apply / managed-plan rejection), Dunoro (1,500 papers), roadmap-sync self-test 33, ladder, stages, about-stats. New browser cases exercise age on all routes, elementary→middle/high selection, all three languages, mixed completed books, old-answer preservation, forecast and manual pace controls. Final browser / deployment evidence is appended after verification.
- Protected untracked `number_magic/docs/claude-design-review-20261018.md` remains untouched. No production email/SMS or real student administration is part of this change.


- **Diagnostic deployment complete:** main `2048a8cfea06c606ca972729ffe2240959e4f04a`, Pages [39719386767](https://github.com/docssam1/lete-on/actions/runs/39719386767) succeeded. Seven live runtime files returned HTTP 200 and matched local SHA-256. Production master review login confirmed required birth year/actual grade and elementary grade 4 selecting middle course 32; a disposable local browser verified all result and reference controls, languages and manual apply. Evidence is in this chat’s visualization folder `nm-intake-20261022`. Real students and their learning records were not used.

### Voice feedback truncation / slower speech — 2026-10-22

- User heard incomplete “딩동” and other clipped/odd phrases, with speech too fast. Found a concrete runtime cause: lab success calls `voiceLine`, then unconditionally rerenders the next item after 650ms (final step 700–900ms). The N-01 “딩동댕” recording lasts 0.84s even at the previous normal rate, so the shared next-prompt call cuts its ending. Earlier decode/overlap gates did not check a complete sentence before an actual transition; they were not a pronunciation audit.
- Current Omni recordings are retained. Shared playback now uses 0.8× with pitch preservation, including labs. Short lesson transitions wait while narration is actually starting/playing (30s stall bound), and the accepted-answer area is inert while waiting to prevent repeated submissions against the already-advanced state. Existing lesson-version checks cancel transitions after navigation. Hidden-tab/stop/rapid replacement behavior stays covered. Cache versions are updated for both index and shared lab loader.
- Real MP3 browser gate: all 764 files decoded, three-language playback, 0.8× / pitch preservation, full playback of “딩동댕”, short praise and long instruction before advancing, input lock/release, navigation cancellation, stop and stale rejection handling passed. Existing audio/entry/layout gate passed five viewport/language cases with N-01/N-06/A-01 and no external writes. Evidence `/tmp/nm-voice-20261022` and the chat visualization folder.
- Separate source-audio issue: existing `audio/omni/report.json` flags 74 ASR mismatches (ko 8 / en 15 / zh 51), yet every file appears in the current map. Some are likely number/Level normalization mismatches, so this is a recheck queue, not a claim that all are mispronounced. `data/voice-recheck-20261022.json` contains the eight Korean candidates. No original MP3/report/map has been deleted, synthesized or replaced in this turn.
- Generator repair for subsequent approved regeneration: verbalize check-button/math/Level markers, normalize repeated punctuation, select exact candidates with `--tasks-file`, retain originals, record spoken text + checked status + audio SHA-256, and exclude known failed/hash-mismatched candidates when rebuilding the map. Unchecked synthesis cannot be marked approved. Local Python quality-gate tests pass. Current playback map remains unchanged pending source-audio recheck.
- The existing Windows Numbers task’s last direct user instruction was stop; this chat asked whether to resume only the eight Korean candidates. Do not resume that task or claim it is generating without the user’s answer. Prepared candidate command on an authorized Windows GPU checkout: `python scripts/omnivoice-nm.py --lang ko --force --tasks-file number_magic/data/voice-recheck-20261022.json --out .omni-nm-work/recheck-20261022 --device cuda:0`. Candidates must be rechecked and accepted before any map/audio replacement; do not restart unrelated paused work or overwrite main.


- **Voice runtime deployed:** main `388b38802b350972d24ee3825f6ea603a1fe2065`, Pages [39720423734](https://github.com/docssam1/lete-on/actions/runs/39720423734) succeeded. Live index/main/voice/lab loader all returned HTTP 200 with matching SHA-256. Six standalone lab HTML pages also bump the loader query version so an old cached loader cannot retain the former player. No audio files are regenerated or removed. The Korean candidate question remains pending. Production master review attendance added 3 review coins on entering the village; real students and balances were untouched.

- **Standalone cache verification complete:** main `15f9bade944af4dfafde4a181ba79b93f23380ce`, Pages [39720826031](https://github.com/docssam1/lete-on/actions/runs/39720826031) succeeded. All six live lab HTML files matched SHA-256 and load `lab-lang.js?v=20261022-voice3`. Production reload returned to login, and the authorized master login loaded both main and voice v20261022-voice3. Dedicated review tab retains the new diagnostic setup. Final deployment/runtime JSON is in the chat visualization folder `nm-voice-20261022`; remaining work is the explicitly pending Windows regeneration decision, not a running job.


### Young learner split-number color / size — 2026-10-22

- User pointed to the live A-02 practice prompt “8을 가르면, 3이랑 얼마?” and requested matching colors and larger meaningful numbers/words for the young presentation. Source generator, exact prompt, quantities, answer and scoring remain intact. Learner grade <3, or existing young-band fallback when grade is unknown, enables this presentation; older learner presentation is retained.
- Matching roles across question and equation: whole number blue, given part green, unknown word/answer position purple. Question numerals/unknown word are 40px on phones / 48px desktop; equation 48px / 60px, with 28px accompanying text in the existing lesson sans. Typed response appears directly in the missing-number slot; delete and wrong answer restore □. No answer value is inserted into markup or key coloring before entry. The equation replaces the duplicate lower response, preserving existing keypad handling and arithmetic.
- Local real-app browser: 390×667, 603×673, 1280×720, 734×390, English and Chinese 390×844; older grade 4 remains the original presentation. Tests verify matching colors, minimum font sizes, uncut number bounds, visible answer controls at normal phone heights, 44px touch targets, one response location, delete/wrong/correct transitions, preserved coins and no external writes. Roadmap-sync and placement-integration pass. Existing GFIELD / UI UX Pro Max guidance applied. Evidence `/tmp/nm-young-split-20261022`, copied to this chat’s visualization folder before publication.
- Audio approval update: user directly approved “한국어 8문장 재생성 재개” in the Mac chat. The request was sent to Windows thread `01a0c4fc-013d-7dd1-99bc-8dea18dee7f0` (“수의마법 인수인계 정리”). That worker refuses to resume because it cannot read the Mac source thread: its host inventory has no Mac, and both explicit/implicit host reads fail. GPU checks / generation / audio changes are still zero. The Mac has no configured SSH host as an alternative. A request was sent for the Windows worker to present its own direct-user confirmation question, if available, so the user’s answer can be recorded on the accessible Windows task. Do not describe generation as running or approval as still absent in this Mac chat. Existing originals remain preserved.

- **Young split presentation deployed:** main `3cdda9f37d0738d087b7522ea83e1f393b1c3cf7`, Pages [39726236159](https://github.com/docssam1/lete-on/actions/runs/39726236159) succeeded. Live index/main/learning-stage CSS returned HTTP 200 with matching SHA-256. New cache versions are `20261022-young1`. Final viewport/color/input reports, PNGs and deployment JSON are in the chat visualization folder `nm-young-split-20261022`. Windows worker reports that its own direct confirmation question has been presented; generation is still waiting for the answer on that Windows task.


### Paper diagnosis answer entry and shared young-number cues — 2026-10-22

- User requested visible assessment printing and fields for answers entered after solving on paper, while the preceding request expands young-number cues beyond the one split-number prompt. Codex in the existing Mac worktree, branch `codex/nm-program-review-20261021`, owns these app/UI/test files. Original desk/book/login/cartoon town and protected untracked Claude review document are preserved. No audio, curriculum, generators or scoring changes.
- Diagnostic setup now offers online questions, assessment printing and paper-answer entry. Printing first freezes the same seed/scope in the current run and opens the existing A4 assessment; the original tab contains the 20 numbered answer rows. Numeric and multiple answers, signed decimals, printed choice order, explicit unknown/unlearned and adult confirmation of target-only object selection use the original `summarize` contract. Empty/invalid answers block submission without recording wrong answers. Paper time remains null. Submitting uses the same saved-result callback and age/monthly-roadmap component as online diagnosis. Switching modes retains the fixed plan, online responses and paper drafts; compatible prior fixed runs gain a paper link without rebuilding their answers. Long/nonstandard historical seeds are not silently truncated into another paper. No identity or answers go into the print URL.
- Shared young display is enabled for actual school grade below 3, with the existing young-band fallback only when grade is absent. Short prompt numerals/question words, visible quantity counters, bonds, sequences, number lines, ten-frame targets and plain concept steps gain larger meaningful text and matching colors for the same visible numbers. Existing split-specific whole/part/unknown roles remain. Choices, matching options and numeric keys do not gain answer-dependent coloring; the cue helper never reads `problem.answer`. KaTeX leaf colors retain its measured math boxes. Mutation observers follow changing visible counters and disconnect on navigation. Screen styles only; existing print/math data and older presentation are retained. Short phones use a compact question header and 44px flow controls; complex activities keep readable vertical scrolling rather than shrinking meaningful numbers.
- Skills: existing UI UX Pro Max/GFIELD design rules; PDF read/render verification. Local checks: diagnostic paper browser passed 8 cases spanning all 9 response modes, mixed Soma P/D books, middle/high multiple answers, 3 languages and phone/desktop; exact independently generated print items/seed/scope, empty-field protection, skipped versus wrong, preserved drafts/coins/progress and result-to-calendar verified. Actual A4 PDFs rendered and inspected; existing quick placement-sheet gate passed 32 sheets. All-young browser passed 180 screens (15 units × practice/lab/discover × 4 viewport/language cases); source problems stay unchanged, choices stay neutral, older typography unchanged. This samples each activity, not every random generator variant. Split input/delete/wrong/correct gate and five-case audio/entry/layout regression passed. Placement integration (6 resume contracts), prior diagnostic intake/pace browser and roadmap-sync passed. No production student writes, email/SMS or voice synthesis.
- Evidence is in the current chat visualization folder under `nm-paper-young-20261022`. Publication and production verification are recorded separately after completion. The Windows eight-line audio regeneration status is unchanged by this UI work.

- **Initial production verification:** feature main `ee1ab3af7d4afd7efcc922a79313101e8967ee6f`, Pages [39727936095](https://github.com/docssam1/lete-on/actions/runs/39727936095) succeeded; six changed runtime files returned HTTP 200 and matched local SHA-256. Existing master review login displayed both print and paper-answer actions, then all 20 middle-course rows including 2/3-part answers. Master coins stayed 1006; no answers were submitted in production. One presentation follow-up replaces raw-TeX-bearing answer-list prompts with the corresponding topic label (the question number and printed paper remain the reference) and refreshes the UI cache URL; its browser/deployment evidence follows.

- **Final deployment verified:** follow-up main `48822c5baa886031c2585c1aa3570111be603d39`, Pages [39728537980](https://github.com/docssam1/lete-on/actions/runs/39728537980) succeeded. All six affected live runtime files returned HTTP 200 with exact local SHA-256 matches. Eight paper browser cases passed again with an assertion against raw TeX in answer-index legends. Diagnostic UI cache is now `20261022-paper2`. Final hashes are `nm-paper-young-20261022/deployment-final.json`; local phone answer-entry PNG/A4 PDF and 180-screen young reports are alongside it. Production master review confirmed print/answer controls and the 20 middle-course input rows without submitting any score; balance remains 1006. The hidden review pane did not support screenshots, so the saved phone image is explicitly a local mocked-account test, not a production screenshot. Protected Claude document remains untouched. This completion record changes documentation only; verified runtime files are unchanged.


### Simplify paper marking and restore smooth illustrated-map walking — 2026-10-22

- User superseded numeric paper-answer transcription: provide an answer key, mark correct with circle, wrong with X, leave unknowns unmarked. Replaced the paper-entry form with a collapsible numbered key and 20 pairs of native toggle buttons. Re-selecting a mark clears it; selecting its opposite switches it. No numeric fields, extra unknown checkbox, or target-object confirmation. All-unmarked submission is valid and produces 20 unknowns and zero wrong answers. Existing print questions/key, fixed plan/seed, online diagnosis and monthly roadmap stay the same. Both app and standalone sheet follow this policy.
- Manual marks are stored as explicit `manualMark` evidence with null time, not invented numeric student answers. The shared paper analysis internally uses the existing scoring contract; previously explicit `n` (not learned) stays backward compatible, while new empty marks are unknown. Results identify parent/self marking and saved placement source is `paper-marks`. Unsubmitted former numeric drafts are not automatically interpreted as marks. Existing submitted online answers can migrate to their actual correct/wrong/unknown status.
- User then requested smooth character movement on the cartoon map. Found that the map's tap-to-destination handler had been removed; player movement targets never changed. Restored empty-map tapping using camera-aware coordinates. Real-time velocity easing accelerates/brakes and caps delayed-frame displacement; number buddy follows at a screen-readable distance. Actor size stays readable while zooming, walking rig changes direction and animates when motion is allowed, and reduced-motion preferences remove cosmetic bounce. Buildings still open directly; their touch targets sit above passing actors. Dragging and pinch gestures do not become walk commands; capture/release and actor taps no longer leave dragging active. RAF and temporary timers stop on leaving the map. Original map artwork, desk/book, cartoon style and tool panel remain. No 3D joystick or new asset/dependency.
- Codex on Mac in the existing branch; existing UI UX Pro Max/GFIELD rules. Paper browser passed eight scopes across three languages, mixed books and middle/high multi-answer content: key numbering/20 rows, toggle/clear/exclusive selection, 7 correct + 7 wrong + 6 unknown, all-unmarked case, preserved plan/drafts/coins/progress, no invented responses and roadmap connection. Standalone all-unmarked/toggle behavior also passed. Placement intake passed 36 paper patterns, integration six resume contracts, roadmap-sync passed, existing A4 print gate passed 32 sheets. Town browser passed six phone/tablet/desktop/landscape and language cases: continuous bounded frames, exact arrival before/after zoom, buddy following, panning without walking, pinch without walking, six direct building entrances and keyboard entrance, preserved coins/progress and zero external writes. Normal-motion rig gate is checked separately.
- Evidence uses this chat's visualization folder `nm-marks-walk-20261022`; initial outputs are local `/tmp/nm-marks-walk-20261022` and `/tmp/nm-marks-town-20261022`. Public main's unrelated Golden Bell work is merged without editing it. Protected untracked Claude design document is untouched. Publication and deployment are verified separately below.

- Follow-up user clarification: movement must be translation across the map, not spinning. Figures now keep their front-facing orientation; removed numeric-figure mirroring and whole-image hopping, while preserving the eased world-position interpolation. Companion follows at a fixed offset instead of swinging around the player on direction changes. Normal-motion limb animation remains local to the rig. New frame assertions verify constant front-facing orientation and zero whole-character rotation throughout movement. Four desktop/phone/language cases passed the final clarification, with actor conversation followed by movement, pinch/pan isolation and all six entrances. Gesture tracking is released after actor taps as well as map taps. Cache URLs advance to main `marks3` / styles `marks2`.

- **Final publication/deployment:** initial marks/walking feature main `bf3163b85210a3fd405a75bce4989de2fb2e58ce`, gesture follow-up `5d8c3b6575604bffe45497e3096312d7f1a40e2d`, final fixed-orientation translation main `46053bee2ce72edd49a6875109262fbbdf5737d7`. Pages [39731805082](https://github.com/docssam1/lete-on/actions/runs/39731805082) succeeded. All eight live runtime files (index, main, styles, paper marks, placement UI/CSS, shared paths and printed assessment) returned HTTP 200 with exact local SHA-256 matches. Final frame gates passed at 1280px with ordinary rig motion and three 390px language/phone cases with reduced-motion settings; whole-character rotation stayed zero and orientation stayed front-facing. No real student record, message or audio was changed. Evidence `nm-marks-walk-20261022/deployment.json`; retained screenshots are local fixtures. This final record changes documentation only.

### Approved production rollout — 2026-10-23

- User explicitly said “진행” after the scoped review. Proceeding with commit and DB → Edge → web rollout. Previous “not deployed” paragraphs are historical verification notes.
- Supabase migration `20261023020924_nm_privacy_consent_version.sql` is applied. Remote history generated this version; the previously unshipped local filename was aligned to the actual applied version. The migration replaces only the verified consent portion; remaining membership/admin/delivery function body matches the pre-change source. Existing data preserved.
- `nm-membership` Edge version 2 is active (JWT is verified by its existing getUser handler; gateway verify_jwt remains false). Post-migration `check-db.sql` passed in a rollback transaction with synthetic fixtures and no dispatch.
- New N-01 video remains a local preview until EVERY cue has a mapped recording in the selected language. The learning-page video button is hidden while 39 new lines remain unrecorded; existing concept notes/lab stay available. Candidate task list: `data/voice-video-20261023.json` (13 lines × 3 languages), intended for the existing Windows GPU voice workflow; no replacement of existing clips. Audio generation completion is not claimed.
- Web commit/deployment evidence follows after the actual rollout finishes. No real email/SMS or student score was submitted during rollout.
> **2026-10-26 중1·중2 교과 순서 정리 — 로컬 검증, 운영 반영 대기.** Mac Codex `codex/nm-program-review-20261021`에서 디딤돌 중1-1A·1B·중2-1A 세부 목차를 기준으로 C29의 소수·합성수→거듭제곱→인수·소인수→소인수분해→최대공약수·최소공배수→정수·유리수 덧뺄셈, C30의 곱나눗셈, C31의 문자식·방정식·좌표/그래프, C32의 유한·순환소수→식의 계산 순서로 재편했다. 새 DV8 3유형과 인쇄 높이를 추가했고 지도 설명과 캐시 버전을 맞췄다. 과정 74/세션 551 순서 검사, 중등 60묶음 분량 검사, 회차 역할, 지도 동기화, 중등 달력, 진단 계획, 무중복, C29~32 주간 8장, 학습량 175장, DV8 인쇄 18벌이 통과했다. 3-1A·3-1B PDF 4쪽의 세부 목차는 별도로 대조했다. C35~37에 주요 유형은 있지만 C36은 곱셈공식·인수분해와 이차방정식이 초반부터 혼합되고 C37에는 이전 단원 복습이 끼어 있어, 중3 순서 검수·정리가 남는다. 이번 배치는 사용자가 고른 중1·중2 순서 두 항목만 수정했다. 학생 데이터·Drive 원본·문자·음성 변경 없음.
> **2026-10-26 중1·중2 순서 수정 운영 검증 완료.** main `efd0af0d722dd625d18004ccf9b1fc8e8ed4e005`를 포함한 통합 main `59c9005524bcb3d05384ff6194e6aeac59645d97`가 [Pages 40298905228](https://github.com/docssam1/lete-on/actions/runs/40298905228)에서 성공했다. 공개 사이트의 `courses.js`·`threads.js`·`roadmap.js`·`print-head.js`·`dv.js`·`about.html` 6파일은 검증본과 SHA-256 일치/HTTP 200. 배포 첫 시도는 소개 페이지 레벨 수 1324→1327, 둘째는 주간 발송용 생성 파일 누락으로 실패해 둘 다 수정했다. 서버 함수 자체 재배포·실제 문자 발송은 하지 않았다. 중3-1A·1B 상세 목차 대조에서 C36 인수분해·이차방정식 혼합 순서가 남은 문제임을 확인했다.
> **2026-10-27 인지 단계 순서·이어서 공부 — Mac Codex / GPT-6.1 Sol, 운영 반영 확인.** 작업 브랜치 `codex/nm-cognitive-road-20261027`, 실행 main `59027a94c55370816629f44e33a27ab6751f5ae2`, [Pages 40356572025](https://github.com/docssam1/lete-on/actions/runs/40356572025) 성공. C0~C25 길 로드맵·시작점 고르기의 표지판을 과정 번호의 인지 순서로 7구간 재구성했다. C4 같은 수 묶기/구구단이 C5 세 자리 받아올림보다 앞에 표시된다. 신규 사용자의 다음 학습은 기본 C1이 아니라 C0 첫 회차, 선택한 시작점은 최근 자유 탐색 기록보다 우선, 구구단의 마법 유닛을 마치면 C5로 간다. 기존 과정 ID/tier/학습 기록/문항/발송은 변경하지 않았다. 스토리 지도는 주제별 자유 탐색임을 표시하고 과정 길로 가는 버튼을 추가했다. 로컬 검사: `check-cognitive-road.js`(C0~25 단계 중복0·경로6조건), 과정/단계 동기화, 로드맵 디자인 브라우저 18조건 및 C1 390px 인지 표지판, 이동 경로 92개 통과. 공개 도메인 index/main.js/roadmap.js 3파일 SHA-256이 검증본과 일치한다. 보호된 미추적 Claude 문서 보존, DB/음성/문자/Drive 작업 없음. UI 작업에 지필드 공용 디자인·UI/UX Pro Max 로컬 지침 적용.

### 표준 학습지 — 문자는 「과정 + 회차」 링크, 학생별 PDF는 그만 (2026-10-28)

- 원장: 「같은 과정·같은 회차는 표준 시험지가 나가야지」 「양 늘린 판 하나(1.25)」 「몇월 몇주는 문자로」 「알림톡은 안 쓴다, 단문 그대로」.
- **문항 = 과정 + 회차로만 정한다.** `NM_EXAM.weeklyEnvelope(..., {standard:true})` 면 시드가 주차가 아니라 `'S'+세션번호`(묶음 과정은 수업 번호)이고
  묶음 안 자리(seedScope)·k 도 쓰지 않는다 — 같은 회차는 언제·누가·어느 묶음으로 열어도 같다. 중등 선택 심화만 `standardScope`로 따로 구분.
  표준 학습지 번호(wsId)는 `S-C4-3`, 1.25배는 `S-C4-3-x1.25`. 표준을 켜는 곳: `ws.html`(모든 경로) · 앱 편지함 인쇄(`main.js`, 링크와 같은 학습지가 나오게).
  로드맵 회차 인쇄·「새 문항으로」(무작위 시드)는 그대로 둔다.
- **링크**: `/w/?YYWW.과정.회차[L]`(예 `2644.C4.3`, `2644.C38.2L`) → `ws.html?w=…&c=…&r=…[&amt=1.25]`. 회차 r 은 묶음 과정(중·고등 studyPlan)이면 수업 번호, 나머지는 세션 번호.
  주차(w)는 문항에도 표지에도 쓰지 않는다 — 날짜는 문자에만(2026-10-24 원장 「과정만 쓰면 되지」, 표지·학습 안내에 월호·월·주차 금지).
  학습 안내 첫 줄에만 「3회차 · 문제 UP」(1.25배 판, 원장 「많은 연습량 말고 문제 up」)을 붙인다(`cover.roundLabel`, `worksheet-series.js`가 이 링크일 때만). 앞표지는 과정별 공통 표지 그대로.
  (처음엔 「10월 4주차」도 붙였다가 이 결정을 놓친 것을 원장 지적 「표지 만든 거 있어」로 알고 뺐다.)
  없는 회차면 「이 과정에 그 회차가 없어요」. 옛 링크(`YYWW.과정`, `YYWW.토큰`)도 그대로 열린다.
- **회차를 세는 곳**: 앱이 `weeklyDigest`에 `round`(지금 회차) · `roundAt`(그 주) · `rounds`(과정의 회차 수) · `amount`를 저장한다. 과정이 바뀌면 그 주부터 1회차.
  문자 함수(`supabase/functions/weekly-notify`, `standardPart`)가 매주 한 회차씩(주 2회면 두 회차, 두 번째 문자는 +1) 나아가게 셈하고 마지막 회차에서 멈춘다 —
  앱을 안 열어도 다음 주엔 다음 회차가 나간다. 회차 정보가 없는 옛 앱이면 예전 과정 링크. 학원이 정한 개인 계획 학생은 지금처럼 회원 링크(`w/?m=`).
- **단문 90바이트**: 가장 긴 꼴(3자 이름 · 12월 5-2주차 · `C73.12L`)도 들어간다(`check-notify-delivery.js`가 확인). 회차·과정 이름은 문자에 넣지 않고 표지에만.
- **PDF**: 매주 학생별 PDF 만들기(`NM weekly worksheets`)는 자동 실행을 멈췄다(수동 점검만). 인쇄·PDF 저장은 링크 화면의 「🖨 인쇄 · PDF로 저장」 단추.
  `nm-worksheets` 버킷의 2026-W36 시험 PDF 5개는 2026-10-28 원장 확인 뒤 지웠다(Storage API, 일회용 워크플로 — 버킷 0개). `nm_weekly_pdf` 표의 W36 4행은 남아 있고 문자 함수는 이제 이 표를 읽지 않는다.
- 한계: 회차는 「과정에 들어온 주부터 한 주에 한 회차」로 센다. 학생이 실제로 늦거나 빠르면 앱을 열 때 맞춰지지 않는다(앱은 과정이 바뀔 때만 1회차로 되돌린다).
- 검사: `node scripts/check-standard-worksheet-browser.js`(같은 회차 다른 주 = 같은 문항, 다음 회차 다름, 1.25배 더 많음, 회차 글자, 표지·안내에 월·주차 없음, 없는 회차, 짧은 링크) ·
  `node scripts/check-notify-delivery.js`(회차 셈·해 넘김·마지막 회차·잘못된 값·90바이트).
- 배포: `weekly-notify` v24 배포 완료(2026-10-28, 원장 확인). 새 워크플로 「Deploy edge function」(`.github/workflows/deploy-edge-function.yml`, 손으로 실행)이
  번들 대조·발송 모의 테스트 뒤 Supabase CLI 로 올린다. 토큰은 GitHub 비밀값 `SUBBASE`(또는 `SUPABASE_ACCESS_TOKEN`). Supabase 서버 쪽 묶기(`--use-api`)는
  jsr.io 를 10초 안에 못 받아 두 번 실패해서 러너의 Docker 로 묶는다(`--use-docker`, 실패하면 서버 묶기로 한 번 더). verify_jwt 는 그대로 true.

### 3D 마법책 시범 두 쪽 — 2026-10-27

- 원장: Every Joule(iamtechartist, 3D 물리 책)을 보고 「마법책 수준 이 정도로 못 끌어 올리나」 → 「2쪽만 해봐」 → 「우리 책은 스르륵이야. 로그인에 사용했던 거」.
- 시범 페이지 `magic-book-3d.html`(입구·앱은 손대지 않음, 링크도 아직 없음). 코드 `app/magicbook/book3d.js`(장면) · `content.js`(한·영·중 글).
- 로그인 책과 같은 밤빛 청록 바탕 · 같은 초록 가죽 표지(`assets/promo/grimoire-emerald.webp`) · 같은 크림 속지(#FFFCF5) · 같은 smoothstep 1.4초 펼침. 책상·깔개는 넣지 않았다.
- 4쪽: 개념 · 핵심 낱말 · 예측(누르면 손글씨 체크) · 날개(아래 가장자리 경첩, 들추면 읽는 사람 쪽으로 넘어가 정답이 보임) · 다 하면 손글씨 풀이와 도장. 5쪽: 지면 위로 솟는 10칸 상자 두 개(8 · 7), 노란 구슬을 누르면 빛 꼬리를 남기며 날아가 10을 만든다.
- 휴대폰(세로)은 한 쪽씩(설명 쪽/그림 쪽 단추·←/→). 「글로 보기」가 같은 상태를 같은 동작으로 바꾼다. 움직임 줄이기는 즉시 끝난 모습. WebGL 없으면 대체 화면 + 글로 보기.
- Every Joule 은 라이선스 파일이 없어 코드·그림을 가져오지 않았다(기법만 참고, 전부 새로 그림).
- 했던 실수: 휜 쪽 너머로 종이 묶음의 윗면·책등 쪽 면이 점선처럼 비쳤다 → 그 두 면을 그리지 않는다. 움직임 시간을 프레임 수에 묶었다가 느린 기기에서 펼침이 끝나지 않았다 → 벽시계 시간.
- 검사: `node scripts/check-magic-book-browser.js` (ko 1280·ko/en/zh 390, 구슬 실제 탭 2회·빠른 두 번 탭·날개 탭·글로 보기·다시 하기·움직임 줄이기·3D 없음).
- 2차(같은 날) 원장 「책은 더 두꺼워야 돼. 책상 초록 안 돼. 지오메트리 쌓기나무 판 정도로」 → 종이 묶음 0.05→0.12(덮으면 쪽 너비의 30%), 책등 쪽 휨 깊게,
  바탕은 도형 나라 크림(#f8f2e8), 책상은 쌓기나무 판과 같은 단풍나무 결(geometry/app.js createWoodTexture 색·결)의 둥근 판 + 테두리 턱. 결은 판 전체에 한 장(이음매 없이).
  날아가는 동안 또 누른 구슬은 버리지 않고 이어서 날린다(빠르게 두 번 눌러도 둘 다).
- 3차(같은 날) 원장 「더 위로 튀어나온 느낌이 되어야지. 왼쪽 글씨는 잘 안 보여」 → 10칸 상자를 다리 둘 + 뒷벽이 받친 선반으로 높이 세움(위 0.33 · 아래 0.21),
  솟을 때 살짝 넘쳤다 돌아오는 튕김, 해를 옮겨 상자 그림자가 지면에 떨어지게. 휴대폰 그림 쪽은 카메라를 낮춰(1.28→1.02) 다리가 보이게, 설명 쪽은 그대로.
  왼쪽 쪽 글씨는 크고 굵고 진하게(본문 54px 600, 질문 60px 700), 핵심 낱말 상자는 빼고 「글로 보기」에만 남김. 캐시 꼬리표 `book3`(앞의 두 번은 꼬리표를 안 올렸었다).
- 4차(같은 날) 원장 「왼쪽은 우리 영어 스토리의 그림 그리는 로직 — 소피의 영어 스토리」(= `reading-world/share/sophie-whiteboard`, 마커 쥔 손이 그려 가며 읽는 문장에 노란 띠)
  → 왼쪽 쪽을 **손이 써 간다**: 제목 → 문장 하나씩(읽는 문장에 소피 책과 같은 #f7cf73 띠가 손을 따라 칠해짐) → 가르기 그림(8 + 7, 7에서 두 갈래 2·5, 2에서 8 밑으로 화살표, 10)
  → 예측 문제와 보기 칸. 구슬 2개를 옮기면 윗줄에 「= 10 + 5 = 15」를 이어 쓰고 도장. 손 그림은 science-lab 예시 보고서와 같은 파일(`assets/magicbook/hand-marker.webp`, 그 영상에서 오려 냄, 마커 끝 = 그림의 (4, 2)).
  쪽 글은 캔버스에 걸음(step)·획(item) 목록으로 한 번 짜 두고(`buildLeft`), 매 프레임 「k번째 걸음의 d px까지」만 그린다(`drawLeft`). 소리를 켜면 기기 음성이 그 문장을 읽고 다 읽어야 다음 걸음(유료 음성 없음).
  쓰는 중에 쪽을 누르면 바로 다 써지고, 움직임 줄이기면 처음부터 다 써진 쪽. 휴대폰은 펼치면 설명 쪽을 보여 주고 다 쓰면 그림 쪽으로 넘어간다.
  그림 글자 크기는 「10」의 너비로 맞춘다(나눔펜은 좁고 Kalam 은 넓다). 글은 책등 쪽 휨에 빨려 들지 않게 안쪽 여백 190px.
  이어서 원장 「필기」 → 쪽 글 전부(제목·문장·질문·보기)를 손글씨 글꼴로(한 나눔펜 · 영 Kalam · 중은 마산 붓 글꼴이 표지용 일부 글자뿐이라 기본 글꼴로 대체됨),
  나눔펜 획이 가늘어 같은 색으로 한 번 더 그어 마커 굵기로. 언어별 크기표 `Z`. 움직임 줄이기에서 쪽이 빈 채로 남던 결함은 검사기가 잡아 고쳤다.
- 했던 실수(4차에서 발견): 해 그림자 켜기(`sun.castShadow = true`)가 같은 줄 `//` 주석 뒤로 들어가 꺼져 있었다 — 3차의 「상자 그림자가 지면에 떨어지게」는 사실 그림자가 없었다. CLAUDE.md 의 「3D 코드 한 줄 뒤에 // 주석 금지」와 같은 사고.

### 수의 마법 앱 — 홈 화면 앱(아이폰·안드로이드·PC) + 안드로이드 APK (2026-10-28)

- 원장: 「이제 프로그램·iOS·APK 하자, 설치하기 어떻게 조치할지 생각해」 → 범위 「수의 마법만」, 아이폰 「애플 개발자 계정 없이 홈 화면 앱으로 시작」.
- **한 벌로 세 가지**: 사이트 자체가 설치되는 앱(PWA)이 되고, APK는 그 사이트를 여는 앱 창(「도형 세계」 APK와 같은 방식)이다. 내용은 사이트를 고치면 앱에도 바로 나간다.
  - 매니페스트 `manifest.webmanifest`(이름·누미 아이콘 `assets/app-icons/`·시작 `access.html?source=app`), 등록 `app/pwa.js`(access·index·install 세 화면이 부른다).
  - 서비스 워커 `sw.js`: 화면(HTML)과 꼬리표 없는 js·css·json은 **네트워크 먼저**(새 화면과 옛 스크립트가 섞이지 않게) → 안 되면 저장본. `?v=` 꼬리표 파일은 한 번 받으면 그대로.
    그림·소리·글꼴은 저장본 먼저 + 뒤에서 새로. Supabase(로그인·기록)·다른 사이트는 건드리지 않는다(글꼴 사이트만 저장). `.apk`는 저장하지 않는다.
    인터넷이 없을 때 꼬리표가 다른 같은 파일은 꼬리표를 빼고 찾아 준다. 소리 Range 요청은 저장본에서 잘라 준다(아이폰 사파리).
    **끄는 법**: `sw.js` 맨 위 `KILL = true` 로 올리면 다음 접속 때 저장본을 지우고 물러난다.
  - 「다 받아 두기」: `offline-files.json`(1,736개·약 71MB — app·engine·data·vendor·audio/omni·쓰는 그림/글꼴, 광고·랜딩·영상·원본소스·문서 제외)을 전부 받는다.
    목록은 `node scripts/build-offline-list.js` 가 만들고, **사이트 배포 때마다 다시 만든다**(deploy-pages). 8MB 넘는 파일은 넣지 않는다.
  - 자동 검사 브라우저(navigator.webdriver)에서는 서비스 워커를 켜지 않는다 — 다른 검사가 저장본에 흐려지지 않게. 검사에서 켜려면 주소에 `?pwa=1`.
- **설치 안내 `install.html`** — 짧은 주소 `lete-on.gfieldacademy.net/app`(저장소 루트 `app/index.html`, deploy-pages 에 추가), QR `assets/app-icons/install-qr.svg`가 이 주소.
  기기를 알아보고 그 방법을 맨 위에(탭으로 다른 기기도): 안드로이드 = 크롬 「앱 설치」 단추(브라우저가 기회를 줄 때) 또는 APK · 아이폰 = 사파리 공유 → 홈 화면에 추가 ·
  윈도우/맥 = 크롬·엣지 설치 아이콘(맥 사파리 = 파일 → Dock에 추가). 카카오톡 등 앱 안의 창이면 「크롬/사파리로 열기」(`kakaotalk://web/openExternal`, 안드로이드 intent).
  설치한 앱으로 열면 처음 화면 왼쪽 아래 「앱 설정」 단추 → 이 화면(다 받아 두기 · APK면 공부 알림).
- **APK `android/number-magic/`** (README 참조): 공부 알림(매일 정한 시각, 기기 안에서만 — AlarmManager, 껐다 켜도 다시 검) · 화면 꺼짐 방지 · `window.print()` → 안드로이드 인쇄 ·
  뒤로 가기 · 우리 사이트 밖 링크는 바깥 브라우저 · 글자 크기 설정 무시(학습지 칸 보호). 웹에서 부르는 다리 `window.NMAndroid`(getReminder·setReminder(시,분)·cancelReminder·print·version).
  빌드 `.github/workflows/build-number-magic-apk.yml`(android/number-magic 이 main 에 바뀌면) → `number_magic/downloads/GFIELD-Numbers-of-Magic.apk` 로 커밋 → 사이트 재배포를 직접 부른다
  (봇 커밋은 다른 워크플로를 깨우지 않는다). **APK 는 Pages 로 내려준다** — 저장소를 비공개로 바꿔도(유료 Pages) 받을 수 있게. (`android/` 폴더는 Pages 에 안 올라간다 — 「도형 세계」 APK 도 사이트로는 안 나가 있다.)
  **서명**: 비밀값 `NM_ANDROID_KEYSTORE`(base64)·`NM_ANDROID_KEYSTORE_PASSWORD` 가 없으면 디버그 서명 — 빌드마다 서명이 달라 새 APK 를 옛 APK 위에 못 깐다. 널리 나누기 전에 넣을 것.
- **아이폰 앱 스토어·플레이 스토어는 안 했다**(애플 개발자 계정 연 99달러·구글 개발자 25달러 1회, 원장 결정 전). 윈도우 설치 파일(.exe)도 만들지 않았다 — 서명 없는 exe 는
  「Windows의 PC 보호」 경고가 떠서 학부모가 막힌다. 크롬·엣지 설치가 시작 메뉴·작업 표시줄·따로 창까지 다 해 준다.
- 알림: 홈 화면 앱(아이폰 16.4+·안드로이드 크롬)의 웹 푸시는 아직 없다(서버 푸시 키·구독 저장·발송 함수가 필요). 지금 알림은 APK 의 기기 안 알림과 기존 문자(알리고)뿐.
- 오프라인 한계: 로그인·가입·기록 저장은 인터넷이 있어야 한다(Supabase). 오프라인에서는 체험·이미 로그인된 화면 위주. 구글 글꼴·Pretendard CDN 은 한 번 본 글꼴만 저장된다(처음부터 오프라인이면 기기 글꼴).
- 검사: `node scripts/check-pwa-browser.js` — /app 이동 · 크롬 기준 설치 가능(설치 오류 0·매니페스트 오류 0) · 다 받아 두기 1,736개 전부 저장 · 서버를 끈 뒤 처음 화면 → 체험하기 → 앱 첫 화면 ·
  기기 5종 안내(탭·숨길 칸·카카오 창·가로 넘침 0) · APK 안 알림 칸/다리 호출/「앱 설정」 단추 · 검사 브라우저에서 서비스 워커 안 켜짐.
- 했던 실수: 설치 안내의 `hidden` 칸들이 `.card{display:grid}`에 덮여 다 보였다 → `[hidden]{display:none!important}`. 「앱 설정」 단추 코드를 서비스 워커 조건 뒤에 둬서 검사 브라우저에서 안 나왔다 → 앞으로 옮김.
- 반영(2026-10-28): main `6531ceed`(앱) · `cf453044`(빌드 고침 — `android-actions/setup-android@v3`가 없어진 `tools` 꾸러미를 찾다 실패해 러너에 있는 SDK 를 쓰게 함) ·
  `fef9926e`(봇이 올린 APK 1.0.2, 218KB, **디버그 서명**) → Pages [40685407011](https://github.com/docssam1/lete-on/actions/runs/40685407011) 성공. 이 세션에서는 운영 주소에 직접 접속하지 못해(프록시 차단) 운영 화면은 열어 보지 못했다 — 실제 휴대폰 설치·알림·인쇄도 아직 확인 전.
- **학부모 배포 전 고정 서명·설치→업데이트 시험(2026-10-28 원장 「학부모 배포 전 고정 배포 서명과 실제 설치→업데이트 테스트」)**:
  디버그 서명 1.0.2 는 빌드마다 서명이 달라 다음 버전을 덮어 깔 수 없으므로 **사이트에서 내렸다**(`number_magic/downloads` 비움 → 설치 안내의 「APK 받기」 단추가 저절로 숨는다).
  1.0.2 를 이미 깐 기기가 있으면 정식판으로 갈 때 한 번 지우고 다시 깔아야 한다.
  고정 열쇠를 만들어(지문 `android/number-magic/signing-cert.sha256`) 원장에게 넘겼다 — 원장이 GitHub 비밀값 `NM_ANDROID_KEYSTORE`·`NM_ANDROID_KEYSTORE_PASSWORD`를 넣으면
  워크플로가 정식 서명 · 지문 일치 · 버전 상승 · **에뮬레이터 설치→업데이트 시험**(`android/number-magic/ci/install-update-test.sh`)을 모두 통과한 APK 만 사이트에 올린다.
  비밀값이 없을 때는 디버그 서명으로 같은 시험만 하고 올리지 않는다. 실제 학부모 휴대폰에서의 확인은 정식판이 올라간 뒤 따로 할 것.

### 가격 표시 — 1년 6만 원 · 두 배 코스 10만 원 (2026-10-29 원장)
- 원장 「가격 1년 6만 두배코스 10만」. 가격이 적힌 곳은 `landing.html` 하나(가격 칸 + 「매주 도착하는 학습지」 카드 꼬리표, 한·영·중). 주 1회 = 1년 60,000원, 주 2회 = 두 배 코스 1년 100,000원. 「한 달 ○원꼴」 문구는 원장 지시로 뺐다. 영어·중국어는 달러(원장 「영어 중국어는 달러로」): 1년 $45 · 두 배 코스 $75 — 2026-10 환율 약 1,330~1,430원을 반올림한 값이라 환율이 크게 바뀌면 다시 볼 것.
  예전 「월 1만·2만 원」과 영·중의 달러 환산(about $7·$14)은 지웠다(환율은 바뀌므로 원화만). 「/년」이 두 줄로 갈리던 것 nowrap.
- **서명 열쇠 보관(2026-10-29 원장 「네가 해」)**: GitHub 비밀값 대신 Supabase Vault(`nm_android_keystore`·`nm_android_keystore_password`, 주 프로젝트)에 넣었다 — 값 대조(md5) 일치. APK 워크플로가 이미 있는 `SUBBASE` 토큰으로 Management API 를 불러 꺼낸다(GitHub 비밀값이 있으면 그쪽 먼저). 원장에게도 파일로 넘겼다(무료 요금제는 백업이 없음).

### 월별 로드맵 검수·수정 — 기본 속도 주 1묶음 · 회차 겹침 · 좁은 폭 표 (2026-11-01)
- 검수 대상: 진단지 `placement-sheet.html` 「추천 보기」 아래 월별 계획(커밋 `f9c2021bd`, 온라인 진단 결과와 같은 `app/diagnostic-roadmap.js`).
- 찾은 것 ①표준 완료 예상은 주 1묶음(`learning-plan.js standard()`=w1), 월별 표는 기본 주 2묶음이라 같은 화면에 같은 과정의 완료일이 6개월 차이로 두 가지(C17 시작 기준 「계산의 정복」 2028-01 vs 2027-07)로 나왔다 ②한 회차가 두 달에 걸치면 「1–7회차 / 7–9회차」처럼 번호가 겹쳐 합계가 실제보다 커 보였다 ③폭 320~360px에서 3칸 표가 상자보다 넓어 오른쪽 칸이 잘렸다.
- 수정(원장 2026-11-01 「주 1묶음이지」): ①`diagnostic-roadmap.js` 기본 cadence `w2`→`w1`(주 2묶음은 「내 속도로 바꿔 보기」에서 고른다. 온라인 진단 결과 화면도 같은 모듈이라 같이 바뀐다) ②`learning-plan.js` 월별 회차 = **시작한 달에 한 번만 센다**(a=이 달에 처음 시작하는 회차, b=이 달까지 시작한 마지막 회차, 과정이 끝나면 마지막 회차). 한 회차뿐이면 「4회차」로 표시. 새 회차가 없는 달(끝 회차를 다음 달에 마무리)은 그 한 회차만 되풀이된다 ③`placement-ui.css` 550px 이하에서 칸 최소 폭 해제.
- 검사: `check-learning-plan.js`에 월별 회차 검사 추가(겹침·과정 회차 수 초과·빠진 회차; 옛 계산에서는 실패하는 것 확인). 「N–」로 시작해야 한다던 `check-learning-plan`·`check-high-calendar`·`check-middle-calendar`의 한 줄은 「시작 회차 번호로 시작」으로 고쳤다(한 회차뿐인 달은 「4회차」).
- 아직 안 한 것: 표준 완료표(휴대폰)가 상자 안에서 따로 스크롤된다 — 상자 없이 펼치기 여부는 원장 결정 전. `check-middle-extension-browser.js`가 실패하던 것(「selected twelve bundles add six standard weeks」 5 !== 6)은 같은 날 고쳤다 — 원인: `main.js isoWeekInfo()`가 **기기 시간대의 날짜**로 주차를 세는데 학습 계획(`learning-plan.js`)은 **서울 날짜**를 써서, 한국 밖(UTC 등)에서 월요일 새벽(서울 월 00~09시 = UTC 일요일)에 열면 계획 시작 주가 일주일 어긋났다. 주차도 서울 날짜 기준으로 맞췄다(`weekKeyFor`·`recentWeekKeys` 포함).

## 2026-11-02 검수 반영 (외부 검수 1차)
- **900×560 제출 버튼 잘림**: 높이 820px 이하 넓은 창에서 「아직 모르겠어요·답 제출」과 「인쇄해서 풀기」를 왼쪽 빈 곳 아래로 옮기고, 640px 이하에서는 숫자판을 30px로 줄임(placement-ui.css, `?v=20261102-fit1`). 900×560·1024×600·1280×720·1366×768에서 전부 한 화면.
- **표준표와 월별표 불일치(중·고등)**: 표준 완료표는 중등(C29~)·고등이 「주 2묶음(기본)」 속도인데 월별표 기본이 주 1묶음이라 C29 중1 완료가 표준 1/11 ↔ 월별 3/22로 갈렸다. 로드맵 기본 주당 횟수를 과정별로 정함(C28까지 w1, C29부터 w2 — `diagnostic-roadmap.js`). 온라인 진단은 학생이 직접 고른 적이 있을 때만(`S.roadCadenceChosen`) 저장된 횟수를 넘기고, 인쇄본은 늘 과정 기본 → 둘이 같은 값. 남은 검수 항목(시작 수준 표기·진단 저장·시작 연결 등)은 아직 안 고침.
- **월 경계 회차 중복**: 한 달에 새로 시작하는 회차가 없고 지난달 회차를 끝내는 달은 「19회차 이어서 마무리」로 적는다(`learning-plan.js` — 마지막 회차 번호 상한을 먼저 걸어 이 경우를 못 잡던 것). `check-learning-plan.js`가 전 과정×w1/w2×속도 3개로 「번호를 되풀이하면 반드시 마무리 표기」를 본다(고치기 전 코드는 실패).
- **인쇄 진단 결과 표기**: 「진단으로 확인한 시작 수준」 → 「진단 결과」 카드 안에 ①진단한 범위(고른 과정) ②확인한 실력(채점 10문항 미만이면 「아직 판단 안 함」, 현재 범위 절반 미만이면 「익혔다고 보지 않음 → 먼저 보강할 곳」) ③먼저 보강할 곳. 단계 옆 학년대는 「선행 시작 나이 참고」로, 교과 범위는 `stages.js` aheadNote로 따로. 목표 문구는 「목표를 바꿔도 순서·날짜는 같은 공통 연산 계획」으로 정정. 온라인 결과 머리 「20문항으로 확인한 시작점」 → 「20문항 진단 결과」.
- 남은 검수 항목: 추천 후 「이 계획으로 시작하기」·로그인 이어받기, 새로고침 시 채점·속도 보존, 결과 화면 구성·마케팅 문구.

## 2026-11-03 추가 범위 접수 — 수의 마법 과정별 공통 학습지 표지 검수 (원장 → Codex → Claude)
- 원장 지시: 「표지 관련 내용도 클로드 작업 지시서에 추가해서 전달해. 기존 표지 기준으로 같이 검수하고 반영하도록.」 시작점 시험지에 새 표지를 붙이는 것이 아니고, 로그인 마법책·필즈 클래식 표지를 바꾸는 것도 아니다. **현재 과정별 표지 정본을 보존하고 결함만 고친다**(A/B/C 비교 페이지는 참고 자료, 다시 고르지 않음).
- 기준: 스킬 `gfield-textbook-design` 「수의 마법 별도 적용 기준 (2026-10-24 원장 정정)」 · `app/worksheet-series.js/.css` · `docs/worksheet-series-preview-20261024.html` · `docs/weekly-cover-preview-20261024/README.md`(승인 기록) · 이 문서의 「과정만 쓰면 되지」「앞표지는 과정별 공통 표지」 · 실제 연결 `app/exam.js`의 `NM_WORKSHEET_SERIES.front`.
- 유지할 결정: 유아·초등 = 기존 캐릭터 + 과정 내용 그림 / 중·고등 = 차분한 수학 선화 + 금색 선, 깊은 초록·와인·먹색 / 앞표지 = 단계·과정 번호·과정명·이름칸(월호·달력 월·주차 없음, 같은 과정은 같은 표지) / 회차·「문제 UP」은 학습 안내 자리 / 질 낮은 SVG 삽화·졸라맨 금지, 발송마다 이미지 생성·유료 API 없음.
- 할 일: ①전체 과정 + 중등 선택 심화 표지 목록 전수 대조(제목·단계·번호·캐릭터·그림 연결, 그림이 그 과정 내용인지, 옛 C38 공통 그림 문제 잔존 여부, 분수선·지수·근호·그래프·소인수분해 정확성) ②디자인·편의성(제목 크기·줄바꿈·이름칸·한/영/중·글꼴·이미지 깨짐) ③미리보기 → ws.html → 문자 링크 학습지 → 인쇄/PDF가 같은 생성 경로인지 ④축소판 모음 + 대표 확대 캡처 + A4 PDF(컬러·흑백) ⑤`check-worksheet-series.js`·`check-standard-worksheet-browser.js`·`check-weekly-sheets.js`(범위에 맞게) ⑥문항·정답·인지 순서·속도·선택 심화·발송 배정 불변.
- 원본 보호: `docs/claude-design-review-20261018.md`는 건드리지 않는다.
- 상태: **완료(2026-11-03)**. 캡처는 `docs/cover-review-20261103/`(README에 목록).
- **기존 유지**: 앞표지 틀 전부 — 배경(유아·초등 종이색 / 중·고등 초록·와인·먹 3색 순환), 금색 선, 승인된 캐릭터 PNG(numi·poco·momo·kid-boy·kid-girl·numi-wizard), 글꼴, 단계·과정 번호·과정명·이름칸, 월호·주차 없음, 회차는 안내 쪽 kicker. 문항·정답·쪽 수·인지 순서·속도·선택 심화·발송 배정은 건드리지 않음(10과정×한/영 20건, 문항 1,332개·정답·쪽 수 수정 전후 동일 확인).
- **실제 수정**: ①**표지 그림**이 과정 이름 글자로 8가지 중 하나를 고르던 규칙이라 내용과 어긋남 — C1~C28 대부분 C0의 「1~5 세기」(약수와 배수·소수·비율·제곱수 등), 중1 C31·중2 C33·고1 C41·C43·C44·C50·C51·C61·C64에 중3/고1 곱셈공식 (a+b)², C32·C40(복소수)·C45~49·C53·C58·C59·C65~69에 x²≥0, 중1 C30에 초등 「12÷3」 묶음. → `worksheet-series.js` `COURSE_ART`(과정 번호 → 그림, 71가지)로 바꾸고 과정마다 그 과정 내용 선화를 새로 그림(받아올림 십 틀, 세로셈, 나머지 나눗셈, 분수 막대(분수선 표기), 약수 배열, 소수 막대, 거듭제곱, 소수 체, 부호표, 수평 저울 방정식, 순환소수 점, 연립 교점, 일차함수 기울기, √2 정사각형, 인수분해 넓이, 조립제법, 복소평면, 판별·근, 순열 수형도, 파스칼 삼각형, 행렬 곱, 수직 직선, 원의 방정식, y=x 대칭, 벤다이어그램, 대응, 유리·무리함수, 지수법칙·로그, 2ˣ·log₂x 대칭, 단위원, 사인 그래프, 코사인법칙, 등차·등비, Σ, 도미노 귀납법, 극한(빈 점), 접선, 극값, 정적분 넓이). 그림 안 식은 모두 검산(예: 23×14=322, 2/3×3/4=1/2, (x+2)(x+3), 조립제법 나머지 0, 교점 (2,1)·(−1,1)·(2,4)). ②선택 심화만 있는 주의 표지가 단계 이름 대신 「MATHEMATICS」·중3 그림 고정이던 것 → 학년별 그림(M1E 저울·M2E 교점·M3E 곱셈공식)과 「중학교 — 기호가 바뀌는 자리」. ③유아 C0 「이번 주 학습 안내」 쪽이 표 줄이 많아 아래 QR 칸이 21px 종이 밖으로 넘치던 것 → 「나의 학습 순서」 띠 여백·그림 크기 축소(`worksheet-series.css`). ④검사기 `check-worksheet-series.js` 앞부분에 「과정마다 그림 있음·C0 세기 그림 재사용 금지·C36 전 (a+b)²·C54 전 x²≥0 금지·60가지 이상·선택 심화 학년 그림」 추가.
- **검사**: `check-standard-worksheet-browser.js` 통과 · `check-print-image-readiness.js` 통과 · A4 PDF 4건(C0·C17·C31·C62) 쪽 수 = 화면 쪽 수(24·20·46·58), 빈 쪽 없음, 컬러·흑백에서 제목·이름칸 읽힘 · 휴대폰 390px 가로 넘침 없음 · 영/중 제목·긴 제목·빈 이름칸 확인.
- **미확인 / 원래 있던 실패**: `check-worksheet-series.js`의 「Questions and answers changed」는 **이번 수정 전 코드에서도 똑같이 실패** — 2026-10 초 커밋 `c1aadc853`의 exam.js와 문항을 비교하는데, 그 뒤 의도적으로 바꾼 문항(C0 재편 등)까지 다르다고 잡는다. 기준 커밋을 바꾸는 것은 문항 결정이라 손대지 않음(위 수정 전후 문항 동일 비교로 대신 확인). `check-editorial-print.js`도 수정 전 코드에서 같은 오류(`NM_EXAM is not defined`, drill.html)로 멈춤. `check-weekly-sheets.js`는 외부 글꼴 주소가 막혀 이 환경에서 끝나지 않음. 실제 휴대폰·실제 프린터 출력은 보지 못함.

## 2026-11-03 정식 서비스 준비 점검 (진도·난이도·배차) — `docs/service-readiness-20261103/README.md`
- 검사 187개 전부 실행: 통과 129 / 실패 58, 실패는 전부 10-31 기준에서도 실패(원래 있던 것). 이번 작업이 만든 실패 1건(`check-progress-speed-browser`, `roadCadenceChosen`이 저장 실패 때 안 되돌아감)은 `main.js`에서 고쳐 통과.
- 학습 핵심 계산 검사(진도·난이도 순서·배차·진단)는 통과. 서비스 전 할 것 ★5: ①`delivery-plan.js SOURCE_LIMITS` C29~C32 실제 회차 수로 정정(리비전 결정) ②실제 번호 시험 발송 ③C33-B06·C0 7주 인쇄 넘침 ④MD87 L1 화면 채점 ⑤과정 끝에서 문자 회차가 멈추는 정책(비회원). 상세·근거는 위 문서와 `check-results.txt`.
- **2026-11-04 반영(원장 「네 추천으로 진행 · 전화번호 넣도록」)**: ①회차 한도 4곳(delivery-plan·course-limits.json·handler.mjs·schema.sql) 실제 과정 수로 재생성 + 리비전 `20261104-curriculum3` ②weekly-notify v19 과정 끝 → 다음 과정 1회차(번들 `courseTable()`) ③휴대폰 등록 안내 띠(`renderNotifyBanner`, 보호자 패널로) ④check-answerable 산점도 찍기 건너뜀 ⑤C33-B06·C37-B05·C0 7/12/13주 인쇄 넘침. 상세 `docs/service-readiness-20261103/README.md`. **서버 배포(deploy-edge-function.yml weekly-notify·nm-membership)와 DB 함수 한도 상수 적용은 따로**.


## 2026-11-05 표지 잔여 2곳·미완료 인쇄 검사 완료 (Mac Codex / GPT-6.1 Sol)
- C45/C70의 빈 점에 표지 배경색을 채워 내부 선을 가림. 새 실제 학습지/PDF 검사와 이미지 중심 픽셀로 확인. 캐시 꼬리표 갱신.
- 인쇄 검사 중 발견한 C51 k1 MD119 첫 쪽의 답칸 넘침 5px는 따라풀기 여백 조절로 해결. 문항/정답/진도·발송 계산 변경 없음.
- 과거 표지 검사의 오래된 문항 기준을 같은 현행 생성기(표지 장식 적용/해제) 비교로 교체, 인쇄 편집 검사는 실제 체험 진입, 주간 검사는 외부 CDN 대기를 제거. 판정 기준 완화 없음.
- `check-worksheet-series.js`(444모델·12브라우저·문항/답 유지), `check-weekly-sheets.js`(148/148), `check-editorial-print.js`(9유형·1440/390px), 이미지 준비·표준 학습지·새 빈 점 실제 브라우저/PDF 검사 모두 통과. 기존 표지 검수의 미완료 3검사 상태는 이 기록으로 갱신.
- 증거·세부 결과: `docs/cover-review-20261103/README.md`의 2026-11-05 절 및 로그/PNG/PDF. 실제 프린터 출력과 실기기 검수는 수행하지 않음.


## 2026-11-05 회원 관리 함수·DB 기준 실제 배포 및 결과표 갱신 — Mac Codex / GPT-6.1 Sol
- 사용자 승인에 따라 nm-membership v8 배포·ACTIVE 확인. 실제 배포 소스 3파일 일치, 미인증 status 401·잘못된/없는 링크 404 검증.
- canonical_delivery_plan만 curriculum3와 최신 74과정 한도로 적용(migration nm_delivery_curriculum3_bounds). 실제 DB 4440/4440 통과. 기존 public RPC는 이미 personal2 발급이라 교체하지 않고 실제 정의를 schema.sql에 반영.
- handler personal2/현행 managed v2·curriculum3 보존 및 구버전 분리. 처리기 전체46/46 통과, 배포 문턱도 전체 검사로 전환. 원래7개 검사 실패는 빠진 decoder 의존성/새 PDF 버전 기대값/충돌 버전 거부 계약을 바로잡아 해결. 새 보안 권고0.
- 개인 학습지1102선택/5렌더·버전355·편성8·진도14220·회원 클라이언트18·발송 모의·번들 검사 통과. 결과표는 11/05 최신 재검과 11/03 역사 기록을 분리해 갱신(187개 전체 재실행 아님).
- 근거: docs/service-readiness-20261103/README.md·check-results.txt 및 membership-*-20261105 산출물. 실제 학생 쓰기/문자 발송 없음. 실제 보호자 번호 시험 발송 및 미재검 구검사 실패는 별도 남음.
# 유형 이름 기준 확인 — 2026-12-03

FR2의 ‘변환’을 **가분수와 대분수로 나타내기**로 고쳤다. 두 설명 제목은 **대분수를 가분수로 나타내기**와 **가분수를 대분수로 나타내기**다. 문제·답·도형·순서는 그대로이며 3언어×3글자 크기×2시드 18조건의 인쇄 검사를 통과했다.

후속 요청은 전체 유형을 구몬의 명칭으로 바꾸는 것이다. 실제 앱 등록 유형 352개·세부 단계 1,352개의 이름 목록을 `output/type-names-20261203/catalog.json`·CSV로 추출했다. 이 회차에서 동적으로 열린 유닛 2개는 전 유닛 목록이 아니다.

Drive의 파일명 구몬/Kumon/KUMON 검색 결과는 0개다. 본문 검색에 잡힌 상담·수납 자료는 교재 목차가 아니므로 내용을 열지 않았다. [구몬 공식 안내](https://www.kumon.co.kr/Subject/Math)의 공개 단계 미리보기 E에서 단계 제목·목표와 샘플 10장 제공을 확인했지만, 전체 세부 유형 목차를 확보한 것은 아니다.

**전체 일괄 교체는 기준과 원자료 확인 대기:** 사용자에게 ‘구몬 실제 유형명인지, 쉬운 교과서 표현으로 통일하는 것인지’를 질문했다. 확인되지 않은 이름을 구몬 명칭이라고 붙여 변경하지 않았다. 위 FR2 수정은 직전의 교과 표현 요청에 따른 수정이며, 구몬 원문 일치 확인으로 표시하지 않는다.

Mac Codex 단독. 회원·DB·실문자·음성·Drive 쓰기 없음. HS 미커밋 변경과 보호된 Claude 문서 보존. 운영 반영 결과는 최종 회신과 로컬 검증 기록으로 구분한다.

## 2026-12-03 — 구몬 자료 대조 후 전체 한국어 유형명 정리

- 기존 Claude 기록(11/18 `652b9ff2a`, `a5b7f97ed`)과 현재 `scripts/build-consult-ladder.js` 48구간을 발견했다. 앞 항목의 ‘원자료 대기’는 최초 검색 시점의 상태이며 더 이상 대기하지 않는다. 원장 후속 ‘진행’에 따라 구현했다.
- 유형 144개·단계명 89개·개념 제목 85개·유아 묶음 제목 1개를 교과 표현으로 정리. 상담 단계표, 메뉴·학습지 진입점, 오프라인 캐시와 배포용 데이터 해시도 갱신.
- 구몬 공통 연산명은 확인한 진도표/공식 샘플 기준. 앱 고유 확장 유형은 방법을 설명하는 이름으로 적으며 구몬 원문 일치라고 표시하지 않는다. 한국어 이름만 대상. 생성기·범위·진도·문제·답·그림·음원 변경 없음.
- 검증: 전 1,352단계×3시드=4,056문항 완전 동일. 85개 제목 A4 렌더링, 학습지 12조건/모델444, 별도 학습지10조건(840문항), 분수18조건, 개념18조건/실제화면12조건, 상담3언어×PC/휴대폰, 유닛 언어295개/수식2,094줄, 선수·연계36건 통과. 배포 런타임 현재성 통과.
- 전후 목록/보고: `docs/editorial-review-20261202/TYPE-NAMES-20261203.md`, `TYPE-NAME-CHANGES-20261203.json`. 자료 근거: 같은 폴더 `KUMON-SOURCES-20261203.md`. 원본 외부 교재 이미지는 공개 저장소에 넣지 않았다.
- Mac Codex 단독. 모델 변경 없음. 회원·DB·실문자·Drive·음성 쓰기 없음. HS 미커밋 2파일과 보호된 Claude 문서는 보존.


## 2026-12-03 — ‘누미의 마법 노트’ → ‘개념 익히기’

원장 명칭 변경 요청에 따라 학습지·실제 앱의 공통 개념 제목을 ‘개념 익히기’(en Learn the Concept, zh 概念学习)로 통일했다. 유닛 295개 중 해당 공통 제목 290개, 인쇄 머리·차례·답안, 활동 화면 안내 및 소개 페이지의 학습 흐름을 갱신했다. 새 제목을 표시하는 영상 첫 장에서 예전 이름을 말하던 도입 큐만 제외했다. 이후 개념 설명·수 이름 녹음과 그림은 그대로다. 음원 파일·릴리스 측정 기록·과거 검수 캡처는 손대지 않았다.

- 검증: 전체 유닛을 변경 전과 비교해 `discover.title`의 3언어 외 내용 차이 0. 유닛 언어 295개/수식2,094줄 실패·경고 0. 영상3언어 수량·수 이름·음성 간격 통과. 개념18조건/실제화면12조건 및 과정 연결 검사 통과.
- 표시 문구는 로컬 ux-writing 스킬의 명확성·일관성 기준 적용. Mac Codex 단독, 모델 변경 없음. 회원·DB·실문자·Drive·음성 생성 없음. 기존 HS 미커밋 파일과 보호된 Claude 문서 보존.

배포 보완: 첫 배포 `46935523374`는 self-test의 M-83 태그 변형 두 곳이 버전 없는 주소만 찾던 문제로 중단됐다. 삭제/중복 변형이 쿼리 버전이 있는 주소에도 실제 적용되도록 검사만 고쳤다. 경고나 검사를 건너뛰지 않고 배포용 6개 명령을 다시 실행한다.


## 2026-12-03 — 추가 다사례 검수·지수 조판 및 실제 넘침 수정

사용자 ‘여러 사례로 확인’, ‘지수 위치·작은 크기’ 지적 반영. Unicode/HTML 첨자를 수식 조판으로 통일하고 제목·이야기·시작 안내에 연결했다. 위첨자/로그 밑/적분 구간/순열·조합 왼쪽 첨자를 포함해 78조건·3언어 1,387문장/3,592수식 오류·미처리 첨자0. M-136 좌표 대소문자와 M-77~81 영어13필드 제곱 누락 보완. 생성 문제·정답·음원 자산은 유지.

C45k2·C46k2·C49k1·C68k1의 칸 넘침, C60r1 최대 글씨의 개념 쪽 넘침, 조판 후 C47/C51의 넘침을 고쳤다. 실제 명조 스타일·수식 글리프 높이·측정 그리드 흐름을 반영해 6유형18단계만 재측정, 다른1,334단계/개념 높이표 보존. M-136~139 큰 글씨는 단계별3쪽.

최종 전 과정148/148, 추가46조건(1,479쪽·4,168문항), 학습지 화면12/실제 개념20/시작 설명4조건, 그래프36, P0 12,948 assertions, 유닛언어295/2,094줄 및 유아 숫자/가르기·배포 게이트 확인. 수정 영향7조건874문항/정답·별도396문항/정답 전후 동일. 영상3언어22큐씩 전체 재생·겹침0. 작은 휴대폰의 기존 가르기 화면에서 확인 버튼이 밀리는 문제도 상단 한 행 배치로 수정, 유아6/초4분기1·일반 대화문7조건 통과. 사람이 전 음원 청음하거나 실물 프린터로 출력하지 않았다. [상세 검수](docs/multicase-review-20261203.md), 로컬 `output/multicase-review-20261203/`. 모델 변경·하위 에이전트·회원/DB/실문자/음성 생성/Drive 쓰기 없음.


## 2026-12-03 — C60 그래프 굵기 후속

좌표 그래프 곡선/축/모눈/점근선·점과 눈금 굵기를 낮췄다. 좌표 그래프는 non-scaling-stroke, 65mm 개념 그림 점은 물리적 반지름0.35mm(닫힘)/0.5mm(열림)로 제한해 확대 때 비대해지지 않는다. 곡선 path·좌표·범위·문제/답은 유지. C60 화면2폭 전후, 그래프36조건, 개념18/열린·닫힌 점, 관련 주간8장, 그래프 그리기5,000시드·30,000문항 및 배포 게이트 통과. C60 A4 PDF14쪽 직접 확인, 실물 인쇄 미실행. [검수 문서 후속 절](docs/multicase-review-20261203.md), 로컬 `output/graph-line-review-20261203/`. 모델 변경·하위 에이전트·실API 쓰기 없음.
