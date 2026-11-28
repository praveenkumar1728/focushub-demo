import React, { useState, useMemo } from 'react';
import {
  HandCoins,
  Plus,
  Hourglass,
  CheckCircle2,
  Edit2,
  Trash2,
  RotateCcw,
  Info,
  CalendarClock,
} from 'lucide-react';
import { useData } from '../context/DataContext';
import { useAuth } from '../context/AuthContext';
import { StatCard } from '../components/common/StatCard';
import { Button } from '../components/common/Button';
import { Badge } from '../components/common/Badge';
import { Modal } from '../components/common/Modal';
import { ConfirmDialog } from '../components/common/ConfirmDialog';
import { SearchInput } from '../components/common/SearchInput';
import { Pagination } from '../components/common/Pagination';

const today = () => new Date().toISOString().split('T')[0];
const formatRupees = (amt) =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(
    amt || 0
  );

const inputCls =
  'w-full text-sm px-3.5 py-2.5 neu-input text-slate-800 dark:text-slate-100 placeholder:text-slate-400 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-300 dark:focus:ring-indigo-700';
const labelCls = 'block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5';

const STATUS_TABS = ['All', 'Pending', 'Cleared'];
const PAGE_SIZE = 10;

export function Lend() {
  const { lends, addLend, editLend, removeLend, clearLend, reopenLend } = useData();
  const { can } = useAuth();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [page, setPage] = useState(1);

  const emptyForm = { person: '', amount: '', date: today(), dueDate: '', notes: '' };
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [formError, setFormError] = useState('');
  const [busy, setBusy] = useState(false);

  const [clearing, setClearing] = useState(null); // lend being cleared
  const [clearDate, setClearDate] = useState(today());
  const [reopening, setReopening] = useState(null);
  const [deleteId, setDeleteId] = useState(null);

  // ---- derived -------------------------------------------------------
  const metrics = useMemo(() => {
    const total = lends.reduce((s, l) => s + Number(l.amount || 0), 0);
    const pending = lends.filter((l) => l.status !== 'Cleared');
    const outstanding = pending.reduce((s, l) => s + Number(l.amount || 0), 0);
    const recovered = total - outstanding;
    const overdue = pending.filter((l) => l.dueDate && l.dueDate < today()).length;
    return {
      total,
      outstanding,
      recovered,
      overdue,
      pendingCount: pending.length,
      clearedCount: lends.length - pending.length,
      recoveredPct: total > 0 ? Math.round((recovered / total) * 100) : 0,
    };
  }, [lends]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return lends
      .filter((l) => statusFilter === 'All' || (l.status || 'Pending') === statusFilter)
      .filter(
        (l) => !q || l.person?.toLowerCase().includes(q) || l.notes?.toLowerCase().includes(q)
      )
      .sort((a, b) => {
        // pending first, then newest
        if ((a.status === 'Cleared') !== (b.status === 'Cleared')) return a.status === 'Cleared' ? 1 : -1;
        return (b.date || '').localeCompare(a.date || '');
      });
  }, [lends, search, statusFilter]);

  const paged = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  // ---- handlers ------------------------------------------------------
  const openCreate = () => {
    setEditing(null);
    setForm(emptyForm);
    setFormError('');
    setFormOpen(true);
  };

  const openEdit = (item) => {
    setEditing(item);
    setForm({
      person: item.person || '',
      amount: item.amount ?? '',
      date: item.date || today(),
      dueDate: item.dueDate || '',
      notes: item.notes || '',
    });
    setFormError('');
    setFormOpen(true);
  };

  const submitForm = async (e) => {
    e?.preventDefault();
    if (!form.person.trim()) return setFormError('Enter who you lent the money to.');
    if (!(Number(form.amount) > 0)) return setFormError('Enter an amount greater than 0.');
    if (!form.date) return setFormError('Choose the date you lent the money.');
    if (form.dueDate && form.dueDate < form.date) return setFormError('Due date cannot be before the lent date.');

    const data = { ...form, person: form.person.trim(), notes: form.notes.trim(), amount: Number(form.amount) };
    try {
      setBusy(true);
      if (editing) await editLend(editing.id, data);
      else await addLend(data);
      setFormOpen(false);
    } catch {
      // toast shown by DataContext
    } finally {
      setBusy(false);
    }
  };

  const confirmClear = async () => {
    if (!clearing) return;
    try {
      setBusy(true);
      await clearLend(clearing.id, clearDate);
      setClearing(null);
    } catch {
      /* toast shown */
    } finally {
      setBusy(false);
    }
  };

  const confirmReopen = async () => {
    if (!reopening) return;
    try {
      setBusy(true);
      await reopenLend(reopening.id);
      setReopening(null);
    } catch {
      /* toast shown */
    } finally {
      setBusy(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleteId) return;
    try {
      setBusy(true);
      await removeLend(deleteId);
      setDeleteId(null);
    } catch {
      /* toast shown */
    } finally {
      setBusy(false);
    }
  };

  const iconBtn =
    'w-8 h-8 flex items-center justify-center rounded-lg text-slate-400 transition cursor-pointer hover:neu-raised';

  // ---- render --------------------------------------------------------
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-extrabold text-slate-800 dark:text-slate-100 tracking-tight">Lend Tracker</h2>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            Track money you lent. Mark it cleared when it comes back — it's added to Income automatically.
          </p>
        </div>
        {can('lend:create') && (
          <Button icon={Plus} size="sm" onClick={openCreate} className="self-start sm:self-auto">
            Lend Money
          </Button>
        )}
      </div>

      {/* Metrics */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-4 [&>*:last-child:nth-child(odd)]:col-span-2 sm:[&>*:last-child:nth-child(odd)]:col-span-1">
        <StatCard
          title="Outstanding"
          value={formatRupees(metrics.outstanding)}
          subtitle={metrics.overdue ? `${metrics.overdue} overdue` : `${metrics.pendingCount} pending`}
          trend="To receive"
          trendPositive={false}
          icon={Hourglass}
          iconBg="text-amber-500 dark:text-amber-300"
        />
        <StatCard
          title="Recovered"
          value={formatRupees(metrics.recovered)}
          subtitle={`${metrics.clearedCount} cleared`}
          trend="Back in Income"
          trendPositive
          progress={lends.length ? metrics.recoveredPct : undefined}
          progressColor="text-emerald-400"
          icon={CheckCircle2}
          iconBg="text-emerald-500 dark:text-emerald-300"
        />
        <StatCard
          title="Total Lent"
          value={formatRupees(metrics.total)}
          subtitle={`${lends.length} records`}
          trend="All time"
          icon={HandCoins}
          iconBg="text-indigo-500 dark:text-indigo-300"
        />
      </div>

      {/* Filters */}
      <div className="neu-card p-4 rounded-3xl flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="w-full sm:w-72">
          <SearchInput
            value={search}
            onChange={(v) => {
              setSearch(v);
              setPage(1);
            }}
            placeholder="Search person or notes..."
          />
        </div>
        <div className="flex items-center neu-inset rounded-2xl p-1 gap-1 self-start sm:self-auto">
          {STATUS_TABS.map((t) => (
            <button
              key={t}
              onClick={() => {
                setStatusFilter(t);
                setPage(1);
              }}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition cursor-pointer ${
                statusFilter === t
                  ? 'neu-raised text-indigo-600 dark:text-indigo-300'
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
              }`}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="neu-card rounded-3xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="responsive-table w-full text-left border-collapse">
            <thead>
              <tr className="border-b neu-divider text-2xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                <th className="py-3 px-4">Person</th>
                <th className="py-3 px-4">Amount (₹)</th>
                <th className="py-3 px-4">Lent On</th>
                <th className="py-3 px-4">Due</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200/60 dark:divide-white/5 text-xs sm:text-sm">
              {paged.length === 0 ? (
                <tr>
                  <td data-empty="true" colSpan="6" className="py-12 text-center">
                    <HandCoins className="w-8 h-8 mx-auto text-slate-300 dark:text-slate-600 mb-2" />
                    <p className="font-semibold text-slate-600 dark:text-slate-300">
                      {lends.length ? 'No lends match your filters' : 'No money lent yet'}
                    </p>
                    <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">
                      {lends.length ? 'Try another search or status.' : 'Tap "Lend Money" to record your first one.'}
                    </p>
                  </td>
                </tr>
              ) : (
                paged.map((item) => {
                  const cleared = item.status === 'Cleared';
                  const overdue = !cleared && item.dueDate && item.dueDate < today();
                  return (
                    <tr key={item.id} className="transition-colors">
                      <td data-label="Person" className="py-3.5 px-4">
                        <p className="font-semibold text-slate-800 dark:text-slate-100">{item.person}</p>
                        {item.notes && (
                          <p className="text-xs text-slate-400 dark:text-slate-500 mt-0.5 line-clamp-1">{item.notes}</p>
                        )}
                      </td>
                      <td
                        data-label="Amount (₹)"
                        className={`py-3.5 px-4 font-bold ${
                          cleared ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-800 dark:text-slate-100'
                        }`}
                      >
                        {formatRupees(item.amount)}
                      </td>
                      <td data-label="Lent On" className="py-3.5 px-4 text-xs text-slate-600 dark:text-slate-400">
                        {item.date}
                      </td>
                      <td data-label="Due" className="py-3.5 px-4 text-xs">
                        {item.dueDate ? (
                          <span
                            className={`inline-flex items-center gap-1 ${
                              overdue ? 'text-rose-600 dark:text-rose-400 font-semibold' : 'text-slate-600 dark:text-slate-400'
                            }`}
                          >
                            {overdue && <CalendarClock className="w-3.5 h-3.5" />}
                            {item.dueDate}
                          </span>
                        ) : (
                          <span className="text-slate-400">—</span>
                        )}
                      </td>
                      <td data-label="Status" className="py-3.5 px-4">
                        {cleared ? (
                          <Badge variant="success">Cleared {item.clearedDate ? `· ${item.clearedDate}` : ''}</Badge>
                        ) : overdue ? (
                          <Badge variant="danger">Overdue</Badge>
                        ) : (
                          <Badge variant="warning">Pending</Badge>
                        )}
                      </td>
                      <td data-label="Actions" className="py-3.5 px-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          {can('lend:edit') &&
                            (cleared ? (
                              <Button
                                size="sm"
                                variant="secondary"
                                icon={RotateCcw}
                                onClick={() => setReopening(item)}
                                title="Undo clear"
                              >
                                Reopen
                              </Button>
                            ) : (
                              <Button
                                size="sm"
                                variant="success"
                                icon={CheckCircle2}
                                onClick={() => {
                                  setClearDate(today());
                                  setClearing(item);
                                }}
                              >
                                Clear
                              </Button>
                            ))}
                          {can('lend:edit') && !cleared && (
                            <button
                              onClick={() => openEdit(item)}
                              className={`${iconBtn} hover:text-indigo-600 dark:hover:text-indigo-300`}
                              title="Edit"
                              aria-label={`Edit lend to ${item.person}`}
                            >
                              <Edit2 className="w-4 h-4" />
                            </button>
                          )}
                          {can('lend:delete') && (
                            <button
                              onClick={() => setDeleteId(item.id)}
                              className={`${iconBtn} hover:text-rose-600 dark:hover:text-rose-400`}
                              title="Delete"
                              aria-label={`Delete lend to ${item.person}`}
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
        <Pagination currentPage={page} totalItems={filtered.length} pageSize={PAGE_SIZE} onPageChange={setPage} />
      </div>

      {/* Add / Edit */}
      <Modal
        isOpen={formOpen}
        onClose={() => setFormOpen(false)}
        title={editing ? 'Edit Lend' : 'Lend Money'}
        subtitle="Money you gave to someone, in Rupees (₹)"
        footer={
          <>
            <Button variant="secondary" onClick={() => setFormOpen(false)} disabled={busy}>
              Cancel
            </Button>
            <Button onClick={submitForm} loading={busy}>
              {editing ? 'Save Changes' : 'Save Lend'}
            </Button>
          </>
        }
      >
        <form onSubmit={submitForm} className="space-y-4">
          <div>
            <label className={labelCls}>Lent to *</label>
            <input
              className={inputCls}
              value={form.person}
              onChange={(e) => setForm({ ...form, person: e.target.value })}
              placeholder="e.g. Ravi Kumar"
              autoFocus
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className={labelCls}>Amount (₹) *</label>
              <input
                type="number"
                inputMode="decimal"
                min="1"
                step="any"
                className={inputCls}
                value={form.amount}
                onChange={(e) => setForm({ ...form, amount: e.target.value })}
                placeholder="e.g. 5000"
              />
            </div>
            <div>
              <label className={labelCls}>Lent on *</label>
              <input
                type="date"
                className={inputCls}
                value={form.date}
                onChange={(e) => setForm({ ...form, date: e.target.value })}
              />
            </div>
          </div>
          <div>
            <label className={labelCls}>Expected back by (optional)</label>
            <input
              type="date"
              className={inputCls}
              value={form.dueDate}
              min={form.date || undefined}
              onChange={(e) => setForm({ ...form, dueDate: e.target.value })}
            />
          </div>
          <div>
            <label className={labelCls}>Notes (optional)</label>
            <input
              className={inputCls}
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              placeholder="e.g. For medical bills"
            />
          </div>
          {formError && <p className="text-xs font-semibold text-rose-600 dark:text-rose-400">{formError}</p>}
          <button type="submit" className="hidden" aria-hidden="true" tabIndex={-1} />
        </form>
      </Modal>

      {/* Clear (repaid) */}
      <Modal
        isOpen={!!clearing}
        onClose={() => setClearing(null)}
        title="Mark as Cleared"
        subtitle={clearing ? `${clearing.person} paid you back` : ''}
        maxWidth="max-w-md"
        footer={
          <>
            <Button variant="secondary" onClick={() => setClearing(null)} disabled={busy}>
              Cancel
            </Button>
            <Button variant="success" icon={CheckCircle2} onClick={confirmClear} loading={busy}>
              Clear & Add to Income
            </Button>
          </>
        }
      >
        {clearing && (
          <div className="space-y-4">
            <div className="neu-inset rounded-2xl p-4 text-center">
              <p className="text-xs text-slate-500 dark:text-slate-400">Amount returned</p>
              <p className="text-2xl font-extrabold text-emerald-600 dark:text-emerald-400 mt-0.5">
                {formatRupees(clearing.amount)}
              </p>
            </div>
            <div>
              <label className={labelCls}>Received on</label>
              <input
                type="date"
                className={inputCls}
                value={clearDate}
                min={clearing.date || undefined}
                onChange={(e) => setClearDate(e.target.value)}
              />
            </div>
            <p className="flex items-start gap-2 text-xs text-slate-500 dark:text-slate-400">
              <Info className="w-4 h-4 shrink-0 text-indigo-500 mt-px" />
              <span>
                An Income entry <strong className="text-slate-700 dark:text-slate-200">“Loan repaid – {clearing.person}”</strong>{' '}
                will be added automatically. You can undo this with Reopen.
              </span>
            </p>
          </div>
        )}
      </Modal>

      <ConfirmDialog
        isOpen={!!reopening}
        onClose={() => setReopening(null)}
        onConfirm={confirmReopen}
        title="Reopen this lend?"
        message={
          reopening
            ? `It will be marked Pending again and the linked "Loan repaid – ${reopening.person}" income entry will be removed.`
            : ''
        }
        confirmText="Reopen"
        confirmVariant="primary"
        loading={busy}
      />

      <ConfirmDialog
        isOpen={!!deleteId}
        onClose={() => setDeleteId(null)}
        onConfirm={confirmDelete}
        title="Delete lend record?"
        message="This removes the lend record. If it was already cleared, the income entry it created is kept."
        loading={busy}
      />
    </div>
  );
}
