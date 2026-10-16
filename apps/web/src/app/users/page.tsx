'use client';

import React, { useState, useEffect } from 'react';
import { AppShell } from '../../components/app-shell';
import { apiClient } from '../../lib/api';
import { useAuth } from '../../lib/auth-context';
import {
  Users,
  Search,
  Filter,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  Award,
  GraduationCap,
  Building,
  Mail,
  Calendar,
  Key,
  CheckCircle2,
  XCircle,
  Hash,
} from 'lucide-react';

interface UserRecord {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: 'SUPER_ADMIN' | 'INSTITUTION_ADMIN' | 'ISSUER' | 'STUDENT';
  matricNumber: string | null;
  walletAddress: string | null;
  institutionId: string | null;
  institution?: {
    id: string;
    name: string;
    code: string;
  } | null;
  isActive: boolean;
  createdAt: string;
}

const DEFAULT_USERS: UserRecord[] = [
  {
    id: 'user-1',
    email: 'registrar@futa.edu.ng',
    firstName: 'FUTA',
    lastName: 'Registrar',
    role: 'ISSUER',
    matricNumber: null,
    walletAddress: '0x70997970C51812dc3A010C7d01b50e0d17dc79C8',
    institutionId: 'inst-futa',
    institution: { id: 'inst-futa', name: 'Federal University of Technology, Akure', code: 'FUTA' },
    isActive: true,
    createdAt: '2024-01-15T10:00:00.000Z',
  },
  {
    id: 'user-2',
    email: 'admin@futa.edu.ng',
    firstName: 'FUTA',
    lastName: 'Admin',
    role: 'INSTITUTION_ADMIN',
    matricNumber: null,
    walletAddress: null,
    institutionId: 'inst-futa',
    institution: { id: 'inst-futa', name: 'Federal University of Technology, Akure', code: 'FUTA' },
    isActive: true,
    createdAt: '2024-01-15T11:00:00.000Z',
  },
  {
    id: 'user-3',
    email: 'chinedu@futa.edu.ng',
    firstName: 'Chinedu',
    lastName: 'Adeleke',
    role: 'STUDENT',
    matricNumber: 'CSC/2021/1042',
    walletAddress: null,
    institutionId: 'inst-futa',
    institution: { id: 'inst-futa', name: 'Federal University of Technology, Akure', code: 'FUTA' },
    isActive: true,
    createdAt: '2024-02-01T09:30:00.000Z',
  },
  {
    id: 'user-4',
    email: 'admin@vericred.org',
    firstName: 'System',
    lastName: 'SuperAdmin',
    role: 'SUPER_ADMIN',
    matricNumber: null,
    walletAddress: null,
    institutionId: null,
    institution: null,
    isActive: true,
    createdAt: '2024-01-01T00:00:00.000Z',
  },
  {
    id: 'user-5',
    email: 'registrar@fud.edu.ng',
    firstName: 'FUD',
    lastName: 'Registrar',
    role: 'ISSUER',
    matricNumber: null,
    walletAddress: '0x15d34AAf54267DB7D7c367839AAf71A00a2C6A65',
    institutionId: 'inst-fud',
    institution: { id: 'inst-fud', name: 'Federal University Dutse', code: 'FUD' },
    isActive: true,
    createdAt: '2024-03-20T12:00:00.000Z',
  },
  {
    id: 'user-6',
    email: 'aminu.garba@fud.edu.ng',
    firstName: 'Aminu',
    lastName: 'Garba',
    role: 'STUDENT',
    matricNumber: 'FUD/2021/CSC/042',
    walletAddress: null,
    institutionId: 'inst-fud',
    institution: { id: 'inst-fud', name: 'Federal University Dutse', code: 'FUD' },
    isActive: true,
    createdAt: '2024-03-25T14:10:00.000Z',
  },
  {
    id: 'user-7',
    email: 'exams@unilag.edu.ng',
    firstName: 'UNILAG',
    lastName: 'ExamsOfficer',
    role: 'ISSUER',
    matricNumber: null,
    walletAddress: '0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC',
    institutionId: 'inst-unilag',
    institution: { id: 'inst-unilag', name: 'University of Lagos', code: 'UNILAG' },
    isActive: true,
    createdAt: '2024-02-10T08:00:00.000Z',
  },
  {
    id: 'user-8',
    email: 'amina@unilag.edu.ng',
    firstName: 'Amina',
    lastName: 'Bello',
    role: 'STUDENT',
    matricNumber: 'ECN/2020/2091',
    walletAddress: null,
    institutionId: 'inst-unilag',
    institution: { id: 'inst-unilag', name: 'University of Lagos', code: 'UNILAG' },
    isActive: true,
    createdAt: '2024-02-15T15:20:00.000Z',
  },
];

export default function UsersPage() {
  const { user } = useAuth();
  const [users, setUsers] = useState<UserRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState<string>('ALL');
  const [selectedUser, setSelectedUser] = useState<UserRecord | null>(null);

  const fetchUsers = async () => {
    setLoading(true);
    setError(null);
    try {
      const url = roleFilter !== 'ALL' ? `/users?role=${roleFilter}` : '/users';
      const res = await apiClient.get(url);
      if (Array.isArray(res.data) && res.data.length > 0) {
        setUsers(res.data);
      } else {
        throw new Error('No data');
      }
    } catch {
      // Offline fallback: load default seeded users + locally registered accounts
      const localUsers = JSON.parse(localStorage.getItem('vericred_local_users') || '[]');
      const formattedLocal: UserRecord[] = localUsers.map((item: any) => ({
        id: item.user.id || 'user-' + item.email,
        email: item.user.email,
        firstName: item.user.firstName,
        lastName: item.user.lastName,
        role: item.user.role,
        matricNumber: item.user.matricNumber || null,
        walletAddress: null,
        institutionId: item.user.institutionId || 'inst-futa',
        institution: item.user.institution || { id: 'inst-futa', name: 'Federal University of Technology, Akure', code: 'FUTA' },
        isActive: true,
        createdAt: new Date().toISOString(),
      }));

      let allUsers = [...formattedLocal, ...DEFAULT_USERS];
      if (roleFilter !== 'ALL') {
        allUsers = allUsers.filter((u) => u.role === roleFilter);
      }
      setUsers(allUsers);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, [roleFilter]);

  const filtered = users.filter((u) => {
    const q = searchQuery.toLowerCase();
    const fullName = `${u.firstName} ${u.lastName}`.toLowerCase();
    const email = u.email.toLowerCase();
    const matric = (u.matricNumber || '').toLowerCase();
    const inst = (u.institution?.name || '').toLowerCase() + (u.institution?.code || '').toLowerCase();
    return fullName.includes(q) || email.includes(q) || matric.includes(q) || inst.includes(q);
  });

  const countByRole = {
    total: users.length,
    superAdmin: users.filter((u) => u.role === 'SUPER_ADMIN').length,
    instAdmin: users.filter((u) => u.role === 'INSTITUTION_ADMIN').length,
    issuer: users.filter((u) => u.role === 'ISSUER').length,
    student: users.filter((u) => u.role === 'STUDENT').length,
  };

  const getRoleBadge = (role: string) => {
    switch (role) {
      case 'SUPER_ADMIN':
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold bg-purple-100 text-purple-800 dark:bg-purple-950/60 dark:text-purple-300">
            <ShieldAlert className="w-3 h-3 mr-1" />
            Super Admin
          </span>
        );
      case 'INSTITUTION_ADMIN':
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold bg-blue-100 text-blue-800 dark:bg-blue-950/60 dark:text-blue-300">
            <Building className="w-3 h-3 mr-1" />
            Institution Admin
          </span>
        );
      case 'ISSUER':
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
            <Award className="w-3 h-3 mr-1" />
            Faculty Issuer
          </span>
        );
      case 'STUDENT':
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300">
            <GraduationCap className="w-3 h-3 mr-1" />
            Student / Holder
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium bg-slate-100 text-slate-800">
            {role}
          </span>
        );
    }
  };

  return (
    <AppShell
      title="User Directory & Role Registry"
      subtitle="Access control, institutional personnel affiliation, and credential recipient identity records."
      breadcrumbs={[{ label: 'Dashboard', href: '/dashboard' }, { label: 'Users' }]}
      action={
        <button
          onClick={fetchUsers}
          disabled={loading}
          className="inline-flex items-center px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-700/50 shadow-sm transition"
        >
          <RefreshCw className={`w-3.5 h-3.5 mr-1.5 ${loading ? 'animate-spin' : ''}`} />
          Refresh Users
        </button>
      }
    >
      <div className="space-y-6">
        {/* Metric Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="p-4 bg-white dark:bg-slate-800/80 rounded-xl border border-slate-200/80 dark:border-slate-700/80 shadow-sm">
            <span className="text-xs font-medium text-slate-500 uppercase tracking-wider block mb-1">
              Total Accounts
            </span>
            <div className="text-2xl font-bold text-slate-900 dark:text-white">{countByRole.total}</div>
            <p className="text-[11px] text-slate-400 mt-1">Institutional records</p>
          </div>

          <div className="p-4 bg-white dark:bg-slate-800/80 rounded-xl border border-slate-200/80 dark:border-slate-700/80 shadow-sm">
            <span className="text-xs font-medium text-slate-500 uppercase tracking-wider block mb-1">
              Admins
            </span>
            <div className="text-2xl font-bold text-blue-600">
              {countByRole.superAdmin + countByRole.instAdmin}
            </div>
            <p className="text-[11px] text-slate-400 mt-1">Platform & Uni governance</p>
          </div>

          <div className="p-4 bg-white dark:bg-slate-800/80 rounded-xl border border-slate-200/80 dark:border-slate-700/80 shadow-sm">
            <span className="text-xs font-medium text-slate-500 uppercase tracking-wider block mb-1">
              Issuers
            </span>
            <div className="text-2xl font-bold text-emerald-600">{countByRole.issuer}</div>
            <p className="text-[11px] text-slate-400 mt-1">Authorized registrars</p>
          </div>

          <div className="p-4 bg-white dark:bg-slate-800/80 rounded-xl border border-slate-200/80 dark:border-slate-700/80 shadow-sm">
            <span className="text-xs font-medium text-slate-500 uppercase tracking-wider block mb-1">
              Students / Holders
            </span>
            <div className="text-2xl font-bold text-amber-600">{countByRole.student}</div>
            <p className="text-[11px] text-slate-400 mt-1">Credential owners</p>
          </div>
        </div>

        {/* Filter Bar */}
        <div className="flex flex-col md:flex-row items-center justify-between gap-4 bg-white dark:bg-slate-800/80 p-4 rounded-xl border border-slate-200/80 dark:border-slate-700/80 shadow-sm">
          <div className="relative w-full md:w-80">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by name, email, matriculation number..."
              className="w-full pl-9 pr-4 py-2 text-xs border border-slate-200 dark:border-slate-700 rounded-lg bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white"
            />
          </div>

          {/* Role Filter Tabs */}
          <div className="flex items-center space-x-1 overflow-x-auto w-full md:w-auto p-1 bg-slate-100 dark:bg-slate-900 rounded-lg border border-slate-200/60 dark:border-slate-800">
            {['ALL', 'SUPER_ADMIN', 'INSTITUTION_ADMIN', 'ISSUER', 'STUDENT'].map((roleKey) => (
              <button
                key={roleKey}
                onClick={() => setRoleFilter(roleKey)}
                className={`px-3 py-1 text-[11px] font-medium rounded-md whitespace-nowrap transition ${
                  roleFilter === roleKey
                    ? 'bg-white dark:bg-slate-800 text-blue-600 dark:text-blue-400 shadow-xs font-semibold'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
                }`}
              >
                {roleKey === 'ALL'
                  ? 'All Roles'
                  : roleKey === 'SUPER_ADMIN'
                  ? 'Super Admins'
                  : roleKey === 'INSTITUTION_ADMIN'
                  ? 'Uni Admins'
                  : roleKey === 'ISSUER'
                  ? 'Issuers'
                  : 'Students'}
              </button>
            ))}
          </div>
        </div>

        {/* Table of Users */}
        <div className="bg-white dark:bg-slate-800/80 rounded-xl border border-slate-200/80 dark:border-slate-700/80 shadow-sm overflow-hidden">
          {loading ? (
            <div className="p-12 text-center">
              <RefreshCw className="w-6 h-6 animate-spin text-blue-600 mx-auto mb-2" />
              <p className="text-xs text-slate-500">Querying user registry...</p>
            </div>
          ) : error ? (
            <div className="p-12 text-center text-red-600">
              <XCircle className="w-8 h-8 mx-auto mb-2 opacity-80" />
              <p className="text-xs font-semibold">{error}</p>
              <button
                onClick={fetchUsers}
                className="mt-3 text-xs text-blue-600 hover:underline font-medium"
              >
                Try Again
              </button>
            </div>
          ) : filtered.length === 0 ? (
            <div className="p-12 text-center">
              <Users className="w-10 h-10 text-slate-300 mx-auto mb-3" />
              <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-300">No users found</h3>
              <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto">
                No registered user matches your filter criteria.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200/80 dark:border-slate-700/80 bg-slate-50/75 dark:bg-slate-900/50 text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
                    <th className="py-3 px-4">User</th>
                    <th className="py-3 px-4">Role</th>
                    <th className="py-3 px-4">Institution Affiliation</th>
                    <th className="py-3 px-4">Matric / Identification</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4">Joined Date</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
                  {filtered.map((u) => {
                    const isSelf = user?.id === u.id;
                    const initials = `${u.firstName[0] || ''}${u.lastName[0] || ''}`.toUpperCase();

                    return (
                      <tr
                        key={u.id}
                        className={`hover:bg-slate-50/70 dark:hover:bg-slate-700/30 transition ${
                          isSelf ? 'bg-blue-50/30 dark:bg-blue-950/20' : ''
                        }`}
                      >
                        <td className="py-3.5 px-4">
                          <div className="flex items-center space-x-3">
                            <div className="w-8 h-8 rounded-full bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200 flex items-center justify-center font-bold text-xs flex-shrink-0">
                              {initials || 'U'}
                            </div>
                            <div>
                              <div className="font-semibold text-slate-900 dark:text-white flex items-center space-x-1.5">
                                <span>
                                  {u.firstName} {u.lastName}
                                </span>
                                {isSelf && (
                                  <span className="px-1.5 py-0.5 rounded text-[10px] font-medium bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300">
                                    You
                                  </span>
                                )}
                              </div>
                              <span className="text-[11px] text-slate-400 block">{u.email}</span>
                            </div>
                          </div>
                        </td>

                        <td className="py-3.5 px-4">{getRoleBadge(u.role)}</td>

                        <td className="py-3.5 px-4">
                          {u.institution ? (
                            <span className="font-medium text-slate-800 dark:text-slate-200 flex items-center space-x-1.5">
                              <span className="font-mono text-[10px] bg-slate-100 dark:bg-slate-900 px-1.5 py-0.5 rounded border border-slate-200 dark:border-slate-800">
                                {u.institution.code}
                              </span>
                              <span className="truncate max-w-[180px]">{u.institution.name}</span>
                            </span>
                          ) : (
                            <span className="text-slate-400 italic">Platform Level</span>
                          )}
                        </td>

                        <td className="py-3.5 px-4 font-mono text-[11px] text-slate-600 dark:text-slate-300">
                          {u.matricNumber || '—'}
                        </td>

                        <td className="py-3.5 px-4">
                          {u.isActive ? (
                            <span className="inline-flex items-center text-[11px] font-medium text-emerald-700 dark:text-emerald-400">
                              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 mr-1.5" />
                              Active
                            </span>
                          ) : (
                            <span className="inline-flex items-center text-[11px] font-medium text-slate-400">
                              <span className="w-1.5 h-1.5 rounded-full bg-slate-400 mr-1.5" />
                              Disabled
                            </span>
                          )}
                        </td>

                        <td className="py-3.5 px-4 text-slate-500 dark:text-slate-400 text-[11px]">
                          {new Date(u.createdAt).toLocaleDateString()}
                        </td>

                        <td className="py-3.5 px-4 text-right">
                          <button
                            onClick={() => setSelectedUser(u)}
                            className="px-2.5 py-1 text-[11px] font-medium text-blue-600 hover:text-blue-700 bg-blue-50 hover:bg-blue-100 dark:bg-blue-950/60 dark:text-blue-400 rounded-md transition"
                          >
                            Details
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

      {/* User Details Modal */}
      {selectedUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 dark:border-slate-800 space-y-5 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-start justify-between">
              <div className="flex items-center space-x-3">
                <div className="w-12 h-12 rounded-full bg-blue-100 dark:bg-blue-900/50 text-blue-600 flex items-center justify-center font-bold text-base">
                  {selectedUser.firstName[0]}
                  {selectedUser.lastName[0]}
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white">
                    {selectedUser.firstName} {selectedUser.lastName}
                  </h3>
                  <div className="flex items-center space-x-2 mt-0.5">
                    {getRoleBadge(selectedUser.role)}
                  </div>
                </div>
              </div>
              <button
                onClick={() => setSelectedUser(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                ✕
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800 space-y-2">
                <div className="flex justify-between items-center py-1 border-b border-slate-100 dark:border-slate-800">
                  <span className="text-slate-500">Email Address</span>
                  <span className="font-medium text-slate-800 dark:text-slate-200 select-all">
                    {selectedUser.email}
                  </span>
                </div>
                <div className="flex justify-between items-center py-1 border-b border-slate-100 dark:border-slate-800">
                  <span className="text-slate-500">Institutional Affiliation</span>
                  <span className="font-medium text-slate-800 dark:text-slate-200">
                    {selectedUser.institution
                      ? `${selectedUser.institution.name} (${selectedUser.institution.code})`
                      : 'VeriCred Root Platform'}
                  </span>
                </div>
                <div className="flex justify-between items-center py-1 border-b border-slate-100 dark:border-slate-800">
                  <span className="text-slate-500">Matriculation / Student ID</span>
                  <span className="font-mono font-semibold text-slate-800 dark:text-slate-200">
                    {selectedUser.matricNumber || 'Not Applicable (Staff / Admin)'}
                  </span>
                </div>
                <div className="flex justify-between items-center py-1 border-b border-slate-100 dark:border-slate-800">
                  <span className="text-slate-500">Account Status</span>
                  <span className="font-medium text-emerald-600 flex items-center">
                    <CheckCircle2 className="w-3.5 h-3.5 mr-1" /> Active
                  </span>
                </div>
                <div className="flex justify-between items-center py-1">
                  <span className="text-slate-500">Account ID</span>
                  <span className="font-mono text-[10px] text-slate-400 select-all">{selectedUser.id}</span>
                </div>
              </div>

              {selectedUser.walletAddress && (
                <div>
                  <label className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider block mb-1">
                    Student Web3 Wallet Binding
                  </label>
                  <div className="font-mono text-xs p-2.5 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 break-all select-all text-slate-700 dark:text-slate-300">
                    {selectedUser.walletAddress}
                  </div>
                </div>
              )}
            </div>

            <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-[11px] text-slate-600 dark:text-slate-300">
              <span className="font-semibold text-slate-800 dark:text-slate-100">Access Control Policy:</span> Role assignments enforce strict multi-tenant boundaries. Institution Admins can only view and manage staff and students within their university.
            </div>

            <div className="flex justify-end pt-2">
              <button
                onClick={() => setSelectedUser(null)}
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
