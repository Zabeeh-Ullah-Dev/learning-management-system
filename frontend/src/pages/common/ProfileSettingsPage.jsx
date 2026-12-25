import { useState } from 'react';
import { Building2, KeyRound, Mail, Phone, Save, Shield, UserCheck } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext';
import { getInitials } from '../../utils/helpers';

export default function ProfileSettingsPage() {
  const { user, updateProfile, changePassword } = useAuth();

  const [profileForm, setProfileForm] = useState({
    name: user?.name || '',
    email: user?.email || '',
    phone: user?.phone || '',
    department: user?.department || '',
  });

  const [pwForm, setPwForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });

  const handleProfileSave = (e) => {
    e.preventDefault();
    updateProfile({
      name: profileForm.name.trim(),
      phone: profileForm.phone.trim(),
      avatarInitials: getInitials(profileForm.name),
    });
    toast.success('Profile details updated.');
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    const strongPw = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/;
    if (!strongPw.test(pwForm.newPassword)) {
      toast.error('Password must be 8+ characters with uppercase, lowercase, and a number.');
      return;
    }
    if (pwForm.newPassword !== pwForm.confirmPassword) {
      toast.error('New password and confirmation do not match.');
      return;
    }

    try {
      await changePassword(pwForm.currentPassword, pwForm.newPassword);
      toast.success('Password updated successfully for this demo session.');
      setPwForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold text-slate-900">Profile & Account Settings</h1>
        <p className="mt-1 text-sm text-slate-500">
          Manage your personal information, institutional identity, and security credentials
        </p>
      </div>

      {/* Profile Header Card */}
      <div className="flex flex-col gap-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-4">
          <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-emerald-700 text-xl font-bold text-white shadow-xs">
            {user?.avatarInitials || getInitials(user?.name)}
          </div>
          <div>
            <h2 className="font-heading text-xl font-bold text-slate-900">{user?.name}</h2>
            <p className="text-sm text-slate-500">
              {user?.registrationId} • {user?.department}
            </p>
            <div className="mt-2 flex flex-wrap gap-2">
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-800 capitalize">
                <UserCheck className="h-3.5 w-3.5" /> {user?.role}
              </span>
              {user?.semester && (
                <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-700">
                  Semester {user.semester}
                </span>
              )}
              {user?.designation && (
                <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-700">
                  {user.designation}
                </span>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Edit Profile Form */}
        <form
          onSubmit={handleProfileSave}
          className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs"
        >
          <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
            <Shield className="h-4 w-4 text-emerald-700" />
            <h3 className="font-heading text-base font-bold text-slate-900">Personal Information</h3>
          </div>

          <div>
            <label htmlFor="prof-name" className="mb-1 block text-xs font-semibold text-slate-700">
              Full Name
            </label>
            <input
              id="prof-name"
              type="text"
              required
              value={profileForm.name}
              onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-emerald-600 focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="prof-email" className="mb-1 block text-xs font-semibold text-slate-700">
              Institutional Email
            </label>
            <div className="relative">
              <Mail className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                id="prof-email"
                type="email"
                disabled
                value={profileForm.email}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pr-3.5 pl-10 text-sm text-slate-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="prof-phone" className="mb-1 block text-xs font-semibold text-slate-700">
                Contact Number
              </label>
              <div className="relative">
                <Phone className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  id="prof-phone"
                  type="tel"
                  required
                  value={profileForm.phone}
                  onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
                  className="w-full rounded-xl border border-slate-300 py-2 pr-3.5 pl-10 text-sm focus:border-emerald-600 focus:outline-none"
                />
              </div>
            </div>
            <div>
              <label htmlFor="prof-dept" className="mb-1 block text-xs font-semibold text-slate-700">
                Department
              </label>
              <div className="relative">
                <Building2 className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  id="prof-dept"
                  type="text"
                  disabled
                  value={profileForm.department}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pr-3.5 pl-10 text-sm text-slate-500"
                />
              </div>
            </div>
          </div>

          <button
            type="submit"
            className="inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-800"
          >
            <Save className="h-4 w-4" /> Save Profile Changes
          </button>
        </form>

        {/* Change Password Form */}
        <form
          onSubmit={handlePasswordChange}
          className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs"
        >
          <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
            <KeyRound className="h-4 w-4 text-emerald-700" />
            <h3 className="font-heading text-base font-bold text-slate-900">Change Password</h3>
          </div>

          <div>
            <label htmlFor="curr-pw" className="mb-1 block text-xs font-semibold text-slate-700">
              Current Password
            </label>
            <input
              id="curr-pw"
              type="password"
              required
              autoComplete="current-password"
              value={pwForm.currentPassword}
              onChange={(e) => setPwForm({ ...pwForm, currentPassword: e.target.value })}
              placeholder="Enter current password"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-emerald-600 focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="new-pw" className="mb-1 block text-xs font-semibold text-slate-700">
              New Password (minimum 8 characters)
            </label>
            <input
              id="new-pw"
              type="password"
              required
              minLength={8}
              autoComplete="new-password"
              value={pwForm.newPassword}
              onChange={(e) => setPwForm({ ...pwForm, newPassword: e.target.value })}
              placeholder="Minimum 8 characters"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-emerald-600 focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="conf-pw" className="mb-1 block text-xs font-semibold text-slate-700">
              Confirm New Password
            </label>
            <input
              id="conf-pw"
              type="password"
              required
              minLength={8}
              autoComplete="new-password"
              value={pwForm.confirmPassword}
              onChange={(e) => setPwForm({ ...pwForm, confirmPassword: e.target.value })}
              placeholder="Re-enter new password"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-emerald-600 focus:outline-none"
            />
          </div>

          <button
            type="submit"
            className="inline-flex items-center gap-2 rounded-xl border border-emerald-700 bg-white px-4 py-2.5 text-sm font-semibold text-emerald-700 transition hover:bg-emerald-50"
          >
            <KeyRound className="h-4 w-4" /> Update Password
          </button>
        </form>
      </div>
    </div>
  );
}
