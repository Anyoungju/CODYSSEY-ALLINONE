import { useCallback, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useResource } from '../hooks/useResource';
import { deleteIdea, getIdea } from '../lib/ideas';
import { friendlyError } from '../lib/supabase';
import { Button, PageHeading, ResourceView, StatusBadge } from '../components/UI';

export default function IdeaDetail() {
  const { id } = useParams();
  const load = useCallback((signal) => getIdea(id, signal), [id]);
  const resource = useResource(load, id);
  const navigate = useNavigate();
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const remove = async () => {
    if (busy) return;
    setBusy(true); setError('');
    try { await deleteIdea(id); navigate('/ideas', { replace: true, state: { message: '기록을 삭제했어요.' } }); }
    catch (failure) { setError(friendlyError(failure)); setBusy(false); }
  };
  return <ResourceView resource={resource}>{(idea) => <><PageHeading eyebrow={idea.category} title={idea.title} action={<StatusBadge status={idea.status}/>}/><article className="detail-paper"><div className="detail-meta"><span>수정 {new Date(idea.updated_at).toLocaleDateString('ko-KR')}</span><span>{idea.publish_date ? `발행 예정 ${idea.publish_date}` : '발행일 미정'}</span></div><p className="detail-body">{idea.body}</p></article><div className="actions"><Link className="button primary" to={`/ideas/${id}/edit`}>내용 수정하기</Link><Link className="button secondary" to="/ideas">목록으로</Link><Button variant="quiet danger" onClick={() => setConfirming(true)}>삭제</Button></div>{confirming && <section className="delete-confirm" aria-label="삭제 확인"><h2>이 기록을 삭제할까요?</h2><p>삭제하면 다시 되돌릴 수 없어요.</p><Button variant="danger" onClick={remove} disabled={busy} busy={busy}>삭제할게요</Button><Button variant="secondary" onClick={() => setConfirming(false)} disabled={busy}>그대로 둘게요</Button>{error && <p role="alert">{error}</p>}</section>}</>}</ResourceView>;
}
