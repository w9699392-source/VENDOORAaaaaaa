import React from 'react';
import { Lock, ShieldCheck, Eye, FileText } from 'lucide-react';
import { useApp } from '../contexts/AppContext';

export const PrivacyPage: React.FC = () => {
  const { navigate, t } = useApp();

  const sections = [
    {
      icon: ShieldCheck,
      title: '01. Verified Listing Ownership (Owner-Only Edit & Delete)',
      body: 'Every property published on VENDOORA is permanently bound to the authenticated account that created it. Public visitors and other registered users can browse full property specifications, photos, video tours, and contact details, but edit and delete capabilities are strictly locked to the verified listing owner both in the interface and on our server.',
    },
    {
      icon: Lock,
      title: '02. Account Credentials & Session Security',
      body: 'Account passwords are salted and hashed on the server using cryptographic scrypt derivation and never stored in plaintext. Active sessions use signed HTTP-only cookies so your login and property management dashboard remain secure across browser refreshes.',
    },
    {
      icon: Eye,
      title: '03. Private Inquiry Confidentiality',
      body: 'When a prospective buyer or tenant submits an inquiry on a property, the message and contact details are routed exclusively to the property owner’s private Inquiries Inbox. Other marketplace visitors cannot read private buyer inquiries.',
    },
    {
      icon: FileText,
      title: '04. Global Marketplace Standards & Transparency',
      body: 'Property prices, sizes, and currencies are displayed as entered by the listing owner, alongside live indicative currency conversions across 16 global currencies. Always verify legal property deeds and local regulations before completing cross-border transactions.',
    },
  ];

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
      <div className="mb-10">
        <p className="text-xs font-bold uppercase tracking-wider text-emerald-800 mb-2">
          Trust & Governance
        </p>
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-stone-900 mb-3">
          {t('privacyTitle')}
        </h1>
        <p className="text-sm sm:text-base text-stone-600 leading-relaxed">{t('privacySub')}</p>
      </div>

      <div className="space-y-5">
        {sections.map((sec) => {
          const Icon = sec.icon;
          return (
            <section
              key={sec.title}
              className="bg-white rounded-xl border border-stone-200 p-6 sm:p-7 space-y-2.5"
            >
              <div className="flex items-center gap-2.5">
                <Icon className="w-5 h-5 text-emerald-800 shrink-0" />
                <h2 className="font-display text-xl font-bold text-stone-900">{sec.title}</h2>
              </div>
              <p className="text-sm text-stone-700 leading-relaxed">{sec.body}</p>
            </section>
          );
        })}
      </div>

      <div className="mt-8 p-6 rounded-xl bg-stone-900 text-white flex flex-wrap items-center justify-between gap-4">
        <div>
          <h3 className="font-display text-lg font-bold">Have a question about privacy or safety?</h3>
          <p className="text-xs text-stone-300 mt-1">
            Contact our compliance and support specialists anytime.
          </p>
        </div>
        <button
          type="button"
          onClick={() => navigate('connect')}
          className="px-4 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-600 text-white text-sm font-bold cursor-pointer"
        >
          {t('navConnect')}
        </button>
      </div>
    </div>
  );
};
