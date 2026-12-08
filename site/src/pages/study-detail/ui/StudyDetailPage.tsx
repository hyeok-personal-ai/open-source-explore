import { NavLink, useParams } from 'react-router';
import { studyGuides } from '../../../entities/study';
import { ExternalLink, MissingPage, PageHeading, Panel } from '../../../shared/ui';

export function StudyDetailPage() {
  const { id } = useParams();
  const guide = studyGuides.find((item) => item.id === id);
  if (!guide) return <MissingPage backTo="/study" backLabel="읽기 목록으로 돌아가기" />;

  return (
    <>
      <PageHeading
        title="코드 읽기"
        description="프로젝트의 주요 기능을 살펴보고, 대표 기능의 구현을 원본 코드에서 읽어요."
      />
      <div className="study-detail-grid">
        <Panel title="공부할 저장소" aside="직접 선별">
          <nav aria-label="공부할 저장소" className="study-navigation">
            {studyGuides.map((item) => (
              <NavLink key={item.id} to={`/study/${item.id}`}>
                <span className="mono repo-caption">{item.repository}</span>
                <strong>{item.subject}</strong>
                <span className="meta">
                  {item.language} · {item.category}
                </span>
              </NavLink>
            ))}
          </nav>
        </Panel>
        <div className="panel-stack">
          <Panel>
            <div className="split-line">
              <ExternalLink
                href={`https://github.com/${guide.repository}`}
                className="mono text-link"
              >
                {guide.repository}
              </ExternalLink>
              <span className="badge">{guide.language}</span>
            </div>
            <h2 className="detail-title">{guide.name}</h2>
            <p>{guide.why}</p>
            <ul className="badge-list">
              {guide.features.map((feature) => (
                <li className="badge" key={feature}>
                  {feature}
                </li>
              ))}
            </ul>
          </Panel>
          <Panel title={guide.question} aside={`대표 기능 · ${guide.subject}`}>
            <p>{guide.introduction}</p>
            <ol className="reading-list study-steps">
              {guide.steps.map((step, index) => (
                <li key={step.title}>
                  <span className="rank mono">{String(index + 1).padStart(2, '0')}</span>
                  <div className="preview-text">
                    <h3>{step.title}</h3>
                    <span className="mono repo-caption">{step.file}</span>
                    <p>{step.description}</p>
                  </div>
                  <ExternalLink href={step.url}>원본 보기 ↗</ExternalLink>
                </li>
              ))}
            </ol>
            <span className="meta mono">코드 기준 커밋 {guide.revision.slice(0, 8)}</span>
          </Panel>
        </div>
      </div>
    </>
  );
}
