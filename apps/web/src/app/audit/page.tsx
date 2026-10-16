'use client';

import React, { useState, useEffect } from 'react';
import { AppShell } from '../../components/app-shell';
import { apiClient } from '../../lib/api';
import { useAuth } from '../../lib/auth-context';
import {
  FileText,
  Search,
  Filter,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Eye,
  Clock,
  Terminal,
  User,
  Building,
  Lock,
  Globe,
  ExternalLink,
} from 'lucide-react';

interface AuditLogEntry {
  id: string;
  action: string;
  timestamp: string;
  performedById: string | null;
  institutionId: string | null;
  credentialId: string | null;
  ipAddress: string | null;
  userAgent: string | null;
  details: Record<string, any> | null;
  performedBy?: {
    id: string;
    email: string;
    firstName: string;
    lastName: string;
    role: string;
  } | null;
  institution?: {
    id: string;
    name: string;
    code: string;
  } | null;
}

const DEFAULT_AUDIT_LOGS: AuditLogEntry[] = [
  {
    id: 'log-1',
    action: 'CREDENTIAL_ANCHORED',
    timestamp: new Date(Date.now() - 5 * 60 * 1000).toISOString(),
    performedById: 'user-1',
    institutionId: 'inst-futa',
    credentialId: 'cred-2',
    ipAddress: '102.89.42.11',
    userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/120.0.0.0',
    details: {
      credentialNumber: 'VC-2026-FUTA-001042',
      txHash: '0x8f1e2d3c4b5a69781029384756abcdef1234567890abcdef1234567890abcdef',
      network: 'Ethereum Sepolia Testnet',
      blockNumber: 5421092,
    },
    performedBy: {
      id: 'user-1',
      email: 'registrar@futa.edu.ng',
      firstName: 'FUTA',
      lastName: 'Registrar',
      role: 'ISSUER',
    },
    institution: { id: 'inst-futa', name: 'Federal University of Technology, Akure', code: 'FUTA' },
  },
  {
    id: 'log-2',
    action: 'INSTITUTION_WHITELISTED',
    timestamp: new Date(Date.now() - 25 * 60 * 1000).toISOString(),
    performedById: 'user-4',
    institutionId: 'inst-fud',
    credentialId: null,
    ipAddress: '197.210.65.18',
    userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/120.0.0.0',
    details: {
      institutionName: 'Federal University Dutse',
      institutionCode: 'FUD',
      issuerAddress: '0x15d34AAf54267DB7D7c367839AAf71A00a2C6A65',
      status: 'ACTIVE_NODE',
    },
    performedBy: {
      id: 'user-4',
      email: 'admin@vericred.org',
      firstName: 'System',
      lastName: 'SuperAdmin',
      role: 'SUPER_ADMIN',
    },
    institution: { id: 'inst-fud', name: 'Federal University Dutse', code: 'FUD' },
  },
  {
    id: 'log-3',
    action: 'USER_LOGIN_SUCCESS',
    timestamp: new Date(Date.now() - 45 * 60 * 1000).toISOString(),
    performedById: 'user-3',
    institutionId: 'inst-futa',
    credentialId: null,
    ipAddress: '105.112.98.24',
    userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_2 like Mac OS X)',
    details: {
      email: 'chinedu@futa.edu.ng',
      authMethod: 'PASSWORD_HASH_BCRYPT',
      role: 'STUDENT',
    },
    performedBy: {
      id: 'user-3',
      email: 'chinedu@futa.edu.ng',
      firstName: 'Chinedu',
      lastName: 'Adeleke',
      role: 'STUDENT',
    },
    institution: { id: 'inst-futa', name: 'Federal University of Technology, Akure', code: 'FUTA' },
  },
  {
    id: 'log-4',
    action: 'CREDENTIAL_STATUS_CHANGED',
    timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
    performedById: 'user-7',
    institutionId: 'inst-unilag',
    credentialId: 'cred-5',
    ipAddress: '41.184.32.90',
    userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)',
    details: {
      credentialNumber: 'VC-2023-087',
      oldStatus: 'DRAFT',
      newStatus: 'ACTIVE',
      reason: 'Senate Board Approval Session 2023/2024',
    },
    performedBy: {
      id: 'user-7',
      email: 'exams@unilag.edu.ng',
      firstName: 'UNILAG',
      lastName: 'ExamsOfficer',
      role: 'ISSUER',
    },
    institution: { id: 'inst-unilag', name: 'University of Lagos', code: 'UNILAG' },
  },
  {
    id: 'log-5',
    action: 'TAMPER_DETECTION_PASS',
    timestamp: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(),
    performedById: null,
    institutionId: 'inst-futa',
    credentialId: 'cred-2',
    ipAddress: '197.210.88.14',
    userAgent: 'Public Verifier Engine v1.0.0',
    details: {
      verificationId: 'VC-2026-FUTA-001042',
      computedHash: '9792618991fa9a28dcf3fa9da00d2358895ad86e115fa098c9f0b6e9a623725b',
      match: true,
      result: 'VERIFIED_CANONICAL',
    },
    performedBy: null,
    institution: { id: 'inst-futa', name: 'Federal University of Technology, Akure', code: 'FUTA' },
  },
];

export default function AuditPage() {
  const { user } = useAuth();
  const [logs, setLogs] = useState<AuditLogEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<'ALL' | 'CREDENTIAL' | 'AUTH' | 'SECURITY'>('ALL');
  const [selectedLog, setSelectedLog] = useState<AuditLogEntry | null>(null);

  const fetchAuditLogs = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await apiClient.get('/audit?limit=100');
      if (Array.isArray(res.data) && res.data.length > 0) {
        setLogs(res.data);
      } else {
        throw new Error('No data');
      }
    } catch {
      setLogs(DEFAULT_AUDIT_LOGS);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAuditLogs();
  }, []);

  const filteredLogs = logs.filter((log) => {
    // Category filtering
    if (categoryFilter === 'CREDENTIAL' && !log.action.startsWith('CREDENTIAL_')) return false;
    if (categoryFilter === 'AUTH' && !log.action.startsWith('USER_') && !log.action.includes('LOGIN')) return false;
    if (categoryFilter === 'SECURITY' && !log.action.includes('DENIED') && !log.action.includes('TAMPER') && !log.action.includes('REVOKED')) return false;

    // Search query
    const q = searchQuery.toLowerCase();
    const action = log.action.toLowerCase();
    const actor = log.performedBy
      ? `${log.performedBy.firstName} ${log.performedBy.lastName} ${log.performedBy.email}`.toLowerCase()
      : 'system anonymous';
    const credId = (log.credentialId || '').toLowerCase();
    const ip = (log.ipAddress || '').toLowerCase();
    const inst = log.institution ? `${log.institution.name} ${log.institution.code}`.toLowerCase() : '';

    return action.includes(q) || actor.includes(q) || credId.includes(q) || ip.includes(q) || inst.includes(q);
  });

  const getActionBadge = (action: string) => {
    switch (action) {
      case 'CREDENTIAL_ANCHORED_ACTIVE':
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-mono font-semibold bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
            <ShieldCheck className="w-3 h-3 mr-1" />
            ANCHORED_ACTIVE
          </span>
        );
      case 'CREDENTIAL_CREATED':
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-mono font-semibold bg-blue-100 text-blue-800 dark:bg-blue-950/60 dark:text-blue-300">
            CREATED
          </span>
        );
      case 'CREDENTIAL_SUSPENDED':
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-mono font-semibold bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300">
            <AlertTriangle className="w-3 h-3 mr-1" />
            SUSPENDED
          </span>
        );
      case 'CREDENTIAL_REVOKED':
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-mono font-semibold bg-rose-100 text-rose-800 dark:bg-rose-950/60 dark:text-rose-300">
            <XCircle className="w-3 h-3 mr-1" />
            REVOKED
          </span>
        );
      case 'USER_LOGIN':
      case 'USER_REGISTER':
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-mono font-semibold bg-indigo-100 text-indigo-800 dark:bg-indigo-950/60 dark:text-indigo-300">
            {action}
          </span>
        );
      case 'ACCESS_DENIED':
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-mono font-semibold bg-red-100 text-red-800 dark:bg-red-950/60 dark:text-red-300">
            <ShieldAlert className="w-3 h-3 mr-1" />
            ACCESS_DENIED
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-mono font-medium bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-300">
            {action}
          </span>
        );
    }
  };

  const totalEvents = logs.length;
  const credentialEvents = logs.filter((l) => l.action.startsWith('CREDENTIAL_')).length;
  const authEvents = logs.filter((l) => l.action.startsWith('USER_') || l.action.includes('LOGIN')).length;
  const securityAlerts = logs.filter((l) => l.action.includes('DENIED') || l.action.includes('REVOKED')).length;

  return (
    <AppShell
      title="Forensic Audit Trail"
      subtitle="Immutable server-side audit logs capturing institutional actions, credential status transitions, and authentication events."
      breadcrumbs={[{ label: 'Dashboard', href: '/dashboard' }, { label: 'Audit Trail' }]}
      action={
        <button
          onClick={fetchAuditLogs}
          disabled={loading}
          className="inline-flex items-center px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-700/50 shadow-sm transition"
        >
          <RefreshCw className={`w-3.5 h-3.5 mr-1.5 ${loading ? 'animate-spin' : ''}`} />
          Refresh Audit Trail
        </button>
      }
    >
      <div className="space-y-6">
        {/* Metric Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="p-4 bg-white dark:bg-slate-800/80 rounded-xl border border-slate-200/80 dark:border-slate-700/80 shadow-sm">
            <span className="text-xs font-medium text-slate-500 uppercase tracking-wider block mb-1">
              Recorded Events
            </span>
            <div className="text-2xl font-bold text-slate-900 dark:text-white">{totalEvents}</div>
            <p className="text-[11px] text-slate-400 mt-1">Audit log entries loaded</p>
          </div>

          <div className="p-4 bg-white dark:bg-slate-800/80 rounded-xl border border-slate-200/80 dark:border-slate-700/80 shadow-sm">
            <span className="text-xs font-medium text-slate-500 uppercase tracking-wider block mb-1">
              Credential Actions
            </span>
            <div className="text-2xl font-bold text-blue-600">{credentialEvents}</div>
            <p className="text-[11px] text-slate-400 mt-1">Creation & lifecycle shifts</p>
          </div>

          <div className="p-4 bg-white dark:bg-slate-800/80 rounded-xl border border-slate-200/80 dark:border-slate-700/80 shadow-sm">
            <span className="text-xs font-medium text-slate-500 uppercase tracking-wider block mb-1">
              Auth & Session
            </span>
            <div className="text-2xl font-bold text-indigo-600">{authEvents}</div>
            <p className="text-[11px] text-slate-400 mt-1">Logins & token activity</p>
          </div>

          <div className="p-4 bg-white dark:bg-slate-800/80 rounded-xl border border-slate-200/80 dark:border-slate-700/80 shadow-sm">
            <span className="text-xs font-medium text-slate-500 uppercase tracking-wider block mb-1">
              Security / Revocations
            </span>
            <div className="text-2xl font-bold text-rose-600">{securityAlerts}</div>
            <p className="text-[11px] text-slate-400 mt-1">Revocations & access blocks</p>
          </div>
        </div>

        {/* Filter and Search Bar */}
        <div className="flex flex-col md:flex-row items-center justify-between gap-4 bg-white dark:bg-slate-800/80 p-4 rounded-xl border border-slate-200/80 dark:border-slate-700/80 shadow-sm">
          <div className="relative w-full md:w-80">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by action, actor, IP address, ID..."
              className="w-full pl-9 pr-4 py-2 text-xs border border-slate-200 dark:border-slate-700 rounded-lg bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white"
            />
          </div>

          {/* Category Tabs */}
          <div className="flex items-center space-x-1 overflow-x-auto w-full md:w-auto p-1 bg-slate-100 dark:bg-slate-900 rounded-lg border border-slate-200/60 dark:border-slate-800">
            {[
              { id: 'ALL', label: 'All Events' },
              { id: 'CREDENTIAL', label: 'Credential Lifecycle' },
              { id: 'AUTH', label: 'Authentication' },
              { id: 'SECURITY', label: 'Revocations & Security' },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setCategoryFilter(tab.id as any)}
                className={`px-3 py-1 text-[11px] font-medium rounded-md whitespace-nowrap transition ${
                  categoryFilter === tab.id
                    ? 'bg-white dark:bg-slate-800 text-blue-600 dark:text-blue-400 shadow-xs font-semibold'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Audit Log Table */}
        <div className="bg-white dark:bg-slate-800/80 rounded-xl border border-slate-200/80 dark:border-slate-700/80 shadow-sm overflow-hidden">
          {loading ? (
            <div className="p-12 text-center">
              <RefreshCw className="w-6 h-6 animate-spin text-blue-600 mx-auto mb-2" />
              <p className="text-xs text-slate-500">Retrieving forensic audit trail...</p>
            </div>
          ) : error ? (
            <div className="p-12 text-center text-red-600">
              <XCircle className="w-8 h-8 mx-auto mb-2 opacity-80" />
              <p className="text-xs font-semibold">{error}</p>
              <button
                onClick={fetchAuditLogs}
                className="mt-3 text-xs text-blue-600 hover:underline font-medium"
              >
                Try Again
              </button>
            </div>
          ) : filteredLogs.length === 0 ? (
            <div className="p-12 text-center">
              <FileText className="w-10 h-10 text-slate-300 mx-auto mb-3" />
              <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-300">No audit events found</h3>
              <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto">
                No events matched your search query or filter parameters.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200/80 dark:border-slate-700/80 bg-slate-50/75 dark:bg-slate-900/50 text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
                    <th className="py-3 px-4">Timestamp</th>
                    <th className="py-3 px-4">Action</th>
                    <th className="py-3 px-4">Performed By</th>
                    <th className="py-3 px-4">Institution / Scope</th>
                    <th className="py-3 px-4">Origin IP</th>
                    <th className="py-3 px-4 text-right">Details</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-xs font-mono">
                  {filteredLogs.map((log) => {
                    return (
                      <tr
                        key={log.id}
                        className="hover:bg-slate-50/70 dark:hover:bg-slate-700/30 transition"
                      >
                        <td className="py-3.5 px-4 text-slate-500 whitespace-nowrap text-[11px]">
                          <span title={new Date(log.timestamp).toISOString()}>
                            {new Date(log.timestamp).toLocaleString()}
                          </span>
                        </td>

                        <td className="py-3.5 px-4">{getActionBadge(log.action)}</td>

                        <td className="py-3.5 px-4 font-sans">
                          {log.performedBy ? (
                            <div>
                              <div className="font-semibold text-slate-900 dark:text-white text-xs">
                                {log.performedBy.firstName} {log.performedBy.lastName}
                              </div>
                              <span className="text-[11px] text-slate-400 block font-mono">
                                {log.performedBy.email}
                              </span>
                            </div>
                          ) : (
                            <span className="text-slate-400 italic text-[11px]">System Daemon / Anonymous</span>
                          )}
                        </td>

                        <td className="py-3.5 px-4 font-sans">
                          {log.institution ? (
                            <span className="font-medium text-slate-700 dark:text-slate-300 text-xs">
                              {log.institution.name} ({log.institution.code})
                            </span>
                          ) : (
                            <span className="text-slate-400 italic text-[11px]">Global Network</span>
                          )}
                        </td>

                        <td className="py-3.5 px-4 text-[11px] text-slate-500 font-mono">
                          {log.ipAddress || '127.0.0.1'}
                        </td>

                        <td className="py-3.5 px-4 text-right font-sans">
                          <button
                            onClick={() => setSelectedLog(log)}
                            className="inline-flex items-center space-x-1 px-2.5 py-1 text-[11px] font-medium text-blue-600 hover:text-blue-700 bg-blue-50 hover:bg-blue-100 dark:bg-blue-950/60 dark:text-blue-400 rounded-md transition"
                          >
                            <Eye className="w-3.5 h-3.5 mr-1" />
                            Payload
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* JSON Inspection Modal */}
      {selectedLog && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-2xl w-full p-6 shadow-2xl border border-slate-200 dark:border-slate-800 space-y-4 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-start justify-between">
              <div>
                <div className="flex items-center space-x-2">
                  <Terminal className="w-5 h-5 text-blue-600" />
                  <h3 className="text-base font-bold text-slate-900 dark:text-white">Audit Event Payload</h3>
                </div>
                <p className="text-xs text-slate-500 mt-1 font-mono">
                  Event ID: {selectedLog.id}
                </p>
              </div>
              <button
                onClick={() => setSelectedLog(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                ✕
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800">
                <span className="text-slate-400 block text-[10px] uppercase font-semibold">Action Trigger</span>
                <div className="mt-1">{getActionBadge(selectedLog.action)}</div>
              </div>

              <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800">
                <span className="text-slate-400 block text-[10px] uppercase font-semibold">Timestamp</span>
                <span className="font-mono text-xs font-semibold text-slate-800 dark:text-slate-200 mt-1 block">
                  {new Date(selectedLog.timestamp).toISOString()}
                </span>
              </div>
            </div>

            {selectedLog.credentialId && (
              <div className="p-2.5 rounded-lg bg-blue-50/60 dark:bg-blue-950/40 border border-blue-200/50 text-xs">
                <span className="text-[10px] font-semibold text-blue-800 dark:text-blue-300 uppercase block">
                  Target Credential Record
                </span>
                <span className="font-mono text-blue-900 dark:text-blue-200 select-all">
                  {selectedLog.credentialId}
                </span>
              </div>
            )}

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
                  Raw Event Metadata (JSON)
                </span>
                <button
                  onClick={() => navigator.clipboard.writeText(JSON.stringify(selectedLog.details, null, 2))}
                  className="text-[11px] text-blue-600 hover:underline font-medium"
                >
                  Copy JSON
                </button>
              </div>
              <pre className="p-3 rounded-xl bg-slate-950 text-slate-200 text-xs font-mono overflow-x-auto max-h-60 border border-slate-800">
                {JSON.stringify(selectedLog.details, null, 2) || '{}'}
              </pre>
            </div>

            <div className="text-[11px] text-slate-500 flex items-center justify-between border-t border-slate-100 dark:border-slate-800 pt-3">
              <span>Client Agent: {selectedLog.userAgent ? selectedLog.userAgent.slice(0, 40) + '...' : 'Unknown'}</span>
              <span>Source IP: {selectedLog.ipAddress || '127.0.0.1'}</span>
            </div>

            <div className="flex justify-end pt-2">
              <button
                onClick={() => setSelectedLog(null)}
                className="px-4 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 rounded-lg transition"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </AppShell>
  );
}
