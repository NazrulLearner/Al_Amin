// src/modules/dashboards/components/QuickLinks.tsx
import React from 'react';
import { Link } from 'react-router-dom';

export interface QuickLink { to: string; label: string; hint?: string }

const QuickLinks: React.FC<{ title?: string; links: QuickLink[] }> = ({ title = 'দ্রুত লিংক', links }) => (
  <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
    <h2 className="mb-3 text-lg font-bold text-gray-900">{title}</h2>
    <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2">
      {links.map((l) => (
        <li key={l.to}>
          <Link to={l.to} className="flex min-h-[56px] flex-col justify-center rounded-xl border border-gray-200 px-4 py-2 hover:border-green-400 hover:bg-green-50">
            <span className="font-semibold text-gray-900">{l.label}</span>
            {l.hint && <span className="text-xs text-gray-500">{l.hint}</span>}
          </Link>
        </li>
      ))}
    </ul>
  </section>
);

export default QuickLinks;
