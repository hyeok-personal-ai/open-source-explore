import type { ReactNode } from 'react';
import { Link } from 'react-router';

export function PageHeading({
  title,
  description,
  actions,
}: {
  title: string;
  description?: string;
  actions?: ReactNode;
}) {
  return (
    <div className="page-heading">
      <div>
        <h1>{title}</h1>
        {description && <p>{description}</p>}
      </div>
      {actions}
    </div>
  );
}

export function Panel({
  title,
  aside,
  children,
  className = '',
}: {
  title?: string;
  aside?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={`panel ${className}`}>
      {title && (
        <header className="panel-heading">
          <h2>{title}</h2>
          {aside && <span>{aside}</span>}
        </header>
      )}
      {children}
    </section>
  );
}

export function ExternalLink({
  href,
  children,
  className = 'text-link',
}: {
  href: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <a className={className} href={href} target="_blank" rel="noopener noreferrer">
      {children}
    </a>
  );
}

export function EmptyState({
  title,
  description,
  action,
}: {
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <div className="empty-state">
      <h3>{title}</h3>
      <p>{description}</p>
      {action}
    </div>
  );
}

export function MissingPage({
  backTo = '/',
  backLabel = '홈으로 돌아가기',
}: {
  backTo?: string;
  backLabel?: string;
}) {
  return (
    <>
      <PageHeading
        title="페이지를 찾을 수 없어요"
        description="이 주소에 해당하는 항목이 없어요. 목록에서 다시 골라주세요."
      />
      <Panel>
        <Link className="button" to={backTo}>
          {backLabel}
        </Link>
      </Panel>
    </>
  );
}
