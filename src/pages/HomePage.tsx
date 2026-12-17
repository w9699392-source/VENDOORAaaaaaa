import React from 'react';
import { ArrowRight, Globe, Search, ShieldCheck, Layers } from 'lucide-react';
import { useApp } from '../contexts/AppContext';
import { GLOBAL_REGIONS, QUICK_COUNTRIES, WORLD_COUNTRIES } from '../utils/worldData';
import { PropertyCard } from '../components/PropertyCard';
import { resolveMediaUrl } from '../utils/media';
import type { PropertyPurpose, PropertyType } from '../types';

export const HomePage: React.FC = () => {
  const { properties, filters, setFilters, navigate, t } = useApp();

  const featuredListings = properties.slice(0, 6);

  const handleHeroSearch = (e: React.FormEvent) => {
    e.preventDefault();
    navigate('explore');
  };

  const handleQuickCountry = (country: string) => {
    setFilters((prev) => ({ ...prev, country, regionName: '', regionCountries: [] }));
    navigate('explore');
  };

  const handleRegionExplore = (regionName: string, countries: string[]) => {
    setFilters((prev) => ({
      ...prev,
      country: '',
      regionName,
      regionCountries: countries,
      keyword: '',
    }));
    navigate('explore');
  };

  return (
    <div>
      {/* Architectural Hero & Global Search Console */}
      <section className="relative bg-stone-950 text-white overflow-hidden">
        <div className="absolute inset-0">
          <img
            src={resolveMediaUrl('/images/hero.jpg')}
            alt="Global Architectural Real Estate"
            className="w-full h-full object-cover opacity-35"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-stone-950/75 via-stone-950/70 to-stone-950/90" />
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
          <div className="max-w-3xl mb-8">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-emerald-400 mb-3">
              {t('tagline')}
            </p>
            <h1 className="font-display text-3xl sm:text-5xl font-bold tracking-tight leading-[1.12] text-white mb-4">
              {t('heroTitle')}
            </h1>
            <p className="text-stone-200 text-sm sm:text-base max-w-2xl leading-relaxed">
              {t('heroSub')}
            </p>
          </div>

          <form
            onSubmit={handleHeroSearch}
            className="bg-white rounded-xl p-4 sm:p-5 shadow-2xl border border-stone-200 text-stone-900"
          >
            <div className="flex flex-wrap items-center gap-2 mb-4">
              {(['all', 'buy', 'rent'] as const).map((p) => {
                const label = p === 'all' ? t('tabAll') : p === 'buy' ? t('tabBuy') : t('tabRent');
                const active = filters.purpose === p;
                return (
                  <button
                    key={p}
                    type="button"
                    onClick={() => setFilters((prev) => ({ ...prev, purpose: p as 'all' | PropertyPurpose }))}
                    className={`px-4 py-2 rounded-lg text-xs sm:text-sm font-bold cursor-pointer transition-colors ${
                      active
                        ? 'bg-stone-900 text-white'
                        : 'bg-stone-100 text-stone-700 hover:bg-stone-200'
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
              <button
                type="button"
                onClick={() => navigate('post')}
                className="px-4 py-2 rounded-lg text-xs sm:text-sm font-bold bg-emerald-50 text-emerald-900 border border-emerald-200 hover:bg-emerald-100 cursor-pointer ms-auto"
              >
                {t('tabSell')}
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
              <div className="md:col-span-4">
                <label className="block text-[11px] font-bold uppercase tracking-wider text-stone-500 mb-1">
                  {t('lblCountry')}
                </label>
                <input
                  type="text"
                  list="homeCountriesList"
                  value={filters.country}
                  onChange={(e) =>
                    setFilters((prev) => ({
                      ...prev,
                      country: e.target.value,
                      regionName: '',
                      regionCountries: [],
                    }))
                  }
                  placeholder={t('allCountriesPlaceholder')}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-stone-200 text-sm focus:outline-none focus:border-emerald-800"
                />
                <datalist id="homeCountriesList">
                  {WORLD_COUNTRIES.map((c) => (
                    <option key={c} value={c} />
                  ))}
                </datalist>
              </div>

              <div className="md:col-span-4">
                <label className="block text-[11px] font-bold uppercase tracking-wider text-stone-500 mb-1">
                  {t('lblKeyword')}
                </label>
                <input
                  type="text"
                  value={filters.keyword}
                  onChange={(e) => setFilters((prev) => ({ ...prev, keyword: e.target.value }))}
                  placeholder={t('keywordPlaceholder')}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-stone-200 text-sm focus:outline-none focus:border-emerald-800"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-[11px] font-bold uppercase tracking-wider text-stone-500 mb-1">
                  {t('lblType')}
                </label>
                <select
                  value={filters.type}
                  onChange={(e) =>
                    setFilters((prev) => ({ ...prev, type: e.target.value as 'all' | PropertyType }))
                  }
                  className="w-full px-3 py-2.5 rounded-lg border border-stone-200 text-sm bg-white focus:outline-none focus:border-emerald-800"
                >
                  <option value="all">{t('optAllTypes')}</option>
                  <option value="House">{t('typeHouse')}</option>
                  <option value="Apartment">{t('typeApartment')}</option>
                  <option value="Penthouse">{t('typePenthouse')}</option>
                  <option value="Plot">{t('typePlot')}</option>
                  <option value="Commercial">{t('typeCommercial')}</option>
                  <option value="Room">{t('typeRoom')}</option>
                </select>
              </div>

              <div className="md:col-span-2 flex items-end">
                <button
                  type="submit"
                  className="w-full py-2.5 px-4 rounded-lg bg-emerald-800 hover:bg-emerald-900 text-white font-bold text-sm cursor-pointer inline-flex items-center justify-center gap-1.5"
                >
                  <Search className="w-4 h-4" />
                  <span>{t('btnSearch')}</span>
                </button>
              </div>
            </div>

            <div className="mt-4 pt-3 border-t border-stone-100 flex items-center gap-2 overflow-x-auto no-scrollbar">
              <span className="text-xs font-semibold text-stone-400 shrink-0">
                {t('quickCountries')}
              </span>
              <div className="flex items-center gap-1.5">
                {QUICK_COUNTRIES.map((c) => {
                  const val = c === 'All' ? '' : c;
                  const active = filters.country.toLowerCase() === val.toLowerCase();
                  return (
                    <button
                      key={c}
                      type="button"
                      onClick={() => handleQuickCountry(val)}
                      className={`px-3 py-1 rounded-md text-xs font-semibold shrink-0 border cursor-pointer transition-colors ${
                        active
                          ? 'bg-emerald-800 text-white border-emerald-800'
                          : 'bg-stone-50 text-stone-700 border-stone-200 hover:bg-stone-100'
                      }`}
                    >
                      {c === 'All' ? t('allCountries') : c}
                    </button>
                  );
                })}
              </div>
            </div>
          </form>
        </div>
      </section>

      {/* Featured Properties Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-emerald-800 mb-1">
              {t('resultsGlobal')}
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-stone-900">
              {t('featuredListings')}
            </h2>
          </div>
          <button
            type="button"
            onClick={() => navigate('explore')}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-stone-300 bg-white hover:bg-stone-50 text-sm font-bold text-stone-900 cursor-pointer"
          >
            <span>{t('viewAllExplore')}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {featuredListings.map((item) => (
            <PropertyCard key={item.id} property={item} />
          ))}
        </div>
      </section>

      {/* Regional Global Markets */}
      <section className="bg-white border-y border-stone-200 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-8">
            <p className="text-xs font-bold uppercase tracking-wider text-emerald-800 mb-1">
              195+ Countries Worldwide
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-stone-900">
              {t('featuredMarkets')}
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            {GLOBAL_REGIONS.map((region, idx) => (
              <button
                key={region.id}
                type="button"
                onClick={() => handleRegionExplore(region.name, region.countries)}
                className="text-start p-5 rounded-xl border border-stone-200 bg-[#FAF9F6] hover:border-emerald-800 hover:bg-white transition-all flex flex-col cursor-pointer"
              >
                <span className="text-xs font-bold text-emerald-800 tabular-nums mb-2">
                  0{idx + 1}.
                </span>
                <h3 className="font-display text-lg font-bold text-stone-900 mb-2">
                  {region.name}
                </h3>
                <p className="text-xs text-stone-600 leading-relaxed mb-4 flex-1">
                  {region.summary}
                </p>
                <p className="text-[11px] font-semibold text-stone-500 pt-3 border-t border-stone-200 w-full">
                  {region.highlightCities}
                </p>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Editorial Trust & Ownership Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="p-6 rounded-xl bg-white border border-stone-200">
            <Globe className="w-6 h-6 text-emerald-800 mb-3" />
            <h3 className="font-display text-lg font-bold text-stone-900 mb-1.5">
              01. Built for Every Country
            </h3>
            <p className="text-sm text-stone-600 leading-relaxed">
              Search and publish listings across 195+ countries with live conversion across 24 global
              currencies and full multilingual RTL support.
            </p>
          </div>
          <div className="p-6 rounded-xl bg-white border border-stone-200">
            <ShieldCheck className="w-6 h-6 text-emerald-800 mb-3" />
            <h3 className="font-display text-lg font-bold text-stone-900 mb-1.5">
              02. Strict Owner-Only Controls
            </h3>
            <p className="text-sm text-stone-600 leading-relaxed">
              Visitors viewing any listing can inspect details and contact the owner directly. Edit
              and delete controls appear exclusively to the verified account that published it.
            </p>
          </div>
          <div className="p-6 rounded-xl bg-white border border-stone-200">
            <Layers className="w-6 h-6 text-emerald-800 mb-3" />
            <h3 className="font-display text-lg font-bold text-stone-900 mb-1.5">
              03. Permanent Account Persistence
            </h3>
            <p className="text-sm text-stone-600 leading-relaxed">
              Your posted listings, photos, saved favorites, and owner inquiries remain permanently
              stored on our server across browser refreshes.
            </p>
          </div>
        </div>

        {/* Bottom Home Action Strip */}
        <div className="mt-8 p-6 rounded-xl bg-white border border-stone-200 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h3 className="font-display text-xl font-bold text-stone-900">
              Explore Global Real Estate Tools & Markets
            </h3>
            <p className="text-xs text-stone-500 mt-1">
              Compare up to 3 properties side-by-side, convert plot sizes (Marla/Kanal/Sq Ft), or
              browse all 195+ countries.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => navigate('compare')}
              className="px-4 py-2 rounded-lg border border-stone-200 bg-[#FAF9F6] hover:bg-stone-100 text-xs font-bold text-stone-800 cursor-pointer"
            >
              {t('compareBtn')} Properties
            </button>
            <button
              type="button"
              onClick={() => navigate('about')}
              className="px-4 py-2 rounded-lg border border-stone-200 bg-[#FAF9F6] hover:bg-stone-100 text-xs font-bold text-stone-800 cursor-pointer"
            >
              Area & ROI Calculators
            </button>
            <button
              type="button"
              onClick={() => navigate('connect')}
              className="px-4 py-2 rounded-lg border border-stone-200 bg-[#FAF9F6] hover:bg-stone-100 text-xs font-bold text-stone-800 cursor-pointer"
            >
              {t('navConnect')}
            </button>
            <button
              type="button"
              onClick={() => navigate('post')}
              className="px-4 py-2 rounded-lg bg-emerald-800 hover:bg-emerald-900 text-white text-xs font-bold cursor-pointer"
            >
              {t('tabSell')}
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
