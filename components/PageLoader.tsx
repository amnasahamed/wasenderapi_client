import React from 'react';
import { RefreshCw } from 'lucide-react';

const PageLoader: React.FC = () => {
  return (
    <div className="flex flex-col items-center justify-center h-full min-h-[50vh] animate-in fade-in duration-300">
      <div className="relative">
        <div className="absolute inset-0 bg-blue-100 dark:bg-blue-900/30 rounded-full animate-ping opacity-75"></div>
        <div className="relative bg-white dark:bg-slate-900 p-4 rounded-full shadow-lg border border-blue-100 dark:border-slate-800">
          <RefreshCw className="animate-spin text-blue-600" size={32} />
        </div>
      </div>
      <p className="mt-6 text-sm font-medium text-gray-500 dark:text-slate-400 animate-pulse">
        Loading Resource...
      </p>
    </div>
  );
};

export default PageLoader;
