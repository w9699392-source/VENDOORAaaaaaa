import React from 'react';
import { useApp } from '../contexts/AppContext';

export const Toast: React.FC = () => {
  const { toast } = useApp();
  if (!toast) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-5 end-5 z-50 bg-stone-900 text-white px-4 py-3 rounded-lg shadow-xl text-sm font-semibold border border-stone-700 max-w-sm"
    >
      {toast}
    </div>
  );
};
