import React, { useState } from 'react';
import { ShieldCheck } from 'lucide-react';
import { useApp } from '../contexts/AppContext';
import { WORLD_COUNTRIES } from '../utils/worldData';

interface AuthGateCardProps {
  title?: string;
  subtitle?: string;
  onSuccess?: () => void;
}

export const AuthGateCard: React.FC<AuthGateCardProps> = ({ title, subtitle, onSuccess }) => {
  const { login, register, t, showToast } = useApp();
  const [mode, setMode] = useState<'login' | 'register'>('register');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [country, setCountry] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      if (mode === 'login') {
        await login(email.trim(), password);
        showToast('Signed in successfully.');
      } else {
        await register({
          name: name.trim(),
          email: email.trim(),
          phone: phone.trim(),
          country: country.trim(),
          password,
        });
        showToast('Account created and signed in.');
      }
      onSuccess?.();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Authentication failed.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-stone-200 p-6 sm:p-8 max-w-lg mx-auto shadow-sm">
      <div className="flex items-start gap-3 mb-5">
        <div className="w-10 h-10 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 flex items-center justify-center shrink-0">
          <ShieldCheck className="w-5 h-5" />
        </div>
        <div>
          <h2 className="font-display text-xl font-bold text-stone-900">
            {title || t('authModalTitle')}
          </h2>
          <p className="text-xs text-stone-600 mt-1">
            {subtitle ||
              'Sign in or create an account so only you can edit or delete the properties you post.'}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2 p-1 bg-stone-100 rounded-lg mb-5">
        <button
          type="button"
          onClick={() => {
            setMode('register');
            setError(null);
          }}
          className={`py-2 rounded-md text-xs font-bold cursor-pointer transition-colors ${
            mode === 'register' ? 'bg-white text-stone-900 shadow-xs' : 'text-stone-600'
          }`}
        >
          {t('registerTab')}
        </button>
        <button
          type="button"
          onClick={() => {
            setMode('login');
            setError(null);
          }}
          className={`py-2 rounded-md text-xs font-bold cursor-pointer transition-colors ${
            mode === 'login' ? 'bg-white text-stone-900 shadow-xs' : 'text-stone-600'
          }`}
        >
          {t('loginTab')}
        </button>
      </div>

      {error && (
        <div className="mb-4 px-3.5 py-2.5 rounded-lg bg-rose-50 border border-rose-200 text-xs font-semibold text-rose-800">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-3.5">
        {mode === 'register' && (
          <>
            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1">
                {t('lblYourName')}
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Muhammad Aqeeb"
                className="w-full px-3.5 py-2.5 rounded-lg border border-stone-200 text-sm focus:outline-none focus:border-emerald-800"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1">
                  {t('lblPhone')}
                </label>
                <input
                  type="text"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+92 300 0000000"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-stone-200 text-sm focus:outline-none focus:border-emerald-800"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1">
                  {t('lblUserCountry')}
                </label>
                <input
                  type="text"
                  required
                  list="authCountriesList"
                  value={country}
                  onChange={(e) => setCountry(e.target.value)}
                  placeholder="Pakistan, UAE, UK..."
                  className="w-full px-3.5 py-2.5 rounded-lg border border-stone-200 text-sm focus:outline-none focus:border-emerald-800"
                />
                <datalist id="authCountriesList">
                  {WORLD_COUNTRIES.map((c) => (
                    <option key={c} value={c} />
                  ))}
                </datalist>
              </div>
            </div>
          </>
        )}

        <div>
          <label className="block text-xs font-semibold text-stone-700 mb-1">
            {t('lblEmail')}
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

        <div>
          <label className="block text-xs font-semibold text-stone-700 mb-1">
            {t('lblPassword')}
          </label>
          <input
            type="password"
            required
            minLength={6}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Minimum 6 characters"
            className="w-full px-3.5 py-2.5 rounded-lg border border-stone-200 text-sm focus:outline-none focus:border-emerald-800"
          />
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="w-full py-2.5 rounded-lg bg-emerald-800 hover:bg-emerald-900 disabled:opacity-60 text-white font-bold text-sm cursor-pointer transition-colors"
        >
          {submitting
            ? 'Please wait...'
            : mode === 'register'
              ? t('btnCreateAccount')
              : t('btnLogin')}
        </button>
      </form>
    </div>
  );
};
