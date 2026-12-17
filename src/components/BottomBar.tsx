import React from 'react';
import { Calculator, Compass, Home, PlusCircle, Scale, User, X } from 'lucide-react';
import { useApp } from '../contexts/AppContext';

export const BottomBar: React.FC = () => {
  const { route, navigate, compareIds, clearCompare, t } = useApp();

  return (
    <>
      {/* Floating Comparison Bar whenever user selects 1-3 properties */}
      {compareIds.length > 0 && route !== 'compare' && (
        <div className="fixed bottom-16 lg:bottom-5 start-1/2 -translate-x-1/2 z-40 bg-stone-900 text-white px-4 py-2.5 rounded-xl shadow-2xl border border-stone-700 flex items-center gap-3 max-w-[95vw]">
          <Scale className="w-4 h-4 text-emerald-400 shrink-0" />
          <span className="text-xs sm:text-sm font-semibold whitespace-nowrap tabular-nums">
            {compareIds.length}/3 Selected
          </span>
          <button
            type="button"
            onClick={() => navigate('compare')}
            className="px-3 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-600 text-white text-xs font-bold whitespace-nowrap cursor-pointer"
          >
            {t('compareBtn')} Now →
          </button>
          <button
            type="button"
            onClick={clearCompare}
            aria-label="Clear compare"
            className="p-1 text-stone-400 hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Mobile & Tablet Fixed Bottom Action Navigation Bar */}
      <nav
        aria-label="Bottom Navigation"
        className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-md border-t border-stone-200 px-2 py-1.5 grid grid-cols-5 gap-1 shadow-[0_-4px_20px_rgba(0,0,0,0.06)]"
      >
        <button
          type="button"
          onClick={() => navigate('home')}
          className={`flex flex-col items-center justify-center py-1.5 rounded-lg text-[11px] font-semibold cursor-pointer ${
            route === 'home' ? 'text-emerald-800 bg-emerald-50' : 'text-stone-600'
          }`}
        >
          <Home className="w-4 h-4 mb-0.5" />
          <span className="truncate max-w-full">{t('navHome')}</span>
        </button>

        <button
          type="button"
          onClick={() => navigate('explore')}
          className={`flex flex-col items-center justify-center py-1.5 rounded-lg text-[11px] font-semibold cursor-pointer ${
            route === 'explore' ? 'text-emerald-800 bg-emerald-50' : 'text-stone-600'
          }`}
        >
          <Compass className="w-4 h-4 mb-0.5" />
          <span className="truncate max-w-full">{t('navExplore')}</span>
        </button>

        <button
          type="button"
          onClick={() => navigate('post')}
          className="flex flex-col items-center justify-center py-1.5 rounded-lg text-[11px] font-bold bg-emerald-800 text-white cursor-pointer"
        >
          <PlusCircle className="w-4 h-4 mb-0.5" />
          <span className="truncate max-w-full">{t('tabSell').replace(/^\+\s*/, '')}</span>
        </button>

        <button
          type="button"
          onClick={() => navigate('about')}
          className={`flex flex-col items-center justify-center py-1.5 rounded-lg text-[11px] font-semibold cursor-pointer ${
            route === 'about' ? 'text-emerald-800 bg-emerald-50' : 'text-stone-600'
          }`}
        >
          <Calculator className="w-4 h-4 mb-0.5" />
          <span className="truncate max-w-full">Tools</span>
        </button>

        <button
          type="button"
          onClick={() => navigate('account')}
          className={`flex flex-col items-center justify-center py-1.5 rounded-lg text-[11px] font-semibold cursor-pointer ${
            route === 'account' ? 'text-emerald-800 bg-emerald-50' : 'text-stone-600'
          }`}
        >
          <User className="w-4 h-4 mb-0.5" />
          <span className="truncate max-w-full">{t('navAccount')}</span>
        </button>
      </nav>
    </>
  );
};
