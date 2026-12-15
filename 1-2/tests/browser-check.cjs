// UI regression checks using intercepted Supabase responses, not a live database.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');

const baseURL = process.env.APP_URL || 'http://127.0.0.1:5175';
const userId = '11111111-1111-4111-8111-111111111111';
const ideaId = '22222222-2222-4222-8222-222222222222';
const evidence = path.resolve(__dirname, '../evidence/mock-browser');
const initial = {
  id: ideaId, user_id: userId, title: '브라우저 검증용 아이디어', body: '이 기록은 실제 데이터가 아닌 테스트 응답입니다.',
  category: '일상', status: '아이디어', publish_date: null,
  created_at: '2026-12-15T00:00:00Z', updated_at: '2026-12-15T00:00:00Z',
};

(async () => {
  const browser = await chromium.connectOverCDP(process.env.CDP_URL || 'http://127.0.0.1:9222');
  const context = await browser.newContext({ viewport: { width: 1440, height: 1000 }, reducedMotion: 'reduce' });
  try {
    const expiry = Math.floor(Date.now() / 1000) + 3600;
    const token = `${Buffer.from(JSON.stringify({ alg: 'HS256', typ: 'JWT' })).toString('base64url')}.${Buffer.from(JSON.stringify({ sub: userId, exp: expiry, role: 'authenticated' })).toString('base64url')}.browser-test`;
    await context.addInitScript(({ expiry, token, userId }) => {
      localStorage.setItem('sb-browser-tests-auth-token', JSON.stringify({
        access_token: token, refresh_token: 'browser-test', expires_at: expiry, expires_in: 3600,
        token_type: 'bearer', user: { id: userId, email: 'browser-test@example.com', aud: 'authenticated', role: 'authenticated' },
      }));
    }, { expiry, token, userId });
    let records = [structuredClone(initial)];
    let failing = false;
    let delay = 0;
    await context.route('https://browser-tests.supabase.co/**', async (route) => {
      const request = route.request();
      const url = new URL(request.url());
      if (url.pathname.includes('/auth/')) {
        await route.fulfill({ status: 200, contentType: 'application/json', body: '{}' });
        return;
      }
      if (delay) await new Promise((resolve) => setTimeout(resolve, delay));
      if (failing) {
        await route.fulfill({ status: 503, contentType: 'application/json', body: JSON.stringify({ message: '테스트용 연결 오류입니다.' }) });
        return;
      }
      const filter = url.searchParams.get('id')?.replace('eq.', '');
      let data;
      if (request.method() === 'POST') {
        const payload = request.postDataJSON();
        const value = Array.isArray(payload) ? payload[0] : payload;
        const item = { ...value, id: ideaId, created_at: initial.created_at, updated_at: initial.updated_at };
        records.push(item); data = item;
      } else if (request.method() === 'PATCH') {
        records = records.map((item) => item.id === filter ? { ...item, ...request.postDataJSON() } : item);
        data = records.find((item) => item.id === filter);
      } else if (request.method() === 'DELETE') {
        data = records.filter((item) => item.id === filter).map(({ id }) => ({ id }));
        records = records.filter((item) => item.id !== filter);
      } else {
        data = filter ? records.filter((item) => item.id === filter) : records;
      }
      await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(data) });
    });
    const page = await context.newPage();
    const runtimeErrors = [];
    page.on('pageerror', (error) => runtimeErrors.push(error.message));
    await page.goto(`${baseURL}/ideas`);
    await page.getByRole('heading', { name: initial.title }).waitFor();
    console.log('PASS authenticated list with intercepted API');
    await page.getByLabel('기록 검색').fill('없음');
    await page.getByRole('heading', { name: '조건에 맞는 기록이 없어요.' }).waitFor();
    await page.getByLabel('기록 검색').fill('');
    await page.getByRole('heading', { name: initial.title }).click();
    await page.getByRole('heading', { name: initial.title, level: 1 }).waitFor();
    console.log('PASS search state and detail route');
    await page.getByRole('link', { name: '내용 수정하기' }).click();
    await page.getByLabel('제목 *', { exact: true }).fill('수정된 검증 기록');
    await page.getByRole('button', { name: '수정한 내용 저장' }).click();
    await page.getByRole('heading', { name: '수정된 검증 기록', level: 1 }).waitFor();
    assert.equal(records[0].title, '수정된 검증 기록');
    console.log('PASS update request and navigation');
    await page.getByRole('button', { name: '삭제', exact: true }).click();
    await page.getByRole('button', { name: '그대로 둘게요' }).click();
    assert.equal(records.length, 1);
    await page.getByRole('button', { name: '삭제', exact: true }).click();
    await page.getByRole('button', { name: '삭제할게요' }).click();
    await page.getByRole('heading', { name: '조건에 맞는 기록이 없어요.' }).waitFor();
    assert.equal(records.length, 0);
    console.log('PASS delete confirmation and refreshed empty list');
    await page.getByRole('link', { name: '새 기록', exact: true }).click();
    await page.getByRole('button', { name: '기록 저장하기' }).click();
    await page.getByText('제목을 한 줄 적어주세요.').waitFor();
    await page.getByText('기억하고 싶은 내용을 적어주세요.').waitFor();
    await page.getByLabel('제목 *', { exact: true }).fill('새로 등록한 검증 기록');
    await page.getByLabel('메모 *', { exact: true }).fill('테스트용 입력 내용');
    await page.getByLabel('진행 상태').selectOption('작성 중');
    await page.getByRole('complementary', { name: '입력 미리보기' }).getByRole('heading', { name: '새로 등록한 검증 기록' }).waitFor();
    delay = 700;
    await page.getByRole('button', { name: '기록 저장하기' }).click();
    assert(await page.getByRole('button', { name: '처리 중…' }).isDisabled());
    await page.getByRole('heading', { name: '새로 등록한 검증 기록', level: 1 }).waitFor();
    delay = 0;
    assert.equal(records.length, 1);
    assert.equal(records[0].status, '작성 중');
    console.log('PASS controlled form validation, live preview, submit pending, create');
    await page.goto(`${baseURL}/ideas/33333333-3333-4333-8333-333333333333`);
    await page.getByRole('heading', { name: '이 기록을 찾을 수 없어요.' }).waitFor();
    failing = true;
    await page.goto(`${baseURL}/ideas`);
    await page.getByRole('heading', { name: '잠깐, 불러오지 못했어요.' }).waitFor();
    failing = false;
    await page.getByRole('button', { name: '다시 시도' }).click();
    await page.getByRole('heading', { name: records[0].title }).waitFor();
    console.log('PASS missing detail, error and retry');
    await page.goto(`${baseURL}/not-a-route`);
    await page.getByRole('heading', { name: '이 페이지는 없어요.' }).waitFor();
    await page.getByRole('link', { name: '홈으로', exact: true }).click();
    await page.getByRole('button', { name: '테마 변경' }).click();
    await page.reload();
    assert.equal(await page.locator('html').getAttribute('data-theme'), 'dark');
    await page.getByRole('button', { name: '테마 변경' }).click();
    fs.mkdirSync(evidence, { recursive: true });
    if (process.env.CAPTURE_SCREENSHOTS === '1') await page.screenshot({ timeout: 60000, animations: 'disabled', path: path.join(evidence, 'home.png'), fullPage: true });
    await page.goto(`${baseURL}/ideas`);
    await page.getByRole('heading', { name: records[0].title }).waitFor();
    if (process.env.CAPTURE_SCREENSHOTS === '1') await page.screenshot({ timeout: 60000, animations: 'disabled', path: path.join(evidence, 'list.png'), fullPage: true });
    await page.getByRole('link', { name: '새 기록', exact: true }).click();
    await page.getByLabel('제목 *', { exact: true }).fill('브라우저 검증용 입력 미리보기');
    await page.getByLabel('메모 *', { exact: true }).fill('실제 원격 저장 테스트 전의 UI 검증 화면입니다.');
    if (process.env.CAPTURE_SCREENSHOTS === '1') await page.screenshot({ timeout: 60000, animations: 'disabled', path: path.join(evidence, 'editor.png'), fullPage: true });
    for (const width of [360, 390, 768, 1024, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `overflow ${width}`);
    }
    await page.setViewportSize({ width: 390, height: 844 });
    if (process.env.CAPTURE_SCREENSHOTS === '1') await page.screenshot({ timeout: 60000, animations: 'disabled', path: path.join(evidence, 'mobile-editor.png'), fullPage: true });
    assert.deepEqual(runtimeErrors, []);
    console.log('PASS 404, theme persistence, responsive widths and no runtime errors');
    console.log('NOTE: mocked API tests only; live Supabase CRUD remains unverified.');
  } finally { await context.close(); await browser.close(); }
})().catch((error) => { console.error(error); process.exit(1); });
