// src/modules/members/components/profile/self/tabs/SelfDocumentsTab.tsx
import React from 'react';
import { Download, FileText } from 'lucide-react';
import type { MemberProfileFullData } from '../../../../types/profile';
import { formatDateBD } from '../../helpers';
import { EmptyNote, SelfCard } from '../SelfUi';

const CATEGORY: Record<string, string> = {
  contract: 'Contract', statement: 'Statement', receipt: 'Receipt', nid: 'NID', form: 'Form',
};

const SelfDocumentsTab: React.FC<{ data: MemberProfileFullData }> = ({ data }) => (
  <SelfCard title="My Documents">
    {data.documents.length === 0 ? (
      <EmptyNote>No documents uploaded yet.</EmptyNote>
    ) : (
      <ul className="divide-y divide-gray-100">
        {data.documents.map((d) => (
          <li key={d.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
            <div className="flex min-w-0 items-center gap-3">
              <span className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl bg-green-50 text-green-700"><FileText size={18} /></span>
              <div className="min-w-0">
                <p className="truncate font-semibold text-gray-900">{d.title}</p>
                <p className="text-xs text-gray-500">{CATEGORY[d.category] ?? d.category} · {d.fileType.toUpperCase()} · {d.fileSize} · {formatDateBD(d.uploadDate)}</p>
              </div>
            </div>
            <a href={d.downloadUrl} download className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-gray-300 px-4 text-sm font-semibold text-gray-900 hover:bg-gray-50">
              <Download size={15} /> Download
            </a>
          </li>
        ))}
      </ul>
    )}
  </SelfCard>
);

export default SelfDocumentsTab;
