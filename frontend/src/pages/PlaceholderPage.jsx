import React from 'react';
import { AlertCircle } from 'lucide-react';

const PlaceholderPage = ({ title }) => {
  return (
    <div className="flex-1 w-full bg-slate-50 flex flex-col items-center justify-center p-12 text-center h-full">
      <AlertCircle className="w-16 h-16 text-slate-300 mb-6" />
      <h2 className="text-2xl font-bold text-slate-900 mb-2">{title}</h2>
      <p className="text-slate-500 mb-6 max-w-lg">This section is currently under development. The backend APIs are not yet ready.</p>
      <span className="px-4 py-2 bg-slate-200 text-slate-600 rounded-md text-sm font-bold uppercase tracking-wide">Coming Soon</span>
    </div>
  );
};

export default PlaceholderPage;
