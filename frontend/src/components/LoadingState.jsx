import React from 'react';

const LoadingState = ({ message = 'Loading data...' }) => {
  return (
    <div className="flex flex-col items-center justify-center p-12 h-full min-h-[200px]">
      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-700 mb-4"></div>
      <p className="text-sm font-medium text-slate-500">{message}</p>
    </div>
  );
};

export default LoadingState;
