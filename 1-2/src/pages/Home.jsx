import { Link } from 'react-router-dom';
import { useSession } from '../hooks/useSession';
import { isConfigured } from '../lib/supabase';

export default function Home() {
  const { session } = useSession();
  return <><section className="welcome"><div><p className="eyebrow">오늘도 영주의 작은 작업실</p><h1>스쳐 가는 생각도,<br/><em>내 이야기가 되니까.</em></h1><p>야구장 가는 길에 떠오른 소재,<br/>다음에 소개하고 싶은 장소, 새로 배운 AI 이야기.<br/>잊기 전에 여기 모아두려고요.</p><div className="actions"><Link className="button primary" to={session ? '/ideas/new' : '/login'}>새로운 이야기 적기 ＋</Link><Link className="text-link" to="/ideas">내 기록 둘러보기 →</Link></div></div><div className="notebook-illustration" aria-hidden="true"><span className="note-date">오늘의 메모</span><p>완벽하게 쓰기보다<br/>일단, 한 줄.</p><div className="note-line"/><div className="note-line"/><div className="note-line short"/><span className="note-sign">오늘도 영주</span></div></section><section className="home-guide"><p className="eyebrow">이렇게 써보세요</p><div className="guide-grid"><article><span>01</span><h2>떠오르면 적기</h2><p>제목과 짧은 메모면 충분해요.<br/>생각은 정리하다가 사라지기도 하니까요.</p></article><article><span>02</span><h2>조금씩 다듬기</h2><p>분류하고, 내용을 보태고,<br/>발행할 날짜를 정해보세요.</p></article><article><span>03</span><h2>내 기록 쌓기</h2><p>아이디어부터 발행 완료까지.<br/>어디까지 했는지 한눈에 확인해요.</p></article></div></section>{!isConfigured && <p className="connection-note" role="status">저장소 연결 준비 중입니다. 연결이 끝나면 실제 기록 저장을 사용할 수 있어요.</p>}</>;
}
