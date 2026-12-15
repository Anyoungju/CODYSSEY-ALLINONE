# 1-2 · 버튼 누르면 화면이 스르륵 바뀌는 요즘 웹사이트 만들기

**서비스: 영주 노트 — SNS 콘텐츠 아이디어를 모으는 React SPA**

블로그·SNS 소재를 기록하고, 분류·진행 상태·발행 예정일을 관리합니다. 주제는 임시 기본안이며 사용자의 선택에 맞춰 바꿀 수 있습니다.

## 현재 상태

- React 화면과 라우팅, 공통 컴포넌트, 폼, Supabase CRUD 호출 코드와 SQL 마이그레이션을 작성했습니다.
- 프로덕션 빌드는 통과했습니다.
- 모의 API를 사용하는 실제 Chrome의 등록·조회·수정·삭제·검증·오류 재시도·반응형 검증이 통과했습니다. [검증 범위와 로그](evidence/verification.md)
- **Supabase 계정/프로젝트 연결은 아직 확인되지 않았습니다. 실제 원격 DB CRUD·로그인·실서비스 배포는 미검증입니다.**
- 설정이 없으면 원격 저장 기능을 연결 전 상태로 표시합니다. localStorage를 원격 저장소처럼 대신 사용하지 않습니다.
- 미션 완료 또는 네이토 사전평가 통과를 의미하지 않습니다. 원격 연결 후 실제 동작을 검증해야 합니다.

## 로컬 실행

Node.js 24에서 개발했습니다. React 19, React Router 7, Vite 8, Supabase JS 2를 사용합니다. 정확한 버전은 package-lock.json에 고정됩니다.

```powershell
cd 1-2
npm ci
Copy-Item .env.example .env.local
# .env.local에 본인 Supabase 프로젝트의 URL과 publishable key를 설정합니다.
npm run dev
```

Supabase 설정이 없어도 홈·설정·404 화면을 확인할 수 있습니다. 기록 화면은 연결 안내를 표시합니다.

```powershell
npm run build
npm run preview
```

### 필요한 환경변수

| 변수 | 용도 |
| --- | --- |
| VITE_SUPABASE_URL | 프로젝트의 API URL |
| VITE_SUPABASE_PUBLISHABLE_KEY | 브라우저용 publishable key 또는 anon key |
| VITE_BASE_PATH | 기본 /, 하위 경로 배포 때 경로 설정 |

실제 값은 .env.local 또는 배포 서비스의 환경변수에 등록하고 커밋하지 않습니다. .gitignore가 .env 및 모든 .env.* 파일을 제외하며, 예시 파일만 허용합니다. 브라우저용 publishable key는 빌드 결과에서 보이므로 권한은 RLS로 제한합니다. 관리자용 secret/service_role 키는 브라우저 환경변수에 넣지 않습니다.

## 원격 연결 순서

1. 사용자가 소유한 Supabase 프로젝트를 선택하거나 무료 프로젝트를 준비합니다.
2. `supabase/migrations/001_content_ideas.sql`을 새 마이그레이션으로 한 번 적용합니다.
3. Supabase Auth의 이메일 로그인을 활성화하고 실제 배포 주소를 Site URL 및 Redirect URL에 등록합니다.
4. 이메일 인증이 설정되어 있으면 가입 후 인증을 완료합니다. 임의로 이메일 인증을 해제하지 않습니다.
5. 환경변수 설정 후 빌드합니다. 회원가입/로그인, 등록/조회/수정/삭제를 실제 원격 DB로 확인합니다.
6. 다른 계정의 기록은 보이지 않고 수정·삭제할 수 없는지 확인합니다.

기록의 `user_id`는 Supabase Auth 사용자 id입니다. SELECT/INSERT/UPDATE/DELETE 각각 `auth.uid() = user_id` RLS 정책을 사용하며, 비로그인 anon 역할에는 테이블 권한을 부여하지 않습니다. 기록이 없는 결과와 권한 또는 네트워크 오류는 별도로 표시합니다.

## 라우트와 데이터 흐름

| 경로 | 페이지 | 역할 |
| --- | --- | --- |
| / | Home | 서비스 소개·탐색 |
| /login | Login | controlled input 기반 로그인·가입 |
| /ideas | Ideas | 원격 목록 조회, 검색·분류·상태 필터 |
| /ideas/new | NewIdea | 등록 폼·즉시 미리보기·원격 등록 |
| /ideas/:id | IdeaDetail | 파라미터로 원격 상세 조회·삭제 확인 |
| /ideas/:id/edit | EditIdea | 기존 값 조회·수정 폼·원격 수정 |
| /settings | Settings | 연결 상태·계정·로그아웃 |
| * | NotFound | 잘못된 주소 안내 |

Access가 로그인 상태를 확인한 후 기록 페이지를 표시합니다. 새로고침/직접 접근도 BrowserRouter가 같은 경로로 처리해야 하므로 Vercel rewrite 설정을 제공합니다.

```text
src/
├── pages/          # 라우트 단위 구성·이동
├── components/     # 표시·입력·상태 UI
├── hooks/          # 세션 Context, 비동기 resource 훅
├── lib/            # Supabase 클라이언트·CRUD 함수·메시지
├── main.jsx        # 앱 진입·라우터
└── style.css       # 반응형 스타일·화면 전환·테마
supabase/migrations/ # 원격 테이블·RLS·갱신 시각 트리거
tests/               # 가로챈 API 응답을 사용하는 UI 회귀 검증
```

## 컴포넌트를 나눈 기준과 props

페이지는 URL 파라미터와 이동을 책임지고, 공통 UI는 props로 받은 내용을 표시합니다. 다음 컴포넌트는 모두 하나 이상의 prop을 받아 표시나 동작이 바뀝니다.

| 재사용 컴포넌트 | 주요 props | 사용 목적 |
| --- | --- | --- |
| Button | variant, busy, children | 진행 중·비활성화·버튼 표현 |
| Field | label, error, as, value, onChange | 입력·선택·텍스트 영역과 오류 |
| PageHeading | title, eyebrow, action | 화면 제목과 상단 버튼 |
| LoadingState | message | 조회 중 공통 표시 |
| ErrorState | message, onRetry | 실패 설명과 재시도 |
| EmptyState | title, message, action | 데이터 없음·잘못된 주소 |
| StatusBadge | status | 아이디어·작성 중·발행 완료 |
| IdeaCard | idea | 목록의 단일 기록 |
| IdeaList | ideas, emptyAction | 기록 목록·검색 결과 없음 |
| ResourceView | resource, children, empty | 비동기 상태 분기 통일 |
| IdeaForm | initialValues, onSave, submitLabel | 등록·수정 폼 공통 처리 |
| Access | children | 연결·로그인 상태에 따른 접근 |

로딩/오류/빈 화면의 마크업을 각 페이지에 복사하지 않고 ResourceView와 공통 상태 컴포넌트로 통일했습니다.

## props와 state의 차이·배치

props는 부모가 자식에게 넘기는 입력이며 자식은 props를 직접 수정하지 않습니다. 예를 들어 EditIdea는 조회한 값을 IdeaForm의 initialValues로 내려주고 onSave 콜백을 전달합니다. state는 컴포넌트가 이벤트를 통해 바꾸는 현재 값입니다. IdeaForm의 입력값·오류·저장 중 여부는 폼 안에서 관리하고, 저장 성공 후 라우트 이동은 부모 페이지가 처리합니다.

- 목록/상세의 서버 데이터·로딩·오류는 useResource 안에 있습니다.
- 검색·분류·진행 상태는 Ideas의 지역 state입니다. 다른 화면에서 필요하지 않기 때문에 전역에 두지 않습니다.
- 입력·미리보기·필수값 오류는 IdeaForm의 지역 state입니다. value/onChange로 연결된 controlled input입니다.
- 로그인 사용자와 초기 확인 상태는 여러 화면에 필요하므로 SessionProvider Context에 올렸습니다.
- 테마는 공통 Layout에 두고 localStorage에 선호값만 저장합니다. 실제 콘텐츠는 Supabase에만 저장합니다.

## useEffect와 비동기 처리

useResource는 loader, resourceKey, revision이 바뀔 때 useEffect를 실행합니다. 목록은 고정 listIdeas 함수를, 상세는 id를 의존성으로 useCallback한 loader를 전달합니다. id가 바뀌면 새 데이터를 요청합니다. cleanup에서 AbortController.abort와 active=false를 사용해 언마운트 또는 이전 요청의 늦은 응답이 현재 UI를 덮지 않게 합니다. resourceKey가 다르면 이전 데이터 대신 loading을 반환합니다.

retry는 revision만 증가시키고 useEffect가 다시 조회하게 합니다. SessionProvider는 최초 getSession과 인증 변경 구독으로 세션을 복원하며, cleanup에서 구독을 해제합니다. effect 안에서 state를 수정하되 해당 결과 state를 같은 effect의 의존성으로 넣지 않아 무한 반복을 피합니다.

### 이벤트 → 상태 → 렌더링의 실제 예

1. 검색 input → Ideas의 search 변경 → useMemo의 filter 재계산 → IdeaList가 새 목록 또는 EmptyState 표시.
2. 제목·메모 input → IdeaForm의 values 변경 → controlled input과 미리보기 동시 갱신.
3. 폼 submit → preventDefault → 필수값 검사 → busy=true → 버튼 비활성화 → saveIdea 원격 요청 → 성공하면 상세로 이동, 실패하면 입력을 유지하고 오류 표시.
4. 삭제 버튼 → confirming=true → 삭제 확인 UI 표시 → 확인 후 deleteIdea 요청 → 성공 시 목록으로 이동해 재조회.
5. retry click → revision 증가 → loading → success/error → ResourceView가 공통 UI 선택.

useMemo는 목록 데이터와 필터가 같을 때 검색 계산을 반복하지 않도록 사용했습니다. 효과가 얼마나 큰지 성능 수치를 측정한 것은 아닙니다.

## CRUD·폼·오류

- 조회: select와 정렬, 상세는 URL id와 maybeSingle로 조회합니다. 없는 기록은 EmptyState로 표시합니다.
- 등록: 필수 제목·메모 trim 검사 후 로그인한 user_id와 함께 insert합니다. 반환된 id의 상세로 이동합니다.
- 수정: 지정 id만 update하고 서버가 반환한 최신 값의 상세로 이동합니다.
- 삭제: 확인 UI 후 delete하며 실제 반환된 행이 없으면 성공으로 오인하지 않고 오류를 표시합니다.
- 저장 중에는 입력과 제출을 비활성화합니다. 실패 시 폼을 유지하고 가까운 영역에 오류를 표시합니다.
- 네트워크/권한/테이블 미구성 오류는 friendlyError에서 안내합니다. 로딩이 끝난 빈 배열은 실패와 구분합니다.

## 배포 준비

`vercel.json`은 Vite 빌드 명령·dist 출력·SPA 경로 rewrite를 지정합니다. 배포 서비스에서 루트 폴더를 `1-2`로 지정하고 환경변수를 별도 등록해야 합니다. **아직 배포 URL은 없습니다.** 연결되지 않은 앱을 완성된 원격 CRUD 서비스로 제출하지 않습니다. 1-1의 기존 GitHub Pages 배포 설정은 변경하지 않았습니다.

## 검증 범위

- `npm run build`: 통과.
- `tests/browser-check.cjs`: 가로챈 Supabase 응답을 사용하는 브라우저 테스트. 실제 원격 DB 검증과 구분합니다.
- 원격 프로젝트 마이그레이션·실제 이메일 로그인·실제 원격 CRUD·배포 URL의 직접 경로 접근은 연결 후 검증할 예정입니다.

모의 브라우저 테스트 실행 예:

```powershell
# .env.test는 .gitignore에 포함됩니다. 실제 키를 사용할 필요가 없습니다.
# VITE_SUPABASE_URL=https://browser-tests.supabase.co
# VITE_SUPABASE_PUBLISHABLE_KEY=sb_publishable_browser_test_only
npm run dev -- --mode test --port 5175 --strictPort
# 별도 터미널에서 Playwright 모듈과 루프백 CDP Chrome을 준비한 뒤 실행합니다.
node tests/browser-check.cjs
```

Playwright는 검증용 도구이며 앱 실행 의존성이 아닙니다. 설치된 모듈이 별도 위치에 있으면 PLAYWRIGHT_MODULE에 해당 모듈 경로를 지정할 수 있습니다. 모의 테스트용 인증 토큰과 데이터는 이 테스트 브라우저 context에만 존재합니다.

스크린샷 저장은 CAPTURE_SCREENSHOTS=1인 경우에만 수행하며, 기본 검증은 캡처 없이 실행합니다.

## 참고한 공식 문서

- [React: 기존 프로젝트에 React 적용](https://react.dev/learn/add-react-to-an-existing-project)
- [Vite 시작하기](https://vite.dev/guide/)
- [Supabase React Auth 빠른 시작](https://supabase.com/docs/guides/auth/quickstarts/react)
- [Supabase 데이터 보호](https://supabase.com/docs/guides/database/secure-data)
