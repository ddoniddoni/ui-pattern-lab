# UI Pattern Lab 개발계획과 통합 명세

작성 기준: 2026-12-04

이 파일과 같은 폴더의 [AGENTS.md](AGENTS.md)만 있으면 Codex가 개발을 시작할 수 있다. 별도의 README나 제품, 디자인, 아키텍처 문서를 먼저 내려받을 필요가 없다. 이 문서는 제품 요구사항, 시각 규칙, 기술 구조, 구현 순서, 완료 조건을 통합한 개발 명세다.

현재 제공 상태는 개발 문서다. 앱 생성, 패키지 설치, 기능 구현, 빌드, 브라우저 검증, 배포는 아직 수행하지 않았다. Codex가 P0부터 실제 작업하고 `docs/PROGRESS.md`를 생성해 진행 상황을 기록한다.

## 1. 만들 서비스

가칭은 **UI Pattern Lab**이다. 한국어 사용자가 UI 패턴의 이름을 찾고, 실제 동작을 체험하고, 어떤 상황에 사용하는지 이해한 뒤 React 코드를 참고할 수 있는 웹사이트를 만든다.

레퍼런스는 [UI Pattern Atlas](https://ui-pattern-atlas.pages.dev/)다. 첫 화면의 정돈된 검색과 분류, 움직이는 카드 썸네일, 실제 데모와 코드 및 사용 가이드라는 구성을 참고한다. 원본의 브랜드, 설명과 전체 콘텐츠를 그대로 옮기는 작업을 목표로 삼지 않는다.

핵심 사용자 흐름은 다음과 같다.

1. 검색하거나 분류를 탐색한다.
2. 카드 썸네일로 패턴의 의미를 파악한다.
3. 상세 화면에서 실제 동작을 조작한다.
4. 사용 상황과 접근성 안내, 실제 코드를 확인한다.
5. 즐겨찾기에 저장하거나 비슷한 패턴을 비교한다.

### 추가 컴포넌트의 설계 방향

한 번에 한 가지 조작을 다룬다. 컴포넌트는 선택지와 현재 값, 변경 콜백을 받아 다른 화면에서도 재사용할 수 있게 만들고, 예제 데이터와 업무 로직은 데모에 둔다. 선택 메뉴에서는 누르고 끌기, 탭, 키보드 선택을 지원한다. 메뉴가 열리거나 선택한 문구가 길어져도 버튼이 제자리를 지키는지 확인한다. 전용 스타일이 필요한 예제는 코드 탭에 해당 CSS도 제공한다.

### 금액 입력 컴포넌트

원 단위 정수와 빈 값을 구분하고, 천 단위 쉼표가 바뀔 때 커서 왼쪽의 숫자 개수를 기준으로 편집 위치를 복원한다. 조합 입력과 붙여넣기를 지원하고, 금액을 바꿀 수 있는 잘못된 부호나 소수점은 붙여넣을 때 안내한다. 컴포넌트는 숫자 변환과 한글 금액 표시를 담당한다. 예시 잔액과 빠른 금액 버튼은 사용 예제에 두고, 코드 탭에는 실제 사용하는 전용 CSS도 표시한다.

### 스와이프 액션

목록에서 가로로 밀기와 세로 스크롤을 구분한다. 짧게 밀면 선택한 행에만 작업 버튼이 열리고, 길게 밀면 놓는 순간 작업을 실행할 수 있다는 안내가 보인다. 놓기 전에 돌아오면 취소할 수 있다. 같은 작업을 탭과 키보드로 지원하고, 알림 보관 예제는 시간 제한 없이 역순으로 되돌릴 수 있게 한다.

### 스냅 바텀 시트

부모 영역 높이의 25%, 55%, 90%에 시트를 고정한다. 천천히 놓으면 가까운 높이로 이동하고 빠르게 밀면 완전히 펼치거나 닫는다. 목록을 스크롤하는 동안에는 시트 높이를 유지한다. 손잡이 클릭과 키보드로 같은 높이를 선택할 수 있게 하고, 동작 줄이기를 켜면 애니메이션을 생략한다.

### 당겨서 새로고침

목록 맨 위에서 아래로 당긴 거리에 따라 아이콘을 회전한다. 기준을 넘긴 상태에서 놓았을 때 한 번만 새로고침하고, 거리를 줄이거나 조작을 취소하면 원래 위치로 돌아간다. 일반 스크롤과 가로 제스처를 유지한다. 키보드로 실행할 수 있는 버튼과 진행 상태 안내를 제공한다. 예시 포인트와 적립 내역은 데모에서 관리한다.

### 길게 눌러 확정

마우스, 터치, Enter 또는 Space로 버튼을 1.5초 동안 누르면 한 번만 확정한다. 일찍 놓거나 버튼 밖으로 이동하거나 포커스를 잃으면 취소한다. 길게 누르기 어려울 때는 시간 제한 없이 두 단계로 확인할 수 있게 한다. 여행 저금통 예제의 금액은 데모 안에서 갱신한다.

### 순서 바꾸기 목록

손잡이를 위아래로 끌면 주변 항목이 자리를 비운다. 놓는 순간 순서를 확정하고 취소하면 원래 위치로 복원한다. 두 손잡이를 차례로 누르거나 키보드를 사용해 같은 결과를 얻을 수 있다. 아침 루틴 예제에서는 순서에 따라 시작 시간을 계산하고 직전 변경을 되돌릴 수 있게 한다.

### MVP에 포함할 것

- 한국어 UI와 한글/영문 패턴 이름, 반응형 카탈로그.
- 이름, 별칭, 설명, 태그 검색과 6개 분류 필터.
- 검색어와 분류의 URL 복원.
- 별도의 카드 썸네일과 상세 실행 데모, 데모 초기화.
- Component/Usage 코드와 복사, 사용 기준과 접근성 가이드.
- 실제 동작하는 패턴 20개와 비교 가이드 3개.
- 같은 브라우저에 저장되는 즐겨찾기와 별도 목록.
- 라이트, 다크, 시스템 테마와 키보드 및 감소 모션 대응.
- 상세별 제목, 설명, canonical, 공유 메타데이터와 sitemap.

로그인, Supabase 동기화, 댓글과 평점, 공개 컬렉션, 관리자 CMS, 전체 영어 번역, 전역 명령 검색창, 사용자 코드 편집 및 실행기는 후속 범위다.

## 2. 개발환경

| 항목 | 결정 |
| --- | --- |
| 프레임워크 | Next.js App Router와 React |
| 언어 | TypeScript, strict 활성화 |
| 런타임 | Node.js 24 LTS 최신 패치. 개발 및 테스트 도구의 최소 버전 확인 |
| 패키지 관리 | npm, package-lock.json 커밋, CI에서 npm ci |
| 스타일 | Tailwind CSS v4, 의미 기반 CSS 변수 |
| 폰트 | Pretendard Variable, 가능하면 next/font/local |
| 테마 및 아이콘 | next-themes, lucide-react |
| 코드 표시 | P1에서 Shiki 도입, 서버 또는 빌드 단계 처리 |
| 콘텐츠 | 저장소의 TypeScript 파일 |
| 검색 상태 | URL의 q와 category |
| 개인 저장 | 버전을 명시한 localStorage 데이터 |
| 검사 | TypeScript, ESLint, Prettier |
| 테스트 | 실제 로직이 생기면 Vitest, 사용자 흐름이 완성되면 Playwright |
| 배포 목표 | 표준 Next.js 프로젝트의 Vercel 배포 |
| 후속 DB | 로그인이나 기기 간 동기화가 필요해질 때 Supabase |

구현 시점의 공식 문서와 패키지 조건을 확인해 호환되는 안정 버전을 선택한다. Next.js의 최소 지원 버전만 보고 전체 개발 도구의 호환성을 단정하지 않는다. 검토한 최신 Vitest와 jsdom 설정은 Node 24.15 이상 및 Node 24 타입 정의를 요구하므로 설치 시 재확인한다.

초기 React Compiler와 Cache Components는 끈다. 일반 Next.js 프로젝트로 시작하고 `output: 'export'`는 사용하지 않는다. 처음부터 Storybook, 상태 관리 라이브러리, 외부 검색 엔진을 필수 의존성으로 추가하지 않는다.

### 기존 문서를 보존하며 초기화

이 두 파일이 있는 프로젝트 루트는 비어 있지 않다. `create-next-app .`을 바로 실행해 충돌을 만들지 않는다.

1. 기존 AGENTS, package.json, 앱 소스와 Git 변경 상태를 확인한다.
2. 이미 앱이 있으면 재생성하지 말고 부족한 부분만 추가한다.
3. 새 앱이면 비어 있는 임시 형제 폴더에서 생성한다. TypeScript, Tailwind, ESLint, App Router, src 디렉터리, npm, `@/*` 별칭을 선택한다.
4. Compiler와 Cache Components의 비활성 옵션은 실제 CLI 도움말에서 확인한다.
5. 필요한 소스와 설정만 현재 프로젝트로 병합한다. 기존 문서와 사용자 변경은 보존한다.
6. 임시 폴더의 .git, node_modules, .next를 복사하지 않는다. 기존 .gitignore는 비교 후 병합한다.
7. 프로젝트 루트에서 설치하고 실제 버전과 잠금 파일을 기록한다.

P0에서 `.nvmrc`, `.gitignore`, 필요하면 `.env.example`을 생성한다. 최초 개발에는 외부 API 키가 필요 없다. 운영 주소 설정이 필요하면 SITE_URL을 사용하고 미설정 개발 기본값은 실제 개발 서버 주소에 맞춘다. 비밀 키를 NEXT_PUBLIC_ 변수에 넣지 않는다.

### 프로젝트 명령

| 명령 | 기본 내용 | 도입 시점 |
| --- | --- | --- |
| npm run dev | next dev | P0 |
| npm run build | next build | P0 |
| npm run start | next start | P0 |
| npm run lint | eslint . | P0 |
| npm run typecheck | tsc --noEmit | P0 |
| npm run format:check | prettier --check . | P0 |
| npm run format | prettier --write . | P0 |
| npm run test:unit | vitest run | 실제 검색 및 저장 로직 구현 시 |
| npm run test:e2e | playwright test | 첫 핵심 사용자 흐름 완성 시 |

테스트 명령은 대상과 설정이 있을 때 추가한다. 빈 테스트 실행을 기능 검증으로 보고하지 않는다. 필요한 생성 타입이 있다면 타입 검사 전에 생성하는 절차를 명시하고 새로 설치한 환경에서도 실행되는지 확인한다.

## 3. 페이지와 등록 상태

| 경로 | 역할 |
| --- | --- |
| / | 카탈로그, q/category 검색 상태 |
| /patterns/[slug] | 패턴 상세, 데모, 코드, 가이드 |
| /compare/[slug] | 두 패턴의 데모와 선택 기준 비교 |
| /favorites | 이 브라우저에 저장한 패턴 |
| /demos/[slug] | iframe 또는 개발 확인을 위한 독립 데모, noindex |

등록 상태는 `planned`와 `ready`로 구분한다.

- planned 카드는 준비 중 표시와 정보만 제공한다. 상세 링크, 실제 데모, 즐겨찾기를 활성화하지 않는다.
- planned 상세 URL에 직접 접속하면 준비 중 안내와 목록으로 돌아가는 경로를 제공하고 noindex를 설정한다. 없는 소스 파일을 먼저 읽지 않는다.
- 등록되지 않은 slug는 404다. 독립 데모 경로는 ready 패턴에 대해서만 생성한다.
- P0의 ready는 해당 단계의 기본 실제 동작이 완성되었다는 뜻이다. P1부터 코드와 가이드를 완성하고, P3 종료 시 20개 모두 전체 기능을 갖춰야 한다.
- 개수는 실제 레지스트리에서 계산한다. 준비된 수와 등록된 수를 구분하고 비교 가이드를 패턴 수에 더하지 않는다.

## 4. 패턴 20개와 비교 3개

| 분류 ID | 표시 이름 | 최종 패턴 수 |
| --- | --- | ---: |
| overlay | 오버레이 | 4 |
| disclosure | 콘텐츠 전환 | 2 |
| input | 입력 | 5 |
| feedback | 피드백과 상태 | 5 |
| navigation | 이동 | 2 |
| data | 데이터 탐색 | 2 |

### 패턴별 최소 동작

| slug | 한글 이름 | 분류 | 반드시 구현할 동작 |
| --- | --- | --- | --- |
| modal-dialog | 모달 다이얼로그 | overlay | 열기, 취소, 초기 포커스, Escape, 포커스 복귀, 로컬 확인 결과 |
| drawer | 드로어 | overlay | 옆에서 열리는 작업 영역, 닫기, Escape, 모달형 여부와 포커스 정책 |
| popover | 팝오버 | overlay | 트리거 옆 표시, 다시 누르기, 바깥 클릭과 Escape 닫기, 좁은 화면 위치 보정 |
| tooltip | 툴팁 | overlay | hover와 focus의 같은 설명, Escape로 닫기, 잘림 방지, 필수 라벨과 구분 |
| tabs | 탭 | disclosure | 패널 전환, 선택 상태, 방향키와 Home/End, 탭과 패널 ARIA 연결 |
| accordion | 아코디언 | disclosure | 제목 버튼으로 열고 닫기, 펼침 상태, 숨긴 영역 포커스 방지 |
| select | 셀렉트 | input | 라벨, 단일 선택, 선택값 반영, disabled. 네이티브 select로 시작 가능 |
| combobox | 콤보박스 | input | 입력 필터, 키보드 후보 이동, Enter 선택, Escape, 결과 없음, 값 지우기 |
| text-field | 텍스트 입력 | input | 라벨, 안내, 필수 여부, disabled, 오류와 안내의 입력 연결 |
| form-validation | 폼 검증 | input | 필드 검증, 제출 오류 요약, 첫 오류 이동, 수정과 성공, 실제 전송 없음 |
| file-upload | 파일 선택 | input | 선택과 드래그, 파일명과 크기, 형식/크기 검증, 제거와 재선택, 서버 전송 없음 |
| toast | 토스트 | feedback | 결과 표시, 수동 닫기, 라이브 영역, 타이머 정리, hover/focus 자동 닫힘 일시정지 |
| loading-button | 로딩 버튼 | feedback | 진행 중 표시, 중복 실행 방지, 성공과 실패, 재시도 |
| skeleton | 스켈레톤 | feedback | 로딩 구조, 완료 내용, 다시 실행, aria-busy와 감소 모션 |
| empty-state | 빈 상태 | feedback | 최초 빈 상태와 검색 결과 없음을 구분, 실제 샘플 추가 또는 초기화 |
| copy-button | 복사 버튼 | feedback | 성공과 실패 구분, 키보드 조작, 실패 시 선택 가능한 원문 제공 |
| pagination | 페이지네이션 | navigation | 이전/다음, 현재 페이지, 경계 처리, 표시 결과 변경 |
| breadcrumb | 브레드크럼 | navigation | 상위 경로와 현재 위치, 실제 동작하는 샘플 이동 |
| data-table | 데이터 테이블 | data | 열 제목, 2개 이상 열 정렬, 정렬 방향, 빈 결과, 내부 가로 스크롤 |
| filter-chips | 필터 칩 | data | 여러 조건 선택, 선택 상태, 결과 갱신, 모두 해제 |

샘플 정책은 파일 선택 5 MiB 이하 PNG/JPEG, 토스트 기본 5초, 페이지네이션 30개 중 페이지당 5개, 데이터 테이블 12행, 필터 칩 조건 AND로 정한다. 이 값은 새 프로젝트의 예제 요구사항이며 업계 표준이나 원본 실측값이 아니다.

P0에는 modal-dialog, drawer, popover, tabs, toast, skeleton 6개만 등록한다. 모달만 ready이고 나머지 5개는 planned다. P1에서 tabs와 toast를 완성하고 나머지 패턴을 P3에서 확장한다.

### 비교 가이드

| slug | 비교 | 설명할 기준 |
| --- | --- | --- |
| modal-dialog-drawer | 모달과 드로어 | 짧고 중요한 결정과 보조 작업 공간, 배경 조작과 닫힘 정책 |
| select-combobox | 셀렉트와 콤보박스 | 직접 선택과 입력으로 후보 좁히기 |
| skeleton-loading-button | 스켈레톤과 로딩 버튼 | 콘텐츠 수신과 사용자가 시작한 작업의 진행 상태를 표시할 범위 |

같은 맥락의 설명, 독립 상태를 가진 두 데모, 선택 기준, 각 상세 링크와 초기화를 제공한다. 세 번째 비교를 항상 서로 대체 가능한 UI로 설명하지 않는다. 비교는 필요한 대상 패턴이 준비되면 등록한다.

## 5. 디자인 규칙

흰 종이, 먹색 글자, 얇은 경계선, 노란 선택 강조를 기본으로 한다. 큰 홍보 배너보다 검색과 실제 목록이 먼저 보이게 한다. 공통 UI는 차분하게 유지하고 패턴의 다양한 색과 동작은 데모 안에서 보여준다.

### 색상 토큰

| 토큰 | 라이트 | 다크 | 역할 |
| --- | --- | --- | --- |
| paper | #ffffff | #141517 | 페이지와 카드 본문 |
| ink | #1d1f23 | #e8e9eb | 주요 글자 |
| graphite | #5f6670 | #a2a8b1 | 설명과 보조 정보 |
| rule | #e3e5e8 | #2a2d31 | 얇은 경계와 구분선 |
| field | #f1f2f4 | #1d1f22 | 보조 표면 |
| marker | #ffe45c | #ffe45c | 선택과 검색 일치 강조 |
| marker-ink | #1d1f23 | #1d1f23 | 노란 강조 위 글자 |

위 기본 토큰은 조사한 원본을 참고한다. 데모 표면은 밝은 배경과 어두운 글자를 별도 범위에 지정하고 부모의 dark 색상을 상속해 읽기 어려워지지 않게 한다. 오류와 성공은 색뿐 아니라 글자나 아이콘으로도 전달한다.

### 글자와 크기

| 항목 | 규격 |
| --- | --- |
| 기본 글꼴 | Pretendard Variable, 코드 영역은 시스템 monospace |
| 페이지 최대 너비 | 72rem |
| 검색창 최대 너비 | 42rem |
| 좌우 여백 | 기본 16px, 640px 이상 24px |
| 데스크톱 왼쪽 목차 | 13rem, 본문과 간격 40px |
| 카드 간격과 비율 | 간격 20px, 썸네일 3:2 |
| 모서리 | 카드 12px, 입력 10px, 버튼 6px, 작은 태그 3px |
| 상세 제목 | 40px / 1.15, 모바일 32px |
| 섹션 제목 | 28px, 모바일 24px |
| 카드 이름 | 19px / 1.4 |
| 본문 | 16px / 1.75 |
| 카드 설명 | 15px / 1.6 |
| 보조 정보 | 14px / 1.5 |
| 코드 | 13px / 1.85 |
| 상세 데모 무대 | 기본 높이 24rem, 긴 내용은 내부 스크롤 |

카드는 640px 미만 1열, 640px 이상 2열, 1024px 이상 3열이다. 데스크톱은 왼쪽 목차, 작은 화면은 위쪽 주제 선택 UI를 사용한다. 비교 데모는 768px 이상 나란히, 그보다 좁으면 세로로 배치한다.

사이트 헤더는 일반 문서 흐름에 두고 카탈로그 탐색줄 하나만 sticky로 유지한다. 여러 고정 영역이 모바일 콘텐츠와 포커스를 가리지 않게 한다. 320px에서도 페이지 전체에 불필요한 가로 스크롤이 생기지 않아야 한다.

### 움직임과 접근성

- 일반 호버와 표면 전환은 약 120~180ms로 시작한다. CSS transition과 keyframes를 먼저 사용한다.
- 카드 썸네일은 별도로 만든 짧은 반복 장면이며 실제 입력 대상이 아니다.
- 화면 가까이에 온 썸네일만 마운트하고 멀어지면 정리한다. 3:2 프레임과 카드 텍스트는 계속 유지한다.
- prefers-reduced-motion에서는 의미가 보이는 정지 장면을 제공한다. 투명하거나 빈 초기 상태에서 멈추지 않는다.
- 주요 조작에는 분명한 focus-visible과 라벨을 제공한다. 주요 모바일 조작은 44px에 준하는 터치 영역을 목표로 한다.
- 일반 텍스트 대비 4.5:1, 해당되는 큰 텍스트와 주요 UI 경계 3:1을 확인한다. 이 문서의 목표를 이미 검증된 인증처럼 표현하지 않는다.

## 6. 화면과 기능의 동작

### 카탈로그와 검색

순서는 헤더, 검색창, 전체 및 6개 분류, 결과 수, 카드 목록, 비교 가이드 영역이다. 헤더에는 서비스 이름, 즐겨찾기 이동과 테마 선택을 둔다. 실제 목적지가 없는 저장소 링크나 언어 전환을 넣지 않는다.

검색어 없는 전체 보기에서는 분류별 카드 그룹을 제공한다. 왼쪽 목차는 그룹 제목으로 이동하는 앵커다. 검색 중에는 같은 분류로 결과를 좁히며 상위 필터와 상태를 공유한다. 별도의 두 번째 분류 체계를 만들지 않는다.

카드는 썸네일, 한글명, 영문명, 짧은 설명과 준비 상태를 보여준다. 상세 링크와 즐겨찾기 버튼은 형제 요소로 만들고 링크 안에 버튼을 중첩하지 않는다. 썸네일 안의 버튼 모양은 장식 요소다.

검색 규칙:

- 대상은 한글명, 영문명, aliases, 요약, tags다. 긴 가이드와 모든 코드 문자열을 초기 검색 데이터에 넣지 않는다.
- Unicode NFC, 소문자, 앞뒤 공백 제거를 적용한다. 공백, 하이픈, 밑줄 차이를 무시하는 비교 필드도 만든다.
- 이름 정확 일치, 이름 접두, 별칭 일치, 이름 부분, 별칭 부분, 요약/태그 순으로 우선한다.
- 여러 단어는 AND로 처리하고 공백을 제거한 전체 구문도 확인한다. 실제 기대 결과를 테스트로 고정한다.
- 입력값은 즉시 반영하고 URL 쓰기만 약 200ms debounce한다. 한글 조합 중 단축키나 Enter 처리가 입력을 방해하지 않게 한다.
- 검색어는 replace, 명시적인 분류 변경은 push가 기본이다. 새로고침, 뒤로 가기, 직접 URL 접근에서 q/category를 복원한다.
- 빈 q와 전체 category는 주소에서 생략한다. 잘못된 category는 전체로 처리한다.
- 홈에서 `/`는 검색 입력으로 포커스를 이동한다. input, textarea, select, contenteditable과 조합 중 입력은 가로채지 않는다. 전역 Cmd/Ctrl+K는 후속 기능이다.
- 결과 없음에는 검색어 지우기와 전체 분류에서 보기를 제공한다.

### 상세와 코드

경로 안내, 한글/영문 이름, 설명, 미리보기/코드 탭, 별칭, 사용 가이드, 관련 패턴 순서로 구성한다. 넓은 화면에는 섹션 목차를 제공할 수 있다.

데모는 실제 클릭과 입력이 가능하고 처음부터 버튼으로 초기화한다. 코드 탭은 Component와 Usage를 구분하고 원문을 복사한다. 성공은 클립보드 쓰기가 완료된 뒤 표시한다. 실패하면 사용자가 직접 선택할 수 있는 텍스트와 안내를 제공한다.

가이드에는 사용 상황 2개, 피해야 할 상황 1개, 대안 1개, 해당 패턴에 실제 적용되는 접근성 항목 2개 이상을 담는다. 수량만 채우지 말고 데모 동작과 연결한다. 아직 planned인 관련 패턴은 연결 가능한 완성된 상세처럼 링크하지 않는다.

### 즐겨찾기와 테마

ready 패턴을 저장 및 해제하고 /favorites에서 같은 카드로 보여준다. 이 브라우저에 저장된다는 범위를 안내한다. 복원 중 상태와 실제 빈 상태를 구분한다. 마지막 항목을 해제하면 패턴 탐색으로 돌아갈 수 있게 한다.

사이트는 시스템 설정을 초기값으로 사용하고 사용자의 명시적 라이트/다크 선택을 유지한다. MVP의 inline 및 iframe 예제는 라이트 전용이며 도구 영역에 이 범위를 짧게 안내한다. 예제에서 사이트 테마 저장값을 바꾸지 않는다.

## 7. 폴더와 데이터 구조

다음은 Codex가 P0부터 생성할 구조다. 현재 이 파일들이 이미 구현되어 있다는 뜻은 아니다.

```text
AGENTS.md
DEVELOPMENT_PLAN.md
docs/
  PROGRESS.md
src/
  app/
    layout.tsx
    (site)/
      layout.tsx
      page.tsx
      patterns/[slug]/page.tsx
      compare/[slug]/page.tsx
      favorites/page.tsx
    (demo)/
      layout.tsx
      demos/[slug]/page.tsx
  components/ui/
  features/catalog/
  features/favorites/
  patterns/<slug>/
    meta.ts
    guide.ts
    thumbnail.tsx
    component.tsx
    demo.tsx
  lib/catalog/
  lib/demos/
  lib/code/
  styles/
    globals.css
    tokens.css
tests/
  unit/
  e2e/
```

루트 layout은 HTML, 폰트와 공통 CSS를 제공한다. 사이트 ThemeProvider와 헤더는 (site)에 둔다. 독립 데모는 사이트 헤더 없이 밝은 예제 표면을 제공한다. 라우트 그룹의 괄호 이름은 실제 URL에 나타나지 않는다.

### 목록 메타데이터

```ts
type CategoryId =
  | "overlay"
  | "disclosure"
  | "input"
  | "feedback"
  | "navigation"
  | "data";

type PatternMeta = {
  slug: string;
  status: "planned" | "ready";
  titleKo: string;
  titleEn: string;
  summary: string;
  categoryId: CategoryId;
  aliases: readonly string[];
  tags: readonly string[];
  demo?: {
    mode: "inline" | "frame";
    minHeight: number;
  };
};
```

meta에는 직렬화 가능한 값만 둔다. JSX, 컴포넌트 함수, 브라우저 객체, 서버 파일 읽기를 섞지 않는다. guide에는 사용 상황, 피해야 할 상황, 대안, 접근성, 조작 안내를 둔다. 대안과 비교의 slug는 실제 등록 데이터와 대조한다.

카탈로그, 서버 가이드, 썸네일, 실행 데모, 코드 소스 레지스트리를 분리한다. 썸네일과 데모는 ID별로 명시적 dynamic import를 등록하며 임의 문자열을 이어 붙여 import 경로를 만들지 않는다. 메타데이터에서 데모와 Shiki를 import하지 않는다.

## 8. 렌더링과 데모 구현 계약

### 서버와 클라이언트

서버에는 설명, 가이드, 비교표, metadata, 소스 읽기와 Shiki 처리를 둔다. 클라이언트에는 검색, 저장, 테마 선택, 데모 상태, 탭과 복사를 둔다. 전체 layout을 불필요하게 use client로 만들지 않는다.

서버에서 만든 가이드와 코드 패널은 클라이언트 컴포넌트의 children으로 전달할 수 있다. 서버 전용 모듈은 server-only 경계를 둔다. Client Component도 사전 렌더링될 수 있으므로 렌더 중 window나 localStorage에 무조건 접근하지 않는다.

정적 목록에서 useSearchParams를 사용하는 영역에는 Suspense를 둔다. 개발 서버 확인과 별도로 production build를 실행한다. URL이 확정 검색 상태의 기준이고 입력 중 문자열만 로컬 상태로 둘 수 있다.

알려진 상세와 비교 경로는 generateStaticParams로 사전 생성한다. 등록된 경로만 허용하는 상세와 데모는 dynamicParams=false를 사용하고 알 수 없는 slug를 404 처리한다. planned 상세는 noindex 안내, 독립 데모는 ready만 생성한다.

### 썸네일과 데모

- thumbnail.tsx는 가벼운 별도 React/CSS 장면이다. 실제 demo를 축소해서 카드에 넣지 않는다.
- 고정 3:2 Host를 IntersectionObserver로 관찰해 가까우면 마운트하고 멀어지면 해제한다. Observer와 타이머는 정리한다.
- component.tsx가 재사용 패턴 구현이고 demo.tsx는 실제 실행되는 사용 예제다.
- DemoHost는 로딩, 오류와 재시도, 초기화, 선택적인 폭 조절을 담당한다. 각 패턴의 내부 상태는 패턴 안에 둔다.
- 초기화는 resetKey를 증가시켜 데모 또는 iframe의 key를 바꾸는 방식으로 시작한다. 이전 타이머와 이벤트가 새 상태를 바꾸지 않게 해제한다.
- 일반 버튼과 탭은 inline을 사용한다. 모달과 드로어는 /demos/[slug] iframe 안에서 열리게 한다. P0부터 모달의 독립 경로를 구현한다.
- iframe에는 의미 있는 title, 고정 높이, 로딩 안내와 필요한 lazy 처리를 제공한다. 실제 폭을 바꿔 반응형을 확인하고 transform 축소를 모바일 검증으로 취급하지 않는다.
- inline 예제는 light 변수와 color-scheme을 범위에 지정하고 부모 dark 클래스에 반응하는 직접적인 색상 규칙을 피한다. Portal은 예제 표면 안으로 제한하거나 iframe을 사용한다.
- 독립 데모도 기본은 light 전용 CSS다. Provider가 필요하면 forcedTheme="light", enableSystem=false와 사이트와 다른 storageKey를 사용한다.
- 데모는 자체 작성 샘플만 실행한다. 임의 사용자 코드 실행기로 확장하지 않는다.

### 실제 소스 표시

Component 탭은 실제 component.tsx, Usage 탭은 실제 demo.tsx를 읽는다. 수동으로 복제한 문자열이나 실제 동작과 다른 예제를 코드 탭에 표시하지 않는다.

서버 소스 레지스트리에 허용된 파일 경로를 명시하고 등록된 slug의 고정 파일만 읽는다. 사용자 입력 경로나 ../를 이어 붙여 읽지 않는다. 별도의 공개 소스 읽기 API는 필요 없다.

Shiki는 서버 또는 빌드 단계에서 실행한다. 클라이언트 탭에는 서버가 만든 코드 패널과 해당 패턴의 복사용 원문만 전달한다. 전체 카탈로그 소스와 하이라이터를 목록 번들에 넣지 않는다.

import를 임의로 고쳐 보여주지 않는다. 사이트의 @/ 별칭, 공유 컴포넌트나 외부 패키지가 필요하면 보조 파일과 설치 의존성을 명시한다. 두 파일을 복사하면 독립 실행되는 코드인지 정확히 안내한다.

운영 서버에 저장소 원본 파일이 남아 있다고 가정하지 않는다. 사전 생성 시 소스 읽기와 하이라이트를 마치고 production build의 상세 URL에서 코드가 정상 표시되는지 확인한다.

### localStorage 복원

저장 형식은 version: 1과 slugs 배열이며 키는 한 모듈에서 관리한다.

1. 서버와 첫 클라이언트 렌더링을 같은 초기 상태로 만든다.
2. mount 후 저장값을 읽고 JSON, version, 문자열 배열을 검증한다.
3. 중복과 없는 slug, ready가 아닌 slug를 정리한다.
4. 복원값과 hydrated 상태를 반영한 후에만 사용자 변경을 저장한다.
5. 초기 빈 배열을 먼저 저장해서 기존 값을 지우지 않는다.

복원 중 저장 버튼은 잠시 비활성화하는 방식으로 통일한다. 손상값, 미지원 버전, 저장 차단에도 앱은 유지한다. 저장 실패 시 현재 메모리 상태와 지속 저장 실패를 구분해서 안내한다. storage 이벤트를 처리하면 무한 재저장 루프를 만들지 않는다.

## 9. 단계별 개발계획

### P0. 개발환경과 대표 화면

구현:

- 기존 파일을 보존하며 Next.js와 npm 환경 및 필수 scripts를 구성한다.
- 토큰, 폰트, 사이트 테마, 헤더와 반응형 탐색 화면을 만든다.
- 지정한 카드 6개를 공통 메타데이터에서 렌더링한다.
- /patterns/modal-dialog와 /demos/modal-dialog를 만들고 실제 모달을 iframe 안에서 실행한다.
- 모달을 ready로, 나머지 5개를 planned로 표시한다.
- 검색과 저장의 완성은 P2에서 진행한다. 아직 작동하지 않는 UI는 준비 중임을 표시하고 가짜 동작을 제공하지 않는다.
- docs/PROGRESS.md를 생성하고 실제 환경과 검증 결과를 기록한다.

완료 조건:

- 개발 서버가 실행되고 375px, 768px, 1280px의 기본 배치가 확인된다.
- 모달 열기, 취소, Escape와 포커스 복귀가 동작한다.
- 사이트 테마가 바뀌어도 데모는 밝은 상태로 읽힌다.
- typecheck, lint, format:check, build를 실제 실행해 통과한다.
- 차단된 필수 검사가 있다면 P0를 DONE으로 표시하지 않고 원인과 재개 방법을 기록한다.

첫 요청의 범위가 따로 없으면 여기까지 구현하고 보고한다.

### P1. 상세 템플릿과 대표 3개

구현:

- 상세 제목, 설명, 데모, 초기화, 코드, 가이드의 공통 틀을 만든다.
- modal-dialog, tabs, toast를 ready로 완성한다.
- 각 패턴의 meta, guide, thumbnail, component, demo 파일을 연결한다.
- 데모 지연 로딩과 오류 경계, 썸네일 근접 마운트 및 감소 모션을 적용한다.
- 실제 소스 기반 Component/Usage 탭과 서버 Shiki를 구현한다.

완료 조건:

- 세 패턴의 데모, 초기화, 코드와 가이드가 모두 연결된다.
- 복사 성공과 실패가 실제 결과와 일치한다.
- 반복 초기화 후 이전 타이머가 남지 않고 레이아웃이 과도하게 움직이지 않는다.
- 필요한 보조 파일과 의존성이 표시되고 production build의 직접 상세 접근도 동작한다.
- 해당 단계의 키보드 확인과 필수 검사 결과를 기록한다.

### P2. 검색과 즐겨찾기

구현:

- 검색 순위, 별칭과 태그, 분류 조합, 결과 수, 강조와 빈 상태를 구현한다.
- q/category와 URL을 동기화하고 홈의 / 검색 단축키를 추가한다.
- 카드와 상세의 저장 및 해제, /favorites와 안전한 localStorage 복원을 구현한다.
- 실제 검색과 저장 파싱 로직에 Vitest를 적용하고 핵심 흐름에 Playwright를 도입한다.

완료 조건:

- 한글, 영문, 별칭과 여러 단어 검색 및 분류 조합이 기대 결과를 낸다.
- URL 직접 접근, 새로고침과 뒤로 가기로 탐색 상태가 복원된다.
- 즐겨찾기가 새로고침 후 유지되고 복원 중 빈 배열로 덮어써지지 않는다.
- 손상 저장값과 저장 실패에 대한 복구 동작이 확인된다.
- 검색, 상세 이동, 저장, 새로고침, 즐겨찾기 확인과 뒤로 가기의 핵심 E2E가 통과한다.

### P3. 패턴 20개와 비교 3개

구현:

- 4절의 나머지 패턴을 같은 구조로 확장한다.
- 필요한 성공, 오류, 빈 결과와 대기 상태를 각 패턴에 맞게 구현한다.
- 세 비교 페이지와 홈의 비교 진입 영역을 완성한다.
- 가이드와 실제 동작이 일치하는지 확인한다.

완료 조건:

- 지정한 20개 패턴이 모두 ready이고 상세, 데모, 코드, 가이드, 썸네일을 갖춘다.
- 세 비교의 설명과 데모, 각 상세 링크가 동작한다.
- 패턴 수와 비교 수를 별도로 계산하며 목록과 상세의 연결이 일치한다.
- 새 패턴으로 생긴 구체적인 위험을 중심으로 필요한 검증을 추가한다.

### P4. 품질 확인과 배포 준비

구현과 확인:

- 375px, 768px, 1280px의 주요 페이지와 320px 가로 넘침을 확인한다. 1024px 전후의 목차 배치도 확인한다.
- 키보드, 라벨, 포커스 복귀, 200% 확대, 대비와 감소 모션을 확인한다.
- 목록에서 모든 데모와 소스가 한꺼번에 내려오지 않는지, 화면 밖 반복 작업이 정리되는지 확인한다.
- 패턴과 비교의 고유 metadata, canonical, 공유 정보, sitemap과 robots를 구현한다. planned와 /demos는 noindex이며 공개 sitemap에서 제외한다.
- 실제 운영 주소가 정해졌을 때 사이트 주소 설정을 통일한다. 임의의 주소를 실제 배포 URL로 기록하지 않는다.
- 실제 설치 및 실행 방법, 검사 명령과 환경변수를 정리한다.
- 사용자가 공개 배포까지 요청한 경우에만 배포하고 실제 접속을 확인한다. 기본 P4 범위는 배포 준비까지다.

완료 조건:

- 요구 기능과 알려진 오류의 상태가 기록되고 필수 검사가 통과한다.
- 자동 검사와 수동 확인, 측정한 성능과 목표치를 구분한다.
- 실제 공개 배포를 확인하기 전에는 배포 완료로 보고하지 않는다.

## 10. 검증과 진행 기록

검사는 실제 사용자 결과를 중심으로 작성한다. 컴포넌트 클래스 이름이나 구현 자체를 그대로 복사한 테스트를 늘리지 않는다. 20개라는 상수에 모든 중간 단계 테스트를 묶지 않고, 단계별 등록 및 ready 데이터의 완전성을 확인한다.

CI의 기본 순서는 환경 준비, npm ci, 형식 검사, 린트, 타입 검사, 도입된 단위 테스트, production build, 해당 빌드의 핵심 E2E다. Chromium부터 시작하고 네이티브 다이얼로그, 클립보드, 파일 입력의 구체적인 호환 위험이 있으면 다른 브라우저 확인을 추가한다.

docs/PROGRESS.md가 없으면 다음 구조로 생성한다.

```markdown
# 진행 기록

## 현재 상태

- 현재 단계: P0
- 단계 상태: NOT_STARTED
- 앱 구현: 시작 전
- 설치, 타입 검사, 린트, 빌드, 브라우저 확인: 미실행
- 외부 공개 배포: 미실행

## 환경

- 실제 Node, npm, Next.js, React, TypeScript, Tailwind 버전:
- 실행 주소와 원격 저장소:

## 단계 현황

- P0: NOT_STARTED
- P1: NOT_STARTED
- P2: NOT_STARTED
- P3: NOT_STARTED
- P4: NOT_STARTED

## 작업 기록

### YYYY-MM-DD / 단계

- 요청 범위:
- 변경 파일과 실제 완성한 동작:
- 실행한 명령과 종료 결과:
- 실제 확인한 브라우저와 화면 너비:
- 실패, 미실행, 차단 항목:
- 다음 작업:
```

단계 상태는 NOT_STARTED, IN_PROGRESS, BLOCKED, DONE을 사용한다. 검사 결과는 PASS, FAIL, NOT_RUN, BLOCKED로 구분한다. 필수 검증을 못 했으면 코드를 작성했어도 단계 완료로 처리하지 않는다. 네트워크나 브라우저 도구의 제한은 관찰한 원인만 기록하고 실행한 것처럼 꾸미지 않는다.

## 11. Codex에 전달할 요청

### 첫 작업

```text
이 프로젝트의 AGENTS.md와 DEVELOPMENT_PLAN.md를 읽어줘.
docs/PROGRESS.md가 있으면 확인하고, 없으면 개발계획의 양식으로 생성해줘.

이번 작업은 P0야. 계획만 설명하고 끝내지 말고 실제 프로젝트 생성과 화면 구현까지 진행해줘.
기존 문서를 보존하며 Next.js App Router, React, TypeScript strict, Tailwind CSS v4, npm 환경을 구성해줘.
디자인 토큰, Pretendard, 사이트 테마, 반응형 목록과 지정된 카드 6개를 구현해줘.
modal-dialog는 상세와 iframe 독립 데모에서 실제 동작하게 만들고 나머지는 planned로 표시해줘.

typecheck, lint, format:check, build를 실제 실행하고 가능한 브라우저 확인을 진행해줘.
실행하지 못한 검증은 미실행 또는 차단으로 기록해줘.
변경 내용과 결과, 남은 문제 및 다음 작업을 docs/PROGRESS.md에 남기고 P0 결과를 보고해줘.
공개 배포는 이번 요청 범위에 포함하지 않아.
```

### 다음 작업

```text
AGENTS.md, DEVELOPMENT_PLAN.md와 docs/PROGRESS.md를 읽고 다음 미완료 단계를 진행해줘.
실제 기능 구현과 완료 기준 확인까지 수행하고 진행 기록을 갱신해줘.
```

전체 구현을 연속으로 맡기려면 “P0부터 P4까지 단계별 완료 기준을 확인하면서 계속 구현해줘”라고 범위를 지정한다. 이미 허용된 구현을 단계마다 다시 승인받을 필요는 없다.

## 12. 참고 자료

원본은 Vite 기반이며, 이 계획은 Next.js로 새로 만드는 프로젝트다. 원본의 구현을 조사한 사실과 이 프로젝트에서 정한 요구사항을 혼동하지 않는다. API와 패키지 호환성은 구현 시점의 공식 자료를 다시 확인한다.

- [레퍼런스 사이트](https://ui-pattern-atlas.pages.dev/)
- [원본 저장소](https://github.com/ydj515/ui-pattern-atlas)
- [원본 디자인 명세](https://github.com/ydj515/ui-pattern-atlas/blob/main/DESIGN.md)
- [원본 라이선스](https://github.com/ydj515/ui-pattern-atlas/blob/main/LICENSE)
- [Next.js 설치](https://nextjs.org/docs/app/getting-started/installation)
- [create-next-app 옵션](https://nextjs.org/docs/app/api-reference/cli/create-next-app)
- [서버와 클라이언트 컴포넌트](https://nextjs.org/docs/app/getting-started/server-and-client-components)
- [useSearchParams](https://nextjs.org/docs/app/api-reference/functions/use-search-params)
- [Next.js Vitest 설정](https://nextjs.org/docs/app/guides/testing/vitest)
- [Next.js Playwright 설정](https://nextjs.org/docs/app/guides/testing/playwright)
- [Tailwind CSS와 Next.js](https://tailwindcss.com/docs/installation/framework-guides/nextjs)
- [Node.js 지원 버전](https://nodejs.org/en/about/previous-releases)
- [next-themes](https://github.com/pacocoursey/next-themes)
- [Shiki](https://shiki.style/guide/install)
- [WAI-ARIA 패턴](https://www.w3.org/WAI/ARIA/apg/)
- [Pretendard](https://github.com/orioncactus/pretendard)
- [Vercel Node.js 지원](https://vercel.com/docs/functions/runtimes/node-js/node-js-versions)

외부 소스와 자산을 재사용하면 실제 라이선스를 확인한다. MIT 코드의 저작권과 라이선스 고지, 폰트와 아이콘의 별도 라이선스를 보존한다.
