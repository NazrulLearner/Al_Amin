// src/modules/members/components/profile/sections/DocumentsReportsSection.tsx
import React from 'react';
import { Eye, Download, FileText, CreditCard, FolderOpen } from 'lucide-react';
import type { MemberProfileFullData } from '../../../types/profile';
import { formatDateBD } from '../helpers';

interface Props {
  data: MemberProfileFullData;
}

type CategoryKey = 'contract' | 'statement' | 'receipt' | 'nid' | 'form';

const categoryMeta: Record<CategoryKey, { label: string; icon: React.ReactNode; dotColor: string; bgColor: string; badgeBg: string; badgeColor: string }> = {
  contract: {
    label: 'Contracts & Deeds',
    icon: <FileText size={18} className="text-blue-600" />,
    dotColor: 'bg-blue-500',
    bgColor: 'bg-blue-50',
    badgeBg: 'bg-blue-100',
    badgeColor: 'text-blue-700',
  },
  statement: {
    label: 'Statements & Extracts',
    icon: <FileText size={18} className="text-green-600" />,
    dotColor: 'bg-green-500',
    bgColor: 'bg-green-50',
    badgeBg: 'bg-green-100',
    badgeColor: 'text-green-700',
  },
  receipt: {
    label: 'Receipts & Payment Proofs',
    icon: <FileText size={18} className="text-purple-600" />,
    dotColor: 'bg-purple-500',
    bgColor: 'bg-purple-50',
    badgeBg: 'bg-purple-100',
    badgeColor: 'text-purple-700',
  },
  nid: {
    label: 'Identity Documents',
    icon: <CreditCard size={18} className="text-amber-600" />,
    dotColor: 'bg-amber-500',
    bgColor: 'bg-amber-50',
    badgeBg: 'bg-amber-100',
    badgeColor: 'text-amber-700',
  },
  form: {
    label: 'Forms & Applications',
    icon: <FileText size={18} className="text-indigo-600" />,
    dotColor: 'bg-indigo-500',
    bgColor: 'bg-indigo-50',
    badgeBg: 'bg-indigo-100',
    badgeColor: 'text-indigo-700',
  },
};

const FileTypeIcon: React.FC<{ fileType: string }> = ({ fileType }) => {
  const colors: Record<string, string> = {
    pdf: 'text-red-500',
    png: 'text-blue-500',
    doc: 'text-gray-500',
    jpg: 'text-blue-400',
  };
  return <FileText size={20} className={colors[fileType?.toLowerCase()] ?? 'text-gray-400'} />;
};

const DocumentRow: React.FC<{ doc: NonNullable<MemberProfileFullData['documents']>[number] }> = ({ doc }) => (
  <div className="flex items-center justify-between px-5 py-3.5 hover:bg-gray-50 transition-colors group border-b border-gray-50 last:border-0">
    <div className="flex items-center gap-3 min-w-0">
      <div className="w-10 h-10 rounded-xl bg-gray-100 flex items-center justify-center flex-shrink-0 group-hover:bg-white group-hover:shadow-sm transition-all">
        <FileTypeIcon fileType={doc.fileType} />
      </div>
      <div className="min-w-0">
        <p className="font-medium text-gray-800 text-sm truncate">{doc.title}</p>
        <div className="flex items-center gap-2 text-xs text-gray-400 mt-0.5">
          <span className="uppercase font-mono bg-gray-100 px-1.5 py-0.5 rounded">{doc.fileType}</span>
          <span>•</span>
          <span>{doc.fileSize}</span>
          <span>•</span>
          <span>{formatDateBD(doc.uploadDate)}</span>
        </div>
      </div>
    </div>
    <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0 ml-3">
      <button className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors" title="View">
        <Eye size={16} />
      </button>
      <a href={doc.downloadUrl} download className="p-2 text-gray-400 hover:text-green-600 hover:bg-green-50 rounded-lg transition-colors" title="Download">
        <Download size={16} />
      </a>
    </div>
  </div>
);

const DocumentsReportsSection: React.FC<Props> = ({ data }) => (
  <div className="space-y-5">
    {(['contract', 'statement', 'receipt', 'nid', 'form'] as CategoryKey[]).map((category) => {
      const docs = data.documents.filter(d => d.category === category);
      if (docs.length === 0) return null;
      const meta = categoryMeta[category];
      return (
        <div key={category} className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          {/* Category Header */}
          <div className="px-5 py-3.5 bg-gradient-to-r from-gray-50 to-white border-b border-gray-100 flex items-center gap-3">
            <div className={`w-9 h-9 rounded-xl ${meta.bgColor} flex items-center justify-center flex-shrink-0`}>
              {meta.icon}
            </div>
            <h3 className="font-semibold text-gray-800 text-sm">{meta.label}</h3>
            <span className={`ml-auto text-xs px-2.5 py-0.5 rounded-full font-medium ${meta.badgeBg} ${meta.badgeColor}`}>
              {docs.length} items
            </span>
          </div>
          {/* Docs List */}
          <div className="divide-y divide-gray-50">
            {docs.map((doc) => (
              <DocumentRow key={doc.id} doc={doc} />
            ))}
          </div>
        </div>
      );
    })}
    {data.documents.length === 0 && (
      <div className="bg-white rounded-2xl border border-gray-100 p-16 text-center shadow-sm">
        <div className="w-16 h-16 bg-gray-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
          <FolderOpen size={32} className="text-gray-300" />
        </div>
        <p className="text-gray-400 font-medium">No documents</p>
        <p className="text-gray-300 text-sm mt-1">No documents uploaded for this member</p>
      </div>
    )}
  </div>
);

export default DocumentsReportsSection;
