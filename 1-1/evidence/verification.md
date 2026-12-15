# Chrome 검증 기록

일자: 2026-12-14. Windows, 프로젝트 루프백 CDP Chrome, Playwright로 실제 DOM·브라우저 동작 확인. 로컬 Live Server 127.0.0.1:5503에서 수행했습니다.

```text
PASS live GitHub API: 14 cards
PASS theme persisted after reload
PASS mobile menu, navigation and no overflow
PASS required fields, email, input correction and success
PASS header background and scroll-to-top
PASS 360/768/1024/1440 layouts
PASS 403 error, retry and empty states
PASS loading, safe remote text/URL and language filters
PASS no JavaScript runtime errors
```

GitHub API 실제 연결은 성공 상태 확인에 사용했습니다. 403·빈 배열·지연 응답·HTML 문자열·언어 필터 사례는 Playwright 응답 가로채기로 재현했습니다. 실제 계정에 오류나 악성 내용을 만들지 않았습니다.

desktop.png, mobile.png, dark.png는 실제 GitHub 데이터가 로드된 화면입니다. 애니메이션이 전체 페이지 캡처에서 가려지지 않게 reduced-motion 설정을 사용했습니다. 이미지 시각 검수 및 모바일 가로 넘침 검사를 수행했습니다. 실제 모바일 기기와 스크린리더 전체 검증은 수행하지 않았습니다.

VS Code Live Server 확장 v5.7.10 설치 및 전용 폴더 열기를 완료했습니다. 평가 신청·완료 여부는 이 검증 기록의 범위에 포함하지 않습니다.

## GitHub Pages 실서비스 검증

- 배포 소스: `9f07aaa`.
- [배포 workflow 성공](https://github.com/Anyoungju/CODYSSEY-ALLINONE/actions/runs/49238431325).
- URL: https://anyoungju.github.io/CODYSSEY-ALLINONE/
- 위 URL에서 같은 기능 검증을 다시 실행해 모두 통과했습니다. 실제 GitHub 카드 14개, 테마 유지, 모바일 메뉴, 폼, 스크롤, 반응형 폭, 로딩/403/빈 결과/재시도, 안전한 문자열·URL 처리, 언어 필터를 확인했습니다.
- 콘솔의 JavaScript 런타임 오류는 0건이었습니다.

## 2026-12-15 프로필 사진·디자인 개편 검증

- 사용자 제공 사진을 Hero와 About에 배치. 원본 PNG를 그대로 사용했습니다.
- 영어 장식 문구·코드 그림 대신 한글 소개, 담백한 색과 글 중심으로 변경했습니다.
- 실제 Chrome에서 프로필 이미지 로드, GitHub 카드 표시, 다크모드 새로고침 유지, 모바일 메뉴, 필수값·이메일 검증, 스크롤 기능을 확인했습니다.
- 360/390/768/1024/1440px에서 가로 넘침 없음. JavaScript 런타임 오류 없음.
- desktop.png / mobile.png / dark.png를 개편 화면으로 갱신하고 첫 화면을 별도 시각 검수했습니다.
