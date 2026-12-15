import { supabase } from './supabase';

export const categories = ['일상', '맛집·장소', '야구맘', 'AI 공부', '기타'];
export const statuses = ['아이디어', '작성 중', '발행 완료'];
export const initialIdea = { title: '', body: '', category: '일상', status: '아이디어', publish_date: '' };

const requireClient = () => {
  if (!supabase) throw new Error('원격 저장소 연결이 필요해요.');
};
export const listIdeas = async (signal) => {
  requireClient();
  const { data, error } = await supabase.from('content_ideas').select('*').order('updated_at', { ascending: false }).abortSignal(signal);
  if (error) throw error;
  return data;
};
export const getIdea = async (id, signal) => {
  requireClient();
  const { data, error } = await supabase.from('content_ideas').select('*').eq('id', id).maybeSingle().abortSignal(signal);
  if (error) throw error;
  return data;
};
export const saveIdea = async (values, userId, id) => {
  requireClient();
  const payload = { ...values, title: values.title.trim(), body: values.body.trim(), publish_date: values.publish_date || null };
  const query = id
    ? supabase.from('content_ideas').update(payload).eq('id', id)
    : supabase.from('content_ideas').insert({ ...payload, user_id: userId });
  const { data, error } = await query.select().single();
  if (error) throw error;
  return data;
};
export const deleteIdea = async (id) => {
  requireClient();
  const { data, error } = await supabase.from('content_ideas').delete().eq('id', id).select('id');
  if (error) throw error;
  if (!data?.length) throw new Error('이미 삭제되었거나 삭제할 권한이 없는 기록이에요.');
};
