// src/modules/members/components/profile/helpers.ts
// Shared utility functions for Member Profile components

export const formatCurrency = (amount?: number | null): string => {
  return `৳${(amount ?? 0).toLocaleString('en-US')}`;
};

export const formatDateBD = (dateStr: string): string => {
  try {
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  } catch {
    return dateStr;
  }
};

export const formatDateTimeBD = (dateStr: string): string => {
  try {
    const date = new Date(dateStr);
    return date.toLocaleString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return dateStr;
  }
};

export const getStatusBadge = (status: string) => {
  const styles: Record<string, { bg: string; text: string; label: string }> = {
    paid:       { bg: 'bg-green-100',  text: 'text-green-700',  label: 'Paid' },
    confirmed:  { bg: 'bg-green-100',  text: 'text-green-700',  label: 'Confirmed' },
    completed:  { bg: 'bg-emerald-100', text: 'text-emerald-700', label: 'Completed' },
    pending:    { bg: 'bg-yellow-100', text: 'text-yellow-700', label: 'Pending' },
    pending_review: { bg: 'bg-blue-100', text: 'text-blue-700', label: 'Under Review' },
    rejected:   { bg: 'bg-red-100',   text: 'text-red-700',    label: 'Rejected' },
    active:     { bg: 'bg-green-100', text: 'text-green-700',  label: 'Active' },
    due:        { bg: 'bg-yellow-100', text: 'text-yellow-700', label: 'Due' },
    overdue:    { bg: 'bg-red-100',   text: 'text-red-700',    label: 'Overdue' },
    approved:   { bg: 'bg-green-100', text: 'text-green-700',  label: 'Approved' },
  };
  return styles[status] || { bg: 'bg-gray-100', text: 'text-gray-700', label: status };
};

export const getRoleBadge = (role: string) => {
  const badges: Record<string, string> = {
    super_admin: 'bg-purple-100 text-purple-700 border-purple-200',
    admin:       'bg-purple-100 text-purple-700 border-purple-200',
    president:   'bg-indigo-100 text-indigo-700 border-indigo-200',
    manager:     'bg-amber-100 text-amber-700 border-amber-200',
    accountant:  'bg-indigo-100 text-indigo-700 border-indigo-200',
    cashier:     'bg-blue-100 text-blue-700 border-blue-200',
    collector:   'bg-teal-100 text-teal-700 border-teal-200',
    member:      'bg-green-100 text-green-700 border-green-200',
  };
  const labels: Record<string, string> = {
    super_admin: 'Super Admin',
    admin:       'Admin',
    president:   'President',
    manager:     'Manager',
    accountant:  'Accountant',
    cashier:     'Cashier',
    collector:   'Collector',
    member:      'Member',
  };
  return {
    class: badges[role] || 'bg-green-100 text-green-700 border-green-200',
    label: labels[role] || 'Member',
  };
};

export const getInitials = (name: string): string => {
  if (!name) return '—';
  const parts = name.split(' ').filter(Boolean);
  if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
  return name.substring(0, 2).toUpperCase();
};
