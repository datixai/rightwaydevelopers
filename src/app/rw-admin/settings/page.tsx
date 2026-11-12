'use client';
import { useEffect, useState } from 'react';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import toast from 'react-hot-toast';
import { db } from '@/lib/firebase';
import { refreshSite } from '@/lib/refresh-site';
import { friendlyError } from '@/lib/errors';
import { defaultSettings } from '@/lib/defaults';
import type { SiteSettings } from '@/types';

const fields: { name: keyof SiteSettings; label: string; optional?: boolean; multiline?: boolean }[] = [
  { name: 'phoneDisplay', label: 'Phone (as shown on the site)' },
  { name: 'whatsapp', label: 'WhatsApp number (digits only, e.g. 923106488886)' },
  { name: 'email', label: 'Email' },
  { name: 'address', label: 'Office address' },
  { name: 'hours', label: 'Office hours (one line each)', multiline: true },
  { name: 'mapUrl', label: 'Google Maps link', optional: true },
  { name: 'facebook', label: 'Facebook page link (optional)', optional: true },
  { name: 'instagram', label: 'Instagram link (optional)', optional: true },
  { name: 'tiktok', label: 'TikTok link (optional)', optional: true },
  { name: 'youtube', label: 'YouTube link (optional)', optional: true },
];

export default function SettingsAdmin() {
  const [settings, setSettings] = useState<SiteSettings | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    getDoc(doc(db, 'settings', 'site'))
      .then((s) => setSettings({ ...defaultSettings, ...(s.data() as Partial<SiteSettings>) }))
      .catch((e) => { toast.error(friendlyError(e)); setSettings(defaultSettings); });
  }, []);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!settings) return;
    setSaving(true);
    try {
      await setDoc(doc(db, 'settings', 'site'), settings);
      await refreshSite();
      toast.success('Saved. Live on the website now.');
    } catch (err) {
      toast.error(friendlyError(err), { duration: 8000 });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-xl">
      <h1 className="mb-6 font-display text-2xl text-white">Contact Settings</h1>
      {!settings ? (
        <p className="text-neutral-500">Loading…</p>
      ) : (
        <form onSubmit={save} className="space-y-4 rounded-2xl border border-white/10 bg-white/[0.02] p-6">
          {fields.map((f) => (
            <label key={f.name} className="block space-y-1.5">
              <span className="text-sm text-neutral-400">{f.label}</span>
              {f.multiline ? (
                <textarea rows={3} required={!f.optional} value={settings[f.name] ?? ''} onChange={(e) => setSettings({ ...settings, [f.name]: e.target.value })} className="admin-input" />
              ) : (
                <input required={!f.optional} value={settings[f.name] ?? ''} onChange={(e) => setSettings({ ...settings, [f.name]: e.target.value })} className="admin-input" />
              )}
            </label>
          ))}
          <button disabled={saving} className="admin-btn">{saving ? 'Saving…' : 'Save'}</button>
        </form>
      )}
    </div>
  );
}
