'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { AppShell } from '../../../components/app-shell';
import { apiClient } from '../../../lib/api';
import {
  CredentialCategory,
  CourseStatus,
} from '@vericred/shared-types';
import {
  BookOpen,
  Plus,
  Search,
  Filter,
  Clock,
  User,
  Award,
  Calendar,
  CheckCircle2,
  Edit3,
  Archive,
  ExternalLink,
  Layers,
  Sparkles,
  ArrowRight,
} from 'lucide-react';

export default function CoursesPage() {
  const router = useRouter();
  const [courses, setCourses] = useState<any[]>([]);
  const [templates, setTemplates] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingCourse, setEditingCourse] = useState<any | null>(null);
  const [statusMessage, setStatusMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Form State
  const [title, setTitle] = useState('');
  const [code, setCode] = useState('');
  const [category, setCategory] = useState<CredentialCategory>(CredentialCategory.COURSE_COMPLETION);
  const [description, setDescription] = useState('');
  const [instructorName, setInstructorName] = useState('');
  const [durationHours, setDurationHours] = useState<number | ''>(40);
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [completionCriteria, setCompletionCriteria] = useState('');
  const [templateId, setTemplateId] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const fetchCourses = async () => {
    try {
      setLoading(true);
      const res = await apiClient.get('/courses');
      setCourses(res.data || []);
    } catch {
      // In offline/dev environment, fallback to demo courses
      setCourses([
        {
          id: 'demo-c1',
          title: 'Full-Stack Blockchain & Smart Contract Engineering',
          code: 'BC-401',
          category: CredentialCategory.COURSE_COMPLETION,
          instructorName: 'Engr. Alex Adeleke',
          durationHours: 72,
          completionCriteria: '80% Capstone score + Attendance',
          status: CourseStatus.ACTIVE,
          template: { title: 'VeriCred Cyber Prestige (Dark Edition)' },
          updatedAt: new Date().toISOString(),
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const fetchTemplates = async () => {
    try {
      const res = await apiClient.get('/templates');
      setTemplates(res.data || []);
    } catch {
      setTemplates([]);
    }
  };

  useEffect(() => {
    fetchCourses();
    fetchTemplates();
  }, []);

  const openCreateModal = () => {
    setEditingCourse(null);
    setTitle('');
    setCode('');
    setCategory(CredentialCategory.COURSE_COMPLETION);
    setDescription('');
    setInstructorName('');
    setDurationHours(40);
    setStartDate('');
    setEndDate('');
    setCompletionCriteria('');
    setTemplateId(templates[0]?.id || '');
    setModalOpen(true);
  };

  const openEditModal = (c: any) => {
    setEditingCourse(c);
    setTitle(c.title || '');
    setCode(c.code || '');
    setCategory(c.category || CredentialCategory.COURSE_COMPLETION);
    setDescription(c.description || '');
    setInstructorName(c.instructorName || '');
    setDurationHours(c.durationHours || '');
    setStartDate(c.startDate ? c.startDate.slice(0, 10) : '');
    setEndDate(c.endDate ? c.endDate.slice(0, 10) : '');
    setCompletionCriteria(c.completionCriteria || '');
    setTemplateId(c.templateId || '');
    setModalOpen(true);
  };

  const handleSaveCourse = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setStatusMessage(null);
    try {
      const payload: any = {
        title,
        code: code || undefined,
        category,
        description: description || undefined,
        instructorName: instructorName || undefined,
        durationHours: durationHours ? Number(durationHours) : undefined,
        startDate: startDate ? new Date(startDate).toISOString() : undefined,
        endDate: endDate ? new Date(endDate).toISOString() : undefined,
        completionCriteria: completionCriteria || undefined,
        templateId: templateId || undefined,
      };

      if (editingCourse) {
        await apiClient.put(`/courses/${editingCourse.id}`, payload);
        setStatusMessage({ type: 'success', text: 'Course updated successfully!' });
      } else {
        await apiClient.post('/courses', payload);
        setStatusMessage({ type: 'success', text: 'New course created successfully!' });
      }
      setModalOpen(false);
      fetchCourses();
    } catch (err: any) {
      setStatusMessage({
        type: 'error',
        text: err?.response?.data?.message || 'Failed to save course. Please try again.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleArchive = async (id: string) => {
    if (!confirm('Are you sure you want to archive this course?')) return;
    try {
      await apiClient.delete(`/courses/${id}`);
      setStatusMessage({ type: 'success', text: 'Course archived successfully.' });
      fetchCourses();
    } catch {
      setStatusMessage({ type: 'error', text: 'Failed to archive course.' });
    }
  };

  const filtered = courses.filter((c) => {
    const matchesSearch =
      c.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (c.code && c.code.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (c.instructorName && c.instructorName.toLowerCase().includes(searchQuery.toLowerCase()));
    const matchesCat = selectedCategory === 'ALL' || c.category === selectedCategory;
    return matchesSearch && matchesCat;
  });

  return (
    <AppShell>
      <div className="max-w-7xl mx-auto px-4 py-8 space-y-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800 pb-6">
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-2xl font-bold text-white tracking-tight">Courses & Training Programmes</h1>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-cyan-500/10 text-cyan-400 border border-cyan-500/30">
                {courses.length} Programmes
              </span>
            </div>
            <p className="text-slate-400 text-sm mt-1">
              Manage educational syllabuses, workshops, bootcamps, and link default certificate templates.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={openCreateModal}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-blue-600 to-cyan-500 hover:from-blue-500 hover:to-cyan-400 transition-all shadow-lg shadow-cyan-500/10"
            >
              <Plus className="w-4 h-4" />
              Create Course / Program
            </button>
          </div>
        </div>

        {statusMessage && (
          <div
            className={`p-4 rounded-xl border text-sm font-medium ${
              statusMessage.type === 'success'
                ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
                : 'bg-rose-500/10 border-rose-500/30 text-rose-400'
            }`}
          >
            {statusMessage.text}
          </div>
        )}

        {/* Filter & Search Bar */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-slate-900/40 p-4 rounded-xl border border-slate-800/80">
          <div className="relative w-full sm:w-80">
            <Search className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by course title, code, or instructor..."
              className="w-full bg-slate-950 border border-slate-800 rounded-lg pl-9 pr-3 py-2 text-xs text-white focus:outline-none focus:border-cyan-500"
            />
          </div>

          <div className="flex items-center gap-2 overflow-x-auto w-full sm:w-auto pb-1 sm:pb-0">
            {['ALL', 'COURSE_COMPLETION', 'PROFESSIONAL_CERTIFICATION', 'ACADEMIC_DEGREE', 'WORKSHOP_ATTENDANCE'].map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors ${
                  selectedCategory === cat
                    ? 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/40'
                    : 'bg-slate-950 text-slate-400 border border-slate-800 hover:text-white'
                }`}
              >
                {cat.replace(/_/g, ' ')}
              </button>
            ))}
          </div>
        </div>

        {/* Courses List */}
        {loading ? (
          <div className="py-16 text-center text-slate-500 text-xs animate-pulse">
            Loading courses and programs...
          </div>
        ) : filtered.length === 0 ? (
          <div className="py-20 text-center bg-slate-900/20 border border-slate-800/60 rounded-2xl p-8 space-y-4">
            <BookOpen className="w-12 h-12 text-slate-600 mx-auto" />
            <h3 className="text-base font-semibold text-white">No Courses or Programs Yet</h3>
            <p className="text-xs text-slate-400 max-w-md mx-auto">
              Create your first course, define completion criteria, and connect it to a certificate template for automated issuance.
            </p>
            <button
              onClick={openCreateModal}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-medium text-white bg-cyan-600 hover:bg-cyan-500 transition-colors"
            >
              <Plus className="w-4 h-4" />
              Create First Course
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((c) => (
              <div
                key={c.id}
                className="bg-slate-900/60 border border-slate-800 hover:border-slate-700 rounded-2xl p-5 flex flex-col justify-between transition-all group hover:shadow-xl"
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-blue-500/10 text-blue-400 border border-blue-500/30">
                      {c.category.replace(/_/g, ' ')}
                    </span>
                    {c.code && (
                      <span className="text-[11px] font-mono font-bold text-slate-400">
                        {c.code}
                      </span>
                    )}
                  </div>

                  <div>
                    <h3 className="font-bold text-white text-base group-hover:text-cyan-400 transition-colors line-clamp-1">
                      {c.title}
                    </h3>
                    {c.description && (
                      <p className="text-xs text-slate-400 mt-1 line-clamp-2">{c.description}</p>
                    )}
                  </div>

                  {/* Metadata Chips */}
                  <div className="space-y-1.5 text-xs text-slate-300">
                    {c.instructorName && (
                      <div className="flex items-center gap-2 text-slate-400">
                        <User className="w-3.5 h-3.5 text-cyan-400" />
                        <span>Instructor: <span className="text-slate-200">{c.instructorName}</span></span>
                      </div>
                    )}
                    {c.durationHours && (
                      <div className="flex items-center gap-2 text-slate-400">
                        <Clock className="w-3.5 h-3.5 text-cyan-400" />
                        <span>Duration: <span className="text-slate-200">{c.durationHours} Hours</span></span>
                      </div>
                    )}
                    {c.template && (
                      <div className="flex items-center gap-2 text-slate-400">
                        <Award className="w-3.5 h-3.5 text-yellow-400" />
                        <span className="truncate">Template: <span className="text-slate-200">{c.template.title}</span></span>
                      </div>
                    )}
                  </div>
                </div>

                <div className="pt-4 mt-4 border-t border-slate-800/80 flex items-center justify-between">
                  <span className="text-[11px] text-slate-500">
                    Status: <span className="text-emerald-400 font-semibold">{c.status}</span>
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleArchive(c.id)}
                      title="Archive Course"
                      className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
                    >
                      <Archive className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => openEditModal(c)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium text-white bg-slate-800 hover:bg-slate-700 transition-colors"
                    >
                      <Edit3 className="w-3.5 h-3.5" /> Edit
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Create / Edit Course Modal */}
        {modalOpen && (
          <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-2xl w-full p-6 space-y-6 max-h-[90vh] overflow-y-auto">
              <div className="flex items-center justify-between border-b border-slate-800 pb-4">
                <h2 className="text-lg font-bold text-white flex items-center gap-2">
                  <BookOpen className="w-5 h-5 text-cyan-400" />
                  {editingCourse ? 'Edit Course / Program' : 'Create New Course / Program'}
                </h2>
                <button onClick={() => setModalOpen(false)} className="text-slate-400 hover:text-white">
                  ✕
                </button>
              </div>

              <form onSubmit={handleSaveCourse} className="space-y-4 text-xs">
                <div>
                  <label className="block text-slate-300 font-medium mb-1">Course Title *</label>
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    required
                    placeholder="e.g. Full-Stack Web3 & Smart Contract Engineering"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-cyan-500"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-slate-300 font-medium mb-1">Course Code / ID</label>
                    <input
                      type="text"
                      value={code}
                      onChange={(e) => setCode(e.target.value)}
                      placeholder="e.g. BC-101"
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-cyan-500 uppercase"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-300 font-medium mb-1">Credential Category</label>
                    <select
                      value={category}
                      onChange={(e) => setCategory(e.target.value as CredentialCategory)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-cyan-500"
                    >
                      <option value={CredentialCategory.COURSE_COMPLETION}>Course Completion</option>
                      <option value={CredentialCategory.PROFESSIONAL_CERTIFICATION}>Professional Certification</option>
                      <option value={CredentialCategory.WORKSHOP_ATTENDANCE}>Workshop Attendance</option>
                      <option value={CredentialCategory.ACADEMIC_DEGREE}>Academic Degree / Diploma</option>
                      <option value={CredentialCategory.ACHIEVEMENT}>Honors / Achievement</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-slate-300 font-medium mb-1">Description / Syllabus</label>
                  <textarea
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    rows={3}
                    placeholder="Describe program goals, key topics covered, and targeted competencies..."
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-cyan-500 resize-none"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-slate-300 font-medium mb-1">Lead Instructor Name</label>
                    <input
                      type="text"
                      value={instructorName}
                      onChange={(e) => setInstructorName(e.target.value)}
                      placeholder="e.g. Engr. Damilola Adeleke"
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-cyan-500"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-300 font-medium mb-1">Duration (Hours)</label>
                    <input
                      type="number"
                      min={1}
                      value={durationHours}
                      onChange={(e) => setDurationHours(e.target.value ? Number(e.target.value) : '')}
                      placeholder="e.g. 40"
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-cyan-500"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-slate-300 font-medium mb-1">Start Date</label>
                    <input
                      type="date"
                      value={startDate}
                      onChange={(e) => setStartDate(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-cyan-500"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-300 font-medium mb-1">Completion / Graduation Date</label>
                    <input
                      type="date"
                      value={endDate}
                      onChange={(e) => setEndDate(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-cyan-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-slate-300 font-medium mb-1">Completion Criteria</label>
                  <input
                    type="text"
                    value={completionCriteria}
                    onChange={(e) => setCompletionCriteria(e.target.value)}
                    placeholder="e.g. Minimum 80% Capstone score + Attendance"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-cyan-500"
                  />
                </div>

                <div>
                  <label className="block text-slate-300 font-medium mb-1">Default Certificate Template</label>
                  <select
                    value={templateId}
                    onChange={(e) => setTemplateId(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-cyan-500"
                  >
                    <option value="">-- No default template linked --</option>
                    {templates.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.title} ({t.orientation})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="pt-4 border-t border-slate-800 flex items-center justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => setModalOpen(false)}
                    className="px-4 py-2 rounded-xl text-slate-400 hover:text-white"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="px-5 py-2 rounded-xl font-semibold text-white bg-gradient-to-r from-blue-600 to-cyan-500 hover:from-blue-500 hover:to-cyan-400 transition-all disabled:opacity-50"
                  >
                    {submitting ? 'Saving...' : editingCourse ? 'Save Changes' : 'Create Course'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </AppShell>
  );
}
