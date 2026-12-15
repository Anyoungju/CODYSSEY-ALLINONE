import { createClient } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL;
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;

export const isConfigured = Boolean(
  url && key && !url.includes('your-project') && !key.includes('your-publishable'),
);
export const supabase = isConfigured ? createClient(url, key) : null;

export const friendlyError = (error) => {
  if (error?.message?.includes('Failed to fetch')) return '인터넷 연결을 확인하고 다시 시도해 주세요.';
  if (error?.code === '42501') return '이 기록을 변경할 권한이 없어요. 로그인 상태를 확인해 주세요.';
  if (error?.code === 'PGRST205') return '저장소의 테이블이 아직 준비되지 않았어요. 연결 설정을 확인해 주세요.';
  return error?.message || '요청을 처리하지 못했어요. 잠시 후 다시 시도해 주세요.';
};
