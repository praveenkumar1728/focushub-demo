import React, { useState, useEffect } from 'react';
import { Mail, CalendarDays, Building2, User } from 'lucide-react';
import { Modal } from '../common/Modal';
import { Button } from '../common/Button';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';

const inputCls =
  'w-full text-sm px-3.5 py-2.5 neu-input text-slate-800 dark:text-slate-100 placeholder:text-slate-400 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-300 dark:focus:ring-indigo-700 disabled:opacity-60 disabled:cursor-not-allowed';
const labelCls = 'flex items-center gap-1.5 text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5';

export function ProfileModal({ isOpen, onClose }) {
  const { currentUser, can } = useAuth();
  const { editUser } = useData();

  const [form, setForm] = useState({});
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  // Reset the form each time the popup opens
  useEffect(() => {
    if (isOpen && currentUser) {
      setForm({
        name: currentUser.name || '',
        email: currentUser.email || '',
        department: currentUser.department || '',
        status: currentUser.status || 'Active',
      });
      setError('');
    }
  }, [isOpen, currentUser]);

  const canManage = can('users:edit');
  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) return setError('Name is required.');
    if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) return setError('Enter a valid email address.');

    const data = {
      name: form.name.trim(),
      email: form.email.trim(),
      department: form.department.trim(),
    };
    if (canManage) {
      data.status = form.status;
    }

    try {
      setSaving(true);
      await editUser(currentUser.id, data);
      onClose();
    } catch {
      // toast shown by DataContext
    } finally {
      setSaving(false);
    }
  };

  const joined = currentUser?.createdAt
    ? new Date(currentUser.createdAt).toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      })
    : '—';

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Profile Details"
      subtitle="View and update your account information"
      maxWidth="max-w-lg"
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={saving}>
            Cancel
          </Button>
          <Button type="submit" form="profile-form" loading={saving}>
            Save Changes
          </Button>
        </>
      }
    >
      <form id="profile-form" onSubmit={handleSubmit} className="space-y-5">
        <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
          <CalendarDays className="w-3.5 h-3.5" />
          Member since {joined}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className={labelCls}>
              <User className="w-3.5 h-3.5" /> Full name
            </label>
            <input className={inputCls} value={form.name || ''} onChange={set('name')} required />
          </div>
          <div>
            <label className={labelCls}>
              <Mail className="w-3.5 h-3.5" /> Email
            </label>
            <input type="email" className={inputCls} value={form.email || ''} onChange={set('email')} required />
          </div>
          <div>
            <label className={labelCls}>
              <Building2 className="w-3.5 h-3.5" /> Department
            </label>
            <input className={inputCls} value={form.department || ''} onChange={set('department')} placeholder="e.g. Management" />
          </div>
          <div>
            <label className={labelCls}>Status</label>
            <select className={inputCls} value={form.status || 'Active'} onChange={set('status')} disabled={!canManage}>
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
            </select>
          </div>
        </div>

        {!canManage && (
          <p className="text-[11px] text-slate-500 dark:text-slate-400">
            Status can only be changed by a user with user-management permission.
          </p>
        )}
        {error && (
          <p className="text-xs font-semibold text-rose-600 dark:text-rose-400">{error}</p>
        )}
      </form>
    </Modal>
  );
}
