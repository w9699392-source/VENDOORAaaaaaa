import React, { useState } from 'react';
import { Heart, ArrowRight, Video, Scale } from 'lucide-react';
import type { PropertyListing } from '../types';
import { useApp } from '../contexts/AppContext';
import { resolveMediaUrl } from '../utils/media';

interface PropertyCardProps {
  property: PropertyListing;
}

export const PropertyCard: React.FC<PropertyCardProps> = ({ property }) => {
  const { favorites, toggleFavorite, compareIds, toggleCompare, navigate, formatPrice, t } = useApp();
  const [imgError, setImgError] = useState(false);

  const isFav = favorites.has(property.id);
  const isCompared = compareIds.includes(property.id);
  const coverImg = resolveMediaUrl(!imgError && property.images?.[0] ? property.images[0] : '/images/hero.jpg');

  const typeKeyMap: Record<string, string> = {
    House: 'typeHouse',
    Apartment: 'typeApartment',
    Plot: 'typePlot',
    Commercial: 'typeCommercial',
    Room: 'typeRoom',
    Penthouse: 'typePenthouse',
  };

  const metaParts = [
    property.beds > 0 ? `${property.beds} ${t('bedsLabel')}` : null,
    property.size || null,
    t(typeKeyMap[property.type] || property.type),
  ].filter(Boolean);

  return (
    <article
      onClick={() => navigate('property', property.id)}
      className="group bg-white rounded-xl border border-stone-200 overflow-hidden hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200 flex flex-col cursor-pointer"
    >
      <div className="relative aspect-[16/10] bg-stone-100 overflow-hidden">
        <img
          src={coverImg}
          alt={property.title}
          onError={() => setImgError(true)}
          className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
        />
        <span className="absolute top-3 start-3 px-2.5 py-1 rounded-sm text-[11px] font-bold uppercase tracking-wider bg-stone-900/85 text-white">
          {property.purpose === 'buy' ? t('forSaleTag') : t('forRentTag')}
        </span>

        {(property.hasVideoBadge || property.videoMediaKey || property.videoUrl) && (
          <span className="absolute bottom-3 start-3 inline-flex items-center gap-1 px-2 py-1 rounded-sm text-[11px] font-semibold bg-black/75 text-white">
            <Video className="w-3 h-3" />
            <span>{t('videoTourTag')}</span>
          </span>
        )}

        <div className="absolute top-3 end-3 flex items-center gap-1.5">
          <button
            type="button"
            aria-label={isCompared ? 'Remove from comparison' : 'Add to comparison'}
            onClick={(e) => {
              e.stopPropagation();
              toggleCompare(property.id);
            }}
            className={`px-2 h-8 rounded-lg flex items-center gap-1 text-[11px] font-bold border transition-colors cursor-pointer ${
              isCompared
                ? 'bg-emerald-800 text-white border-emerald-800'
                : 'bg-white/95 text-stone-700 border-stone-200 hover:bg-white'
            }`}
          >
            <Scale className="w-3.5 h-3.5" />
            <span>{isCompared ? 'Added' : t('compareBtn')}</span>
          </button>

          <button
            type="button"
            aria-label={isFav ? 'Remove from favorites' : 'Save property'}
            onClick={(e) => {
              e.stopPropagation();
              void toggleFavorite(property.id);
            }}
            className={`w-8 h-8 rounded-lg flex items-center justify-center border transition-colors cursor-pointer ${
              isFav
                ? 'bg-rose-600 text-white border-rose-600'
                : 'bg-white/95 text-stone-700 border-stone-200 hover:bg-white'
            }`}
          >
            <Heart className={`w-4 h-4 ${isFav ? 'fill-current' : ''}`} />
          </button>
        </div>
      </div>

      <div className="p-4 sm:p-5 flex-1 flex flex-col">
        <div className="flex items-baseline justify-between gap-2 mb-1.5">
          <div className="text-xl font-extrabold text-stone-900 tabular-nums">
            {formatPrice(property.price, property.currency)}
            {property.purpose === 'rent' && (
              <span className="text-xs font-semibold text-stone-500 ms-1">{t('perMonth')}</span>
            )}
          </div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-800 truncate">
            {property.country}
          </span>
        </div>

        <h3 className="text-base font-bold text-stone-900 line-clamp-1 mb-1">{property.title}</h3>
        <p className="text-xs text-stone-500 mb-3 truncate">
          {[property.area, property.city].filter(Boolean).join(', ')}
        </p>

        <div className="mt-auto pt-3 border-t border-stone-100 flex items-center justify-between gap-2 text-xs text-stone-600">
          <span className="truncate tabular-nums">{metaParts.join(' · ')}</span>
          <span className="inline-flex items-center gap-1 text-emerald-800 font-bold shrink-0">
            <span>{t('viewDetails')}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </span>
        </div>
      </div>
    </article>
  );
};
