import React from 'react';

const DashboardCard = ({ title, value, subtitle, icon: Icon, color = 'primary' }) => {
  const colorMap = {
    primary: { bg: 'bg-primary-100', text: 'text-primary-700' },
    blue: { bg: 'bg-blue-100', text: 'text-blue-600' },
    green: { bg: 'bg-green-100', text: 'text-green-600' },
    orange: { bg: 'bg-orange-100', text: 'text-orange-600' },
    red: { bg: 'bg-red-100', text: 'text-red-600' },
  };

  const selectedColor = colorMap[color] || colorMap.primary;

  return (
    <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex items-center">
      <div className={`w-12 h-12 rounded-full flex items-center justify-center mr-4 shrink-0 ${selectedColor.bg}`}>
        {Icon && <Icon className={`h-6 w-6 ${selectedColor.text}`} />}
      </div>
      <div>
        <div className="text-xs font-bold text-slate-500 uppercase tracking-wider">{title}</div>
        <div className="text-2xl font-bold text-slate-900">{value}</div>
        {subtitle && <div className="text-xs text-slate-400 mt-1">{subtitle}</div>}
      </div>
    </div>
  );
};

export default DashboardCard;
