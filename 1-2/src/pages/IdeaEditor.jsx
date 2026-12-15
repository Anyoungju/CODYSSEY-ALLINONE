import { useCallback } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import IdeaForm from '../components/IdeaForm';
import { PageHeading, ResourceView } from '../components/UI';
import { useSession } from '../hooks/useSession';
import { useResource } from '../hooks/useResource';
import { getIdea, initialIdea, saveIdea } from '../lib/ideas';

export function NewIdea() {
  const { session } = useSession();
  const navigate = useNavigate();
  const save = async (values) => {
    const idea = await saveIdea(values, session.user.id);
    navigate(`/ideas/${idea.id}`, { replace: true });
  };
  return <><PageHeading eyebrow="잊기 전에 한 줄" title="새로운 기록">떠오른 그대로 적어도 괜찮아요.</PageHeading><IdeaForm initialValues={initialIdea} onSave={save}/></>;
}
export function EditIdea() {
  const { id } = useParams();
  const { session } = useSession();
  const navigate = useNavigate();
  const load = useCallback((signal) => getIdea(id, signal), [id]);
  const resource = useResource(load, id);
  const save = async (values) => {
    const idea = await saveIdea(values, session.user.id, id);
    navigate(`/ideas/${idea.id}`, { replace: true });
  };
  return <><PageHeading eyebrow="생각을 조금 더 다듬기" title="기록 수정"/><ResourceView resource={resource}>{(idea) => <IdeaForm key={id} initialValues={{ title: idea.title, body: idea.body, category: idea.category, status: idea.status, publish_date: idea.publish_date }} onSave={save} submitLabel="수정한 내용 저장"/>}</ResourceView></>;
}
