import React from 'react';
import { Calculator, Compass, Download, Globe, Home, Mail, PlusCircle, Scale, ShieldCheck, User } from 'lucide-react';
import { useApp } from '../contexts/AppContext';
import { CURRENCY_LIST, LANGUAGES, QUICK_COUNTRIES } from '../utils/worldData';

export const Footer: React.FC = () => {
  const { navigate, setFilters, lang, setLang, currency, setCurrency, compareIds, t } = useApp();

  const jumpCountry = (country: string) => {
    setFilters((prev) => ({ ...prev, country: country === 'All' ? '' : country, purpose: 'all' }));
    navigate('explore');
  };

  const jumpPurpose = (purpose: 'all' | 'buy' | 'rent') => {
    setFilters((prev) => ({ ...prev, purpose, country: '' }));
    navigate('explore');
  };

  return (
    <footer className="bg-stone-950 text-stone-300 mt-16 border-t border-stone-800 pb-16 lg:pb-0">
      {/* Top Action & Country Buttons Bar inside Footer */}
      <div className="border-b border-stone-800 bg-stone-900/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-emerald-400">
                Global Marketplace Actions
              </p>
              <h2 className="font-display text-xl font-bold text-white mt-0.5">
                Ready to Buy, Rent, Compare, or List Worldwide?
              </h2>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => jumpPurpose('buy')}
                className="px-3.5 py-2 rounded-lg bg-stone-800 hover:bg-stone-700 text-white text-xs font-bold cursor-pointer border border-stone-700"
              >
                {t('tabBuy')}
              </button>
              <button
                type="button"
                onClick={() => jumpPurpose('rent')}
                className="px-3.5 py-2 rounded-lg bg-stone-800 hover:bg-stone-700 text-white text-xs font-bold cursor-pointer border border-stone-700"
              >
                {t('tabRent')}
              </button>
              <button
                type="button"
                onClick={() => navigate('post')}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-600 text-white text-xs font-bold cursor-pointer"
              >
                <PlusCircle className="w-3.5 h-3.5" />
                <span>{t('navPost')}</span>
              </button>
              <button
                type="button"
                onClick={() => navigate('compare')}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-stone-800 hover:bg-stone-700 text-white text-xs font-bold cursor-pointer border border-stone-700 tabular-nums"
              >
                <Scale className="w-3.5 h-3.5 text-emerald-400" />
                <span>
                  {t('compareBtn')} ({compareIds.length}/3)
                </span>
              </button>
              <button
                type="button"
                onClick={() => navigate('about')}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-stone-800 hover:bg-stone-700 text-white text-xs font-bold cursor-pointer border border-stone-700"
              >
                <Calculator className="w-3.5 h-3.5 text-emerald-400" />
                <span>Currency & Area Tools</span>
              </button>
            </div>
          </div>

          {/* Interactive Global Country Shortcut Buttons */}
          <div className="pt-3 border-t border-stone-800/80 flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] font-bold uppercase tracking-wider text-stone-400 me-2 inline-flex items-center gap-1">
              <Globe className="w-3.5 h-3.5 text-emerald-400" />
              <span>Countries:</span>
            </span>
            {QUICK_COUNTRIES.map((country) => (
              <button
                key={country}
                type="button"
                onClick={() => jumpCountry(country)}
                className="px-2.5 py-1 rounded-md bg-stone-900 hover:bg-emerald-800 text-stone-300 hover:text-white border border-stone-800 text-xs font-medium cursor-pointer transition-colors"
              >
                {country === 'All' ? t('allCountries') : country}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Main Directory Columns */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
        <div className="space-y-3">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-emerald-800 text-white flex items-center justify-center font-display font-bold">
              V
            </div>
            <span className="font-display font-bold text-white text-lg tracking-tight">VENDOORA</span>
          </div>
          <p className="text-xs text-stone-400 leading-relaxed max-w-xs">{t('footerTag')}</p>
          <div className="flex items-center gap-2 pt-1">
            <select
              aria-label="Footer Language"
              value={lang}
              onChange={(e) => setLang(e.target.value)}
              className="bg-stone-900 border border-stone-700 rounded-md px-2 py-1 text-xs font-semibold text-stone-200 cursor-pointer"
            >
              {LANGUAGES.map((l) => (
                <option key={l.code} value={l.code}>
                  {l.nativeName}
                </option>
              ))}
            </select>
            <select
              aria-label="Footer Currency"
              value={currency}
              onChange={(e) => setCurrency(e.target.value)}
              className="bg-stone-900 border border-stone-700 rounded-md px-2 py-1 text-xs font-semibold text-stone-200 tabular-nums cursor-pointer"
            >
              {CURRENCY_LIST.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <h3 className="text-xs font-bold uppercase tracking-wider text-white mb-3">Marketplace</h3>
          <div className="flex flex-col items-start gap-2 text-xs">
            <button type="button" onClick={() => navigate('home')} className="text-stone-400 hover:text-white cursor-pointer">
              {t('navHome')}
            </button>
            <button type="button" onClick={() => navigate('explore')} className="text-stone-400 hover:text-white cursor-pointer">
              {t('navExplore')}
            </button>
            <button type="button" onClick={() => navigate('post')} className="text-stone-400 hover:text-white cursor-pointer">
              {t('navPost')}
            </button>
            <button type="button" onClick={() => navigate('compare')} className="text-stone-400 hover:text-white cursor-pointer">
              Property Comparison
            </button>
          </div>
        </div>

        <div>
          <h3 className="text-xs font-bold uppercase tracking-wider text-white mb-3">Regional Hubs</h3>
          <div className="flex flex-col items-start gap-2 text-xs">
            {['United Arab Emirates', 'Pakistan', 'Saudi Arabia', 'United Kingdom', 'United States', 'Turkey'].map(
              (country) => (
                <button
                  key={country}
                  type="button"
                  onClick={() => jumpCountry(country)}
                  className="text-stone-400 hover:text-white cursor-pointer"
                >
                  {country}
                </button>
              )
            )}
          </div>
        </div>

        <div>
          <h3 className="text-xs font-bold uppercase tracking-wider text-white mb-3">Account & Trust</h3>
          <div className="flex flex-col items-start gap-2 text-xs">
            <button type="button" onClick={() => navigate('account')} className="text-stone-400 hover:text-white cursor-pointer">
              {t('navAccount')}
            </button>
            <button type="button" onClick={() => navigate('about')} className="text-stone-400 hover:text-white cursor-pointer">
              {t('navAbout')}
            </button>
            <button type="button" onClick={() => navigate('connect')} className="text-stone-400 hover:text-white cursor-pointer">
              {t('navConnect')}
            </button>
            <button type="button" onClick={() => navigate('privacy')} className="text-stone-400 hover:text-white cursor-pointer">
              {t('navPrivacy')}
            </button>
          </div>
        </div>
      </div>

      {/* Bottom Line with Interactive Action Buttons */}
      <div className="border-t border-stone-800 bg-black/40 py-4">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-3">
          <span className="text-xs text-stone-400">
            © {new Date().getFullYear()} VENDOORA Global Real Estate · 195+ Countries · 24 Currencies
          </span>

          <div className="flex flex-wrap items-center justify-center gap-1.5">
            <button
              type="button"
              onClick={() => navigate('home')}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md bg-stone-900 hover:bg-stone-800 border border-stone-800 text-xs font-semibold text-stone-200 cursor-pointer"
            >
              <Home className="w-3.5 h-3.5" />
              <span>{t('navHome')}</span>
            </button>
            <button
              type="button"
              onClick={() => navigate('explore')}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md bg-stone-900 hover:bg-stone-800 border border-stone-800 text-xs font-semibold text-stone-200 cursor-pointer"
            >
              <Compass className="w-3.5 h-3.5" />
              <span>{t('navExplore')}</span>
            </button>
            <button
              type="button"
              onClick={() => navigate('post')}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md bg-emerald-800 hover:bg-emerald-700 text-xs font-bold text-white cursor-pointer"
            >
              <PlusCircle className="w-3.5 h-3.5" />
              <span>{t('navPost')}</span>
            </button>
            <button
              type="button"
              onClick={() => navigate('about')}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md bg-stone-900 hover:bg-stone-800 border border-stone-800 text-xs font-semibold text-stone-200 cursor-pointer"
            >
              <Calculator className="w-3.5 h-3.5" />
              <span>Tools</span>
            </button>
            <button
              type="button"
              onClick={() => navigate('connect')}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md bg-stone-900 hover:bg-stone-800 border border-stone-800 text-xs font-semibold text-stone-200 cursor-pointer"
            >
              <Mail className="w-3.5 h-3.5" />
              <span>{t('navConnect')}</span>
            </button>
            <button
              type="button"
              onClick={() => navigate('privacy')}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md bg-stone-900 hover:bg-stone-800 border border-stone-800 text-xs font-semibold text-stone-200 cursor-pointer"
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>{t('navPrivacy')}</span>
            </button>
            <button
              type="button"
              onClick={() => navigate('account')}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md bg-stone-900 hover:bg-stone-800 border border-stone-800 text-xs font-semibold text-stone-200 cursor-pointer"
            >
              <User className="w-3.5 h-3.5" />
              <span>{t('navAccount')}</span>
            </button>
            {!(window as unknown as { __VENDOORA_STANDALONE__?: boolean }).__VENDOORA_STANDALONE__ && (
              <a
                href="./vendoora-complete.html"
                download="index.html"
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md bg-stone-900 hover:bg-emerald-800 border border-stone-700 text-xs font-semibold text-emerald-300 hover:text-white"
              >
                <Download className="w-3.5 h-3.5" />
                <span>{t('downloadHtmlBtn')}</span>
              </a>
            )}
          </div>
        </div>
      </div>
    </footer>
  );
};
