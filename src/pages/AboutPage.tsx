import React, { useMemo, useState } from 'react';
import { ArrowRight, Download, Globe2, RefreshCw, Ruler, Search, TrendingUp } from 'lucide-react';
import { useApp } from '../contexts/AppContext';
import {
  AREA_UNITS,
  CURRENCY_LIST,
  CURRENCY_SYMBOLS,
  FX_TO_USD,
  WORLD_COUNTRIES,
} from '../utils/worldData';

export const AboutPage: React.FC = () => {
  const { navigate, setFilters, currency, t } = useApp();

  // Currency Converter
  const [amount, setAmount] = useState('250000');
  const [fromCurr, setFromCurr] = useState('USD');
  const [toCurr, setToCurr] = useState('PKR');
  const usdBase = (Number(amount) || 0) * (FX_TO_USD[fromCurr] || 1);
  const converted = usdBase / (FX_TO_USD[toCurr] || 1);

  // Land / Area Unit Converter
  const [areaVal, setAreaVal] = useState('10');
  const [fromUnit, setFromUnit] = useState('marla');
  const [toUnit, setToUnit] = useState('sqft');
  const sqFtTotal = (Number(areaVal) || 0) * (AREA_UNITS[fromUnit]?.sqFtFactor || 1);
  const areaConverted = sqFtTotal / (AREA_UNITS[toUnit]?.sqFtFactor || 1);

  // Investment ROI & Rental Yield Calculator
  const [propValue, setPropValue] = useState('350000');
  const [monthlyRent, setMonthlyRent] = useState('2400');
  const [annualExpenses, setAnnualExpenses] = useState('4200');
  const grossAnnual = (Number(monthlyRent) || 0) * 12;
  const netAnnual = Math.max(0, grossAnnual - (Number(annualExpenses) || 0));
  const valNum = Math.max(1, Number(propValue) || 1);
  const grossYield = (grossAnnual / valNum) * 100;
  const netYield = (netAnnual / valNum) * 100;

  // Interactive 195+ Country Explorer Filter
  const [countrySearch, setCountrySearch] = useState('');
  const matchedCountries = useMemo(() => {
    const q = countrySearch.trim().toLowerCase();
    return q ? WORLD_COUNTRIES.filter((c) => c.toLowerCase().includes(q)) : WORLD_COUNTRIES;
  }, [countrySearch]);

  const jumpToCountry = (country: string) => {
    setFilters((prev) => ({ ...prev, country, purpose: 'all' }));
    navigate('explore');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-12">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="max-w-3xl">
          <p className="text-xs font-bold uppercase tracking-wider text-emerald-800 mb-2">
            Real Estate Intelligence & Tools
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-stone-900 mb-3">
            {t('aboutTitle')}
          </h1>
          <p className="text-sm sm:text-base text-stone-600 leading-relaxed">{t('aboutSub')}</p>
        </div>
        {!(window as unknown as { __VENDOORA_STANDALONE__?: boolean }).__VENDOORA_STANDALONE__ && (
          <a
            href="./vendoora-complete.html"
            download="index.html"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-stone-900 hover:bg-stone-800 text-white text-xs sm:text-sm font-bold shrink-0"
          >
            <Download className="w-4 h-4 text-emerald-400" />
            <span>{t('downloadHtmlBtn')}</span>
          </a>
        )}
      </div>

      {/* Key Scale Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl border border-stone-200 p-5">
          <p className="text-3xl font-extrabold text-stone-900 tabular-nums">
            {WORLD_COUNTRIES.length}
          </p>
          <p className="text-xs font-semibold text-stone-500 mt-1">Countries & Territories</p>
        </div>
        <div className="bg-white rounded-xl border border-stone-200 p-5">
          <p className="text-3xl font-extrabold text-stone-900 tabular-nums">
            {CURRENCY_LIST.length}
          </p>
          <p className="text-xs font-semibold text-stone-500 mt-1">Global Currencies</p>
        </div>
        <div className="bg-white rounded-xl border border-stone-200 p-5">
          <p className="text-3xl font-extrabold text-stone-900 tabular-nums">14</p>
          <p className="text-xs font-semibold text-stone-500 mt-1">Languages (LTR & RTL)</p>
        </div>
        <div className="bg-white rounded-xl border border-stone-200 p-5">
          <p className="text-3xl font-extrabold text-emerald-800 tabular-nums">100%</p>
          <p className="text-xs font-semibold text-stone-500 mt-1">Owner-Verified Controls</p>
        </div>
      </div>

      {/* Tools Grid: Currency + Land Area + Rental ROI */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* 24-Currency Converter */}
        <div className="bg-white rounded-xl border border-stone-200 p-6">
          <div className="flex items-center gap-2 mb-4">
            <RefreshCw className="w-5 h-5 text-emerald-800" />
            <h2 className="font-display text-xl font-bold text-stone-900">
              24-Currency Property Converter
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-stone-600 mb-1">
                Amount
              </label>
              <input
                type="number"
                min="0"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-stone-200 text-sm tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-stone-600 mb-1">
                From
              </label>
              <select
                value={fromCurr}
                onChange={(e) => setFromCurr(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-stone-200 text-sm bg-white"
              >
                {CURRENCY_LIST.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-stone-600 mb-1">
                To
              </label>
              <select
                value={toCurr}
                onChange={(e) => setToCurr(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-stone-200 text-sm bg-white"
              >
                {CURRENCY_LIST.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="p-4 rounded-lg bg-[#FAF9F6] border border-stone-200 flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => {
                setFromCurr(toCurr);
                setToCurr(fromCurr);
              }}
              className="px-3 py-1.5 rounded-md bg-white border border-stone-200 text-xs font-bold text-stone-700 hover:bg-stone-100 cursor-pointer"
            >
              Swap
            </button>
            <span className="text-xl font-extrabold text-emerald-900 tabular-nums">
              {CURRENCY_SYMBOLS[toCurr] || ''}
              {Math.round(converted).toLocaleString()} {toCurr}
            </span>
          </div>
        </div>

        {/* Land & Area Unit Converter */}
        <div className="bg-white rounded-xl border border-stone-200 p-6">
          <div className="flex items-center gap-2 mb-4">
            <Ruler className="w-5 h-5 text-emerald-800" />
            <h2 className="font-display text-xl font-bold text-stone-900">
              Global Area & Plot Unit Converter
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-stone-600 mb-1">
                Area Value
              </label>
              <input
                type="number"
                min="0"
                step="any"
                value={areaVal}
                onChange={(e) => setAreaVal(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-stone-200 text-sm tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-stone-600 mb-1">
                From Unit
              </label>
              <select
                value={fromUnit}
                onChange={(e) => setFromUnit(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-stone-200 text-sm bg-white"
              >
                {Object.entries(AREA_UNITS).map(([k, u]) => (
                  <option key={k} value={k}>
                    {u.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-stone-600 mb-1">
                To Unit
              </label>
              <select
                value={toUnit}
                onChange={(e) => setToUnit(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-stone-200 text-sm bg-white"
              >
                {Object.entries(AREA_UNITS).map(([k, u]) => (
                  <option key={k} value={k}>
                    {u.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="p-4 rounded-lg bg-[#FAF9F6] border border-stone-200 flex items-center justify-between gap-3">
            <span className="text-xs font-semibold text-stone-600">Converted Area</span>
            <span className="text-xl font-extrabold text-emerald-900 tabular-nums">
              {areaConverted.toLocaleString(undefined, { maximumFractionDigits: 2 })}{' '}
              {toUnit.toUpperCase()}
            </span>
          </div>
        </div>
      </div>

      {/* Rental Yield & ROI Calculator */}
      <div className="bg-white rounded-xl border border-stone-200 p-6 sm:p-8">
        <div className="flex items-center gap-2 mb-4">
          <TrendingUp className="w-5 h-5 text-emerald-800" />
          <h2 className="font-display text-2xl font-bold text-stone-900">
            Investment Rental Yield & ROI Calculator ({currency})
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-5">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-stone-600 mb-1">
              Purchase Price ({currency})
            </label>
            <input
              type="number"
              min="1"
              value={propValue}
              onChange={(e) => setPropValue(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-lg border border-stone-200 text-sm tabular-nums"
            />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-stone-600 mb-1">
              Expected Monthly Rent ({currency})
            </label>
            <input
              type="number"
              min="0"
              value={monthlyRent}
              onChange={(e) => setMonthlyRent(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-lg border border-stone-200 text-sm tabular-nums"
            />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-stone-600 mb-1">
              Annual Maintenance / Tax ({currency})
            </label>
            <input
              type="number"
              min="0"
              value={annualExpenses}
              onChange={(e) => setAnnualExpenses(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-lg border border-stone-200 text-sm tabular-nums"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="p-4 rounded-lg bg-[#FAF9F6] border border-stone-200">
            <p className="text-xs font-semibold text-stone-500">Gross Rental Yield</p>
            <p className="text-2xl font-extrabold text-stone-900 tabular-nums mt-1">
              {grossYield.toFixed(2)}% / yr
            </p>
          </div>
          <div className="p-4 rounded-lg bg-[#FAF9F6] border border-stone-200">
            <p className="text-xs font-semibold text-stone-500">Net Annual Yield (ROI)</p>
            <p className="text-2xl font-extrabold text-emerald-800 tabular-nums mt-1">
              {netYield.toFixed(2)}% / yr
            </p>
          </div>
          <div className="p-4 rounded-lg bg-[#FAF9F6] border border-stone-200">
            <p className="text-xs font-semibold text-stone-500">Net Annual Cash Flow</p>
            <p className="text-2xl font-extrabold text-stone-900 tabular-nums mt-1">
              {CURRENCY_SYMBOLS[currency] || ''}
              {Math.round(netAnnual).toLocaleString()}
            </p>
          </div>
        </div>
      </div>

      {/* Interactive Worldwide 195+ Countries Directory */}
      <div className="bg-white rounded-xl border border-stone-200 p-6 sm:p-8 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-emerald-800">
              Complete World Directory
            </p>
            <h2 className="font-display text-2xl font-bold text-stone-900">
              Browse Any of {WORLD_COUNTRIES.length} Countries Worldwide
            </h2>
          </div>
          <div className="relative w-full sm:w-72">
            <Search className="w-4 h-4 text-stone-400 absolute top-2.5 start-3 pointer-events-none" />
            <input
              type="text"
              value={countrySearch}
              onChange={(e) => setCountrySearch(e.target.value)}
              placeholder="Filter countries..."
              className="w-full ps-9 pe-3 py-2 rounded-lg border border-stone-200 text-sm focus:outline-none focus:border-emerald-800"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-2 max-h-80 overflow-y-auto pe-1">
          {matchedCountries.map((country) => (
            <button
              key={country}
              type="button"
              onClick={() => jumpToCountry(country)}
              className="text-start px-3 py-2 rounded-lg border border-stone-200 bg-[#FAF9F6] hover:bg-emerald-800 hover:text-white hover:border-emerald-800 text-xs font-semibold text-stone-800 truncate cursor-pointer transition-colors"
            >
              {country}
            </button>
          ))}
        </div>
      </div>

      {/* CTA */}
      <div className="bg-white rounded-xl border border-stone-200 p-6 sm:p-8 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <Globe2 className="w-6 h-6 text-emerald-800 shrink-0 mt-0.5" />
          <div>
            <h2 className="font-display text-xl font-bold text-stone-900">
              Ready to explore or publish worldwide?
            </h2>
            <p className="text-sm text-stone-600 mt-0.5">
              Browse international properties or publish your listing in under two minutes.
            </p>
          </div>
        </div>
        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => navigate('explore')}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg border border-stone-300 bg-white hover:bg-stone-50 text-sm font-bold text-stone-900 cursor-pointer"
          >
            <span>{t('navExplore')}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => navigate('post')}
            className="px-4 py-2.5 rounded-lg bg-emerald-800 hover:bg-emerald-900 text-white text-sm font-bold cursor-pointer"
          >
            {t('tabSell')}
          </button>
        </div>
      </div>
    </div>
  );
};
