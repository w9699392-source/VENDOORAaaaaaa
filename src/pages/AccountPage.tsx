import React, { useState } from 'react';
import { Bookmark, Copy, Download, Edit3, Eye, Heart, Inbox, LogOut, Plus, Trash2, Building2 } from 'lucide-react';
import { useApp } from '../contexts/AppContext';
import { AuthGateCard } from '../components/AuthGateCard';
import { PropertyCard } from '../components/PropertyCard';
import { resolveMediaUrl } from '../utils/media';

export const AccountPage: React.FC = () => {
  const {
    user,
    authLoading,
    properties,
    favorites,
    inquiries,
    savedSearches,
    applySavedSearch,
    deleteSavedSearch,
    logout,
    deleteProperty,
    navigate,
    formatPrice,
    showToast,
    t,
  } = useApp();

  const [activeTab, setActiveTab] = useState<'listings' | 'inquiries' | 'saved' | 'searches'>('listings');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const myListings = user
    ? properties.filter((p) => !p.isCatalogListing && p.ownerId === user.id)
    : [];
  const savedListings = properties.filter((p) => favorites.has(p.id));

  const handleDelete = async (id: string) => {
    if (confirmDeleteId !== id) {
      setConfirmDeleteId(id);
      return;
    }
    setDeletingId(id);
    try {
      await deleteProperty(id);
      setConfirmDeleteId(null);
      showToast(t('toastDeleted'));
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Unable to delete listing.');
    } finally {
      setDeletingId(null);
    }
  };

  const handleExportCsv = () => {
    if (myListings.length === 0) return;
    const escapeCell = (val: unknown) => `"${String(val ?? '').replace(/"/g, '""')}"`;
    const headers = ['ID', 'Title', 'Purpose', 'Type', 'Country', 'City', 'Area', 'Price', 'Currency', 'Beds', 'Baths', 'Size'];
    const rows = myListings.map((p) => [
      p.id,
      p.title,
      p.purpose,
      p.type,
      p.country,
      p.city,
      p.area,
      p.price,
      p.currency,
      p.beds,
      p.baths,
      p.size,
    ]);
    const csv = [headers, ...rows].map((r) => r.map(escapeCell).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'vendoora-my-listings.csv';
    a.click();
    URL.revokeObjectURL(url);
    showToast('Portfolio CSV exported.');
  };

  if (authLoading) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-16 text-center text-sm text-stone-500">
        Loading account...
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {!user ? (
        <div className="space-y-12">
          <AuthGateCard />
          {savedListings.length > 0 && (
            <div>
              <h2 className="font-display text-2xl font-bold text-stone-900 mb-4">
                {t('resultsSaved')} ({savedListings.length})
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {savedListings.map((item) => (
                  <PropertyCard key={item.id} property={item} />
                ))}
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-8">
          {/* Account Header Card */}
          <div className="bg-white rounded-xl border border-stone-200 p-6 flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-emerald-800 mb-1">
                Verified Account
              </p>
              <h1 className="font-display text-2xl sm:text-3xl font-bold text-stone-900">
                {user.name}
              </h1>
              <p className="text-sm text-stone-600 mt-1">
                {[user.email, user.phone, user.country].filter(Boolean).join(' · ')}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => navigate('post')}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-emerald-800 hover:bg-emerald-900 text-white text-sm font-bold cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>{t('tabSell').replace(/^\+\s*/, '')}</span>
              </button>
              <button
                type="button"
                onClick={() => void logout()}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-stone-200 bg-white hover:bg-rose-50 hover:text-rose-700 hover:border-rose-200 text-sm font-semibold text-stone-700 cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
                <span>{t('logoutBtn')}</span>
              </button>
            </div>
          </div>

          {/* Quick Portfolio Summary Strip */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-white rounded-xl border border-stone-200 p-4 flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold text-stone-500">{t('myListingsBtn')}</p>
                <p className="text-2xl font-extrabold text-stone-900 tabular-nums mt-0.5">
                  {myListings.length}
                </p>
              </div>
              <Building2 className="w-6 h-6 text-emerald-800" />
            </div>
            <div className="bg-white rounded-xl border border-stone-200 p-4 flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold text-stone-500">{t('inquiriesBtn')}</p>
                <p className="text-2xl font-extrabold text-stone-900 tabular-nums mt-0.5">
                  {inquiries.length}
                </p>
              </div>
              <Inbox className="w-6 h-6 text-emerald-800" />
            </div>
            <div className="bg-white rounded-xl border border-stone-200 p-4 flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold text-stone-500">{t('resultsSaved')}</p>
                <p className="text-2xl font-extrabold text-stone-900 tabular-nums mt-0.5">
                  {savedListings.length}
                </p>
              </div>
              <Heart className="w-6 h-6 text-rose-600" />
            </div>
          </div>

          {/* Dashboard Tabs */}
          <div className="flex flex-wrap gap-2 border-b border-stone-200 pb-3">
            <button
              type="button"
              onClick={() => setActiveTab('listings')}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-bold cursor-pointer ${
                activeTab === 'listings'
                  ? 'bg-stone-900 text-white'
                  : 'bg-white border border-stone-200 text-stone-700 hover:bg-stone-50'
              }`}
            >
              <Building2 className="w-4 h-4" />
              <span>
                {t('myListingsBtn')} ({myListings.length})
              </span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('inquiries')}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-bold cursor-pointer ${
                activeTab === 'inquiries'
                  ? 'bg-stone-900 text-white'
                  : 'bg-white border border-stone-200 text-stone-700 hover:bg-stone-50'
              }`}
            >
              <Inbox className="w-4 h-4" />
              <span>
                {t('inquiriesBtn')} ({inquiries.length})
              </span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('saved')}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-bold cursor-pointer ${
                activeTab === 'saved'
                  ? 'bg-stone-900 text-white'
                  : 'bg-white border border-stone-200 text-stone-700 hover:bg-stone-50'
              }`}
            >
              <Heart className="w-4 h-4" />
              <span>
                {t('resultsSaved')} ({savedListings.length})
              </span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('searches')}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-bold cursor-pointer ${
                activeTab === 'searches'
                  ? 'bg-stone-900 text-white'
                  : 'bg-white border border-stone-200 text-stone-700 hover:bg-stone-50'
              }`}
            >
              <Bookmark className="w-4 h-4" />
              <span>
                {t('savedSearchesTab')} ({savedSearches.length})
              </span>
            </button>
          </div>

          {/* Tab 1: My Posted Listings (Owner-Only Management) */}
          {activeTab === 'listings' && (
            <div className="space-y-4">
              {myListings.length === 0 ? (
                <div className="bg-white rounded-xl border border-stone-200 p-10 text-center">
                  <h2 className="font-display text-xl font-bold text-stone-900 mb-2">
                    You have not posted any properties yet
                  </h2>
                  <p className="text-sm text-stone-600 max-w-md mx-auto mb-5">
                    Any property you publish appears here under your ownership so only you can edit
                    or delete it.
                  </p>
                  <button
                    type="button"
                    onClick={() => navigate('post')}
                    className="px-5 py-2.5 rounded-lg bg-emerald-800 hover:bg-emerald-900 text-white text-sm font-bold cursor-pointer"
                  >
                    {t('tabSell')}
                  </button>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={handleExportCsv}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-stone-200 bg-white hover:bg-stone-50 text-xs font-bold text-stone-800 cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5 text-emerald-800" />
                      <span>{t('exportCsvBtn')}</span>
                    </button>
                  </div>
                  {myListings.map((item) => {
                    const isConfirming = confirmDeleteId === item.id;
                    const isDeleting = deletingId === item.id;
                    return (
                      <div
                        key={item.id}
                        className="bg-white rounded-xl border border-stone-200 p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4"
                      >
                        <div className="flex items-start gap-4 min-w-0">
                          <img
                            src={resolveMediaUrl(item.images?.[0])}
                            alt={item.title}
                            className="w-24 h-20 rounded-lg object-cover border border-stone-200 shrink-0"
                          />
                          <div className="min-w-0">
                            <div className="text-[11px] font-bold uppercase tracking-wider text-emerald-800 mb-0.5">
                              {item.purpose === 'buy' ? t('forSaleTag') : t('forRentTag')} ·{' '}
                              {item.country}
                            </div>
                            <h3 className="text-base font-bold text-stone-900 truncate">
                              {item.title}
                            </h3>
                            <p className="text-xs text-stone-500 truncate mb-1">
                              {[item.area, item.city].filter(Boolean).join(', ')}
                            </p>
                            <p className="text-sm font-extrabold text-stone-900 tabular-nums">
                              {formatPrice(item.price, item.currency)}
                              {item.purpose === 'rent' ? ` ${t('perMonth')}` : ''}
                            </p>
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => navigate('property', item.id)}
                            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-stone-200 bg-white hover:bg-stone-50 text-xs font-semibold text-stone-800 cursor-pointer"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            <span>{t('viewDetails')}</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => navigate('post', item.id)}
                            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-stone-200 bg-white hover:bg-stone-50 text-xs font-semibold text-stone-800 cursor-pointer"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                            <span>{t('btnEdit')}</span>
                          </button>

                          <button
                            type="button"
                            disabled={isDeleting}
                            onClick={() => void handleDelete(item.id)}
                            className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-bold cursor-pointer transition-colors ${
                              isConfirming
                                ? 'bg-rose-600 text-white hover:bg-rose-700'
                                : 'bg-rose-50 text-rose-700 border border-rose-200 hover:bg-rose-100'
                            }`}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>
                              {isDeleting
                                ? 'Deleting...'
                                : isConfirming
                                  ? t('confirmDeletePrompt')
                                  : t('btnDelete')}
                            </span>
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* Tab 2: Inquiries Inbox */}
          {activeTab === 'inquiries' && (
            <div className="space-y-3">
              {inquiries.length === 0 ? (
                <div className="bg-white rounded-xl border border-stone-200 p-10 text-center text-sm text-stone-500">
                  {t('inquiriesEmpty')}
                </div>
              ) : (
                inquiries.map((inq) => (
                  <div
                    key={inq.id}
                    className="bg-white rounded-xl border border-stone-200 p-5 space-y-1.5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => navigate('property', inq.propertyId)}
                        className="text-xs font-bold text-emerald-800 hover:underline cursor-pointer"
                      >
                        {inq.propertyTitle}
                      </button>
                      <span className="text-xs text-stone-400 tabular-nums">
                        {new Date(inq.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="text-sm font-bold text-stone-900">
                        {inq.senderName} ·{' '}
                        <span className="font-normal text-stone-600">{inq.senderContact}</span>
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          void navigator.clipboard?.writeText(inq.senderContact);
                          showToast(t('toastCopied'));
                        }}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-stone-200 bg-[#FAF9F6] hover:bg-stone-100 text-[11px] font-semibold text-stone-700 cursor-pointer"
                      >
                        <Copy className="w-3 h-3" />
                        <span>Copy Contact</span>
                      </button>
                    </div>
                    <p className="text-sm text-stone-700 leading-relaxed">{inq.message}</p>
                  </div>
                ))
              )}
            </div>
          )}

          {/* Tab 3: Saved Properties */}
          {activeTab === 'saved' && (
            <div>
              {savedListings.length === 0 ? (
                <div className="bg-white rounded-xl border border-stone-200 p-10 text-center text-sm text-stone-500">
                  No saved properties yet. Tap the heart icon on any listing to bookmark it here.
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {savedListings.map((item) => (
                    <PropertyCard key={item.id} property={item} />
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Tab 4: Saved Searches */}
          {activeTab === 'searches' && (
            <div className="space-y-3">
              {savedSearches.length === 0 ? (
                <div className="bg-white rounded-xl border border-stone-200 p-10 text-center text-sm text-stone-500">
                  No saved searches yet. Visit Explore Properties and click &ldquo;{t('saveSearchBtn')}&rdquo; to store filter presets here.
                </div>
              ) : (
                savedSearches.map((s) => (
                  <div
                    key={s.id}
                    className="bg-white rounded-xl border border-stone-200 p-4 flex flex-wrap items-center justify-between gap-3"
                  >
                    <div>
                      <p className="text-sm font-bold text-stone-900">{s.label}</p>
                      <p className="text-xs text-stone-500">
                        Saved on {new Date(s.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => applySavedSearch(s)}
                        className="px-3.5 py-1.5 rounded-lg bg-emerald-800 hover:bg-emerald-900 text-white text-xs font-bold cursor-pointer"
                      >
                        Run Search →
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteSavedSearch(s.id)}
                        className="p-2 rounded-lg border border-stone-200 text-stone-500 hover:text-rose-600 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
