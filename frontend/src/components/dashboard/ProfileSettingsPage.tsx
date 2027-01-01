'use client';


import { apiFetch } from '@/lib/api-fetch';
import { useEffect, useRef, useState } from 'react';
import { Camera, Mail, Phone, Shield, User, Calendar, Save, Loader2 } from 'lucide-react';
import AsyncButton from '@/components/ui/AsyncButton';

type Profile = {
  id: string;
  name?: string | null;
  fullName?: string | null;
  email?: string | null;
  phone?: string | null;
  role?: string | null;
  avatarUrl?: string | null;
  createdAt?: string | null;
  isActive?: boolean;
  isEmailVerified?: boolean;
};

function initials(name?: string | null, email?: string | null) {
  const src = (name || email || 'U').trim();
  const parts = src.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
  return src.slice(0, 2).toUpperCase();
}

export default function ProfileSettingsPage({ accent = '#282C4B' }: { accent?: string }) {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [name, setName] = useState('');
  const [avatarUrl, setAvatarUrl] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef<HTMLInputElement | null>(null);

  const handleAvatarUpload = async (file?: File | null) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) { setError('Please select an image file.'); return; }
    if (file.size > 5 * 1024 * 1024) { setError('Image must be 5MB or smaller.'); return; }
    setUploading(true); setError(null); setMessage(null);
    try {
      const dataUri = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result || ''));
        reader.onerror = () => reject(new Error('Failed to read image file'));
        reader.readAsDataURL(file);
      });
      const res = await apiFetch('/api/uploads/image', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ file: dataUri }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data?.message || data?.error || 'Upload failed');
      const url = data?.url || data?.data?.url || data?.secure_url;
      if (!url) throw new Error('Upload did not return an image URL');
      setAvatarUrl(url);
      setMessage('Photo uploaded. Click Save changes to apply.');
    } catch (e: any) {
      setError(e.message || 'Upload failed');
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = '';
    }
  };

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await apiFetch('/api/auth/me', { credentials: 'include' });
        const data = await res.json();
        if (!res.ok) throw new Error(data.message || data.error || 'Failed to load profile');
        const u = data.user || data.data || data;
        if (!cancelled) {
          setProfile(u);
          setName(u.fullName || u.name || '');
          setAvatarUrl(u.avatarUrl || '');
        }
      } catch (e: any) {
        if (!cancelled) setError(e.message || 'Failed to load profile');
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, []);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setMessage(null);
    try {
      const res = await apiFetch('/api/auth/profile', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ name: name.trim() || undefined, avatarUrl: avatarUrl.trim() || undefined }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || data.error || 'Failed to save profile');
      const u = data.user || data.data || data;
      setProfile((p) => ({ ...(p || {}), ...u, name: u.name || name, fullName: u.fullName || name, avatarUrl: u.avatarUrl ?? avatarUrl }));
      setMessage('Profile updated successfully.');
    } catch (e: any) {
      setError(e.message || 'Failed to save profile');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="h-40 rounded-2xl bg-[#6675A5] border border-slate-200 animate-pulse" />
        <div className="h-72 rounded-2xl bg-[#6675A5] border border-slate-200 animate-pulse" />
      </div>
    );
  }

  if (error && !profile) {
    return <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-sm text-rose-700">{error}</div>;
  }

  const displayName = profile?.fullName || profile?.name || 'User';
  const avatar = avatarUrl || profile?.avatarUrl;

  return (
    <div className="space-y-6 max-w-4xl">
      {message && <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">{message}</div>}
      {error && <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</div>}

      <div className="bg-[#6675A5] rounded-2xl border border-slate-200 shadow-sm p-6">
        <div className="flex flex-col sm:flex-row sm:items-center gap-5">
          <div className="relative">
            <button type="button" onClick={() => fileRef.current?.click()} className="relative w-20 h-20 rounded-2xl overflow-hidden flex items-center justify-center text-white text-2xl font-bold cursor-pointer hover:opacity-95 focus:outline-none focus:ring-2 focus:ring-offset-2" style={{ backgroundColor: accent }} aria-label="Upload profile photo">
              {avatar ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img loading="lazy" decoding="async" src={avatar} alt={displayName} className="w-full h-full object-cover" />
              ) : (
                <span>{initials(displayName, profile?.email)}</span>
              )}
              <div className="absolute inset-0 bg-black/0 hover:bg-black/10 transition-colors" />
            </button>
            <button type="button" onClick={() => fileRef.current?.click()} className="absolute bottom-1 right-1 w-7 h-7 rounded-lg bg-white/90 text-slate-700 flex items-center justify-center shadow cursor-pointer hover:bg-[#6675A5]" aria-label="Change profile photo">
              {uploading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Camera className="w-3.5 h-3.5" />}
            </button>
            <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={(e) => handleAvatarUpload(e.target.files?.[0])} />
          </div>
          <div className="min-w-0">
            <h2 className="text-xl font-bold text-slate-900 truncate">{displayName}</h2>
            <p className="text-sm text-slate-500 truncate">{profile?.email || profile?.phone || 'No contact info'}</p>
            <div className="mt-2 flex flex-wrap gap-2">
              <span className="inline-flex items-center rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-700">{String(profile?.role || 'USER')}</span>
              <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-[11px] font-semibold ${profile?.isActive === false ? 'bg-rose-50 text-rose-700' : 'bg-emerald-50 text-emerald-700'}`}>
                {profile?.isActive === false ? 'Inactive' : 'Active'}
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="bg-[#6675A5] rounded-2xl border border-slate-200 shadow-sm p-6 space-y-4">
          <h3 className="text-sm font-bold text-slate-900">Personal information</h3>
          <InfoRow icon={User} label="Full name" value={displayName} />
          <InfoRow icon={Mail} label="Email" value={profile?.email || 'â€”'} />
          <InfoRow icon={Phone} label="Phone" value={profile?.phone || 'â€”'} />
          <InfoRow icon={Shield} label="Role" value={String(profile?.role || 'â€”')} />
          <InfoRow icon={Calendar} label="Member since" value={profile?.createdAt ? new Date(profile.createdAt).toLocaleDateString() : 'â€”'} />
        </div>

        <form onSubmit={save} className="lg:col-span-2 bg-[#6675A5] rounded-2xl border border-slate-200 shadow-sm p-6 space-y-4">
          <div>
            <h3 className="text-sm font-bold text-slate-900">Edit profile</h3>
            <p className="text-xs text-slate-500 mt-1">Update your name and profile photo. Click the photo to upload, or paste an image URL. Email and phone are managed by your account security settings.</p>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">Full name</label>
            <input value={name} onChange={(e) => setName(e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-slate-200" placeholder="Your name" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">Avatar image URL</label>
            <input value={avatarUrl} onChange={(e) => setAvatarUrl(e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-slate-200" placeholder="https://..." />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Email (read-only)</label>
              <input value={profile?.email || ''} readOnly className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm text-slate-500" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Phone (read-only)</label>
              <input value={profile?.phone || ''} readOnly className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm text-slate-500" />
            </div>
          </div>
          <div className="flex justify-end">
            <AsyncButton type="submit" loading={saving} loadingText="Saving..." className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-white text-sm font-semibold" style={{ backgroundColor: accent }}>
              <Save className="w-4 h-4" /> Save changes
            </AsyncButton>
          </div>
        </form>
      </div>
    </div>
  );
}

function InfoRow({ icon: Icon, label, value }: { icon: any; label: string; value: string }) {
  return (
    <div className="flex items-start gap-3">
      <div className="mt-0.5 w-8 h-8 rounded-lg bg-slate-50 border border-slate-200 flex items-center justify-center text-slate-500">
        <Icon className="w-4 h-4" />
      </div>
      <div className="min-w-0">
        <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">{label}</p>
        <p className="text-sm text-slate-800 break-words">{value}</p>
      </div>
    </div>
  );
}
