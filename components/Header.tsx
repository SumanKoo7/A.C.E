import React from 'react';
import { BrainCircuitIcon } from './icons/BrainCircuitIcon';

export const Header: React.FC = () => {
  return (
    <header className="text-center">
      <div className="flex items-center justify-center space-x-3">
        <BrainCircuitIcon className="h-8 w-8 text-purple-400" />
        <h1 className="text-3xl font-bold tracking-wide text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-indigo-400">
          A.C.E
        </h1>
      </div>
      <p className="mt-1 text-slate-400 text-sm">AI for CGPA Evaluation</p>
    </header>
  );
};