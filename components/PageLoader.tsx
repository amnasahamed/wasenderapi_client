import React from 'react';
import { RefreshCw } from 'lucide-react';

const PageLoader: React.FC = () => {
  return (
    <div className="flex h-full w-full items-center justify-center p-8 min-h-[50vh]">
      <div className="flex flex-col items-center gap-4 text-blue-600">
        <RefreshCw className="h-10 w-10 animate-spin" />
        <p className="text-sm font-medium text-gray-500 animate-pulse">Loading...</p>
      </div>
    </div>
  );
};

export default PageLoader;
