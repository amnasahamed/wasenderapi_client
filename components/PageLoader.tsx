import React from 'react';
import { RefreshCcw } from 'lucide-react';

const PageLoader: React.FC = () => {
  return (
    <div className="flex flex-col items-center justify-center h-full min-h-[50vh] w-full text-gray-400 animate-in fade-in duration-300">
      <RefreshCcw className="w-8 h-8 animate-spin mb-4 text-blue-500" />
      <p className="text-sm font-medium">Loading resources...</p>
    </div>
  );
};

export default PageLoader;
