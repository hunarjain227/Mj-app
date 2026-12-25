import { FormEvent, useEffect, useState } from 'react';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { db } from '../firebase';
import type { AppSettings } from '../types';

export default function Settings() {
  const [s, setS] = useState<AppSettings>({});
  const [msg, setMsg] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    getDoc(doc(db, 'settings', 'app')).then((d) => setS((d.data() as AppSettings) ?? {})).catch((e) => setError(e.message));
  }, []);

  const field = (k: keyof AppSettings, label: string, hint?: string) => (
    <label>{label}<input value={s[k] ?? ''} onChange={(e) => setS({ ...s, [k]: e.target.value })} />{hint && <small className="muted">{hint}</small>}</label>
  );

  const save = async (e: FormEvent) => {
    e.preventDefault();
    setMsg(''); setError('');
    const clean: AppSettings = {
      whatsappNumber: (s.whatsappNumber ?? '').replace(/\D/g, '') || undefined,
      phone: s.phone?.trim() || undefined,
      instagramUrl: s.instagramUrl?.trim() || undefined,
      mapsUrl: s.mapsUrl?.trim() || undefined,
      email: s.email?.trim() || undefined,
      designOfTheDayId: s.designOfTheDayId?.trim().toLowerCase() || undefined,
    };
    try { await setDoc(doc(db, 'settings', 'app'), clean); setMsg('Saved. The app updates automatically.'); } catch (err) { setError((err as Error).message); }
  };

  return (
    <>
      <h1>Shop settings</h1>
      <form className="card form" onSubmit={save}>
        {field('whatsappNumber', 'WhatsApp number', 'With country code, digits only, e.g. 919XXXXXXXXX')}
        {field('phone', 'Shop phone', 'e.g. +91 9XXXXXXXXX')}
        {field('instagramUrl', 'Instagram link')}
        {field('mapsUrl', 'Google Maps link')}
        {field('email', 'Shop email', 'Shown in the app under contact')}
        {field('designOfTheDayId', 'Design of the day (product ID)', 'e.g. MJ-G-0001')}
        {error && <p className="err">{error}</p>}
        {msg && <p className="ok">{msg}</p>}
        <button className="btn">Save settings</button>
      </form>
    </>
  );
}
