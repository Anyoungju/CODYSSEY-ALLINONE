# 1-1 · 나를 소개하는 웹페이지 처음부터 만들기

**[배포 사이트 열기](https://anyoungju.github.io/CODYSSEY-ALLINONE/)** · [소스 저장소](https://github.com/Anyoungju/CODYSSEY-ALLINONE/tree/main/1-1)

‘오늘도 영주’ 안영주의 반응형 포트폴리오입니다. 아들 셋 엄마이자 SNS 인플루언서로 살아가는 일상, 새로운 정보를 직접 발견하는 성향, AI·SNS 자동화와 강의 전문가를 향한 목표를 담았습니다. 소개는 본인 제공 내용과 [공개 블로그](https://blog.naver.com/a0119408)의 야구맘의 기록·생활 후기·AI 도전기를 참고했습니다.

## 실행

1. VS Code에서 이 `1-1` 폴더를 엽니다.
2. 권장 확장 **Live Server (ritwickdey.LiveServer)** 를 설치합니다. 작업 환경에는 설치 완료했습니다.
3. `index.html`을 오른쪽 클릭하고 **Open with Live Server** 를 선택합니다.
4. 설정된 주소 `http://127.0.0.1:5501`로 접속합니다. 포트가 사용 중이면 VS Code 설정에서 바꿉니다.

대안: 이 폴더에서 `python -m http.server 5501 --bind 127.0.0.1` 실행 후 같은 주소로 접속합니다. 빌드·API 키·패키지 설치는 필요 없습니다.

## 기술과 구조

순수 HTML5, CSS3, ES6+ JavaScript로 작성했습니다. 프레임워크·외부 UI 라이브러리·외부 폰트 없이 동작합니다.

```text
1-1/
├── index.html
├── css/style.css
├── js/main.js
├── images/                  # 사용자 제공 프로필 사진·파비콘
├── .vscode/                 # Live Server 설정과 확장 추천
├── evidence/                # 실제 Chrome 검증 및 스크린샷
└── README.md
```

## 요구사항과 구현

| 요구사항 | 구현 |
| --- | --- |
| Hero / About / Skills / Projects / Contact / Footer | 시맨틱 header, nav, main, section, article, footer 구성 |
| 이미지·폼 접근성 | 프로필 alt, label-for/id, aria-describedby, 오류 표시, 키보드 초점, 본문 바로가기 |
| CSS 변수·다크모드 | :root 및 [data-theme="dark"], localStorage 저장, 시스템 테마 초기 감지 |
| 모바일 퍼스트 반응형 | 768px·1024px 분기, Flexbox 네비게이션, auto-fit/minmax Grid 카드 |
| 햄버거 메뉴 | classList.toggle('active'), aria-expanded, Escape 닫기, 앵커 이동 후 닫기 |
| 스크롤 | 부드러운 앵커 이동, 60px 이상 헤더 배경 변경, 300px 이상 맨 위 버튼 |
| 스크롤 애니메이션 | IntersectionObserver threshold 0.2, 관찰 후 visible 클래스 추가 |
| 모션 접근성 | prefers-reduced-motion에서는 부드러운 이동과 애니메이션 생략 |
| 폼 | 이름·이메일·메시지 필수값, 이메일 형식, 입력 중 오류 해제, 첫 오류 초점 |
| 문의 폼 제출 | preventDefault와 성공 메시지. **실제 발송·저장 없는 데모**임을 화면에 명시 |
| GitHub API | fetch + async/await + try/catch, 12초 타임아웃, 공개 저장소 동적 렌더링 |
| API 상태 | 로딩·성공·오류/재시도·빈 결과, HTTP 403 요청 제한도 오류 표시 |
| ES6+ | const/let, 화살표 함수, 구조분해, 템플릿 리터럴, map/filter/forEach |
| 보너스 | 언어 필터, 시스템 다크모드 감지 |
| 배포 | .github/workflows/portfolio-pages.yml → GitHub Pages |

호출 주소: `https://api.github.com/users/Anyoungju/repos?sort=updated&per_page=100`. fork·보관된 저장소는 제외합니다. 인증 토큰은 사용하지 않으며 GitHub 비인증 호출 제한은 시간당 60회입니다. 목록은 최대 100개이며 페이지네이션은 구현하지 않았습니다. 외부 문자열은 HTML 이스케이프하고, 링크는 HTTPS GitHub 주소만 허용합니다.

## 이벤트 → 상태 → 화면

### HTML 시맨틱 태그의 선택 기준

태그는 모양보다 내용의 역할을 기준으로 골랐습니다. `header`에는 사이트 이름과 상단 안내를, `nav`에는 소개·공부·프로젝트·연락처로 이동하는 탐색 링크를 배치했습니다. `main`은 이 페이지의 핵심 자기소개 콘텐츠를 하나로 묶습니다. Hero, About, Skills, Projects, Contact는 각각 고유한 제목과 주제가 있어 `section`으로 나눴습니다. 특히 About은 개인 소개, Projects는 코드 결과물이라는 서로 다른 목적을 가집니다. 기술 학습 항목과 GitHub 저장소 카드는 각각 독립적으로 읽을 수 있어 `article`로 작성했고, `footer`에는 저작권과 외부 소셜 링크를 배치했습니다. 사진과 설명은 `figure`와 `figcaption`으로 연결했습니다.

이렇게 의미를 드러내면 HTML을 읽는 사람이 영역별 목적을 알 수 있고, 스크린리더도 탐색 영역과 본문을 구분할 수 있습니다. 단순한 정렬용 묶음에만 `div`를 사용했습니다. 각 section의 `aria-labelledby`는 실제 제목 id와 연결됩니다.

### Flexbox와 Grid를 다르게 사용한 이유

네비게이션은 로고·메뉴·테마 버튼을 한 줄에서 정렬하는 **일차원 배치**이므로 Flexbox를 선택했습니다. `.nav`의 `display: flex`, `align-items: center`, `justify-content: space-between`으로 수직 정렬과 좌우 배치를 처리합니다. 모바일에서는 줄바꿈과 메뉴의 세로 배치를 허용합니다.

프로젝트 목록은 여러 행과 열에 카드가 반복되는 **이차원 배치**이므로 `.project-grid`에 Grid를 사용했습니다. `repeat(auto-fit, minmax(min(100%, 280px), 1fr))`는 화면에 들어갈 열 수를 계산하고, 여유 공간을 카드들이 나눠 쓰게 합니다. 바깥 min(100%, 280px)는 작은 화면에서 최소 카드 폭 때문에 가로 넘침이 생기는 것을 막습니다. Flexbox는 탐색 요소 사이의 정렬, Grid는 카드 목록의 행·열 구성을 맡도록 역할을 나눈 것입니다.

### 모바일 퍼스트와 점진적 확장

`index.html`의 `<meta name="viewport" content="width=device-width, initial-scale=1">`로 실제 기기 폭을 기준으로 표시합니다. 기본 CSS는 360~390px 정도의 좁은 화면에서도 읽을 수 있는 한 열 배치입니다. 사진을 먼저 보여주고, 메뉴는 햄버거로 접고, 폼과 글은 세로로 배치했습니다.

`min-width: 768px`부터 태블릿 공간을 활용해 사진과 소개를 나란히 놓고 메뉴를 펼칩니다. `min-width: 1024px`부터 데스크톱의 여유 공간에 맞춰 간격과 사진 크기를 확장합니다. 즉 작은 화면에 필요한 핵심 구성을 먼저 작성하고 넓은 화면의 기능을 덧붙이는 점진적 확장입니다. 큰 화면 레이아웃을 억지로 축소할 때 생기는 작은 글씨·가로 스크롤·복잡한 탐색을 피하려고 선택했습니다.

성능 측면에서는 작은 화면의 단순한 레이아웃을 기본으로 두고, 불필요한 UI 프레임워크와 외부 폰트를 불러오지 않습니다. Hero 사진은 `fetchpriority="high"`, 아래 About 사진은 `loading="lazy"`를 사용해 첫 화면에 필요한 이미지부터 처리합니다. CSS의 모바일 퍼스트 작성 방식만으로 전송량이 자동 감소하는 것은 아니며, 성능 향상 수치는 별도로 측정하지 않았습니다.

### addEventListener, 인라인 이벤트 회피, 이벤트 위임

HTML의 `onclick` 대신 `js/main.js`의 `addEventListener`를 사용한 이유는 HTML의 내용과 JavaScript의 동작을 분리하기 위해서입니다. 예를 들어 `querySelector('#theme-toggle')`로 찾은 버튼에 click 리스너를 연결하면 테마 처리 코드를 한 파일에서 찾고 수정할 수 있습니다. 같은 요소에 필요한 리스너를 독립적으로 추가할 수 있고, 인라인 문자열 안의 코드·따옴표를 관리할 필요도 없습니다.

고정된 테마 버튼·메뉴 버튼·폼 입력 필드에는 직접 리스너를 붙였습니다. 반면 API 결과에 따라 다시 만들어지는 언어 필터 버튼에는 **이벤트 위임**을 사용했습니다. 부모 `#project-filters`에 click 리스너를 한 번 등록하고 `event.target.closest('button[data-language]')`로 실제 버튼을 찾습니다. renderProjects가 자식 버튼들을 교체해도 부모 리스너는 유지되어, 새 버튼마다 리스너를 다시 연결하는 누락이나 중복을 피합니다. 이것이 동적 UI에서 이벤트 위임을 선택한 이유입니다.

폼 submit에서는 `event.preventDefault()`로 기본 페이지 이동을 막고 검증 결과를 표시합니다. scroll 리스너의 `{ passive: true }`는 스크롤을 취소하지 않는다는 의도를 브라우저에 전달합니다. input 리스너는 입력 수정 직후 가까운 오류 문구를 갱신합니다.

### 상태 관리의 목적과 재렌더링 시점

화면 표시를 여기저기에서 임의로 바꾸면 어떤 값이 현재 상태인지 파악하기 어렵습니다. 그래서 테마·메뉴·API·필터는 `state`, 폼의 오류·성공 여부는 `formState`에 모았습니다. 관련 상태를 중앙화하면 현재 값과 변경 지점을 찾기 쉽고, 상태를 기준으로 같은 렌더 함수를 호출하므로 화면 결과를 예측하고 디버깅하기 쉽습니다. 개인정보인 입력값을 전역 상태나 localStorage에 저장하지는 않습니다.

이 코드는 React처럼 자동으로 상태 변경을 감지하지 않습니다. **이벤트 핸들러가 상태를 바꾼 다음 해당 render 함수를 명시적으로 호출하는 것**이 화면 갱신의 트리거입니다. `state.theme`만 바꾸고 `renderTheme()`를 부르지 않으면 화면 테마는 갱신되지 않습니다. renderTheme는 data-theme·버튼 접근성 속성, renderMenu는 메뉴 클래스와 레이블, renderProjects는 프로젝트 영역, renderForm은 오류·성공 문구만 책임집니다.

1. **테마**: 버튼 click → `state.theme` 변경 → `renderTheme()`가 data-theme·버튼 레이블 수정 → localStorage 저장.
2. **API**: `loadProjects()` → api 상태 loading → 성공/실패 상태 변경 → `renderProjects()`가 카드 또는 상태 메시지 표시.
3. **문의 폼**: input/submit → `formState.errors`·submitted 변경 → `renderForm()`이 필드 주변 오류와 성공 메시지 표시.
4. **필터**: 버튼 click → `state.filter` 변경 → filter로 목록 선택 → 카드 재렌더링.

React의 상태와 렌더링 개념을 배우기 전, 상태를 바꾸고 DOM에 반영하는 흐름을 함수로 분리했습니다. 상세 설명은 [학습 설명](LEARNING.md)을 참고하세요.

### 상태 전환을 코드 순서로 따라가기

- 테마: click → light/dark 교환 → renderTheme → localStorage 저장. 다음 로드에서는 저장값을 읽어 state.theme을 복원하고 renderTheme을 호출합니다. 저장값이 없으면 시스템 설정을 초기값으로 사용합니다.
- API: loadProjects → loading 및 renderProjects → fetch 응답의 response.ok 검사 → 배열 여부 검사 → 성공이면 projects 저장·success, 실패면 catch에서 error → finally에서 타이머 정리 및 renderProjects 호출. loading은 ‘프로젝트 로딩 중...’, error는 오류 설명과 재시도 버튼, 성공한 빈 배열은 ‘표시할 프로젝트가 없습니다’를 표시합니다. 재시도 click은 loadProjects를 다시 호출하므로 error → loading → success/error로 진행합니다.
- 목록 가공: 응답 배열에서 filter로 fork·보관 저장소를 제외합니다. 렌더 시 filter로 선택 언어를 고른 뒤, map으로 각 객체를 카드 HTML로 바꾸고 join으로 합쳐 innerHTML에 반영합니다. 배열을 고르는 단계와 화면 구조를 만드는 단계가 다릅니다.
- 폼: submit → preventDefault → 이름·이메일·메시지 각각 trim 검사 → 이메일 형식 검사 → errors와 submitted 변경 → renderForm. 실패하면 첫 오류 필드로 초점을 이동하고, 성공하면 입력 확인 메시지를 표시합니다. input 이벤트도 해당 필드를 재검증해 수정 직후 오류를 해제합니다.
- CSS 변수: --text는 본문·입력 색, --accent는 버튼·강조색, --font는 글꼴입니다. data-theme의 변수값을 바꾸면 같은 컴포넌트 규칙이 새 색을 사용하므로 테마마다 모든 요소의 CSS를 중복 작성하지 않아도 됩니다.
- 파일 책임: index.html은 콘텐츠·접근성 구조, css/style.css는 배치·반응형·테마 표현, js/main.js는 이벤트·상태·API·DOM 갱신을 맡습니다.

## 네이토 사전평가 이력

2026-12-15 1차 결과는 **67% (10/15)**입니다. [원본 결과](evaluation/naito-attempt-1.json) · [항목별 평가](evaluation/naito-attempt-1.md). 기능 관련 항목은 통과했으며 #7 시맨틱 선택, #9 이벤트 선택, #13 레이아웃 선택, #14 상태 관리 목적, #15 모바일 퍼스트 이유의 설명을 위에 보강했습니다.

**2차 결과: 100% (15/15), 2026-12-15 11:16:23.** 평가 대상은 main의 `428eee8`입니다. [2차 원본 결과](evaluation/naito-attempt-2.json) · [항목별 평가](evaluation/naito-attempt-2.md). 15개 항목 모두 PASS이며, 최대 3회 중 2회 사용했습니다. 이는 네이토 AI 사전평가 결과이고 동료평가 요청·최종 미션 완료 처리는 수행하지 않았습니다.

## 실제 검증

2026-12-14 Windows Chrome CDP에서 확인했습니다. [검증 기록](evidence/verification.md)

- 실제 GitHub API로 공개 프로젝트 카드 렌더링.
- 360 / 390 / 768 / 1024 / 1440px에서 가로 넘침 없음.
- 모바일 메뉴, 앵커 이동 후 닫힘, 테마 새로고침 유지.
- 빈 폼·잘못된 이메일·수정 입력·정상 입력 성공 표시.
- 60px/300px 스크롤 동작 및 맨 위 이동.
- 응답 가로채기로 loading / 403 오류 / 재시도 / 빈 배열을 재현.
- 악성 HTML 문자열을 텍스트로 처리하고 비 GitHub URL 차단.
- 언어 필터 및 JavaScript 런타임 오류 없음.

### 데스크톱

![데스크톱 라이트 모드](evidence/desktop.png)

### 모바일

![모바일 라이트 모드](evidence/mobile.png)

### 다크모드

![데스크톱 다크모드](evidence/dark.png)

## 배포

main 브랜치의 `1-1/**` 변경을 push하면 Pages workflow가 해당 폴더만 배포합니다. 사이트 URL은 위 링크입니다. GitHub Pages 배포 성공 후 실제 URL에서 모든 위 기능 검증을 다시 실행하여 통과했습니다. 코디세이 평가 신청·평가 통과와 소스 완성·배포는 별개입니다.

## 2026-12-15 디자인 개편

사용자가 제공한 프로필 사진을 첫 화면에 배치했습니다. 모바일에서는 사진이 소개 글보다 먼저 보입니다. 소개 문구를 본인 말투에 가까운 문장으로 다듬고, 분홍색과 글 중심의 차분한 개인 블로그 형태로 변경했습니다. 기존 API·다크모드·메뉴·폼 기능은 유지합니다. 프로필 사진의 원본은 변형하지 않았습니다.
