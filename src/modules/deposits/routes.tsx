import { lazy } from 'react';
import type { RouteObject } from 'react-router-dom';

const DepositsOverview = lazy(() => import('./pages'));
const DepositEntry = lazy(() => import('./pages/DepositEntry'));
const DepositHistory = lazy(() => import('./pages/DepositHistory'));

export const depositsRoutes: RouteObject[] = [
  {
    path: 'deposits',
    children: [
      { index: true, element: <DepositsOverview /> },
      { path: 'entry', element: <DepositEntry /> },
      { path: 'history', element: <DepositHistory /> },
    ],
  },
];

export default depositsRoutes;
