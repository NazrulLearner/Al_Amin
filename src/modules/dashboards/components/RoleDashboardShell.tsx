// src/modules/dashboards/components/RoleDashboardShell.tsx
import React from 'react';

const RoleDashboardShell: React.FC<{ title: string; subtitle: string; children: React.ReactNode }> = ({ title, subtitle, children }) => (
  <div className="min-h-screen bg-gradient-to-br from-gray-50 via-green-50/30 to-blue-50/30 px-4 py-8 sm:px-6 lg:px-8">
    <div className="mx-auto max-w-6xl space-y-5">
      <header>
        <h1 className="text-3xl font-bold text-gray-900">{title}</h1>
        <p className="mt-1 text-gray-500">{subtitle}</p>
      </header>
      {children}
    </div>
  </div>
);

export default RoleDashboardShell;
