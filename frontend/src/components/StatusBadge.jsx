import React from 'react';

const StatusBadge = ({ status }) => {
  if (!status) return null;
  
  const statusStr = status.toString().toUpperCase();
  
  let bg = 'bg-slate-100';
  let text = 'text-slate-700';
  
  if (['COMPLETED', 'DELIVERED', 'ACTIVE', 'OPTIMAL', 'AVAILABLE'].includes(statusStr)) {
    bg = 'bg-green-100';
    text = 'text-green-800';
  } else if (['PENDING', 'IN_TRANSIT', 'RESTING', 'ASSIGNED'].includes(statusStr)) {
    bg = 'bg-blue-100';
    text = 'text-blue-800';
  } else if (['DELAYED', 'MAINTENANCE', 'LOW_STOCK'].includes(statusStr)) {
    bg = 'bg-orange-100';
    text = 'text-orange-800';
  } else if (['FAILED', 'CANCELLED', 'CRITICAL'].includes(statusStr)) {
    bg = 'bg-red-100';
    text = 'text-red-800';
  }

  return (
    <span className={`px-2.5 py-1 text-xs font-bold rounded-full uppercase tracking-wider ${bg} ${text}`}>
      {statusStr.replace('_', ' ')}
    </span>
  );
};

export default StatusBadge;
