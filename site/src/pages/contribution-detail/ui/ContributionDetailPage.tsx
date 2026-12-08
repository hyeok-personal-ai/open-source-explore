import { Link, useLocation, useParams } from 'react-router';
import { contributions, issueUrl } from '../../../entities/contribution';
import { ExternalLink, MissingPage, PageHeading, Panel } from '../../../shared/ui';

export function ContributionDetailPage() {
  const { owner, repo, number } = useParams();
  const { search } = useLocation();
  const issue = contributions.find(
    (item) => item.repository === `${owner}/${repo}` && String(item.issueNumber) === number,
  );
  if (!issue) return <MissingPage backTo="/contributions" backLabel="기여 후보로 돌아가기" />;

  const details = [
    ['원본 탭', issue.sourceTab],
    ['검증 상태', issue.confirmation],
    ['유형', issue.category],
    ['난이도', '미평가'],
    ['담당자', issue.assignee ?? '미배정'],
    ['선점 여부', issue.claim],
    ['관련 PR', issue.relatedPullRequest],
    ['재현 가능성', issue.reproduction],
    ['진행 상태', issue.stage],
    ['검증일', '2026.12.07'],
  ];

  return (
    <>
      <Link className="text-link back-link" to={{ pathname: '/contributions', search }}>
        기여 후보로 돌아가기
      </Link>
      <div className="issue-identity">
        <span className="repo-caption mono">
          {issue.repository} #{issue.issueNumber}
        </span>
        <span className="badge badge-status">{issue.stage}</span>
      </div>
      <PageHeading title={issue.title} description={issue.originalTitle} />
      <div className="actions">
        <ExternalLink className="button" href={issueUrl(issue)}>
          이슈 보기 ↗
        </ExternalLink>
      </div>
      <div className="detail-grid">
        <div className="panel-stack">
          <Panel title="한국어 핵심 요약">
            <p>{issue.summary ?? '요약 대기'}</p>
            <div className="section-divider">
              <h3>예상 해결 방향</h3>
              <p>{issue.approach ?? '정리된 내용이 없어요.'}</p>
            </div>
            <div className="section-divider">
              <h3>적합도·포트폴리오 평가</h3>
              <p>{issue.suitability ?? '미평가'}</p>
            </div>
          </Panel>
          <Panel title="번역과 이슈 원문">
            <h3>한국어 번역 미리보기</h3>
            <p>{issue.translatedExcerpt ?? '번역 대기'}</p>
            <div className="section-divider">
              <h3>원문 요지</h3>
              <p lang="en">{issue.originalExcerpt}</p>
            </div>
            <ExternalLink href={issueUrl(issue)}>GitHub에서 원문 전체 보기 ↗</ExternalLink>
          </Panel>
        </div>
        <Panel title="시트의 검증 정보">
          <dl className="fact-list">
            {details.map(([term, value]) => (
              <div key={term}>
                <dt>{term}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
        </Panel>
      </div>
    </>
  );
}
