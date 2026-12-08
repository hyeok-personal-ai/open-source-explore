import { Link } from 'react-router';
import { studyGuides } from '../../../entities/study';
import { PageHeading, Panel } from '../../../shared/ui';

export function StudyPage() {
  return (
    <>
      <PageHeading
        title="코드 읽기"
        description="직접 고른 오픈소스에서 대표 기능을 선택해 실제 구현을 따라가요."
      />
      <div className="study-cards">
        {studyGuides.map((guide) => (
          <Panel key={guide.id} className="study-card">
            <span className="repo-caption mono">{guide.repository}</span>
            <h2>{guide.name}</h2>
            <span className="badge">
              {guide.language} · {guide.category}
            </span>
            <p>{guide.why}</p>
            <div className="section-divider">
              <h3>{guide.question}</h3>
              <Link className="text-link" to={`/study/${guide.id}`}>
                읽기 가이드 보기
              </Link>
            </div>
          </Panel>
        ))}
      </div>
    </>
  );
}
