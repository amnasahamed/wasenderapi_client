import React from 'react';
import { RefreshCw } from 'lucide-react';

const PageLoader: React.FC = () => {
  return (
    <div className="flex items-center justify-center h-full w-full min-h-[50vh] text-blue-600">
      <RefreshCw className="animate-spin" size={40} />
    </div>
  );
};

export default PageLoader;
