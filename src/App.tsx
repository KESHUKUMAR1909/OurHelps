/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { HomePage } from './pages/HomePage';
import { FindProfessionalsPage } from './pages/FindProfessionalsPage';
import { AllOccupationsPage } from './pages/AllOccupationsPage';
import { AllCategoriesPage } from './pages/AllCategoriesPage';
import { ProfessionalDetailPage } from './pages/ProfessionalDetailPage';
import { RegisterProfessionalPage } from './pages/RegisterProfessionalPage';
import { LoginPage } from './pages/LoginPage';
import { CustomerDashboardPage } from './pages/CustomerDashboardPage';
import { ProfessionalDashboardPage } from './pages/ProfessionalDashboardPage';
import { AdminDashboardPage } from './pages/AdminDashboardPage';
import {
  AboutPage,
  ContactPage,
  FaqPage,
  HelpPage,
  PrivacyPage,
  TermsPage,
} from './pages/StaticPages';

const AppRouter: React.FC = () => {
  const { currentPath, toast } = useApp();
  const cleanPath = currentPath.split('?')[0];

  const renderPage = () => {
    if (cleanPath === '/' || cleanPath === '') return <HomePage />;
    if (cleanPath === '/find') return <FindProfessionalsPage />;
    if (cleanPath === '/occupations') return <AllOccupationsPage />;
    if (cleanPath === '/categories') return <AllCategoriesPage />;
    if (cleanPath.startsWith('/professional/')) {
      const id = Number(cleanPath.replace('/professional/', ''));
      if (Number.isInteger(id) && id > 0) {
        return <ProfessionalDetailPage id={id} />;
      }
    }
    if (cleanPath === '/register-professional') return <RegisterProfessionalPage />;
    if (cleanPath === '/login') return <LoginPage />;
    if (cleanPath === '/customer-dashboard') return <CustomerDashboardPage />;
    if (cleanPath === '/professional-dashboard') return <ProfessionalDashboardPage />;
    if (cleanPath === '/admin') return <AdminDashboardPage />;
    if (cleanPath === '/about') return <AboutPage />;
    if (cleanPath === '/contact') return <ContactPage />;
    if (cleanPath === '/privacy') return <PrivacyPage />;
    if (cleanPath === '/terms') return <TermsPage />;
    if (cleanPath === '/faq') return <FaqPage />;
    if (cleanPath === '/help') return <HelpPage />;
    return <HomePage />;
  };

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <Navbar />
      <main className="flex-1">{renderPage()}</main>
      <Footer />

      {toast && (
        <div
          role="status"
          className={`fixed bottom-5 right-5 z-50 rounded-xl px-4 py-3 text-sm font-semibold text-white shadow-lg ${
            toast.type === 'error' ? 'bg-red-600' : 'bg-slate-900 dark:bg-indigo-600'
          }`}
        >
          {toast.message}
        </div>
      )}
    </div>
  );
};

export default function App() {
  return (
    <AppProvider>
      <AppRouter />
    </AppProvider>
  );
}
