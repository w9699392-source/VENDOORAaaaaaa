import React, { useState } from 'react';
import { CheckCircle2, Globe, Mail, MapPin, Phone } from 'lucide-react';
import { useApp } from '../contexts/AppContext';
import { WORLD_COUNTRIES } from '../utils/worldData';
import { api } from '../utils/api';

const REGIONAL_DESKS = [
  {
    region: 'Middle East & Gulf',
    city: 'Dubai, UAE',
    address: 'Gate Village Building 04, DIFC',
    email: 'mena-desk@vendoora-global.com',
    phone: '+971 4 555 0180',
  },
  {
    region: 'South Asia',
    city: 'Islamabad, Pakistan',
    address: 'Blue Area, Jinnah Avenue, Sector F-6',
    email: 'southasia-desk@vendoora-global.com',
    phone: '+92 51 555 0140',
  },
  {
    region: 'Europe & UK',
    city: 'London, United Kingdom',
    address: '24 Hanover Square, Mayfair',
    email: 'europe-desk@vendoora-global.com',
    phone: '+44 20 7946 0921',
  },
  {
    region: 'North America',
    city: 'New York, United States',
    address: '350 Madison Avenue, Midtown',
    email: 'americas-desk@vendoora-global.com',
    phone: '+1 212 555 0199',
  },
];

export const ConnectPage: React.FC = () => {
  const { user, showToast, t } = useApp();
  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [country, setCountry] = useState(user?.country || '');
  const [topic, setTopic] = useState('Property Verification & Support');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await api.post('/api/contact', {
        name: name.trim(),
        email: email.trim(),
        country: country.trim(),
        topic,
        message: message.trim(),
      });
      setSubmitted(true);
      setMessage('');
      showToast('Message received by our global support team.');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Unable to send message.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
      <div className="max-w-3xl mb-10">
        <p className="text-xs font-bold uppercase tracking-wider text-emerald-800 mb-2">
          Global Connect & Support
        </p>
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-stone-900 mb-3">
          {t('contactUsTitle')}
        </h1>
        <p className="text-sm sm:text-base text-stone-600 leading-relaxed">
          {t('contactUsSub')}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left: Global Offices Grid */}
        <div className="lg:col-span-5 space-y-4">
          {REGIONAL_DESKS.map((desk) => (
            <div
              key={desk.city}
              className="bg-white rounded-xl border border-stone-200 p-5 space-y-2"
            >
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-800">
                  {desk.region}
                </span>
                <Globe className="w-4 h-4 text-stone-400" />
              </div>
              <h2 className="font-display text-lg font-bold text-stone-900">{desk.city}</h2>
              <p className="text-xs text-stone-600 inline-flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-stone-400 shrink-0" />
                <span>{desk.address}</span>
              </p>
              <div className="pt-2 border-t border-stone-100 flex flex-col gap-1 text-xs text-stone-700">
                <span className="inline-flex items-center gap-1.5">
                  <Mail className="w-3.5 h-3.5 text-emerald-800" />
                  <span>{desk.email}</span>
                </span>
                <span className="inline-flex items-center gap-1.5 tabular-nums">
                  <Phone className="w-3.5 h-3.5 text-emerald-800" />
                  <span>{desk.phone}</span>
                </span>
              </div>
            </div>
          ))}
        </div>

        {/* Right: Contact Form */}
        <div className="lg:col-span-7">
          <div className="bg-white rounded-xl border border-stone-200 p-6 sm:p-8">
            <h2 className="font-display text-2xl font-bold text-stone-900 mb-2">
              Send a Direct Message
            </h2>
            <p className="text-xs text-stone-500 mb-6">
              Need help verifying a cross-border listing, partnering with our agency network, or
              reporting an issue? Reach our desk directly.
            </p>

            {submitted && (
              <div className="mb-6 p-4 rounded-lg bg-emerald-50 border border-emerald-200 flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-emerald-800 shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-bold text-emerald-950">Inquiry Submitted</p>
                  <p className="text-xs text-emerald-800 mt-0.5">
                    Our regional specialist team has recorded your request and will reply via email.
                  </p>
                </div>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-stone-600 mb-1">
                    Your Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Full name"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-stone-200 text-sm focus:outline-none focus:border-emerald-800"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-stone-600 mb-1">
                    Email Address *
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-stone-200 text-sm focus:outline-none focus:border-emerald-800"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-stone-600 mb-1">
                    Country
                  </label>
                  <input
                    type="text"
                    list="connectCountriesList"
                    value={country}
                    onChange={(e) => setCountry(e.target.value)}
                    placeholder="Your country"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-stone-200 text-sm focus:outline-none focus:border-emerald-800"
                  />
                  <datalist id="connectCountriesList">
                    {WORLD_COUNTRIES.map((c) => (
                      <option key={c} value={c} />
                    ))}
                  </datalist>
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-stone-600 mb-1">
                    Department / Topic
                  </label>
                  <select
                    value={topic}
                    onChange={(e) => setTopic(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-stone-200 text-sm bg-white focus:outline-none focus:border-emerald-800"
                  >
                    <option>Property Verification & Support</option>
                    <option>International Buyer Advisory</option>
                    <option>Developer & Agency Partnership</option>
                    <option>Account & Listing Ownership Help</option>
                    <option>Privacy & Legal Inquiry</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-stone-600 mb-1">
                  Message *
                </label>
                <textarea
                  rows={5}
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Write your question, property details, or partnership proposal..."
                  className="w-full px-3.5 py-2.5 rounded-lg border border-stone-200 text-sm focus:outline-none focus:border-emerald-800"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="px-6 py-3 rounded-lg bg-emerald-800 hover:bg-emerald-900 disabled:opacity-60 text-white text-sm font-bold cursor-pointer"
              >
                {submitting ? 'Sending...' : 'Send Message to Global Desk'}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};
