import { createBrowserRouter, Navigate } from 'react-router-dom';
import RootLayout from '../components/layout/RootLayout';
import AdminLayout from '../components/layout/AdminLayout';
import HomePage from '../pages/HomePage';
import SearchResultPage from '../pages/SearchResultPage';
import CharacterDetailPage from '../pages/CharacterDetailPage';
import AdminAnalysisPage from '../pages/AdminAnalysisPage';
import AdminTierPage from '../pages/AdminTierPage';

export const router = createBrowserRouter([
  {
    path: '/',
    element: <RootLayout />,
    children: [
      {
        index: true,
        element: <HomePage />,
      },
      {
        path: 'search',
        element: <SearchResultPage />,
      },
      {
        path: 'character/:serverId/:characterId',
        element: <CharacterDetailPage />,
      },
    ],
  },
  {
    path: '/admin',
    element: <AdminLayout />,
    children: [
      {
        index: true,
        element: <Navigate to="/admin/analysis" replace />,
      },
      {
        path: 'analysis',
        element: <AdminAnalysisPage />,
      },
      {
        path: 'tier',
        element: <AdminTierPage />,
      },
    ],
  },
]);
