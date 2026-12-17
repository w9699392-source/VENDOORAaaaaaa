import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  BedDouble,
  Bath,
  Calculator,
  CheckCircle2,
  Copy,
  Edit3,
  Heart,
  MapPin,
  Maximize2,
  MessageCircle,
  Phone,
  ShieldCheck,
  Trash2,
  Mail,
  Scale,
  Printer,
  Compass,
  ExternalLink,
  TrendingUp,
} from 'lucide-react';
import { useApp } from '../contexts/AppContext';
import { FX_TO_USD } from '../utils/worldData';
import { getVideoUrlFromIndexedDB, resolveMediaUrl } from '../utils/media';

interface PropertyDetailPageProps {
  propertyId: string;
}

export const PropertyDetailPage: React.FC<PropertyDetailPageProps> = ({ propertyId }) => {
  const {
    properties,
    user,
    currency,
    favorites,
    toggleFavorite,
    deleteProperty,
    sendInquiry,
    navigate,
    formatPrice,
    showToast,
    compareIds,
    toggleCompare,
    recordPropertyView,
    t,
  } = useApp();

  const property = properties.find((p) => p.id === propertyId);

  const [activeImgIdx, setActiveImgIdx] = useState(0);
  const [localVideoUrl, setLocalVideoUrl] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);

  // Inquiry form state
  const [senderName, setSenderName] = useState(user?.name || '');
  const [senderContact, setSenderContact] = useState(user?.phone || user?.email || '');
  const [inquiryType, setInquiryType] = useState<'Viewing' | 'Offer' | 'Question'>('Viewing');
  const [visitDate, setVisitDate] = useState('');
  const [message, setMessage] = useState('');
  const [sendingInq, setSendingInq] = useState(false);

  // Financial calculator state (Mortgage + Rental Yield ROI + Closing Costs tabs)
  const [calcTab, setCalcTab] = useState<'mortgage' | 'roi' | 'closing'>('mortgage');
  const [downPct, setDownPct] = useState(20);
  const [ratePct, setRatePct] = useState(5.5);
  const [years, setYears] = useState(20);
  const [expectedAnnualYieldPct, setExpectedAnnualYieldPct] = useState(6.5);
  const [expensePct, setExpensePct] = useState(15);
  const [stampDutyPct, setStampDutyPct] = useState(4);
  const [legalFeePct, setLegalFeePct] = useState(2);

  useEffect(() => {
    setActiveImgIdx(0);
    setConfirmDelete(false);
    if (propertyId) {
      recordPropertyView(propertyId);
    }
  }, [propertyId, recordPropertyView]);

  useEffect(() => {
    let revokedUrl: string | null = null;
    if (property?.videoMediaKey) {
      void getVideoUrlFromIndexedDB(property.videoMediaKey).then((url) => {
        revokedUrl = url;
        setLocalVideoUrl(url);
      });
    } else {
      setLocalVideoUrl(null);
    }
    return () => {
      if (revokedUrl) URL.revokeObjectURL(revokedUrl);
    };
  }, [property?.videoMediaKey]);

  if (!property) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center">
        <h1 className="font-display text-2xl font-bold text-stone-900 mb-2">
          Property Not Found
        </h1>
        <p className="text-sm text-stone-600 mb-6">
          This listing may have been removed by its owner or the link is incorrect.
        </p>
        <button
          type="button"
          onClick={() => navigate('explore')}
          className="px-5 py-2.5 rounded-lg bg-stone-900 text-white text-sm font-bold cursor-pointer"
        >
          Back to Explore
        </button>
      </div>
    );
  }

  // STRICT OWNERSHIP CHECK: Only true when the signed-in user actually created this property
  const isOwner = Boolean(
    user && !property.isCatalogListing && property.ownerId === user.id
  );

  const images = (property.images?.length ? property.images : ['/images/hero.jpg']).map((img) =>
    resolveMediaUrl(img)
  );
  const mainImg = images[activeImgIdx] || images[0];
  const isFav = favorites.has(property.id);
  const waPhone = (property.ownerPhone || '').replace(/[^\d]/g, '');

  // Calculate monthly mortgage estimate in selected currency
  const priceInSelectedCurr =
    (property.price * (FX_TO_USD[property.currency] || 1)) / (FX_TO_USD[currency] || 1);
  const loanAmount = priceInSelectedCurr * (1 - downPct / 100);
  const monthlyRate = ratePct / 100 / 12;
  const totalPayments = years * 12;
  const monthlyEst =
    monthlyRate > 0
      ? (loanAmount * (monthlyRate * Math.pow(1 + monthlyRate, totalPayments))) /
        (Math.pow(1 + monthlyRate, totalPayments) - 1)
      : loanAmount / Math.max(1, totalPayments);

  const handleCopySummary = async () => {
    const shareText = `${property.title} — ${formatPrice(property.price, property.currency)} (${property.city}, ${property.country})\n${window.location.href}`;
    try {
      await navigator.clipboard.writeText(shareText);
      showToast(t('toastCopied'));
    } catch {
      showToast(t('toastCopied'));
    }
  };

  const handleDelete = async () => {
    if (!isOwner) return;
    if (!confirmDelete) {
      setConfirmDelete(true);
      return;
    }
    setDeleting(true);
    try {
      await deleteProperty(property.id);
      showToast(t('toastDeleted'));
      navigate('account');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Unable to delete listing.');
      setDeleting(false);
    }
  };

  const handleSendInquiry = async (e: React.FormEvent) => {
    e.preventDefault();
    setSendingInq(true);
    try {
      const prefix = `[${inquiryType}${visitDate ? ` · Preferred Date: ${visitDate}` : ''}] `;
      await sendInquiry({
        propertyId: property.id,
        senderName: senderName.trim(),
        senderContact: senderContact.trim(),
        message: `${prefix}${message.trim()}`,
      });
      setMessage('');
      setVisitDate('');
      showToast(t('toastInquirySent'));
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to send inquiry.');
    } finally {
      setSendingInq(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Top Breadcrumb Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6 no-print">
        <button
          type="button"
          onClick={() => navigate('explore')}
          className="inline-flex items-center gap-2 text-sm font-semibold text-stone-700 hover:text-stone-900 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>{t('navExplore')}</span>
        </button>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => toggleCompare(property.id)}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-semibold cursor-pointer ${
              compareIds.includes(property.id)
                ? 'bg-emerald-800 text-white border-emerald-800'
                : 'bg-white text-stone-700 border-stone-200 hover:bg-stone-50'
            }`}
          >
            <Scale className="w-3.5 h-3.5" />
            <span>{compareIds.includes(property.id) ? 'Comparing' : t('compareBtn')}</span>
          </button>

          <button
            type="button"
            onClick={() => void toggleFavorite(property.id)}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-semibold cursor-pointer ${
              isFav
                ? 'bg-rose-600 text-white border-rose-600'
                : 'bg-white text-stone-700 border-stone-200 hover:bg-stone-50'
            }`}
          >
            <Heart className={`w-3.5 h-3.5 ${isFav ? 'fill-current' : ''}`} />
            <span>{isFav ? 'Saved' : 'Save'}</span>
          </button>

          <button
            type="button"
            onClick={() => void handleCopySummary()}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-stone-200 bg-white hover:bg-stone-50 text-xs font-semibold text-stone-700 cursor-pointer"
          >
            <Copy className="w-3.5 h-3.5" />
            <span>{t('btnShare')}</span>
          </button>

          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-stone-200 bg-white hover:bg-stone-50 text-xs font-semibold text-stone-700 cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>{t('btnPrint')}</span>
          </button>
        </div>
      </div>

      {/* Main Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column: Media, Specs, Description, Mortgage Calculator */}
        <div className="lg:col-span-8 space-y-6">
          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-emerald-800 mb-2">
              {property.purpose === 'buy' ? t('forSaleTag') : t('forRentTag')} · {property.type} ·{' '}
              {property.country}
            </div>
            <h1 className="font-display text-2xl sm:text-4xl font-bold text-stone-900 mb-2">
              {property.title}
            </h1>
            <p className="inline-flex items-center gap-1.5 text-sm text-stone-600">
              <MapPin className="w-4 h-4 text-emerald-800 shrink-0" />
              <span>{[property.area, property.city, property.country].filter(Boolean).join(', ')}</span>
            </p>
          </div>

          {/* Primary Image Gallery */}
          <div className="space-y-3">
            <div className="aspect-[16/10] rounded-xl overflow-hidden bg-stone-100 border border-stone-200">
              <img
                src={mainImg}
                alt={property.title}
                className="w-full h-full object-cover"
              />
            </div>
            {images.length > 1 && (
              <div className="flex flex-wrap gap-2">
                {images.map((src, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setActiveImgIdx(idx)}
                    className={`w-20 h-16 rounded-lg overflow-hidden border-2 cursor-pointer ${
                      idx === activeImgIdx ? 'border-emerald-800' : 'border-stone-200 opacity-75 hover:opacity-100'
                    }`}
                  >
                    <img src={src} alt={`View ${idx + 1}`} className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Video Tour Section (if present) */}
          {(localVideoUrl || property.videoUrl) && (
            <div className="bg-white rounded-xl border border-stone-200 p-5">
              <h2 className="font-display text-lg font-bold text-stone-900 mb-3">
                {t('videoTourTag')}
              </h2>
              {localVideoUrl ? (
                <video
                  src={localVideoUrl}
                  controls
                  className="w-full rounded-lg border border-stone-200 max-h-80 bg-black"
                />
              ) : (
                <a
                  href={property.videoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-stone-900 text-white text-sm font-semibold"
                >
                  Open External Video Tour →
                </a>
              )}
            </div>
          )}

          {/* Key Specs Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="p-4 rounded-xl bg-white border border-stone-200">
              <div className="flex items-center gap-2 text-xs text-stone-500 mb-1">
                <BedDouble className="w-4 h-4 text-emerald-800" />
                <span>{t('lblBeds')}</span>
              </div>
              <p className="text-lg font-bold text-stone-900 tabular-nums">
                {property.beds > 0 ? property.beds : '—'}
              </p>
            </div>
            <div className="p-4 rounded-xl bg-white border border-stone-200">
              <div className="flex items-center gap-2 text-xs text-stone-500 mb-1">
                <Bath className="w-4 h-4 text-emerald-800" />
                <span>{t('lblBaths')}</span>
              </div>
              <p className="text-lg font-bold text-stone-900 tabular-nums">
                {property.baths > 0 ? property.baths : '—'}
              </p>
            </div>
            <div className="p-4 rounded-xl bg-white border border-stone-200">
              <div className="flex items-center gap-2 text-xs text-stone-500 mb-1">
                <Maximize2 className="w-4 h-4 text-emerald-800" />
                <span>Area Size</span>
              </div>
              <p className="text-lg font-bold text-stone-900 tabular-nums">
                {property.size || '—'}
              </p>
            </div>
            <div className="p-4 rounded-xl bg-white border border-stone-200">
              <div className="text-xs text-stone-500 mb-1">Year / Condition</div>
              <p className="text-lg font-bold text-stone-900 tabular-nums">
                {property.yearBuilt ? property.yearBuilt : property.furnished ? 'Furnished' : 'Standard'}
              </p>
            </div>
          </div>

          {/* Description */}
          <div className="bg-white rounded-xl border border-stone-200 p-6 space-y-4">
            <h2 className="font-display text-xl font-bold text-stone-900">{t('lblDesc')}</h2>
            <p className="text-sm sm:text-base text-stone-700 leading-relaxed whitespace-pre-line">
              {property.desc || 'No additional description provided by the property owner.'}
            </p>

            {property.amenities && property.amenities.length > 0 && (
              <div className="pt-4 border-t border-stone-100">
                <h3 className="text-xs font-bold uppercase tracking-wider text-stone-500 mb-3">
                  Amenities & Features
                </h3>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                  {property.amenities.map((a) => (
                    <div key={a} className="inline-flex items-center gap-2 text-xs font-semibold text-stone-700">
                      <CheckCircle2 className="w-4 h-4 text-emerald-800 shrink-0" />
                      <span>{a}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Neighborhood & Location Highlights */}
          <div className="bg-white rounded-xl border border-stone-200 p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Compass className="w-5 h-5 text-emerald-800" />
                <h2 className="font-display text-xl font-bold text-stone-900">
                  {t('neighborhoodTitle')}
                </h2>
              </div>
              <a
                href={`https://www.openstreetmap.org/search?query=${encodeURIComponent(
                  [property.area, property.city, property.country].filter(Boolean).join(', ')
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="no-print inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-stone-200 bg-[#FAF9F6] hover:bg-stone-100 text-xs font-bold text-stone-800"
              >
                <span>{t('openMapBtn')}</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <div className="p-3.5 rounded-lg bg-[#FAF9F6] border border-stone-200">
                <p className="font-bold text-stone-900 mb-0.5">District & City</p>
                <p className="text-stone-600">
                  {[property.area, property.city].filter(Boolean).join(' · ') || property.city}
                </p>
              </div>
              <div className="p-3.5 rounded-lg bg-[#FAF9F6] border border-stone-200">
                <p className="font-bold text-stone-900 mb-0.5">Market Classification</p>
                <p className="text-stone-600">
                  {property.type} · {property.country}
                </p>
              </div>
              <div className="p-3.5 rounded-lg bg-[#FAF9F6] border border-stone-200">
                <p className="font-bold text-stone-900 mb-0.5">Listing Currency</p>
                <p className="text-stone-600 tabular-nums">
                  {property.currency} (Live FX to {currency})
                </p>
              </div>
            </div>
          </div>

          {/* Ownership, Mortgage & Rental Yield Estimator (shown for properties for sale) */}
          {property.purpose === 'buy' && (
            <div className="bg-white rounded-xl border border-stone-200 p-6 no-print">
              <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                <div className="flex items-center gap-2">
                  {calcTab === 'mortgage' ? (
                    <Calculator className="w-5 h-5 text-emerald-800" />
                  ) : (
                    <TrendingUp className="w-5 h-5 text-emerald-800" />
                  )}
                  <h2 className="font-display text-xl font-bold text-stone-900">
                    {calcTab === 'mortgage'
                      ? t('tabMortgage')
                      : calcTab === 'roi'
                        ? t('tabYield')
                        : t('tabClosing')}{' '}
                    ({currency})
                  </h2>
                </div>

                <div className="flex flex-wrap items-center gap-1 bg-stone-100 rounded-lg p-1">
                  <button
                    type="button"
                    onClick={() => setCalcTab('mortgage')}
                    className={`px-3 py-1 rounded-md text-xs font-bold cursor-pointer ${
                      calcTab === 'mortgage'
                        ? 'bg-stone-900 text-white'
                        : 'text-stone-700 hover:bg-stone-200'
                    }`}
                  >
                    {t('tabMortgage')}
                  </button>
                  <button
                    type="button"
                    onClick={() => setCalcTab('roi')}
                    className={`px-3 py-1 rounded-md text-xs font-bold cursor-pointer ${
                      calcTab === 'roi'
                        ? 'bg-stone-900 text-white'
                        : 'text-stone-700 hover:bg-stone-200'
                    }`}
                  >
                    {t('tabYield')}
                  </button>
                  <button
                    type="button"
                    onClick={() => setCalcTab('closing')}
                    className={`px-3 py-1 rounded-md text-xs font-bold cursor-pointer ${
                      calcTab === 'closing'
                        ? 'bg-stone-900 text-white'
                        : 'text-stone-700 hover:bg-stone-200'
                    }`}
                  >
                    {t('tabClosing')}
                  </button>
                </div>
              </div>

              {calcTab === 'mortgage' ? (
                <>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-4">
                    <div>
                      <label className="block text-xs font-semibold text-stone-600 mb-1">
                        Down Payment ({downPct}%)
                      </label>
                      <input
                        type="range"
                        min="5"
                        max="80"
                        step="5"
                        value={downPct}
                        onChange={(e) => setDownPct(Number(e.target.value))}
                        className="w-full accent-emerald-800"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-stone-600 mb-1">
                        Annual Interest ({ratePct}%)
                      </label>
                      <input
                        type="range"
                        min="1"
                        max="18"
                        step="0.5"
                        value={ratePct}
                        onChange={(e) => setRatePct(Number(e.target.value))}
                        className="w-full accent-emerald-800"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-stone-600 mb-1">
                        Loan Term ({years} yrs)
                      </label>
                      <input
                        type="range"
                        min="5"
                        max="30"
                        step="5"
                        value={years}
                        onChange={(e) => setYears(Number(e.target.value))}
                        className="w-full accent-emerald-800"
                      />
                    </div>
                  </div>
                  <div className="p-4 rounded-lg bg-[#FAF9F6] border border-stone-200 flex flex-wrap items-center justify-between gap-3">
                    <span className="text-xs font-semibold text-stone-600">
                      Estimated Monthly Payment
                    </span>
                    <span className="text-2xl font-extrabold text-emerald-900 tabular-nums">
                      {formatPrice(monthlyEst, currency)} /mo
                    </span>
                  </div>
                </>
              ) : calcTab === 'roi' ? (
                (() => {
                  const grossAnnual = priceInSelectedCurr * (expectedAnnualYieldPct / 100);
                  const netAnnual = grossAnnual * (1 - expensePct / 100);
                  const netMonthly = netAnnual / 12;
                  const netYieldPct = priceInSelectedCurr > 0 ? (netAnnual / priceInSelectedCurr) * 100 : 0;
                  return (
                    <>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
                        <div>
                          <label className="block text-xs font-semibold text-stone-600 mb-1">
                            Expected Gross Rental Yield ({expectedAnnualYieldPct}% /yr)
                          </label>
                          <input
                            type="range"
                            min="2"
                            max="14"
                            step="0.5"
                            value={expectedAnnualYieldPct}
                            onChange={(e) => setExpectedAnnualYieldPct(Number(e.target.value))}
                            className="w-full accent-emerald-800"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-stone-600 mb-1">
                            Maintenance & Tax Reserve ({expensePct}%)
                          </label>
                          <input
                            type="range"
                            min="5"
                            max="40"
                            step="5"
                            value={expensePct}
                            onChange={(e) => setExpensePct(Number(e.target.value))}
                            className="w-full accent-emerald-800"
                          />
                        </div>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <div className="p-3.5 rounded-lg bg-[#FAF9F6] border border-stone-200">
                          <span className="block text-[11px] font-semibold text-stone-500">
                            Est. Net Monthly Income
                          </span>
                          <span className="text-lg font-extrabold text-emerald-900 tabular-nums">
                            {formatPrice(netMonthly, currency)} /mo
                          </span>
                        </div>
                        <div className="p-3.5 rounded-lg bg-[#FAF9F6] border border-stone-200">
                          <span className="block text-[11px] font-semibold text-stone-500">
                            Net Annual Cash Flow
                          </span>
                          <span className="text-lg font-extrabold text-stone-900 tabular-nums">
                            {formatPrice(netAnnual, currency)} /yr
                          </span>
                        </div>
                        <div className="p-3.5 rounded-lg bg-[#FAF9F6] border border-stone-200">
                          <span className="block text-[11px] font-semibold text-stone-500">
                            Net Annual ROI
                          </span>
                          <span className="text-lg font-extrabold text-emerald-800 tabular-nums">
                            {netYieldPct.toFixed(2)}%
                          </span>
                        </div>
                      </div>
                    </>
                  );
                })()
              ) : (
                (() => {
                  const dutyCost = priceInSelectedCurr * (stampDutyPct / 100);
                  const legalCost = priceInSelectedCurr * (legalFeePct / 100);
                  const allInTotal = priceInSelectedCurr + dutyCost + legalCost;
                  return (
                    <>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
                        <div>
                          <label className="block text-xs font-semibold text-stone-600 mb-1">
                            Transfer Tax / Stamp Duty ({stampDutyPct}%)
                          </label>
                          <input
                            type="range"
                            min="0"
                            max="15"
                            step="0.5"
                            value={stampDutyPct}
                            onChange={(e) => setStampDutyPct(Number(e.target.value))}
                            className="w-full accent-emerald-800"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-stone-600 mb-1">
                            Legal, Notary & Agent Fees ({legalFeePct}%)
                          </label>
                          <input
                            type="range"
                            min="0"
                            max="8"
                            step="0.5"
                            value={legalFeePct}
                            onChange={(e) => setLegalFeePct(Number(e.target.value))}
                            className="w-full accent-emerald-800"
                          />
                        </div>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <div className="p-3.5 rounded-lg bg-[#FAF9F6] border border-stone-200">
                          <span className="block text-[11px] font-semibold text-stone-500">
                            Stamp Duty Tax
                          </span>
                          <span className="text-lg font-extrabold text-stone-900 tabular-nums">
                            {formatPrice(dutyCost, currency)}
                          </span>
                        </div>
                        <div className="p-3.5 rounded-lg bg-[#FAF9F6] border border-stone-200">
                          <span className="block text-[11px] font-semibold text-stone-500">
                            Legal & Closing Fees
                          </span>
                          <span className="text-lg font-extrabold text-stone-900 tabular-nums">
                            {formatPrice(legalCost, currency)}
                          </span>
                        </div>
                        <div className="p-3.5 rounded-lg bg-[#FAF9F6] border border-stone-200">
                          <span className="block text-[11px] font-semibold text-stone-500">
                            Total Acquisition Cost
                          </span>
                          <span className="text-lg font-extrabold text-emerald-900 tabular-nums">
                            {formatPrice(allInTotal, currency)}
                          </span>
                        </div>
                      </div>
                    </>
                  );
                })()
              )}
            </div>
          )}
        </div>

        {/* Right Sticky Column: Price, Owner Contact, Inquiry Form, and STRICT OWNER-ONLY Management */}
        <div className="lg:col-span-4 space-y-5">
          <div className="sticky top-28 space-y-5">
            {/* Price & Contact Card */}
            <div className="bg-white rounded-xl border border-stone-200 p-6 space-y-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-stone-500 mb-1">
                  {property.purpose === 'buy' ? t('forSaleTag') : t('forRentTag')}
                </p>
                <div className="text-3xl font-extrabold text-stone-900 tabular-nums">
                  {formatPrice(property.price, property.currency)}
                  {property.purpose === 'rent' && (
                    <span className="text-sm font-semibold text-stone-500 ms-1">
                      {t('perMonth')}
                    </span>
                  )}
                </div>
                {property.currency !== currency && (
                  <p className="text-xs text-stone-500 mt-1 tabular-nums">
                    Listed price: {property.price.toLocaleString()} {property.currency}
                  </p>
                )}
                {(() => {
                  const sqMatch = property.size?.match(/([\d,]+)\s*sq\s*ft/i);
                  const sqFt = sqMatch ? Number(sqMatch[1].replace(/,/g, '')) : 0;
                  if (sqFt > 0) {
                    const perSqFt = property.price / sqFt;
                    return (
                      <p className="text-xs font-semibold text-emerald-800 mt-1 tabular-nums">
                        ≈ {formatPrice(perSqFt, property.currency)} / sq ft
                      </p>
                    );
                  }
                  return null;
                })()}
              </div>

              <div className="pt-4 border-t border-stone-100 space-y-2">
                <p className="text-xs font-bold uppercase tracking-wider text-stone-400">
                  {t('listedBy')}
                </p>
                <p className="text-base font-bold text-stone-900">{property.ownerName}</p>
                {property.ownerPhone && (
                  <p className="inline-flex items-center gap-2 text-sm text-stone-700 w-full">
                    <Phone className="w-4 h-4 text-emerald-800 shrink-0" />
                    <span className="tabular-nums">{property.ownerPhone}</span>
                  </p>
                )}
                {property.ownerEmail && (
                  <p className="inline-flex items-center gap-2 text-sm text-stone-700 w-full truncate">
                    <Mail className="w-4 h-4 text-emerald-800 shrink-0" />
                    <span className="truncate">{property.ownerEmail}</span>
                  </p>
                )}
              </div>

              {waPhone && (
                <a
                  href={`https://wa.me/${waPhone}?text=${encodeURIComponent(
                    `Hello ${property.ownerName}, I am interested in "${property.title}" on VENDOORA.`
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-2.5 px-4 rounded-lg bg-emerald-800 hover:bg-emerald-900 text-white text-sm font-bold flex items-center justify-center gap-2 transition-colors"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>{t('whatsappBtn')}</span>
                </a>
              )}
            </div>

            {/* STRICT OWNER-ONLY CONTROLS: Never rendered for visitors or non-owners! */}
            {isOwner && (
              <div className="bg-emerald-50/70 rounded-xl border border-emerald-200 p-5 space-y-3">
                <div className="flex items-start gap-2">
                  <ShieldCheck className="w-4 h-4 text-emerald-800 shrink-0 mt-0.5" />
                  <p className="text-xs font-semibold text-emerald-950 leading-relaxed">
                    {t('ownerOnlyNotice')}
                  </p>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => navigate('post', property.id)}
                    className="inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg bg-white border border-stone-300 hover:bg-stone-50 text-stone-900 text-xs font-bold cursor-pointer"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    <span>{t('btnEdit')}</span>
                  </button>
                  <button
                    type="button"
                    disabled={deleting}
                    onClick={() => void handleDelete()}
                    className={`inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg text-xs font-bold cursor-pointer transition-colors ${
                      confirmDelete
                        ? 'bg-rose-600 text-white hover:bg-rose-700'
                        : 'bg-white border border-rose-200 text-rose-700 hover:bg-rose-50'
                    }`}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>
                      {deleting
                        ? 'Deleting...'
                        : confirmDelete
                          ? t('confirmDeletePrompt')
                          : t('btnDelete')}
                    </span>
                  </button>
                </div>
              </div>
            )}

            {/* Direct Inquiry Form */}
            <form
              onSubmit={handleSendInquiry}
              className="bg-white rounded-xl border border-stone-200 p-6 space-y-3 no-print"
            >
              <h2 className="font-display text-lg font-bold text-stone-900">
                {t('sendInquiry')}
              </h2>
              <div className="grid grid-cols-3 gap-1.5">
                {(['Viewing', 'Offer', 'Question'] as const).map((kind) => (
                  <button
                    key={kind}
                    type="button"
                    onClick={() => setInquiryType(kind)}
                    className={`py-1.5 rounded-md text-xs font-bold border cursor-pointer ${
                      inquiryType === kind
                        ? 'bg-stone-900 text-white border-stone-900'
                        : 'bg-[#FAF9F6] text-stone-700 border-stone-200'
                    }`}
                  >
                    {kind}
                  </button>
                ))}
              </div>
              {inquiryType === 'Viewing' && (
                <div>
                  <label className="block text-[11px] font-semibold text-stone-500 mb-1">
                    Preferred Visit Date (Optional)
                  </label>
                  <input
                    type="date"
                    value={visitDate}
                    onChange={(e) => setVisitDate(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-stone-200 text-xs focus:outline-none focus:border-emerald-800"
                  />
                </div>
              )}
              <input
                type="text"
                required
                value={senderName}
                onChange={(e) => setSenderName(e.target.value)}
                placeholder={t('yourNamePlaceholder')}
                className="w-full px-3.5 py-2.5 rounded-lg border border-stone-200 text-sm focus:outline-none focus:border-emerald-800"
              />
              <input
                type="text"
                required
                value={senderContact}
                onChange={(e) => setSenderContact(e.target.value)}
                placeholder={t('yourContactPlaceholder')}
                className="w-full px-3.5 py-2.5 rounded-lg border border-stone-200 text-sm focus:outline-none focus:border-emerald-800"
              />
              <textarea
                rows={3}
                required
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder={t('inquiryPlaceholder')}
                className="w-full px-3.5 py-2.5 rounded-lg border border-stone-200 text-sm focus:outline-none focus:border-emerald-800"
              />
              <button
                type="submit"
                disabled={sendingInq}
                className="w-full py-2.5 rounded-lg bg-stone-900 hover:bg-stone-800 disabled:opacity-60 text-white text-sm font-bold cursor-pointer"
              >
                {sendingInq ? 'Sending...' : t('btnSendMsg')}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};
