import { useState } from 'react';
import { Link } from 'react-router-dom';
import { categories, statuses } from '../lib/ideas';
import { friendlyError } from '../lib/supabase';
import { Button, Field, StatusBadge } from './UI';

export default function IdeaForm({ initialValues, onSave, submitLabel = '기록 저장하기' }) {
  const [values, setValues] = useState({ ...initialValues, publish_date: initialValues.publish_date || '' });
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const [failure, setFailure] = useState('');
  const change = (event) => {
    const { name, value } = event.target;
    setValues((previous) => ({ ...previous, [name]: value }));
    setErrors((previous) => ({ ...previous, [name]: '' }));
    setFailure('');
  };
  const submit = async (event) => {
    event.preventDefault();
    if (busy) return;
    const nextErrors = {};
    if (!values.title.trim()) nextErrors.title = '제목을 한 줄 적어주세요.';
    if (!values.body.trim()) nextErrors.body = '기억하고 싶은 내용을 적어주세요.';
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) { document.getElementById(Object.keys(nextErrors)[0])?.focus(); return; }
    setBusy(true); setFailure('');
    try { await onSave(values); } catch (error) { setFailure(friendlyError(error)); setBusy(false); }
  };
  return <div className="editor-grid"><form className="editor" onSubmit={submit} noValidate><Field label="제목 *" name="title" value={values.title} onChange={change} error={errors.title} maxLength={120} required disabled={busy} placeholder="오늘은 어떤 이야기가 떠올랐나요?"/><div className="field-row"><Field label="어떤 이야기인가요?" name="category" as="select" value={values.category} onChange={change} disabled={busy}>{categories.map((item) => <option key={item}>{item}</option>)}</Field><Field label="진행 상태" name="status" as="select" value={values.status} onChange={change} disabled={busy}>{statuses.map((item) => <option key={item}>{item}</option>)}</Field></div><Field label="메모 *" name="body" as="textarea" rows={9} value={values.body} onChange={change} error={errors.body} maxLength={10000} required disabled={busy} placeholder="장소, 꼭 담을 이야기, 필요한 사진… 잊기 전에 편하게 적어두세요."/><Field label="발행 예정일 (선택)" name="publish_date" type="date" value={values.publish_date} onChange={change} disabled={busy}/>{failure && <p className="form-error" role="alert">{failure}</p>}<div className="actions"><Button type="submit" busy={busy} disabled={busy}>{submitLabel}</Button><Link className="button secondary" to="/ideas">목록으로</Link></div></form><aside className="preview" aria-label="입력 미리보기"><p className="eyebrow">이렇게 남겨져요</p><StatusBadge status={values.status}/><h2>{values.title || '아직 제목이 없어요'}</h2><p className="preview-body">{values.body || '여기에 적는 내용이 바로 보여요. 정리되지 않은 생각도 괜찮습니다.'}</p><span className="muted">{values.category}{values.publish_date && ` · ${values.publish_date}`}</span></aside></div>;
}
