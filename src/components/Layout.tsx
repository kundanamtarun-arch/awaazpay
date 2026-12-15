import React from 'react';
import { AppHeader } from './ui/AppHeader';
import { BottomNavigation } from './ui/BottomNavigation';
import { DesktopSidebar } from './ui/DesktopSidebar';
import { GuidedDemoBar } from './GuidedDemoBar';

export const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  return (
    <div className="min-h-screen bg-cream flex flex-col">
      <GuidedDemoBar />

      <div className="flex flex-1 min-h-0">
        <DesktopSidebar />

        <div className="flex-1 flex flex-col min-w-0">
          <AppHeader />

          <main className="flex-1 px-4 sm:px-6 py-4 sm:py-6 pb-28 lg:pb-10">
            <div className="max-w-5xl mx-auto animate-fade-in">{children}</div>
          </main>
        </div>
      </div>

      <BottomNavigation />
    </div>
  );
};
