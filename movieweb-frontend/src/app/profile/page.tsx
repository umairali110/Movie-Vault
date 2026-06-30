// app/profile/page.tsx
'use client';

import { useEffect, useState } from 'react';
import { getMe, updateProfile, changePassword, uploadAvatar } from '@/app/lib/user';
import { isAuthenticated, saveUser } from '@/app/lib/auth';
import { useRouter } from 'next/navigation';

type Tab = 'profile' | 'password';

export default function ProfilePage() {
  const router = useRouter();
  const [tab, setTab] = useState<Tab>('profile');
  const [user, setUser] = useState<any>(null);
  const [name, setName] = useState('');
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);
  const [profileMsg, setProfileMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [passwordMsg, setPasswordMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    if (!isAuthenticated()) {
      router.push('/login');
      return;
    }
    getMe().then((u) => {
      setUser(u);
      setName(u.name);
    });
  }, [router]);

  const initials = name
    .split(' ')
    .map((p) => p[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  async function handleAvatarChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setAvatarPreview(URL.createObjectURL(file));

    try {
      const updated = await uploadAvatar(file);
      setUser(updated);
      saveUser(updated);
      window.dispatchEvent(new Event("user-updated")); // tells Navbar to refresh
      setProfileMsg({ type: 'success', text: 'Profile picture updated.' });
    } catch (err: any) {
      setProfileMsg({ type: 'error', text: err?.response?.data?.message || 'Could not upload image.' });
    }
  }

  async function handleSaveProfile() {
    setProfileMsg(null);
    if (!name.trim()) {
      setProfileMsg({ type: 'error', text: 'Name cannot be empty.' });
      return;
    }
    setSavingProfile(true);
    try {
      const updated = await updateProfile(name.trim());
      setUser(updated);
      saveUser(updated);
      window.dispatchEvent(new Event("user-updated")); // tells Navbar to refresh
      setProfileMsg({ type: 'success', text: 'Profile updated.' });
    } catch (err: any) {
      setProfileMsg({ type: 'error', text: err?.response?.data?.message || 'Update failed.' });
    } finally {
      setSavingProfile(false);
    }
  }

  async function handleChangePassword() {
    setPasswordMsg(null);
    if (newPassword.length < 6) {
      setPasswordMsg({ type: 'error', text: 'New password must be at least 6 characters.' });
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordMsg({ type: 'error', text: 'New password and confirmation do not match.' });
      return;
    }
    setSavingPassword(true);
    try {
      await changePassword(currentPassword, newPassword);
      setPasswordMsg({ type: 'success', text: 'Password updated successfully.' });
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err: any) {
      setPasswordMsg({ type: 'error', text: err?.response?.data?.message || 'Could not change password.' });
    } finally {
      setSavingPassword(false);
    }
  }

  if (!user) {
    return <div className="max-w-2xl mx-auto py-10 px-4 text-foreground">Loading...</div>;
  }

  return (
    <div className="max-w-2xl mx-auto py-10 px-4">
      <h1 className="text-2xl font-medium text-foreground mb-6">Account settings</h1>

      <div className="flex border-b border-border mb-6">
        <button
          onClick={() => setTab('profile')}
          className={`px-4 py-2 text-sm font-medium border-b-2 ${
            tab === 'profile'
              ? 'border-foreground text-foreground'
              : 'border-transparent text-muted-foreground'
          }`}
        >
          Profile
        </button>
        <button
          onClick={() => setTab('password')}
          className={`px-4 py-2 text-sm font-medium border-b-2 ${
            tab === 'password'
              ? 'border-foreground text-foreground'
              : 'border-transparent text-muted-foreground'
          }`}
        >
          Password
        </button>
      </div>

      {tab === 'profile' && (
        <div className="bg-card border border-border rounded-xl p-5">
          <div className="flex items-center gap-4 mb-6">
            <div className="relative w-18 h-18">
              <div className="w-18 h-18 rounded-full bg-primary/10 flex items-center justify-center overflow-hidden">
                {avatarPreview || user.avatar ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={avatarPreview || `${process.env.NEXT_PUBLIC_API_URL}${user.avatar}`}
                    alt="Profile picture"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <span className="text-xl font-medium text-primary">{initials}</span>
                )}
              </div>
              <label
                htmlFor="avatar-upload"
                className="absolute -bottom-1 -right-1 w-7 h-7 rounded-full bg-card border border-border flex items-center justify-center cursor-pointer hover:bg-background"
              >
                <CameraIcon />
                <input
                  id="avatar-upload"
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  onChange={handleAvatarChange}
                  className="hidden"
                />
              </label>
            </div>
            <div>
              <p className="font-medium text-foreground">{user.name}</p>
              <p className="text-sm text-muted-foreground">{user.email}</p>
            </div>
          </div>

          <label className="block text-sm text-muted-foreground mb-1.5">Display name</label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full rounded-md border border-border bg-background px-3 py-2 mb-4 text-foreground"
          />

          {profileMsg && (
            <p className={`text-sm mb-4 ${profileMsg.type === 'error' ? 'text-red-500' : 'text-green-600'}`}>
              {profileMsg.text}
            </p>
          )}

          <button
            onClick={handleSaveProfile}
            disabled={savingProfile}
            className="bg-foreground text-background px-4 py-2 rounded-md text-sm font-medium disabled:opacity-50"
          >
            {savingProfile ? 'Saving...' : 'Save changes'}
          </button>
        </div>
      )}

      {tab === 'password' && (
        <div className="bg-card border border-border rounded-xl p-5">
          <label className="block text-sm text-muted-foreground mb-1.5">Current password</label>
          <input
            type="password"
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            className="w-full rounded-md border border-border bg-background px-3 py-2 mb-4 text-foreground"
          />

          <label className="block text-sm text-muted-foreground mb-1.5">New password</label>
          <input
            type="password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            className="w-full rounded-md border border-border bg-background px-3 py-2 mb-4 text-foreground"
          />

          <label className="block text-sm text-muted-foreground mb-1.5">Confirm new password</label>
          <input
            type="password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            className="w-full rounded-md border border-border bg-background px-3 py-2 mb-5 text-foreground"
          />

          {passwordMsg && (
            <p className={`text-sm mb-4 ${passwordMsg.type === 'error' ? 'text-red-500' : 'text-green-600'}`}>
              {passwordMsg.text}
            </p>
          )}

          <button
            onClick={handleChangePassword}
            disabled={savingPassword}
            className="bg-foreground text-background px-4 py-2 rounded-md text-sm font-medium disabled:opacity-50"
          >
            {savingPassword ? 'Updating...' : 'Update password'}
          </button>
        </div>
      )}
    </div>
  );
}

function CameraIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
      <circle cx="12" cy="13" r="4" />
    </svg>
  );
}