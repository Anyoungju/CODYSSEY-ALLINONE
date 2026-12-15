import { Link } from 'react-router-dom';

export function Button({ children, variant = 'primary', busy = false, ...props }) {
  return <button className={`button ${variant}`} aria-busy={busy} {...props}>{busy ? '처리 중…' : children}</button>;
}
export function PageHeading({ eyebrow, title, children, action }) {
  return <div className="page-heading"><div><p className="eyebrow">{eyebrow}</p><h1>{title}</h1>{children && <p className="muted">{children}</p>}</div>{action}</div>;
}
export function Field({ label, name, error, as: Element = 'input', children, ...props }) {
  return <div className="field"><label htmlFor={name}>{label}</label><Element id={name} name={name} aria-invalid={Boolean(error)} aria-describedby={`${name}-error`} {...props}>{children}</Element><span className="field-error" id={`${name}-error`}>{error || ''}</span></div>;
}
export function LoadingState({ message = '기록을 불러오고 있어요.' }) {
  return <div className="state-panel" role="status"><span className="spinner" aria-hidden="true"/><p>{message}</p></div>;
}
export function ErrorState({ message, onRetry }) {
  return <div className="state-panel" role="alert"><h2>잠깐, 불러오지 못했어요.</h2><p>{message}</p>{onRetry && <Button variant="secondary" onClick={onRetry}>다시 시도</Button>}</div>;
}
export function EmptyState({ title = '아직 기록이 없어요.', message = '생각나는 이야기를 한 줄부터 남겨보세요.', action }) {
  return <div className="state-panel"><span className="empty-symbol" aria-hidden="true">✎</span><h2>{title}</h2><p>{message}</p>{action}</div>;
}
export function StatusBadge({ status }) {
  return <span className={`badge ${status === '발행 완료' ? 'done' : status === '작성 중' ? 'writing' : ''}`}>{status}</span>;
}
export function IdeaCard({ idea }) {
  return <article className="idea-card"><Link to={`/ideas/${idea.id}`}><div className="card-meta"><span>{idea.category}</span><StatusBadge status={idea.status}/></div><h2>{idea.title}</h2><p>{idea.body}</p><div className="card-footer"><span>{idea.publish_date ? `발행 예정 ${idea.publish_date}` : '날짜는 천천히 정해요'}</span><span aria-hidden="true">↗</span></div></Link></article>;
}
export function IdeaList({ ideas, emptyAction }) {
  return ideas.length ? <div className="idea-grid">{ideas.map((idea) => <IdeaCard key={idea.id} idea={idea}/>)}</div>
    : <EmptyState title="조건에 맞는 기록이 없어요." message="검색어나 분류를 바꿔보거나 새 아이디어를 적어보세요." action={emptyAction}/>;
}
export function ResourceView({ resource, children, empty }) {
  if (resource.status === 'loading') return <LoadingState/>;
  if (resource.status === 'error') return <ErrorState message={resource.error} onRetry={resource.retry}/>;
  if (resource.data === null) return empty || <EmptyState title="이 기록을 찾을 수 없어요." message="삭제되었거나 접근할 수 없는 기록이에요." action={<Link className="button secondary" to="/ideas">목록으로</Link>}/>;
  return children(resource.data);
}
