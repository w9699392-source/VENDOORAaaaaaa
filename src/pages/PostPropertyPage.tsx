import React, { useEffect, useState } from 'react';
import { ImagePlus, Trash2, Video } from 'lucide-react';
import { useApp } from '../contexts/AppContext';
import { AMENITY_OPTIONS, CURRENCY_LIST, WORLD_COUNTRIES } from '../utils/worldData';
import { compressImageFile, saveVideoToIndexedDB } from '../utils/media';
import { AuthGateCard } from '../components/AuthGateCard';
import type { PropertyPurpose, PropertyType } from '../types';

interface PostPropertyPageProps {
  editPropertyId?: string | null;
}

export const PostPropertyPage: React.FC<PostPropertyPageProps> = ({ editPropertyId }) => {
  const {
    user,
    authLoading,
    properties,
    createProperty,
    updateProperty,
    navigate,
    showToast,
    t,
  } = useApp();

  const existing = editPropertyId ? properties.find((p) => p.id === editPropertyId) : undefined;
  const isAuthorizedEdit = Boolean(
    existing && user && !existing.isCatalogListing && existing.ownerId === user.id
  );

  const [purpose, setPurpose] = useState<PropertyPurpose>(existing?.purpose || 'buy');
  const [type, setType] = useState<PropertyType>(existing?.type || 'House');
  const [title, setTitle] = useState(existing?.title || '');
  const [country, setCountry] = useState(existing?.country || user?.country || '');
  const [city, setCity] = useState(existing?.city || '');
  const [area, setArea] = useState(existing?.area || '');
  const [price, setPrice] = useState(existing?.price ? String(existing.price) : '');
  const [currency, setCurrency] = useState(existing?.currency || 'USD');
  const [beds, setBeds] = useState(existing?.beds ? String(existing.beds) : '');
  const [baths, setBaths] = useState(existing?.baths ? String(existing.baths) : '');
  const [size, setSize] = useState(existing?.size || '');
  const [yearBuilt, setYearBuilt] = useState(existing?.yearBuilt ? String(existing.yearBuilt) : '');
  const [furnished, setFurnished] = useState(Boolean(existing?.furnished));
  const [desc, setDesc] = useState(existing?.desc || '');
  const [amenities, setAmenities] = useState<string[]>(existing?.amenities || []);
  const [images, setImages] = useState<string[]>(existing?.images || []);
  const [videoMediaKey, setVideoMediaKey] = useState<string | undefined>(existing?.videoMediaKey);
  const [videoUrl, setVideoUrl] = useState(existing?.videoUrl || '');
  const [videoStatus, setVideoStatus] = useState('');
  const [ownerName, setOwnerName] = useState(existing?.ownerName || user?.name || '');
  const [ownerPhone, setOwnerPhone] = useState(existing?.ownerPhone || user?.phone || '');
  const [ownerEmail, setOwnerEmail] = useState(existing?.ownerEmail || user?.email || '');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (user && !existing) {
      if (!ownerName) setOwnerName(user.name);
      if (!ownerPhone) setOwnerPhone(user.phone);
      if (!ownerEmail) setOwnerEmail(user.email);
      if (!country) setCountry(user.country);
    }
  }, [user, existing, ownerName, ownerPhone, ownerEmail, country]);

  if (authLoading) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center text-sm text-stone-500">
        Loading account session...
      </div>
    );
  }

  if (!user) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12">
        <AuthGateCard
          title={t('sellModalTitle')}
          subtitle="Create a free account or sign in first so your published listing stays permanently tied to your ownership."
        />
      </div>
    );
  }

  if (editPropertyId && existing && !isAuthorizedEdit) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center bg-white rounded-xl border border-stone-200 mt-10">
        <h1 className="font-display text-2xl font-bold text-stone-900 mb-2">
          Permission Restricted
        </h1>
        <p className="text-sm text-stone-600 mb-6">
          Only the verified owner who created this property listing can edit or delete it.
        </p>
        <button
          type="button"
          onClick={() => navigate('property', existing.id)}
          className="px-5 py-2.5 rounded-lg bg-stone-900 text-white text-sm font-bold cursor-pointer"
        >
          Back to Property Details
        </button>
      </div>
    );
  }

  const handlePhotoSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []).slice(0, 6 - images.length);
    if (!files.length) return;
    try {
      const compressed = await Promise.all(files.map((f) => compressImageFile(f)));
      setImages((prev) => [...prev, ...compressed].slice(0, 6));
    } catch {
      showToast('Some images could not be processed.');
    }
  };

  const handleVideoSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const key = `vid-${Date.now()}`;
    const ok = await saveVideoToIndexedDB(key, file);
    if (ok) {
      setVideoMediaKey(key);
      setVideoStatus(`Saved locally: ${file.name}`);
    }
  };

  const toggleAmenity = (item: string) => {
    setAmenities((prev) =>
      prev.includes(item) ? prev.filter((a) => a !== item) : [...prev, item]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const payload = {
        purpose,
        type,
        title: title.trim(),
        country: country.trim(),
        city: city.trim(),
        area: area.trim(),
        price: Number(price) || 0,
        currency,
        beds: Number(beds) || 0,
        baths: Number(baths) || 0,
        size: size.trim(),
        yearBuilt: yearBuilt ? Number(yearBuilt) : undefined,
        furnished,
        desc: desc.trim(),
        amenities,
        images: images.length ? images : ['/images/hero.jpg'],
        videoMediaKey,
        videoUrl: videoUrl.trim() || undefined,
        hasVideoBadge: Boolean(videoMediaKey || videoUrl.trim()),
        ownerName: ownerName.trim(),
        ownerPhone: ownerPhone.trim(),
        ownerEmail: ownerEmail.trim(),
      };

      if (existing && isAuthorizedEdit) {
        const updated = await updateProperty(existing.id, payload);
        showToast(t('toastUpdated'));
        navigate('property', updated.id);
      } else {
        const created = await createProperty(payload);
        showToast(t('toastPublished'));
        navigate('property', created.id);
      }
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Unable to save property.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="mb-8">
        <p className="text-xs font-bold uppercase tracking-wider text-emerald-800 mb-1">
          Verified Owner Studio
        </p>
        <h1 className="font-display text-2xl sm:text-4xl font-bold text-stone-900 mb-2">
          {existing ? t('editModalTitle') : t('sellModalTitle')}
        </h1>
        <p className="text-sm text-stone-600">{t('sellModalSub')}</p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="bg-white rounded-xl border border-stone-200 p-6 sm:p-8 space-y-6"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-stone-600 mb-1.5">
              {t('lblPurpose')}
            </label>
            <select
              value={purpose}
              onChange={(e) => setPurpose(e.target.value as PropertyPurpose)}
              className="w-full px-3.5 py-2.5 rounded-lg border border-stone-200 text-sm bg-white focus:outline-none focus:border-emerald-800"
            >
              <option value="buy">{t('optForSale')}</option>
              <option value="rent">{t('optForRent')}</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-stone-600 mb-1.5">
              {t('lblType')}
            </label>
            <select
              value={type}
              onChange={(e) => setType(e.target.value as PropertyType)}
              className="w-full px-3.5 py-2.5 rounded-lg border border-stone-200 text-sm bg-white focus:outline-none focus:border-emerald-800"
            >
              <option value="House">{t('typeHouse')}</option>
              <option value="Apartment">{t('typeApartment')}</option>
              <option value="Penthouse">{t('typePenthouse')}</option>
              <option value="Plot">{t('typePlot')}</option>
              <option value="Commercial">{t('typeCommercial')}</option>
              <option value="Room">{t('typeRoom')}</option>
            </select>
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-stone-600 mb-1.5">
            {t('lblPropTitle')}
          </label>
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Contemporary 4-Bedroom Villa with Courtyard Garden"
            className="w-full px-3.5 py-2.5 rounded-lg border border-stone-200 text-sm focus:outline-none focus:border-emerald-800"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-stone-600 mb-1.5">
              {t('lblCountry')} *
            </label>
            <input
              type="text"
              required
              list="postCountriesList"
              value={country}
              onChange={(e) => setCountry(e.target.value)}
              placeholder="Any country worldwide..."
              className="w-full px-3.5 py-2.5 rounded-lg border border-stone-200 text-sm focus:outline-none focus:border-emerald-800"
            />
            <datalist id="postCountriesList">
              {WORLD_COUNTRIES.map((c) => (
                <option key={c} value={c} />
              ))}
            </datalist>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-stone-600 mb-1.5">
              {t('lblCity')}
            </label>
            <input
              type="text"
              required
              value={city}
              onChange={(e) => setCity(e.target.value)}
              placeholder="e.g. Dubai, London, Lahore"
              className="w-full px-3.5 py-2.5 rounded-lg border border-stone-200 text-sm focus:outline-none focus:border-emerald-800"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-stone-600 mb-1.5">
              {t('lblArea')}
            </label>
            <input
              type="text"
              value={area}
              onChange={(e) => setArea(e.target.value)}
              placeholder="e.g. Sector F-7, Marina"
              className="w-full px-3.5 py-2.5 rounded-lg border border-stone-200 text-sm focus:outline-none focus:border-emerald-800"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
          <div className="col-span-1 sm:col-span-2">
            <label className="block text-xs font-bold uppercase tracking-wider text-stone-600 mb-1.5">
              {t('lblPrice')}
            </label>
            <input
              type="number"
              min="1"
              required
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              placeholder="250000"
              className="w-full px-3.5 py-2.5 rounded-lg border border-stone-200 text-sm tabular-nums focus:outline-none focus:border-emerald-800"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-stone-600 mb-1.5">
              {t('lblCurrency')}
            </label>
            <select
              value={currency}
              onChange={(e) => setCurrency(e.target.value)}
              className="w-full px-3 py-2.5 rounded-lg border border-stone-200 text-sm bg-white tabular-nums focus:outline-none focus:border-emerald-800"
            >
              {CURRENCY_LIST.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-stone-600 mb-1.5">
              {t('lblBeds')}
            </label>
            <input
              type="number"
              min="0"
              value={beds}
              onChange={(e) => setBeds(e.target.value)}
              placeholder="4"
              className="w-full px-3.5 py-2.5 rounded-lg border border-stone-200 text-sm tabular-nums"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-stone-600 mb-1.5">
              {t('lblBaths')}
            </label>
            <input
              type="number"
              min="0"
              value={baths}
              onChange={(e) => setBaths(e.target.value)}
              placeholder="4"
              className="w-full px-3.5 py-2.5 rounded-lg border border-stone-200 text-sm tabular-nums"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-end">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-stone-600 mb-1.5">
              {t('lblSize')}
            </label>
            <input
              type="text"
              value={size}
              onChange={(e) => setSize(e.target.value)}
              placeholder="e.g. 2,400 sq ft / 10 Marla"
              className="w-full px-3.5 py-2.5 rounded-lg border border-stone-200 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-stone-600 mb-1.5">
              Year Built
            </label>
            <input
              type="number"
              min="1850"
              max="2035"
              value={yearBuilt}
              onChange={(e) => setYearBuilt(e.target.value)}
              placeholder="2024"
              className="w-full px-3.5 py-2.5 rounded-lg border border-stone-200 text-sm tabular-nums"
            />
          </div>
          <label className="inline-flex items-center gap-2.5 px-3.5 py-2.5 rounded-lg border border-stone-200 bg-[#FAF9F6] text-sm font-semibold cursor-pointer">
            <input
              type="checkbox"
              checked={furnished}
              onChange={(e) => setFurnished(e.target.checked)}
              className="rounded text-emerald-800"
            />
            <span>Furnished Property</span>
          </label>
        </div>

        {/* Media Upload Box */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 rounded-xl bg-[#FAF9F6] border border-stone-200">
          <div>
            <label className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-stone-700 mb-2">
              <ImagePlus className="w-4 h-4 text-emerald-800" />
              <span>{t('lblPhotos')}</span>
            </label>
            <input
              type="file"
              accept="image/*"
              multiple
              onChange={(e) => void handlePhotoSelect(e)}
              className="block w-full text-xs text-stone-600 file:me-3 file:py-1.5 file:px-3 file:rounded-md file:border-0 file:bg-stone-900 file:text-white file:text-xs file:font-semibold cursor-pointer"
            />
            {images.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-3">
                {images.map((src, idx) => (
                  <div key={idx} className="relative w-16 h-14 rounded-lg overflow-hidden border border-stone-300">
                    <img src={src} alt={`Upload ${idx + 1}`} className="w-full h-full object-cover" />
                    <button
                      type="button"
                      onClick={() => setImages((prev) => prev.filter((_, i) => i !== idx))}
                      className="absolute top-0.5 end-0.5 w-5 h-5 rounded bg-black/75 text-white flex items-center justify-center cursor-pointer"
                      aria-label="Remove image"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="space-y-2.5">
            <label className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-stone-700">
              <Video className="w-4 h-4 text-emerald-800" />
              <span>{t('lblVideo')}</span>
            </label>
            <input
              type="file"
              accept="video/*"
              onChange={(e) => void handleVideoSelect(e)}
              className="block w-full text-xs text-stone-600 file:me-3 file:py-1.5 file:px-3 file:rounded-md file:border-0 file:bg-stone-200 file:text-stone-900 file:text-xs file:font-semibold cursor-pointer"
            />
            <input
              type="url"
              value={videoUrl}
              onChange={(e) => setVideoUrl(e.target.value)}
              placeholder="Or paste external video tour URL (https://...)"
              className="w-full px-3 py-1.5 rounded-lg border border-stone-200 bg-white text-xs"
            />
            {videoStatus && <p className="text-xs font-semibold text-emerald-800">{videoStatus}</p>}
          </div>
        </div>

        {/* Amenities */}
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-stone-600 mb-2">
            Key Features & Amenities
          </label>
          <div className="flex flex-wrap gap-2">
            {AMENITY_OPTIONS.map((item) => {
              const selected = amenities.includes(item);
              return (
                <button
                  key={item}
                  type="button"
                  onClick={() => toggleAmenity(item)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer transition-colors ${
                    selected
                      ? 'bg-emerald-800 text-white border-emerald-800'
                      : 'bg-white text-stone-700 border-stone-200 hover:bg-stone-50'
                  }`}
                >
                  {item}
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-stone-600 mb-1.5">
            {t('lblDesc')}
          </label>
          <textarea
            rows={4}
            value={desc}
            onChange={(e) => setDesc(e.target.value)}
            placeholder="Describe architecture, neighborhood proximity, utilities, lease or sale terms..."
            className="w-full px-3.5 py-2.5 rounded-lg border border-stone-200 text-sm focus:outline-none focus:border-emerald-800"
          />
        </div>

        {/* Owner Contact Details */}
        <div className="pt-4 border-t border-stone-200 space-y-3">
          <h2 className="text-xs font-bold uppercase tracking-wider text-stone-500">
            {t('lblSellerInfo')}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <input
              type="text"
              required
              value={ownerName}
              onChange={(e) => setOwnerName(e.target.value)}
              placeholder={t('lblYourName')}
              className="px-3.5 py-2.5 rounded-lg border border-stone-200 text-sm"
            />
            <input
              type="text"
              required
              value={ownerPhone}
              onChange={(e) => setOwnerPhone(e.target.value)}
              placeholder={t('lblPhone')}
              className="px-3.5 py-2.5 rounded-lg border border-stone-200 text-sm"
            />
            <input
              type="email"
              value={ownerEmail}
              onChange={(e) => setOwnerEmail(e.target.value)}
              placeholder={t('lblEmail')}
              className="px-3.5 py-2.5 rounded-lg border border-stone-200 text-sm"
            />
          </div>
        </div>

        <div className="flex items-center justify-end gap-3 pt-2">
          <button
            type="button"
            onClick={() => navigate(existing ? 'property' : 'explore', existing?.id || null)}
            className="px-4 py-2.5 rounded-lg bg-stone-100 hover:bg-stone-200 text-stone-800 text-sm font-semibold cursor-pointer"
          >
            {t('btnCancel')}
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="px-6 py-2.5 rounded-lg bg-emerald-800 hover:bg-emerald-900 disabled:opacity-60 text-white text-sm font-bold cursor-pointer"
          >
            {submitting
              ? 'Saving...'
              : existing
                ? t('btnSaveChanges')
                : t('btnPublish')}
          </button>
        </div>
      </form>
    </div>
  );
};
