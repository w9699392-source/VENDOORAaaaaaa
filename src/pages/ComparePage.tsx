import React from 'react';
import { ArrowRight, Check, Scale, Trash2, X } from 'lucide-react';
import { useApp } from '../contexts/AppContext';
import { resolveMediaUrl } from '../utils/media';

export const ComparePage: React.FC = () => {
  const { properties, compareIds, toggleCompare, clearCompare, navigate, formatPrice, t } = useApp();

  const items = compareIds
    .map((id) => properties.find((p) => p.id === id))
    .filter((p): p is NonNullable<typeof p> => Boolean(p));

  const allAmenities = Array.from(
    new Set(items.flatMap((item) => item.amenities || []))
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
      <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-emerald-800 mb-1">
            Side-by-Side Analysis
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-stone-900">
            Property Comparison Matrix
          </h1>
        </div>

        <div className="flex items-center gap-2.5">
          {items.length > 0 && (
            <button
              type="button"
              onClick={clearCompare}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-stone-200 bg-white hover:bg-rose-50 hover:text-rose-700 text-xs font-bold text-stone-700 cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Clear All</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => navigate('explore')}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-stone-900 hover:bg-stone-800 text-white text-xs font-bold cursor-pointer"
          >
            <span>Browse More Properties</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {items.length === 0 ? (
        <div className="bg-white rounded-xl border border-stone-200 p-12 text-center">
          <Scale className="w-10 h-10 text-emerald-800 mx-auto mb-3" />
          <h2 className="font-display text-2xl font-bold text-stone-900 mb-2">
            No Properties Selected for Comparison
          </h2>
          <p className="text-sm text-stone-600 max-w-md mx-auto mb-6">
            Tap &ldquo;Compare&rdquo; on up to 3 properties anywhere in the marketplace to inspect
            prices, sizes, locations, and amenities side-by-side.
          </p>
          <button
            type="button"
            onClick={() => navigate('explore')}
            className="px-5 py-2.5 rounded-lg bg-emerald-800 hover:bg-emerald-900 text-white text-sm font-bold cursor-pointer"
          >
            {t('navExplore')}
          </button>
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-stone-200 overflow-x-auto">
          <table className="w-full text-start border-collapse min-w-[680px]">
            <thead>
              <tr className="border-b border-stone-200 bg-[#FAF9F6]">
                <th className="p-4 text-xs font-bold uppercase tracking-wider text-stone-500 w-44 text-start">
                  Attribute
                </th>
                {items.map((item) => (
                  <th key={item.id} className="p-4 text-start align-top min-w-[220px]">
                    <div className="relative rounded-lg overflow-hidden aspect-[16/10] bg-stone-100 mb-3 border border-stone-200">
                      <img
                        src={resolveMediaUrl(item.images?.[0])}
                        alt={item.title}
                        className="w-full h-full object-cover"
                      />
                      <button
                        type="button"
                        onClick={() => toggleCompare(item.id)}
                        aria-label="Remove from comparison"
                        className="absolute top-2 end-2 w-7 h-7 rounded-md bg-black/75 text-white flex items-center justify-center cursor-pointer"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                    <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-800 mb-1">
                      {item.country}
                    </p>
                    <h3 className="text-sm font-bold text-stone-900 line-clamp-2 mb-2">
                      {item.title}
                    </h3>
                    <button
                      type="button"
                      onClick={() => navigate('property', item.id)}
                      className="text-xs font-bold text-emerald-800 hover:underline cursor-pointer"
                    >
                      {t('viewDetails')} →
                    </button>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100 text-sm">
              <tr>
                <td className="p-4 font-semibold text-stone-500">Converted Price</td>
                {items.map((item) => (
                  <td key={item.id} className="p-4 font-extrabold text-stone-900 tabular-nums">
                    {formatPrice(item.price, item.currency)}
                    {item.purpose === 'rent' ? ` ${t('perMonth')}` : ''}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="p-4 font-semibold text-stone-500">Original Listed Price</td>
                {items.map((item) => (
                  <td key={item.id} className="p-4 text-stone-700 tabular-nums">
                    {item.price.toLocaleString()} {item.currency}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="p-4 font-semibold text-stone-500">Purpose & Type</td>
                {items.map((item) => (
                  <td key={item.id} className="p-4 text-stone-800 font-medium">
                    {item.purpose === 'buy' ? t('forSaleTag') : t('forRentTag')} · {item.type}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="p-4 font-semibold text-stone-500">Location</td>
                {items.map((item) => (
                  <td key={item.id} className="p-4 text-stone-700">
                    {[item.area, item.city, item.country].filter(Boolean).join(', ')}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="p-4 font-semibold text-stone-500">Bedrooms / Baths</td>
                {items.map((item) => (
                  <td key={item.id} className="p-4 text-stone-800 tabular-nums">
                    {item.beds} {t('bedsLabel')} · {item.baths} {t('bathsLabel')}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="p-4 font-semibold text-stone-500">Area Size</td>
                {items.map((item) => (
                  <td key={item.id} className="p-4 text-stone-800 tabular-nums">
                    {item.size || '—'}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="p-4 font-semibold text-stone-500">Year Built / Furnished</td>
                {items.map((item) => (
                  <td key={item.id} className="p-4 text-stone-700 tabular-nums">
                    {item.yearBuilt || '—'} · {item.furnished ? 'Furnished' : 'Unfurnished'}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="p-4 font-semibold text-stone-500">Video Tour</td>
                {items.map((item) => (
                  <td key={item.id} className="p-4">
                    {item.hasVideoBadge || item.videoMediaKey || item.videoUrl ? (
                      <span className="inline-flex items-center gap-1 text-emerald-800 font-semibold">
                        <Check className="w-4 h-4" /> Available
                      </span>
                    ) : (
                      <span className="text-stone-400">—</span>
                    )}
                  </td>
                ))}
              </tr>
              {allAmenities.map((amenity) => (
                <tr key={amenity}>
                  <td className="p-4 text-xs font-semibold text-stone-500">{amenity}</td>
                  {items.map((item) => (
                    <td key={item.id} className="p-4">
                      {item.amenities?.includes(amenity) ? (
                        <Check className="w-4 h-4 text-emerald-800" />
                      ) : (
                        <span className="text-stone-300">—</span>
                      )}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};
