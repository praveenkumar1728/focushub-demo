import React, { useState, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import {
  Menu,
  WifiOff,
  Download,
  RotateCcw,
  Sun,
  Moon,
  FileJson,
  Upload,
  Share2,
} from 'lucide-react';
import { useData } from '../../context/DataContext';
import { useTheme } from '../../context/ThemeContext';
import { useOnlineStatus } from '../../hooks/useOnlineStatus';
import { usePWA } from '../../hooks/usePWA';
import { Button } from '../common/Button';
import { Modal } from '../common/Modal';
import { ConfirmDialog } from '../common/ConfirmDialog';
import { UserMenu } from './UserMenu';

export function Navbar({ onOpenMobile }) {
  const location = useLocation();
    const { resetAllData, exportJsonBackup, importJsonBackup } = useData();
  const { isDark, toggleTheme } = useTheme();
  const isOnline = useOnlineStatus();
  const { isInstallable, installApp } = usePWA();

  const [isResetConfirmOpen, setIsResetConfirmOpen] = useState(false);
  const [resetting, setResetting] = useState(false);
  const [isBackupModalOpen, setIsBackupModalOpen] = useState(false);
  const [importing, setImporting] = useState(false);
  const fileInputRef = useRef(null);

  const getPageTitle = () => {
    switch (location.pathname) {
      case '/':
        return 'Personal Dashboard';
      case '/income':
        return 'Income';
      case '/expenses':
        return 'Expenses';
      case '/learnings':
        return 'Learning Progress';
      case '/lend':
        return 'Lend';
      case '/users':
        return 'Users';
      case '/permissions':
        return 'Permissions';
      default:
        return 'FocusHub V1';
    }
  };


  const handleResetData = async () => {
    setResetting(true);
    await resetAllData();
    setResetting(false);
    setIsResetConfirmOpen(false);
  };

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      setImporting(true);
      await importJsonBackup(file);
      setIsBackupModalOpen(false);
    } catch (err) {
      // toast shown in context
    } finally {
      setImporting(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  return (
    <header className="h-16 sm:h-20 neu-page border-b neu-divider px-3 sm:px-6 lg:px-8 flex items-center justify-between gap-2 shrink-0 sticky top-0 z-30 transition-colors duration-150">
      {/* Left: Mobile menu & Page Title */}
      <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
        <button
          onClick={onOpenMobile}
          className="w-10 h-10 shrink-0 flex items-center justify-center rounded-2xl neu-raised text-slate-600 dark:text-slate-300 active:neu-inset lg:hidden transition cursor-pointer"
          aria-label="Open menu"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div className="min-w-0">
          <h1 className="truncate text-base sm:text-2xl font-extrabold text-slate-800 dark:text-slate-100 tracking-tight">
            {getPageTitle()}
          </h1>
        </div>
      </div>

      {/* Right: Actions, Offline badge, Sync/Backup, Theme toggle, PWA install & user */}
      <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
        {/* Offline Badge */}
        {!isOnline && (
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-50 dark:bg-amber-950/60 border border-amber-200 dark:border-amber-800 text-amber-800 dark:text-amber-300 text-xs font-semibold animate-pulse">
            <WifiOff className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Offline Mode</span>
          </div>
        )}

        {/* JSON Sync / Backup Button */}
        <div className="hidden sm:block">
          <Button
            size="sm"
            variant="secondary"
            icon={FileJson}
            onClick={() => setIsBackupModalOpen(true)}
            title="Backup & Sync via JSON across devices"
            className="text-xs"
          >
            Sync JSON
          </Button>
        </div>

        {/* Theme Toggle Button (Light / Dark) */}
        <button
          onClick={toggleTheme}
          className="w-9 h-9 flex items-center justify-center rounded-full neu-raised text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 active:neu-inset transition cursor-pointer"
          title={isDark ? 'Switch to Light mode' : 'Switch to Dark mode'}
          aria-label="Toggle color theme"
        >
          {isDark ? (
            <Sun className="w-4 h-4 text-amber-400 hover:rotate-45 transition-transform" />
          ) : (
            <Moon className="w-4 h-4 text-slate-600 hover:-rotate-12 transition-transform" />
          )}
        </button>

        {/* PWA Install Button */}
        {isInstallable && (
          <div className="hidden md:block">
            <Button size="sm" variant="outline" icon={Download} onClick={installApp}>
              Install App
            </Button>
          </div>
        )}

        {/* Reset / Clear Data */}
        <div className="hidden sm:block">
          <Button
            size="sm"
            variant="ghost"
            icon={RotateCcw}
            onClick={() => setIsResetConfirmOpen(true)}
            title="Reset application to clean state"
            className="text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
          >
            <span className="hidden md:inline">Reset</span>
          </Button>
        </div>

        {/* Active User — profile dropdown */}
        <UserMenu
          mobileActions={[
            { label: 'Sync JSON', icon: FileJson, onClick: () => setIsBackupModalOpen(true) },
            ...(isInstallable ? [{ label: 'Install App', icon: Download, onClick: installApp }] : []),
            { label: 'Reset data', icon: RotateCcw, onClick: () => setIsResetConfirmOpen(true) },
          ]}
        />
      </div>

      {/* JSON Backup & Multi-Device Sync Modal */}
      <Modal
        isOpen={isBackupModalOpen}
        onClose={() => setIsBackupModalOpen(false)}
        title="Multi-Device Data Sync (JSON)"
        subtitle="Export or Import your entire FocusHub data file across devices"
        maxWidth="max-w-md"
        footer={
          <Button variant="secondary" onClick={() => setIsBackupModalOpen(false)}>
            Close
          </Button>
        }
      >
        <div className="space-y-4">
          <div className="p-4 bg-indigo-50 dark:bg-indigo-950/50 rounded-2xl text-xs text-indigo-900 dark:text-indigo-200 leading-relaxed">
            <div className="flex items-start gap-2.5">
              <Share2 className="w-4 h-4 text-indigo-600 dark:text-indigo-400 shrink-0 mt-0.5" />
              <div>
                <p className="font-bold">How to use across multiple devices:</p>
                <ol className="list-decimal ml-4 mt-1 space-y-1">
                  <li>Click <strong>Export JSON Backup</strong> on your current device.</li>
                  <li>Send the downloaded <code className="font-mono bg-white dark:bg-slate-800 px-1 rounded">.json</code> file to your other phone or PC (via WhatsApp, Google Drive, email).</li>
                  <li>Open FocusHub on that device and click <strong>Restore from JSON</strong>!</li>
                </ol>
              </div>
            </div>
          </div>

          <div className="space-y-3 pt-1">
            {/* Export JSON Button */}
            <div className="p-3.5 rounded-2xl neu-inset flex items-center justify-between">
              <div>
                <p className="text-xs font-bold text-slate-900 dark:text-slate-100">Export All Data</p>
                <p className="text-2xs text-slate-500 dark:text-slate-400">Download complete data as a single JSON file</p>
              </div>
              <Button
                size="sm"
                variant="primary"
                icon={Download}
                onClick={exportJsonBackup}
              >
                Export JSON
              </Button>
            </div>

            {/* Import JSON Button */}
            <div className="p-3.5 rounded-2xl neu-inset flex items-center justify-between">
              <div>
                <p className="text-xs font-bold text-slate-900 dark:text-slate-100">Restore Data</p>
                <p className="text-2xs text-slate-500 dark:text-slate-400">Load records from a FocusHub JSON file</p>
              </div>
              <div>
                <input
                  type="file"
                  accept=".json,application/json"
                  ref={fileInputRef}
                  onChange={handleFileChange}
                  className="hidden"
                />
                <Button
                  size="sm"
                  variant="outline"
                  icon={Upload}
                  loading={importing}
                  onClick={() => fileInputRef.current?.click()}
                >
                  Import JSON
                </Button>
              </div>
            </div>
          </div>
        </div>
      </Modal>

      {/* Reset confirmation dialog */}
      <ConfirmDialog
        isOpen={isResetConfirmOpen}
        onClose={() => setIsResetConfirmOpen(false)}
        onConfirm={handleResetData}
        title="Reset Application Data?"
        message="This will clear your records and reset FocusHub V1 to a clean state. Are you sure?"
        confirmText="Confirm Reset"
        confirmVariant="danger"
        loading={resetting}
      />
    </header>
  );
}
