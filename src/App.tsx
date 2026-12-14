import React from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { Layout } from './components/Layout';
import { ToastContainer } from './components/ToastContainer';
import { WelcomePage } from './pages/WelcomePage';
import { LoginPage } from './pages/LoginPage';
import { LanguagePage } from './pages/LanguagePage';
import { DashboardPage } from './pages/DashboardPage';
import { VoiceAssistantPage } from './pages/VoiceAssistantPage';
import { TransactionsPage } from './pages/TransactionsPage';
import { CreditBookPage } from './pages/CreditBookPage';
import { ReceiptScannerPage } from './pages/ReceiptScannerPage';
import { InsightsPage } from './pages/InsightsPage';
import { TrustCirclePage } from './pages/TrustCirclePage';
import { ReportsPage } from './pages/ReportsPage';
import { SettingsPage } from './pages/SettingsPage';

const AppRouter: React.FC = () => {
  const { currentPage, isLoading, user } = useApp();

  if (isLoading) {
    return (
      <div className="min-h-screen bg-cream flex items-center justify-center p-6">
        <div className="text-center space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-forest text-turmeric font-extrabold text-2xl flex items-center justify-center mx-auto animate-pulse">
            ₹
          </div>
          <p className="text-sm font-bold text-forest">Loading AwaazPay Offline Ledger...</p>
        </div>
      </div>
    );
  }

  // Standalone onboarding/landing screens when not inside main app shell
  if (currentPage === 'welcome') {
    return <WelcomePage />;
  }

  if (currentPage === 'login') {
    return <LoginPage />;
  }

  if (currentPage === 'language' && !user.loggedIn) {
    return (
      <div className="min-h-screen bg-cream p-4 sm:p-8 max-w-5xl mx-auto">
        <LanguagePage />
      </div>
    );
  }

  const renderPage = () => {
    switch (currentPage) {
      case 'dashboard':
        return <DashboardPage />;
      case 'voice':
        return <VoiceAssistantPage />;
      case 'transactions':
        return <TransactionsPage />;
      case 'credit-book':
        return <CreditBookPage />;
      case 'scanner':
        return <ReceiptScannerPage />;
      case 'insights':
        return <InsightsPage />;
      case 'trust-circle':
        return <TrustCirclePage />;
      case 'reports':
        return <ReportsPage />;
      case 'language':
        return <LanguagePage />;
      case 'settings':
        return <SettingsPage />;
      default:
        return <DashboardPage />;
    }
  };

  return <Layout>{renderPage()}</Layout>;
};

export const App: React.FC = () => {
  return (
    <AppProvider>
      <AppRouter />
      <ToastContainer />
    </AppProvider>
  );
};

export default App;
