'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';

interface AuditLogItem {
  id: string;
  adminName: string;
  action: string;
  targetType: string;
  targetId: string;
  details: string;
  ipAddress?: string;
  createdAt: string;
}

export default function AdminAuditPage() {
  const [auditLogs, setAuditLogs] = useState<AuditLogItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [toastMessage, setToastMessage] = useState<{ text: string; type: 'success' | 'error' } | null>(null);

  function showToast(text: string, type: 'success' | 'error' = 'success') {
    setToastMessage({ text, type });
    setTimeout(() => setToastMessage(null), 4000);
  }

  async function loadAuditLogs() {
    setRefreshing(true);
    try {
      const res = await fetch('/api/admin/audit-logs');
      if (res.ok) {
        const data = await res.json();
        setAuditLogs(data.logs || []);
      }
    } catch (err: any) {
      console.error('Failed to load audit logs:', err);
      showToast('Could not load audit logs', 'error');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }

  useEffect(() => {
    loadAuditLogs();
  }, []);

  const actionColors: Record<string, string> = {
    'CREATE': 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300',
    'UPDATE': 'bg-blue-100 dark:bg-blue-950/60 text-blue-800 dark:text-blue-300',
    'DELETE': 'bg-rose-100 dark:bg-rose-950/60 text-rose-800 dark:text-rose-300',
    'LOGIN': 'bg-purple-100 dark:bg-purple-950/60 text-purple-800 dark:text-purple-300',
    'LOGOUT': 'bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-300',
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#070b13] text-slate-800 dark:text-slate-100 font-sans transition-colors duration-300">
      {/* Toast Notification */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className={`fixed top-4 right-4 z-50 px-4 py-3 rounded-xl shadow-xl flex items-center gap-3 text-sm font-semibold border backdrop-blur-md transition-all animate-bounce ${
            toastMessage.type === 'success'
              ? 'bg-emerald-950/90 border-emerald-500/50 text-emerald-200'
              : 'bg-rose-950/90 border-rose-500/50 text-rose-200'
          }`}
        >
          <span>{toastMessage.type === 'success' ? '✅' : '⚠️'}</span>
          <span>{toastMessage.text}</span>
        </div>
      )}

      {/* Header */}
      <header className="sticky top-0 z-30 w-full bg-white/95 dark:bg-[#0d1424]/95 backdrop-blur-md border-b border-slate-200/80 dark:border-slate-800/80 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Link href="/dashboard/admin" className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-slate-900 to-rose-900 dark:from-rose-700 dark:to-rose-900 flex items-center justify-center text-lg text-white shadow-md">
                🛡️
              </div>
              <div className="flex flex-col">
                <span className="font-extrabold text-base tracking-tight text-slate-900 dark:text-white leading-tight">
                  Audit <span className="text-rose-600 dark:text-rose-400 font-bold">Trail</span>
                </span>
                <span className="text-[11px] text-slate-400 dark:text-slate-400 font-medium">
                  System activity and security logs
                </span>
              </div>
            </Link>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <button
              onClick={loadAuditLogs}
              disabled={refreshing}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-all shadow-sm active:scale-95"
            >
              <span className={`text-sm ${refreshing ? 'animate-spin' : ''}`}>🔄</span>
              <span className="hidden md:inline">{refreshing ? 'Syncing…' : 'Refresh'}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-8 py-6 space-y-6">
        {loading ? (
          <div className="py-24 text-center space-y-3">
            <div className="w-12 h-12 border-4 border-rose-500 border-t-transparent rounded-full animate-spin mx-auto" />
            <p className="text-slate-600 dark:text-slate-400 font-semibold text-sm">Loading audit logs...</p>
          </div>
        ) : (
          <>
            {/* Audit Stats */}
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
              <div className="p-5 rounded-2xl bg-white dark:bg-[#0d1424] border border-slate-200/80 dark:border-slate-800 shadow-sm hover:shadow-md transition-all">
                <div className="flex items-center justify-between">
                  <span className="text-2xl p-2 rounded-xl bg-slate-100 dark:bg-slate-800">📋</span>
                </div>
                <div className="text-xs font-bold text-slate-400 dark:text-slate-400 uppercase tracking-wider mt-3">
                  Total Logs
                </div>
                <div className="text-2xl font-black text-slate-900 dark:text-white mt-1">{auditLogs.length}</div>
              </div>

              <div className="p-5 rounded-2xl bg-white dark:bg-[#0d1424] border border-slate-200/80 dark:border-slate-800 shadow-sm hover:shadow-md transition-all">
                <div className="flex items-center justify-between">
                  <span className="text-2xl p-2 rounded-xl bg-emerald-100 dark:bg-emerald-950/60">➕</span>
                </div>
                <div className="text-xs font-bold text-slate-400 dark:text-slate-400 uppercase tracking-wider mt-3">
                  Creates
                </div>
                <div className="text-2xl font-black text-slate-900 dark:text-white mt-1">
                  {auditLogs.filter((l) => l.action === 'CREATE').length}
                </div>
              </div>

              <div className="p-5 rounded-2xl bg-white dark:bg-[#0d1424] border border-slate-200/80 dark:border-slate-800 shadow-sm hover:shadow-md transition-all">
                <div className="flex items-center justify-between">
                  <span className="text-2xl p-2 rounded-xl bg-blue-100 dark:bg-blue-950/60">✏️</span>
                </div>
                <div className="text-xs font-bold text-slate-400 dark:text-slate-400 uppercase tracking-wider mt-3">
                  Updates
                </div>
                <div className="text-2xl font-black text-slate-900 dark:text-white mt-1">
                  {auditLogs.filter((l) => l.action === 'UPDATE').length}
                </div>
              </div>

              <div className="p-5 rounded-2xl bg-white dark:bg-[#0d1424] border border-slate-200/80 dark:border-slate-800 shadow-sm hover:shadow-md transition-all">
                <div className="flex items-center justify-between">
                  <span className="text-2xl p-2 rounded-xl bg-rose-100 dark:bg-rose-950/60">🗑️</span>
                </div>
                <div className="text-xs font-bold text-slate-400 dark:text-slate-400 uppercase tracking-wider mt-3">
                  Deletes
                </div>
                <div className="text-2xl font-black text-slate-900 dark:text-white mt-1">
                  {auditLogs.filter((l) => l.action === 'DELETE').length}
                </div>
              </div>
            </div>

            {/* Audit Logs Table */}
            <div className="p-6 rounded-2xl bg-white dark:bg-[#0d1424] border border-slate-200/80 dark:border-slate-800 shadow-sm">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-base font-bold text-slate-900 dark:text-white">
                  Recent Activity ({auditLogs.length})
                </h2>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-slate-800">
                      <th className="text-left py-3 px-4 font-bold text-slate-500 dark:text-slate-400 uppercase text-xs">Admin</th>
                      <th className="text-left py-3 px-4 font-bold text-slate-500 dark:text-slate-400 uppercase text-xs">Action</th>
                      <th className="text-left py-3 px-4 font-bold text-slate-500 dark:text-slate-400 uppercase text-xs">Target</th>
                      <th className="text-left py-3 px-4 font-bold text-slate-500 dark:text-slate-400 uppercase text-xs">Details</th>
                      <th className="text-left py-3 px-4 font-bold text-slate-500 dark:text-slate-400 uppercase text-xs">IP Address</th>
                      <th className="text-left py-3 px-4 font-bold text-slate-500 dark:text-slate-400 uppercase text-xs">Time</th>
                    </tr>
                  </thead>
                  <tbody>
                    {auditLogs.map((log) => (
                      <tr key={log.id} className="border-b border-slate-100 dark:border-slate-800/60 hover:bg-slate-50 dark:hover:bg-slate-900/40 transition-colors">
                        <td className="py-3 px-4">
                          <div className="font-semibold text-slate-900 dark:text-white">{log.adminName}</div>
                        </td>
                        <td className="py-3 px-4">
                          <span className={`px-2 py-1 rounded-md text-xs font-bold uppercase ${actionColors[log.action] || 'bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-300'}`}>
                            {log.action}
                          </span>
                        </td>
                        <td className="py-3 px-4">
                          <div className="text-slate-900 dark:text-white">{log.targetType}</div>
                          <div className="text-xs text-slate-500 dark:text-slate-400">{log.targetId.slice(0, 8)}...</div>
                        </td>
                        <td className="py-3 px-4">
                          <div className="text-slate-900 dark:text-white max-w-[200px] truncate">{log.details}</div>
                        </td>
                        <td className="py-3 px-4">
                          <div className="text-slate-900 dark:text-white font-mono text-xs">{log.ipAddress || 'N/A'}</div>
                        </td>
                        <td className="py-3 px-4">
                          <div className="text-slate-900 dark:text-white">{new Date(log.createdAt).toLocaleString()}</div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}
      </main>
    </div>
  );
}
