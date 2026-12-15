import { Link } from 'react-router-dom';
import { EmptyState } from '../components/UI';
export default function NotFound() {
  return <EmptyState title="이 페이지는 없어요." message="주소를 다시 확인하거나 홈으로 돌아가 주세요." action={<Link className="button primary" to="/">홈으로</Link>}/>;
}
