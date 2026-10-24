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
      let localUsers: any[] = [];
      if (typeof window !== 'undefined') {
        try {
          localUsers = JSON.parse(localStorage.getItem('vericred_local_users') || '[]');
        } catch {
          localUsers = [];
        }
      }
      const formattedLocal: UserRecord[] = localUsers.map((item: any) => ({
        id: item.user?.id || 'user-' + item.email,
        email: item.user?.email || item.email,
        firstName: item.user?.firstName || item.firstName || 'User',
        lastName: item.user?.lastName || item.lastName || '',
        role: item.user?.role || item.role || 'STUDENT',
        matricNumber: item.user?.matricNumber || null,
        walletAddress: null,
        institutionId: item.user?.institutionId || 'inst-futa',
        institution: item.user?.institution || { id: 'inst-futa', name: 'Federal University of Technology, Akure', code: 'FUTA' },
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
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-purple-50 text-purple-700 border border-purple-200">
            <ShieldAlert className="w-3.5 h-3.5 text-purple-600" />
            Super Admin
          </span>
        );
      case 'INSTITUTION_ADMIN':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-blue-50 text-blue-700 border border-blue-200">
            <Building className="w-3.5 h-3.5 text-blue-600" />
            Institution Admin
          </span>
        );
      case 'ISSUER':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
            <Award className="w-3.5 h-3.5 text-emerald-600" />
            Faculty Registrar
          </span>
        );
      case 'STUDENT':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-50 text-amber-700 border border-amber-200">
            <GraduationCap className="w-3.5 h-3.5 text-amber-600" />
            Student Holder
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-slate-100 text-slate-800">
            {role}
          </span>
        );
    }
  };

  return (
    <AppShell
      title="User Directory &amp; Access Control"
      subtitle="Role-based permissions, university registrar identities, and graduate recipient records."
      breadcrumbs={[{ label: 'Dashboard', href: '/dashboard' }, { label: 'Users' }]}
      action={
        <button
          onClick={fetchUsers}
          disabled={loading}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 shadow-subtle transition"
        >
          <RefreshCw className={`w-3.5 h-3.5 text-slate-500 ${loading ? 'animate-spin' : ''}`} />
          <span>Refresh Users</span>
        </button>
      }
    >
      <div className="space-y-6 max-w-7xl mx-auto pb-12">
        {/* Metric Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 sm:gap-5">
          <div className="p-5 bg-white rounded-2xl border border-slate-200 shadow-subtle">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block mb-1">
              Total Accounts
            </span>
            <div className="text-2xl font-extrabold text-slate-900">{countByRole.total}</div>
            <p className="text-xs text-slate-400 mt-1">Institutional records</p>
          </div>

          <div className="p-5 bg-white rounded-2xl border border-slate-200 shadow-subtle">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block mb-1">
              Administrators
            </span>
            <div className="text-2xl font-extrabold text-blue-600">
              {countByRole.superAdmin + countByRole.instAdmin}
            </div>
            <p className="text-xs text-slate-400 mt-1">Platform &amp; university governance</p>
          </div>

          <div className="p-5 bg-white rounded-2xl border border-slate-200 shadow-subtle">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block mb-1">
              Issuers / Registrars
            </span>
            <div className="text-2xl font-extrabold text-emerald-600">{countByRole.issuer}</div>
            <p className="text-xs text-slate-400 mt-1">Authorized registrars</p>
          </div>

          <div className="p-5 bg-white rounded-2xl border border-slate-200 shadow-subtle">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block mb-1">
              Graduates / Students
            </span>
            <div className="text-2xl font-extrabold text-amber-600">{countByRole.student}</div>
            <p className="text-xs text-slate-400 mt-1">Credential owners</p>
          </div>
        </div>

        {/* Filter Bar */}
        <div className="flex flex-col md:flex-row items-center justify-between gap-4 bg-white p-4 sm:p-5 rounded-2xl border border-slate-200 shadow-subtle">
          <div className="relative w-full md:w-80">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by name, email, matriculation number..."
              className="w-full pl-10 pr-4 py-2.5 text-xs border border-slate-200 rounded-xl bg-slate-50 text-slate-900 placeholder-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition"
            />
          </div>

          {/* Role Filter Tabs */}
          <div className="flex items-center gap-1 overflow-x-auto w-full md:w-auto p-1 bg-slate-100 rounded-xl border border-slate-200">
            {['ALL', 'SUPER_ADMIN', 'INSTITUTION_ADMIN', 'ISSUER', 'STUDENT'].map((roleKey) => (
              <button
                key={roleKey}
                onClick={() => setRoleFilter(roleKey)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg whitespace-nowrap transition ${
                  roleFilter === roleKey
                    ? 'bg-white text-blue-600 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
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
        <div className="bg-white rounded-2xl border border-slate-200 shadow-subtle overflow-hidden">
          {loading ? (
            <div className="p-16 text-center">
              <RefreshCw className="w-6 h-6 animate-spin text-blue-600 mx-auto mb-2" />
              <p className="text-xs text-slate-500">Querying user registry...</p>
            </div>
          ) : error ? (
            <div className="p-16 text-center text-rose-600">
              <XCircle className="w-8 h-8 mx-auto mb-2 opacity-80" />
              <p className="text-xs font-semibold">{error}</p>
              <button
                onClick={fetchUsers}
                className="mt-3 text-xs text-blue-600 hover:underline font-semibold"
              >
                Try Again
              </button>
            </div>
          ) : filtered.length === 0 ? (
            <div className="p-16 text-center">
              <Users className="w-10 h-10 text-slate-300 mx-auto mb-3" />
              <h3 className="text-sm font-semibold text-slate-800">No users found</h3>
              <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
                No user matches your filter criteria. Try adjusting the search text or role category.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead className="bg-slate-50 text-[11px] font-semibold text-slate-600 uppercase tracking-wider border-b border-slate-200">
                  <tr>
                    <th className="py-3.5 px-5">User</th>
                    <th className="py-3.5 px-5">Role</th>
                    <th className="py-3.5 px-5">Institution Affiliation</th>
                    <th className="py-3.5 px-5">Matriculation ID</th>
                    <th className="py-3.5 px-5">Status</th>
                    <th className="py-3.5 px-5">Joined Date</th>
                    <th className="py-3.5 px-5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filtered.map((u) => {
                    const isSelf = user?.id === u.id;
                    const initials = `${u.firstName?.[0] || ''}${u.lastName?.[0] || ''}`.toUpperCase();

                    return (
                      <tr
                        key={u.id}
                        className={`hover:bg-slate-50/80 transition-colors ${
                          isSelf ? 'bg-blue-50/40' : ''
                        }`}
                      >
                        <td className="py-4 px-5">
                          <div className="flex items-center gap-3">
                            <div className="w-9 h-9 rounded-xl bg-slate-100 text-slate-700 flex items-center justify-center font-bold text-xs flex-shrink-0 border border-slate-200">
                              {initials || 'U'}
                            </div>
                            <div>
                              <div className="font-bold text-slate-900 flex items-center gap-1.5">
                                <span>
                                  {u.firstName} {u.lastName}
                                </span>
                                {isSelf && (
                                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-100 text-blue-700 border border-blue-200">
                                    You
                                  </span>
                                )}
                              </div>
                              <span className="text-[11px] text-slate-500 block">{u.email}</span>
                            </div>
                          </div>
                        </td>

                        <td className="py-4 px-5">{getRoleBadge(u.role)}</td>

                        <td className="py-4 px-5">
                          {u.institution ? (
                            <div className="flex items-center gap-2">
                              <span className="font-mono text-[10px] font-bold bg-slate-100 px-2 py-0.5 rounded border border-slate-200 text-slate-700">
                                {u.institution.code}
                              </span>
                              <span className="font-medium text-slate-800 truncate max-w-[180px]">{u.institution.name}</span>
                            </div>
                          ) : (
                            <span className="text-slate-400 italic">Consortium Root Platform</span>
                          )}
                        </td>

                        <td className="py-4 px-5 font-mono text-[11px] text-slate-600">
                          {u.matricNumber || '—'}
                        </td>

                        <td className="py-4 px-5">
                          {u.isActive ? (
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                              Active
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-slate-100 text-slate-500 border border-slate-200">
                              <span className="w-1.5 h-1.5 rounded-full bg-slate-400" />
                              Disabled
                            </span>
                          )}
                        </td>

                        <td className="py-4 px-5 text-slate-500 font-mono text-[11px]">
                          {new Date(u.createdAt).toLocaleDateString()}
                        </td>

                        <td className="py-4 px-5 text-right">
                          <button
                            onClick={() => setSelectedUser(u)}
                            className="px-3 py-1.5 text-xs font-semibold text-blue-600 hover:text-blue-700 bg-blue-50 hover:bg-blue-100 rounded-lg transition"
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
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-navy-950/60 backdrop-blur-sm animate-fade-in">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 space-y-5">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-700 flex items-center justify-center font-bold text-lg border border-blue-100">
                  {selectedUser.firstName?.[0]}
                  {selectedUser.lastName?.[0]}
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900">
                    {selectedUser.firstName} {selectedUser.lastName}
                  </h3>
                  <div className="flex items-center gap-2 mt-0.5">
                    {getRoleBadge(selectedUser.role)}
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedUser(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition"
              >
                &times;
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2.5">
                <div className="flex justify-between items-center py-1 border-b border-slate-200">
                  <span className="text-slate-500 font-medium">Email Address</span>
                  <span className="font-semibold text-slate-900 select-all">
                    {selectedUser.email}
                  </span>
                </div>
                <div className="flex justify-between items-center py-1 border-b border-slate-200">
                  <span className="text-slate-500 font-medium">Institutional Affiliation</span>
                  <span className="font-semibold text-slate-900">
                    {selectedUser.institution
                      ? `${selectedUser.institution.name} (${selectedUser.institution.code})`
                      : 'VeriCred Platform Root'}
                  </span>
                </div>
                <div className="flex justify-between items-center py-1 border-b border-slate-200">
                  <span className="text-slate-500 font-medium">Matriculation / Student ID</span>
                  <span className="font-mono font-bold text-slate-900">
                    {selectedUser.matricNumber || 'Staff / Administration'}
                  </span>
                </div>
                <div className="flex justify-between items-center py-1 border-b border-slate-200">
                  <span className="text-slate-500 font-medium">Account Status</span>
                  <span className="font-semibold text-emerald-700 flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> Active
                  </span>
                </div>
                <div className="flex justify-between items-center py-1">
                  <span className="text-slate-500 font-medium">Account ID</span>
                  <span className="font-mono text-[10px] text-slate-400 select-all">{selectedUser.id}</span>
                </div>
              </div>

              {selectedUser.walletAddress && (
                <div>
                  <label className="text-[11px] font-bold text-slate-600 uppercase tracking-wider block mb-1">
                    Student Web3 Wallet Binding
                  </label>
                  <div className="font-mono text-xs p-3 rounded-xl bg-slate-50 border border-slate-200 break-all select-all text-slate-800">
                    {selectedUser.walletAddress}
                  </div>
                </div>
              )}
            </div>

            <div className="p-3.5 rounded-xl bg-blue-50 border border-blue-200 text-xs text-blue-900 leading-relaxed">
              <span className="font-bold">Access Control Policy:</span> Institutional boundaries are strictly enforced. University administrators can only inspect, issue, and manage records scoped within their accredited university authority.
            </div>

            <div className="flex justify-end pt-2">
              <button
                type="button"
                onClick={() => setSelectedUser(null)}
                className="px-5 py-2.5 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl transition"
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
