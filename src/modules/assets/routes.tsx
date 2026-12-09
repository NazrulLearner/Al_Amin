import { lazy } from 'react';
import type { RouteObject } from 'react-router-dom';

const AssetsRegister = lazy(() => import('./pages/AssetsRegister'));
const AssetCategories = lazy(() => import('./pages/AssetCategories'));
const AssetsHistory = lazy(() => import('./pages/AssetsHistory'));

export const assetsRoutes: RouteObject[] = [
  {
    path: 'assets',
    children: [
      { path: 'register', element: <AssetsRegister /> },
      { path: 'categories', element: <AssetCategories /> },
      { path: 'history', element: <AssetsHistory /> },
    ],
  },
];
