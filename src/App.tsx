/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { AppProvider, useApp } from './contexts/AppContext';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { BottomBar } from './components/BottomBar';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Toast } from './components/Toast';
import { HomePage } from './pages/HomePage';
import { ExplorePage } from './pages/ExplorePage';
import { PropertyDetailPage } from './pages/PropertyDetailPage';
import { PostPropertyPage } from './pages/PostPropertyPage';
import { AccountPage } from './pages/AccountPage';
import { ConnectPage } from './pages/ConnectPage';
import { PrivacyPage } from './pages/PrivacyPage';
import { AboutPage } from './pages/AboutPage';
import { ComparePage } from './pages/ComparePage';

const PageRouter: React.FC = () => {
  const { route, routeParamId } = useApp();

  switch (route) {
    case 'explore':
      return <ExplorePage />;
    case 'property':
      return <PropertyDetailPage propertyId={routeParamId || ''} />;
    case 'post':
      return <PostPropertyPage key={routeParamId || 'new'} editPropertyId={routeParamId} />;
    case 'account':
      return <AccountPage />;
    case 'connect':
      return <ConnectPage />;
    case 'privacy':
      return <PrivacyPage />;
    case 'about':
      return <AboutPage />;
    case 'compare':
      return <ComparePage />;
    case 'home':
    default:
      return <HomePage />;
  }
};

export default function App() {
  return (
    <ErrorBoundary>
      <AppProvider>
        <div className="min-h-screen flex flex-col bg-[#FAF9F6] text-stone-900">
          <Header />
          <main className="flex-1">
            <PageRouter />
          </main>
          <Footer />
          <BottomBar />
          <Toast />
        </div>
      </AppProvider>
    </ErrorBoundary>
  );
}
