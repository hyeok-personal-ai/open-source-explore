import { createHashRouter } from 'react-router';
import { ContributionDetailPage } from '../pages/contribution-detail/ui/ContributionDetailPage';
import { ContributionsPage } from '../pages/contributions/ui/ContributionsPage';
import { HomePage } from '../pages/home/ui/HomePage';
import { SpotlightResultPage } from '../pages/spotlight-detail/ui/SpotlightResultPage';
import { SpotlightPage } from '../pages/spotlight/ui/SpotlightPage';
import { StudyDetailPage } from '../pages/study-detail/ui/StudyDetailPage';
import { StudyPage } from '../pages/study/ui/StudyPage';
import { TrendingDetailPage } from '../pages/trending-detail/ui/TrendingDetailPage';
import { TrendingPage } from '../pages/trending/ui/TrendingPage';
import { MissingPage } from '../shared/ui';
import { AppLayout } from './AppLayout';

export const router = createHashRouter([
  {
    path: '/',
    Component: AppLayout,
    children: [
      { index: true, Component: HomePage },
      { path: 'trending', Component: TrendingPage },
      { path: 'trending/:owner/:repo', Component: TrendingDetailPage },
      { path: 'spotlight', Component: SpotlightPage },
      { path: 'spotlight/:id', Component: SpotlightResultPage },
      { path: 'contributions', Component: ContributionsPage },
      { path: 'contributions/:owner/:repo/:number', Component: ContributionDetailPage },
      { path: 'study', Component: StudyPage },
      { path: 'study/:id', Component: StudyDetailPage },
      { path: '*', element: <MissingPage /> },
    ],
  },
]);
