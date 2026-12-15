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

1. **테마**: 버튼 click → `state.theme` 변경 → `renderTheme()`가 data-theme·버튼 레이블 수정 → localStorage 저장.
2. **API**: `loadProjects()` → api 상태 loading → 성공/실패 상태 변경 → `renderProjects()`가 카드 또는 상태 메시지 표시.
3. **문의 폼**: input/submit → `formState.errors`·submitted 변경 → `renderForm()`이 필드 주변 오류와 성공 메시지 표시.
4. **필터**: 버튼 click → `state.filter` 변경 → filter로 목록 선택 → 카드 재렌더링.

React의 상태와 렌더링 개념을 배우기 전, 상태를 바꾸고 DOM에 반영하는 흐름을 함수로 분리했습니다. 상세 설명은 [학습 설명](LEARNING.md)을 참고하세요.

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
