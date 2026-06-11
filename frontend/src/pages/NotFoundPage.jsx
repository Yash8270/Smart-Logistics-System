import React from 'react';
import { Link } from 'react-router-dom';
import { SearchX } from 'lucide-react';

const NotFoundPage = () => {
  return (
    <div className="flex-1 w-full bg-slate-50 flex flex-col items-center justify-center p-12 text-center h-full">
      <SearchX className="w-20 h-20 text-slate-300 mb-6" />
      <h2 className="text-3xl font-bold text-slate-900 mb-2">Page Not Found</h2>
      <p className="text-slate-500 mb-8 max-w-lg">The page you are looking for doesn't exist or has been moved. Please check the URL or use the navigation menu to find your way back.</p>
      <Link 
        to="/dashboard" 
        className="px-6 py-2.5 bg-primary-600 hover:bg-primary-700 text-white rounded-md text-sm font-semibold transition-colors"
      >
        Go to Dashboard
      </Link>
    </div>
  );
};

export default NotFoundPage;
