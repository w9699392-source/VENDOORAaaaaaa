import React, { useState } from 'react';
import { Globe, Menu, User as UserIcon, X, Plus, Heart } from 'lucide-react';
import { useApp } from '../contexts/AppContext';
import { CURRENCY_LIST, LANGUAGES } from '../utils/worldData';
import type { PageRoute } from '../types';

export const Header: React.FC = () => {
  const { user, lang, setLang, currency, setCurrency, route, navigate, t, favorites } = useApp();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems: { id: PageRoute; label: string }[] = [
    { id: 'home', label: t('navHome') },
    { id: 'explore', label: t('navExplore') },
    { id: 'post', label: t('navPost') },
    { id: 'connect', label: t('navConnect') },
    { id: 'privacy', label: t('navPrivacy') },
    { id: 'about', label: t('navAbout') },
  ];

  const handleNav = (id: PageRoute) => {
    setMobileOpen(false);
    navigate(id);
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-stone-200">
      {/* Subtle Global Utility Strip */}
      <div className="bg-stone-100/90 border-b border-stone-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 min-h-[36px] py-1 flex items-center justify-between gap-3 text-xs text-stone-600">
          <span className="hidden md:inline-flex items-center gap-1.5 font-medium text-stone-500">
            <Globe className="w-3.5 h-3.5 text-emerald-800" />
            <span>{t('savedLocallyHint')}</span>
          </span>
          <div className="flex items-center gap-2 ms-auto">
            <select
              aria-label="Language"
              value={lang}
              onChange={(e) => setLang(e.target.value)}
              className="bg-white border border-stone-200 rounded-md px-2 py-1 text-xs font-semibold text-stone-800 cursor-pointer focus:outline-none focus:border-emerald-700"
            >
              {LANGUAGES.map((l) => (
                <option key={l.code} value={l.code}>
                  {l.nativeName} ({l.englishName})
                </option>
              ))}
            </select>
            <select
              aria-label="Currency"
              value={currency}
              onChange={(e) => setCurrency(e.target.value)}
              className="bg-white border border-stone-200 rounded-md px-2 py-1 text-xs font-semibold text-stone-800 cursor-pointer tabular-nums focus:outline-none focus:border-emerald-700"
            >
              {CURRENCY_LIST.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={() => handleNav('account')}
              className="inline-flex items-center gap-1.5 bg-white hover:bg-stone-50 border border-stone-200 rounded-md px-2.5 py-1 text-xs font-semibold text-stone-800 cursor-pointer whitespace-nowrap"
            >
              <Heart className="w-3 h-3 text-rose-600" />
              <span className="tabular-nums">{favorites.size}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main 3-Zone Navigation Bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        {/* Zone 1: Brand Wordmark */}
        <button
          type="button"
          onClick={() => handleNav('home')}
          className="flex items-center gap-2.5 shrink-0 cursor-pointer text-start"
        >
          <span className="w-9 h-9 rounded-lg bg-emerald-800 text-white flex items-center justify-center font-display font-bold text-lg">
            V
          </span>
          <span className="font-display text-xl font-bold tracking-tight text-stone-900">
            VENDOORA
          </span>
        </button>

        {/* Zone 2: Primary Navigation Links */}
        <nav className="hidden lg:flex items-center gap-1" aria-label="Primary Navigation">
          {navItems.map((item) => {
            const active = route === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNav(item.id)}
                className={`px-3.5 py-2 rounded-lg text-sm font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                  active
                    ? 'bg-stone-900 text-white'
                    : 'text-stone-600 hover:text-stone-900 hover:bg-stone-100'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Primary Actions */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => handleNav('account')}
            className={`hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border text-sm font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
              route === 'account'
                ? 'border-stone-900 bg-stone-100 text-stone-900'
                : 'border-stone-200 bg-white text-stone-800 hover:bg-stone-50'
            }`}
          >
            <UserIcon className="w-4 h-4 text-emerald-800" />
            <span>{user ? user.name.split(' ')[0] : t('signInBtn')}</span>
          </button>

          <button
            type="button"
            onClick={() => handleNav('post')}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-emerald-800 hover:bg-emerald-900 text-white text-sm font-bold whitespace-nowrap shrink-0 cursor-pointer transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>{t('tabSell').replace(/^\+\s*/, '')}</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="lg:hidden p-2 rounded-lg border border-stone-200 text-stone-700 hover:bg-stone-100 cursor-pointer"
            aria-label="Toggle Menu"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-stone-200 bg-white px-4 py-3 space-y-1">
          {navItems.map((item) => {
            const active = route === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNav(item.id)}
                className={`w-full text-start px-3.5 py-2.5 rounded-lg text-sm font-semibold cursor-pointer ${
                  active ? 'bg-stone-900 text-white' : 'text-stone-700 hover:bg-stone-100'
                }`}
              >
                {item.label}
              </button>
            );
          })}
          <button
            type="button"
            onClick={() => handleNav('account')}
            className={`w-full text-start px-3.5 py-2.5 rounded-lg text-sm font-semibold cursor-pointer flex items-center gap-2 ${
              route === 'account' ? 'bg-stone-900 text-white' : 'text-stone-700 hover:bg-stone-100'
            }`}
          >
            <UserIcon className="w-4 h-4" />
            <span>{user ? `${t('navAccount')} (${user.name})` : t('signInBtn')}</span>
          </button>
        </div>
      )}
    </header>
  );
};
