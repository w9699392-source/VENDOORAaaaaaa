import React, { useMemo, useState } from 'react';
import { Bookmark, LayoutGrid, List, RotateCcw, Search, SlidersHorizontal, Video, X } from 'lucide-react';
import { useApp } from '../contexts/AppContext';
import { FX_TO_USD, QUICK_COUNTRIES, WORLD_COUNTRIES } from '../utils/worldData';
import { PropertyCard } from '../components/PropertyCard';
import { resolveMediaUrl } from '../utils/media';
import type { PropertyPurpose, PropertyType } from '../types';

export const ExplorePage: React.FC = () => {
  const {
    properties,
    loadingProperties,
    filters,
    setFilters,
    resetFilters,
    currency,
    navigate,
    formatPrice,
    recentlyViewedIds,
    savedSearches,
    saveCurrentSearch,
    applySavedSearch,
    deleteSavedSearch,
    t,
  } = useApp();
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  const recentlyViewed = useMemo(
    () =>
      recentlyViewedIds
        .map((id) => properties.find((p) => p.id === id))
        .filter((p): p is NonNullable<typeof p> => Boolean(p))
        .slice(0, 3),
    [recentlyViewedIds, properties]
  );

  const filteredListings = useMemo(() => {
    const minVal = filters.minPrice ? Number(filters.minPrice) : null;
    const maxVal = filters.maxPrice ? Number(filters.maxPrice) : null;
    const targetRate = FX_TO_USD[currency] || 1;

    const list = properties.filter((item) => {
      if (filters.purpose !== 'all' && item.purpose !== filters.purpose) return false;
      if (filters.regionCountries && filters.regionCountries.length > 0) {
        const lowerSet = filters.regionCountries.map((c) => c.toLowerCase());
        if (!lowerSet.includes(item.country.toLowerCase())) return false;
      } else if (filters.country && !item.country.toLowerCase().includes(filters.country.toLowerCase())) {
        return false;
      }
      if (filters.type !== 'all' && item.type !== filters.type) return false;
      if (filters.minBeds > 0 && item.beds < filters.minBeds) return false;
      if (filters.videoOnly && !item.hasVideoBadge && !item.videoMediaKey && !item.videoUrl) {
        return false;
      }
      if (filters.keyword) {
        const hay = `${item.title} ${item.city} ${item.area} ${item.country} ${item.desc}`.toLowerCase();
        if (!hay.includes(filters.keyword.toLowerCase())) return false;
      }
      if (minVal !== null || maxVal !== null) {
        const itemInSelectedCurrency = (item.price * (FX_TO_USD[item.currency] || 1)) / targetRate;
        if (minVal !== null && Number.isFinite(minVal) && itemInSelectedCurrency < minVal) {
          return false;
        }
        if (maxVal !== null && Number.isFinite(maxVal) && itemInSelectedCurrency > maxVal) {
          return false;
        }
      }
      return true;
    });

    list.sort((a, b) => {
      if (filters.sort === 'price-asc') {
        return a.price * (FX_TO_USD[a.currency] || 1) - b.price * (FX_TO_USD[b.currency] || 1);
      }
      if (filters.sort === 'price-desc') {
        return b.price * (FX_TO_USD[b.currency] || 1) - a.price * (FX_TO_USD[a.currency] || 1);
      }
      return b.createdAt - a.createdAt;
    });

    return list;
  }, [properties, filters, currency]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
      <div className="mb-6">
        <p className="text-xs font-bold uppercase tracking-wider text-emerald-800 mb-1">
          Worldwide Marketplace
        </p>
        <h1 className="font-display text-2xl sm:text-4xl font-bold text-stone-900">
          {t('resultsGlobal')}
        </h1>
      </div>

      {/* Filter Workbench */}
      <div className="bg-white rounded-xl border border-stone-200 p-4 sm:p-5 mb-8 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            {(['all', 'buy', 'rent'] as const).map((p) => {
              const active = filters.purpose === p;
              const lbl = p === 'all' ? t('tabAll') : p === 'buy' ? t('tabBuy') : t('tabRent');
              return (
                <button
                  key={p}
                  type="button"
                  onClick={() => setFilters((prev) => ({ ...prev, purpose: p as 'all' | PropertyPurpose }))}
                  className={`px-3.5 py-2 rounded-lg text-xs sm:text-sm font-bold cursor-pointer transition-colors ${
                    active ? 'bg-stone-900 text-white' : 'bg-stone-100 text-stone-700 hover:bg-stone-200'
                  }`}
                >
                  {lbl}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={saveCurrentSearch}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-emerald-200 bg-emerald-50 hover:bg-emerald-100 text-emerald-900 text-xs font-bold cursor-pointer"
            >
              <Bookmark className="w-3.5 h-3.5" />
              <span>{t('saveSearchBtn')}</span>
            </button>
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-stone-100 hover:bg-stone-200 text-stone-700 text-xs font-semibold cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>{t('btnReset')}</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
          <div className="lg:col-span-2">
            <label className="block text-[11px] font-bold uppercase tracking-wider text-stone-500 mb-1">
              {t('lblCountry')}
            </label>
            <input
              type="text"
              list="exploreCountriesList"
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
              className="w-full px-3 py-2 rounded-lg border border-stone-200 text-sm focus:outline-none focus:border-emerald-800"
            />
            <datalist id="exploreCountriesList">
              {WORLD_COUNTRIES.map((c) => (
                <option key={c} value={c} />
              ))}
            </datalist>
          </div>

          <div className="lg:col-span-2">
            <label className="block text-[11px] font-bold uppercase tracking-wider text-stone-500 mb-1">
              {t('lblKeyword')}
            </label>
            <div className="relative">
              <Search className="w-4 h-4 text-stone-400 absolute top-2.5 start-3 pointer-events-none" />
              <input
                type="text"
                value={filters.keyword}
                onChange={(e) => setFilters((prev) => ({ ...prev, keyword: e.target.value }))}
                placeholder={t('keywordPlaceholder')}
                className="w-full ps-9 pe-3 py-2 rounded-lg border border-stone-200 text-sm focus:outline-none focus:border-emerald-800"
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-stone-500 mb-1">
              {t('lblType')}
            </label>
            <select
              value={filters.type}
              onChange={(e) =>
                setFilters((prev) => ({ ...prev, type: e.target.value as 'all' | PropertyType }))
              }
              className="w-full px-3 py-2 rounded-lg border border-stone-200 text-sm bg-white focus:outline-none focus:border-emerald-800"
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

          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-stone-500 mb-1">
              {t('lblBeds')}
            </label>
            <select
              value={filters.minBeds}
              onChange={(e) => setFilters((prev) => ({ ...prev, minBeds: Number(e.target.value) }))}
              className="w-full px-3 py-2 rounded-lg border border-stone-200 text-sm bg-white tabular-nums focus:outline-none focus:border-emerald-800"
            >
              <option value={0}>Any</option>
              <option value={1}>1+ {t('bedsLabel')}</option>
              <option value={2}>2+ {t('bedsLabel')}</option>
              <option value={3}>3+ {t('bedsLabel')}</option>
              <option value={4}>4+ {t('bedsLabel')}</option>
              <option value={5}>5+ {t('bedsLabel')}</option>
            </select>
          </div>
        </div>

        <div className="pt-3 border-t border-stone-100 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-stone-500">
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span>Price ({currency}):</span>
            </span>
            <input
              type="number"
              min="0"
              placeholder={`Min (${currency})`}
              value={filters.minPrice}
              onChange={(e) => setFilters((prev) => ({ ...prev, minPrice: e.target.value }))}
              className="w-28 px-2.5 py-1.5 rounded-lg border border-stone-200 text-xs tabular-nums"
            />
            <span className="text-stone-400">—</span>
            <input
              type="number"
              min="0"
              placeholder={`Max (${currency})`}
              value={filters.maxPrice}
              onChange={(e) => setFilters((prev) => ({ ...prev, maxPrice: e.target.value }))}
              className="w-28 px-2.5 py-1.5 rounded-lg border border-stone-200 text-xs tabular-nums"
            />
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <label className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border border-stone-200 text-xs font-semibold cursor-pointer bg-stone-50">
              <input
                type="checkbox"
                checked={filters.videoOnly}
                onChange={(e) => setFilters((prev) => ({ ...prev, videoOnly: e.target.checked }))}
                className="rounded text-emerald-800"
              />
              <Video className="w-3.5 h-3.5 text-emerald-800" />
              <span>{t('filterVideo')}</span>
            </label>

            <select
              value={filters.sort}
              onChange={(e) =>
                setFilters((prev) => ({
                  ...prev,
                  sort: e.target.value as 'newest' | 'price-asc' | 'price-desc',
                }))
              }
              className="px-3 py-1.5 rounded-lg border border-stone-200 text-xs font-semibold bg-white"
            >
              <option value="newest">{t('sortNewest')}</option>
              <option value="price-asc">{t('sortLow')}</option>
              <option value="price-desc">{t('sortHigh')}</option>
            </select>
          </div>
        </div>
        <div className="pt-3 border-t border-stone-100 flex items-center gap-1.5 overflow-x-auto no-scrollbar">
          <span className="text-[11px] font-bold uppercase tracking-wider text-stone-400 shrink-0 me-1">
            {t('quickCountries')}
          </span>
          {filters.regionName && (
            <button
              type="button"
              onClick={() =>
                setFilters((prev) => ({ ...prev, regionName: '', regionCountries: [] }))
              }
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-bold shrink-0 bg-stone-900 text-white cursor-pointer"
            >
              <span>
                {t('activeRegion')}: {filters.regionName}
              </span>
              <X className="w-3 h-3" />
            </button>
          )}
          {QUICK_COUNTRIES.map((c) => {
            const val = c === 'All' ? '' : c;
            const active =
              !filters.regionName && filters.country.toLowerCase() === val.toLowerCase();
            return (
              <button
                key={c}
                type="button"
                onClick={() =>
                  setFilters((prev) => ({
                    ...prev,
                    country: val,
                    regionName: '',
                    regionCountries: [],
                  }))
                }
                className={`px-2.5 py-1 rounded-md text-xs font-semibold shrink-0 border cursor-pointer transition-colors ${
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

        <div className="pt-3 border-t border-stone-100 flex items-center gap-1.5 overflow-x-auto no-scrollbar">
          <span className="text-[11px] font-bold uppercase tracking-wider text-stone-400 shrink-0 me-1">
            {t('presetsTitle')}
          </span>
          <button
            type="button"
            onClick={() =>
              setFilters((prev) => ({
                ...prev,
                purpose: 'buy',
                type: 'House',
                minBeds: 3,
                videoOnly: false,
                maxPrice: '',
              }))
            }
            className="px-2.5 py-1 rounded-md text-xs font-semibold shrink-0 border border-stone-200 bg-white hover:border-emerald-800 text-stone-700 cursor-pointer"
          >
            {t('presetVillas')}
          </button>
          <button
            type="button"
            onClick={() =>
              setFilters((prev) => ({
                ...prev,
                purpose: 'rent',
                type: 'all',
                minBeds: 0,
                maxPrice: '',
              }))
            }
            className="px-2.5 py-1 rounded-md text-xs font-semibold shrink-0 border border-stone-200 bg-white hover:border-emerald-800 text-stone-700 cursor-pointer"
          >
            {t('presetRentals')}
          </button>
          <button
            type="button"
            onClick={() =>
              setFilters((prev) => ({
                ...prev,
                videoOnly: !prev.videoOnly,
              }))
            }
            className={`px-2.5 py-1 rounded-md text-xs font-semibold shrink-0 border cursor-pointer ${
              filters.videoOnly
                ? 'bg-emerald-800 text-white border-emerald-800'
                : 'border-stone-200 bg-white hover:border-emerald-800 text-stone-700'
            }`}
          >
            {t('presetVideo')}
          </button>
          <button
            type="button"
            onClick={() =>
              setFilters((prev) => ({
                ...prev,
                purpose: 'all',
                type: 'Commercial',
                minBeds: 0,
                maxPrice: '',
              }))
            }
            className="px-2.5 py-1 rounded-md text-xs font-semibold shrink-0 border border-stone-200 bg-white hover:border-emerald-800 text-stone-700 cursor-pointer"
          >
            {t('presetCommercial')}
          </button>
          <button
            type="button"
            onClick={() => {
              const convertedCap = Math.round(300_000 / (FX_TO_USD[currency] || 1));
              setFilters((prev) => ({
                ...prev,
                purpose: 'buy',
                minPrice: '',
                maxPrice: String(convertedCap),
                sort: 'price-asc',
              }));
            }}
            className="px-2.5 py-1 rounded-md text-xs font-semibold shrink-0 border border-stone-200 bg-white hover:border-emerald-800 text-stone-700 cursor-pointer"
          >
            {t('presetUnder300k')}
          </button>
        </div>

        {savedSearches.length > 0 && (
          <div className="pt-3 border-t border-stone-100 flex items-center gap-1.5 overflow-x-auto no-scrollbar">
            <span className="text-[11px] font-bold uppercase tracking-wider text-stone-400 shrink-0 me-1">
              {t('savedSearchesTab')}:
            </span>
            {savedSearches.map((s) => (
              <div
                key={s.id}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-semibold shrink-0 border border-stone-200 bg-[#FAF9F6] text-stone-800"
              >
                <button
                  type="button"
                  onClick={() => applySavedSearch(s)}
                  className="hover:text-emerald-800 cursor-pointer"
                >
                  {s.label}
                </button>
                <button
                  type="button"
                  onClick={() => deleteSavedSearch(s.id)}
                  aria-label="Remove saved search"
                  className="text-stone-400 hover:text-rose-600 cursor-pointer"
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Results Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
        <p className="text-sm font-semibold text-stone-600 tabular-nums">
          {loadingProperties
            ? 'Loading properties...'
            : `${filteredListings.length} ${t('resultsShowingCount')}`}
        </p>

        <div className="flex items-center gap-1 bg-white border border-stone-200 rounded-lg p-1">
          <button
            type="button"
            onClick={() => setViewMode('grid')}
            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-bold cursor-pointer ${
              viewMode === 'grid' ? 'bg-stone-900 text-white' : 'text-stone-600 hover:bg-stone-100'
            }`}
          >
            <LayoutGrid className="w-3.5 h-3.5" />
            <span>Grid</span>
          </button>
          <button
            type="button"
            onClick={() => setViewMode('list')}
            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-bold cursor-pointer ${
              viewMode === 'list' ? 'bg-stone-900 text-white' : 'text-stone-600 hover:bg-stone-100'
            }`}
          >
            <List className="w-3.5 h-3.5" />
            <span>List</span>
          </button>
        </div>
      </div>

      {/* Results Grid or List */}
      {filteredListings.length > 0 ? (
        viewMode === 'grid' ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredListings.map((item) => (
              <PropertyCard key={item.id} property={item} />
            ))}
          </div>
        ) : (
          <div className="space-y-3">
            {filteredListings.map((item) => (
              <div
                key={item.id}
                onClick={() => navigate('property', item.id)}
                className="bg-white rounded-xl border border-stone-200 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:shadow-md cursor-pointer transition-shadow"
              >
                <div className="flex items-start gap-4 min-w-0">
                  <img
                    src={resolveMediaUrl(item.images?.[0])}
                    alt={item.title}
                    className="w-28 h-20 rounded-lg object-cover border border-stone-200 shrink-0"
                  />
                  <div className="min-w-0">
                    <div className="text-[11px] font-bold uppercase tracking-wider text-emerald-800 mb-0.5">
                      {item.purpose === 'buy' ? t('forSaleTag') : t('forRentTag')} · {item.type} ·{' '}
                      {item.country}
                    </div>
                    <h3 className="text-base font-bold text-stone-900 truncate">{item.title}</h3>
                    <p className="text-xs text-stone-500 truncate">
                      {[item.area, item.city].filter(Boolean).join(', ')} ·{' '}
                      {item.beds > 0 ? `${item.beds} ${t('bedsLabel')} · ` : ''}
                      {item.size}
                    </p>
                  </div>
                </div>
                <div className="flex sm:flex-col items-center sm:items-end justify-between gap-2 shrink-0">
                  <div className="text-lg font-extrabold text-stone-900 tabular-nums">
                    {formatPrice(item.price, item.currency)}
                    {item.purpose === 'rent' ? ` ${t('perMonth')}` : ''}
                  </div>
                  <span className="text-xs font-bold text-emerald-800">{t('viewDetails')} →</span>
                </div>
              </div>
            ))}
          </div>
        )
      ) : (
        <div className="text-center py-16 px-4 bg-white rounded-xl border border-stone-200">
          <h3 className="font-display text-xl font-bold text-stone-900 mb-2">{t('emptyTitle')}</h3>
          <p className="text-sm text-stone-500 max-w-md mx-auto mb-6">{t('emptyDesc')}</p>
          <div className="flex justify-center gap-3">
            <button
              type="button"
              onClick={resetFilters}
              className="px-4 py-2 rounded-lg bg-stone-100 hover:bg-stone-200 text-stone-800 font-semibold text-sm cursor-pointer"
            >
              {t('btnReset')}
            </button>
            <button
              type="button"
              onClick={() => navigate('post')}
              className="px-4 py-2 rounded-lg bg-emerald-800 hover:bg-emerald-900 text-white font-semibold text-sm cursor-pointer"
            >
              {t('tabSell')}
            </button>
          </div>
        </div>
      )}

      {/* Recently Viewed History */}
      {recentlyViewed.length > 0 && (
        <section className="mt-12 pt-8 border-t border-stone-200">
          <h2 className="font-display text-xl font-bold text-stone-900 mb-4">
            Recently Viewed Properties
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {recentlyViewed.map((item) => (
              <PropertyCard key={item.id} property={item} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
