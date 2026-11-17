'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { AppShell } from '../../../components/app-shell';
import { apiClient } from '../../../lib/api';
import { UI_TEMPLATE_PRESETS } from '../../../components/certificate-builder/template-presets';
import {
  CredentialCategory,
  TemplateOrientation,
} from '@vericred/shared-types';
import {
  FileText,
  Plus,
  Sparkles,
  Edit3,
  Copy,
  Archive,
  Search,
  Filter,
  CheckCircle2,
  Clock,
  ExternalLink,
  Layers,
  Layout,
} from 'lucide-react';

export default function TemplatesGalleryPage() {
  const router = useRouter();
  const [templates, setTemplates] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [presetModalOpen, setPresetModalOpen] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const fetchTemplates = async () => {
    try {
      setLoading(true);
      const res = await apiClient.get('/templates');
      setTemplates(res.data || []);
    } catch {
      // In offline/dev environment, fallback to demo template previews
      setTemplates([
        {
          id: 'demo-1',
          title: 'Executive Software Engineering Diploma',
          category: CredentialCategory.COURSE_COMPLETION,
          orientation: TemplateOrientation.LANDSCAPE,
          versions: [{ versionNumber: 1 }],
          updatedAt: new Date().toISOString(),
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTemplates();
  }, []);

  const handleDuplicate = async (id: string) => {
    try {
      await apiClient.post(`/templates/${id}/duplicate`);
      setStatusMessage({ type: 'success', text: 'Template cloned successfully!' });
      fetchTemplates();
    } catch {
      setStatusMessage({ type: 'error', text: 'Failed to duplicate template.' });
    }
  };

  const handleArchive = async (id: string) => {
    if (!confirm('Are you sure you want to archive this template? Previously issued credentials will not be affected.')) return;
    try {
      await apiClient.delete(`/templates/${id}`);
      setStatusMessage({ type: 'success', text: 'Template archived successfully.' });
      fetchTemplates();
    } catch {
      setStatusMessage({ type: 'error', text: 'Failed to archive template.' });
    }
  };

  const filtered = templates.filter((t) => {
    const matchesSearch = t.title.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCat = selectedCategory === 'ALL' || t.category === selectedCategory;
    return matchesSearch && matchesCat;
  });

  return (
    <AppShell>
      <div className="max-w-7xl mx-auto px-4 py-8 space-y-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800 pb-6">
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-2xl font-bold text-white tracking-tight">Certificate Template Gallery</h1>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-cyan-500/10 text-cyan-400 border border-cyan-500/30">
                {templates.length} Templates
              </span>
            </div>
            <p className="text-slate-400 text-sm mt-1">
              Design, customize, version, and manage structured certificate layouts for automated issuance.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => setPresetModalOpen(true)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium bg-slate-900 hover:bg-slate-800 text-slate-200 border border-slate-700 transition-colors"
            >
              <Sparkles className="w-4 h-4 text-yellow-400" />
              Browse Presets
            </button>
            <button
              onClick={() => router.push('/dashboard/templates/builder')}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-blue-600 to-cyan-500 hover:from-blue-500 hover:to-cyan-400 transition-all shadow-lg shadow-cyan-500/10"
            >
              <Plus className="w-4 h-4" />
              New Blank Template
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

        {/* Filters */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-slate-900/40 p-4 rounded-xl border border-slate-800/80">
          <div className="relative w-full sm:w-80">
            <Search className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search templates by title..."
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

        {/* Template Grid */}
        {loading ? (
          <div className="py-16 text-center text-slate-500 text-xs animate-pulse">
            Loading certificate templates...
          </div>
        ) : filtered.length === 0 ? (
          <div className="py-20 text-center bg-slate-900/20 border border-slate-800/60 rounded-2xl p-8 space-y-4">
            <FileText className="w-12 h-12 text-slate-600 mx-auto" />
            <h3 className="text-base font-semibold text-white">No Certificate Templates Found</h3>
            <p className="text-xs text-slate-400 max-w-md mx-auto">
              Get started by selecting one of our high-quality pre-designed templates or build a customized layout from scratch.
            </p>
            <button
              onClick={() => setPresetModalOpen(true)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-medium text-white bg-cyan-600 hover:bg-cyan-500 transition-colors"
            >
              <Sparkles className="w-4 h-4 text-yellow-300" />
              Explore Template Presets
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((t) => {
              const latestVer = t.versions?.[0]?.versionNumber || 1;
              return (
                <div
                  key={t.id}
                  className="bg-slate-900/60 border border-slate-800 hover:border-slate-700 rounded-2xl p-5 flex flex-col justify-between transition-all group hover:shadow-xl"
                >
                  <div className="space-y-4">
                    {/* Visual Card Preview Mockup */}
                    <div className="relative aspect-[297/210] rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-center overflow-hidden p-4 group-hover:border-cyan-500/40 transition-colors">
                      <div className="text-center space-y-1">
                        <span className="text-[10px] uppercase font-bold tracking-widest text-cyan-400 block">
                          VERICRED CERTIFIED
                        </span>
                        <h4 className="font-bold text-white text-xs line-clamp-1">{t.title}</h4>
                        <span className="text-[9px] text-slate-500 block">
                          {'{{recipient_name}} • {{course_title}}'}
                        </span>
                      </div>
                      <span className="absolute bottom-2 right-2 px-1.5 py-0.5 rounded text-[9px] font-mono bg-slate-900 border border-slate-800 text-slate-400">
                        {t.orientation}
                      </span>
                    </div>

                    <div>
                      <div className="flex items-center gap-2 mb-1.5">
                        <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-blue-500/10 text-blue-400 border border-blue-500/30">
                          {t.category.replace(/_/g, ' ')}
                        </span>
                        <span className="text-[11px] text-slate-500">v{latestVer}</span>
                      </div>
                      <h3 className="font-bold text-white text-base group-hover:text-cyan-400 transition-colors">
                        {t.title}
                      </h3>
                      {t.description && (
                        <p className="text-xs text-slate-400 mt-1 line-clamp-2">{t.description}</p>
                      )}
                    </div>
                  </div>

                  <div className="pt-4 mt-4 border-t border-slate-800/80 flex items-center justify-between">
                    <span className="text-[11px] text-slate-500">
                      Updated {new Date(t.updatedAt).toLocaleDateString()}
                    </span>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleDuplicate(t.id)}
                        title="Duplicate Template"
                        className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
                      >
                        <Copy className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleArchive(t.id)}
                        title="Archive Template"
                        className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
                      >
                        <Archive className="w-3.5 h-3.5" />
                      </button>
                      <Link
                        href={`/dashboard/templates/builder?id=${t.id}`}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium text-white bg-cyan-600 hover:bg-cyan-500 transition-colors ml-1"
                      >
                        <Edit3 className="w-3.5 h-3.5" /> Edit
                      </Link>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Preset Selection Modal */}
        {presetModalOpen && (
          <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-3xl w-full p-6 space-y-6">
              <div className="flex items-center justify-between border-b border-slate-800 pb-4">
                <div>
                  <h2 className="text-lg font-bold text-white flex items-center gap-2">
                    <Sparkles className="w-5 h-5 text-yellow-400" /> Choose a Professional Preset
                  </h2>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Select a ready-to-use template design to launch in the certificate builder.
                  </p>
                </div>
                <button
                  onClick={() => setPresetModalOpen(false)}
                  className="text-slate-400 hover:text-white text-sm"
                >
                  ✕
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {UI_TEMPLATE_PRESETS.map((preset) => (
                  <div
                    key={preset.id}
                    className="p-4 rounded-xl bg-slate-950 border border-slate-800 hover:border-cyan-500 flex flex-col justify-between transition-all"
                  >
                    <div>
                      <div className="flex items-center gap-2 mb-2">
                        <span
                          className="w-3 h-3 rounded-full"
                          style={{ backgroundColor: preset.accentColor }}
                        />
                        <h3 className="font-semibold text-white text-sm">{preset.name}</h3>
                      </div>
                      <p className="text-xs text-slate-400 leading-relaxed mb-4">
                        {preset.description}
                      </p>
                    </div>
                    <button
                      onClick={() => {
                        setPresetModalOpen(false);
                        router.push(`/dashboard/templates/builder?preset=${preset.id}`);
                      }}
                      className="w-full text-center py-2 rounded-lg text-xs font-semibold text-white bg-slate-800 hover:bg-cyan-600 transition-colors"
                    >
                      Use This Preset
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </AppShell>
  );
}
