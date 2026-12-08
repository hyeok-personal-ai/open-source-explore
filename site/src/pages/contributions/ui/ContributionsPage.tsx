import { Link, useSearchParams } from 'react-router';
import {
  contributions,
  contributionFilters,
  contributionPath,
  filterContributions,
  issueUrl,
} from '../../../entities/contribution';
import { EmptyState, ExternalLink, PageHeading, Panel } from '../../../shared/ui';

export function ContributionsPage() {
  const [search, setSearch] = useSearchParams();
  const filter = contributionFilters.find(([id]) => id === search.get('status'))?.[0] ?? 'all';
  const rows = filterContributions(filter);
  const detailSearch = filter === 'all' ? '' : `?status=${filter}`;

  return (
    <>
      <PageHeading
        title="기여하기"
        description="이슈 제목을 누르면 정리된 상세를, 이슈 보기를 누르면 GitHub 원본을 열어요."
      />
      <dl className="stats">
        <div>
          <dt>전체 후보</dt>
          <dd>{contributions.length}개</dd>
          <span>시트에서 가져온 예시</span>
        </div>
        <div>
          <dt>열린 이슈</dt>
          <dd>{filterContributions('open').length}개</dd>
          <span>GitHub 상태 기록 기준</span>
        </div>
        <div>
          <dt>담당자 없음</dt>
          <dd>{filterContributions('unassigned').length}개</dd>
          <span>열린 이슈 기준</span>
        </div>
      </dl>
      <Panel title="기여 후보 목록" aside="Google Sheets 예시 · 검증일 2026.12.07">
        <div className="pills" role="group" aria-label="이슈 상태">
          {contributionFilters.map(([id, label]) => (
            <button
              key={id}
              type="button"
              aria-pressed={id === filter}
              onClick={() => setSearch(id === 'all' ? {} : { status: id })}
            >
              {label}
            </button>
          ))}
        </div>
        {rows.length ? (
          <div className="table-scroll">
            <table className="data-table contribution-table">
              <thead>
                <tr>
                  <th scope="col">이슈</th>
                  <th scope="col">상태</th>
                  <th scope="col">담당자</th>
                  <th scope="col">연결 PR</th>
                  <th scope="col">시트 상태</th>
                  <th scope="col">원본</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((issue) => (
                  <tr key={contributionPath(issue)}>
                    <th scope="row">
                      <span className="repo-caption mono">
                        {issue.repository} #{issue.issueNumber}
                      </span>
                      <Link
                        className="item-title"
                        to={{ pathname: contributionPath(issue), search: detailSearch }}
                      >
                        {issue.title}
                      </Link>
                    </th>
                    <td>
                      <span className="badge badge-status">
                        {issue.issueState === 'open' ? '열림' : '닫힘'}
                      </span>
                    </td>
                    <td>{issue.assignee ?? '미배정'}</td>
                    <td>{issue.relatedPullRequest}</td>
                    <td>{issue.stage}</td>
                    <td>
                      <ExternalLink href={issueUrl(issue)}>이슈 보기 ↗</ExternalLink>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <EmptyState
            title="이 상태에 해당하는 후보가 없어요"
            description="필터를 초기화하면 전체 후보를 다시 볼 수 있어요."
            action={
              <button className="button" type="button" onClick={() => setSearch({})}>
                필터 초기화
              </button>
            }
          />
        )}
      </Panel>
    </>
  );
}
