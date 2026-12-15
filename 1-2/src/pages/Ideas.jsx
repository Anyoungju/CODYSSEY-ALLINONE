import { useMemo, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useResource } from '../hooks/useResource';
import { listIdeas, categories, statuses } from '../lib/ideas';
import { Field, IdeaList, PageHeading, ResourceView } from '../components/UI';

export default function Ideas() {
  const resource = useResource(listIdeas, 'ideas');
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('전체');
  const [status, setStatus] = useState('전체');
  const location = useLocation();
  const filtered = useMemo(() => (resource.data || []).filter((idea) =>
    (category === '전체' || category === idea.category) && (status === '전체' || status === idea.status)
    && `${idea.title} ${idea.body}`.toLowerCase().includes(search.trim().toLowerCase())), [resource.data, search, category, status]);
  return <><PageHeading eyebrow="나만의 콘텐츠 서랍" title="내 기록" action={<Link className="button primary" to="/ideas/new">새 기록 ＋</Link>}>떠오른 생각부터 완성한 이야기까지.</PageHeading>{location.state?.message && <p className="success-note" role="status">{location.state.message}</p>}<div className="filters"><Field label="기록 검색" name="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="제목이나 메모로 찾아보세요" type="search"/><Field label="분류" name="filter-category" as="select" value={category} onChange={(event) => setCategory(event.target.value)}>{['전체', ...categories].map((value) => <option key={value}>{value}</option>)}</Field><Field label="상태" name="filter-status" as="select" value={status} onChange={(event) => setStatus(event.target.value)}>{['전체', ...statuses].map((value) => <option key={value}>{value}</option>)}</Field></div><ResourceView resource={resource}>{() => <><p className="result-count" role="status">총 {filtered.length}개의 이야기</p><IdeaList ideas={filtered} emptyAction={<Link className="button primary" to="/ideas/new">첫 기록 남기기</Link>}/></>}</ResourceView></>;
}
