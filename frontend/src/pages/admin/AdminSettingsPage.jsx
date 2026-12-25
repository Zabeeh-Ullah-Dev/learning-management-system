import { useState } from 'react';
import { RotateCcw, Save } from 'lucide-react';
import toast from 'react-hot-toast';
import { useLms } from '../../context/LmsContext';
import ConfirmDialog from '../../components/common/ConfirmDialog';

export default function AdminSettingsPage() {
  const { settings, saveSettings } = useLms();
  const [form, setForm] = useState(settings);
  const [resetConfirm, setResetConfirm] = useState(false);

  const handleSave = (e) => {
    e.preventDefault();
    saveSettings({
      ...form,
      minAttendancePercentage: Number(form.minAttendancePercentage),
    });
    toast.success('System settings saved.');
  };

  const handleResetDemo = () => {
    Object.keys(localStorage).forEach((key) => {
      if (key.startsWith('gdcb_lms_v1_') && key !== 'gdcb_lms_v1_auth_user') {
        localStorage.removeItem(key);
      }
    });
    toast.success('Demo data reset to defaults. Reloading...');
    setTimeout(() => window.location.reload(), 600);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold text-slate-900">System Settings</h1>
        <p className="mt-1 text-sm text-slate-500">
          Configure institutional parameters, academic session, and LMS policies
        </p>
      </div>

      <form
        onSubmit={handleSave}
        className="max-w-2xl space-y-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs"
      >
        <div>
          <label htmlFor="set-name" className="mb-1 block text-xs font-semibold text-slate-700">
            Institution Name
          </label>
          <input
            id="set-name"
            type="text"
            required
            value={form.collegeName}
            onChange={(e) => setForm({ ...form, collegeName: e.target.value })}
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-emerald-600 focus:outline-none"
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="set-sess" className="mb-1 block text-xs font-semibold text-slate-700">
              Active Academic Session
            </label>
            <input
              id="set-sess"
              type="text"
              required
              value={form.academicSession}
              onChange={(e) => setForm({ ...form, academicSession: e.target.value })}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-emerald-600 focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="set-att" className="mb-1 block text-xs font-semibold text-slate-700">
              Minimum Attendance Threshold (%)
            </label>
            <input
              id="set-att"
              type="number"
              min={50}
              max={100}
              required
              value={form.minAttendancePercentage}
              onChange={(e) => setForm({ ...form, minAttendancePercentage: e.target.value })}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-emerald-600 focus:outline-none"
            />
          </div>
        </div>

        <div className="space-y-3 border-t border-slate-100 pt-4">
          <label className="flex items-center gap-2.5 text-sm text-slate-700">
            <input
              type="checkbox"
              checked={form.allowLateSubmissions}
              onChange={(e) => setForm({ ...form, allowLateSubmissions: e.target.checked })}
              className="h-4 w-4 rounded border-slate-300 text-emerald-700"
            />
            Allow late assignment submissions
          </label>
          <label className="flex items-center gap-2.5 text-sm text-slate-700">
            <input
              type="checkbox"
              checked={form.emailNotifications}
              onChange={(e) => setForm({ ...form, emailNotifications: e.target.checked })}
              className="h-4 w-4 rounded border-slate-300 text-emerald-700"
            />
            Enable automated academic email notifications
          </label>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
          <button
            type="button"
            onClick={() => setResetConfirm(true)}
            className="inline-flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-xs font-semibold text-red-700 hover:bg-red-100"
          >
            <RotateCcw className="h-4 w-4" /> Reset Demo Data
          </button>

          <button
            type="submit"
            className="inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-5 py-2.5 text-xs font-semibold text-white hover:bg-emerald-800"
          >
            <Save className="h-4 w-4" /> Save Settings
          </button>
        </div>
      </form>

      <ConfirmDialog
        isOpen={resetConfirm}
        onClose={() => setResetConfirm(false)}
        onConfirm={handleResetDemo}
        title="Reset Demo Data?"
        message="This will restore all courses, students, assignments, quizzes, and attendance records back to the initial GDC Badraga demo dataset."
        confirmLabel="Reset All Data"
      />
    </div>
  );
}
