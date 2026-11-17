'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { AppShell } from '../../../../components/app-shell';
import { BuilderCanvas } from '../../../../components/certificate-builder/builder-canvas';
import { ElementInspector } from '../../../../components/certificate-builder/element-inspector';
import {
  UI_TEMPLATE_PRESETS,
  UIModalPreset,
} from '../../../../components/certificate-builder/template-presets';
import {
  TemplateLayoutConfig,
  TemplateElement,
  TemplateOrientation,
  CredentialCategory,
} from '@vericred/shared-types';
import { apiClient } from '../../../../lib/api';
import {
  ArrowLeft,
  Save,
  CheckCircle,
  Eye,
  Edit3,
  Plus,
  Layers,
  Sparkles,
  Download,
  AlertCircle,
  Copy,
  Sliders,
  Maximize2,
} from 'lucide-react';

function CertificateBuilderInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const templateId = searchParams.get('id');
  const presetQuery = searchParams.get('preset') || 'modern-dark';

  const initialPreset =
    UI_TEMPLATE_PRESETS.find((p) => p.id === presetQuery) || UI_TEMPLATE_PRESETS[0];

  const [title, setTitle] = useState('New Certificate Template');
  const [category, setCategory] = useState<CredentialCategory>(CredentialCategory.COURSE_COMPLETION);
  const [layoutConfig, setLayoutConfig] = useState<TemplateLayoutConfig>(initialPreset.layoutConfig);
  const [sampleData, setSampleData] = useState<Record<string, string>>(initialPreset.defaultSampleData);
  const [selectedElementId, setSelectedElementId] = useState<string | null>('el-recipient-name');
  const [previewMode, setPreviewMode] = useState(false);
  const [scale, setScale] = useState(1);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Load template if editing existing
  useEffect(() => {
    if (templateId) {
      setLoading(true);
      apiClient
        .get(`/templates/${templateId}`)
        .then((res) => {
          const t = res.data;
          setTitle(t.title);
          setCategory(t.category);
          if (t.versions && t.versions.length > 0) {
            setLayoutConfig(t.versions[0].layoutConfig);
            if (t.versions[0].sampleData) {
              setSampleData(t.versions[0].sampleData);
            }
          }
        })
        .catch(() => {
          setStatusMessage({ type: 'error', text: 'Failed to load existing template layout.' });
        })
        .finally(() => setLoading(false));
    }
  }, [templateId]);

  const selectedElement =
    layoutConfig.elements?.find((el) => el.id === selectedElementId) || null;

  const handleUpdateElement = (updated: Partial<TemplateElement>) => {
    if (!selectedElementId) return;
    setLayoutConfig((prev) => ({
      ...prev,
      elements: prev.elements.map((el) =>
        el.id === selectedElementId ? { ...el, ...updated } : el,
      ),
    }));
  };

  const handleDeleteElement = (id: string) => {
    setLayoutConfig((prev) => ({
      ...prev,
      elements: prev.elements.filter((el) => el.id !== id),
    }));
    setSelectedElementId(null);
  };

  const handleAddElement = (type: TemplateElement['type'], name: string, defaultContent?: string) => {
    const newId = `el-${Date.now()}`;
    const newEl: TemplateElement = {
      id: newId,
      type,
      name,
      x: 50,
      y: 50,
      content: defaultContent || name,
      fontSize: type === 'text' ? 16 : undefined,
      color: '#FFFFFF',
      textAlign: 'center',
      isDynamic: defaultContent?.includes('{{'),
    };

    setLayoutConfig((prev) => ({
      ...prev,
      elements: [...prev.elements, newEl],
    }));
    setSelectedElementId(newId);
  };

  const handleApplyPreset = (preset: UIModalPreset) => {
    setLayoutConfig(preset.layoutConfig);
    setSampleData(preset.defaultSampleData);
    setTitle(preset.name);
    setSelectedElementId('el-recipient-name');
  };

  const handleSave = async (publishNewVersion = false) => {
    setSaving(true);
    setStatusMessage(null);
    try {
      if (templateId) {
        if (publishNewVersion) {
          await apiClient.post(`/templates/${templateId}/versions`, {
            layoutConfig,
            sampleData,
            changeSummary: 'Updated certificate layout via visual builder',
          });
          setStatusMessage({ type: 'success', text: 'New immutable template version published!' });
        } else {
          await apiClient.put(`/templates/${templateId}`, {
            title,
            category,
            orientation: layoutConfig.orientation,
            layoutConfig,
            sampleData,
          });
          setStatusMessage({ type: 'success', text: 'Template metadata updated successfully.' });
        }
      } else {
        const res = await apiClient.post('/templates', {
          title,
          category,
          orientation: layoutConfig.orientation,
          layoutConfig,
          sampleData,
        });
        setStatusMessage({ type: 'success', text: 'Certificate template created successfully!' });
        router.replace(`/dashboard/templates/builder?id=${res.data.id}`);
      }
    } catch (err: any) {
      setStatusMessage({
        type: 'error',
        text: err?.response?.data?.message || 'Failed to save template.',
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <AppShell>
      <div className="flex flex-col h-[calc(100vh-4.5rem)] overflow-hidden bg-slate-950">
        {/* Top Control Bar */}
        <header className="h-14 border-b border-slate-800 bg-slate-900/90 px-4 flex items-center justify-between gap-4 flex-shrink-0 z-20">
          <div className="flex items-center gap-3">
            <button
              onClick={() => router.push('/dashboard/templates')}
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="bg-transparent font-bold text-white text-base focus:outline-none focus:border-b border-cyan-400 px-1"
            />
          </div>

          <div className="flex items-center gap-2">
            {/* Orientation Toggle */}
            <div className="bg-slate-950 p-0.5 rounded-lg border border-slate-800 flex text-xs">
              <button
                type="button"
                onClick={() =>
                  setLayoutConfig((prev) => ({
                    ...prev,
                    orientation: TemplateOrientation.LANDSCAPE,
                  }))
                }
                className={`px-2.5 py-1 rounded ${
                  layoutConfig.orientation === TemplateOrientation.LANDSCAPE
                    ? 'bg-cyan-500/20 text-cyan-400 font-semibold'
                    : 'text-slate-400'
                }`}
              >
                Landscape
              </button>
              <button
                type="button"
                onClick={() =>
                  setLayoutConfig((prev) => ({
                    ...prev,
                    orientation: TemplateOrientation.PORTRAIT,
                  }))
                }
                className={`px-2.5 py-1 rounded ${
                  layoutConfig.orientation === TemplateOrientation.PORTRAIT
                    ? 'bg-cyan-500/20 text-cyan-400 font-semibold'
                    : 'text-slate-400'
                }`}
              >
                Portrait
              </button>
            </div>

            {/* Preview Toggle */}
            <button
              type="button"
              onClick={() => setPreviewMode(!previewMode)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                previewMode
                  ? 'bg-cyan-500/20 text-cyan-400 border-cyan-500/40'
                  : 'bg-slate-800 text-slate-300 border-slate-700 hover:bg-slate-700'
              }`}
            >
              {previewMode ? <Edit3 className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
              {previewMode ? 'Exit Preview' : 'Preview Live'}
            </button>

            {/* Save Draft / Publish */}
            <button
              type="button"
              onClick={() => handleSave(false)}
              disabled={saving}
              className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-xs font-medium text-white bg-blue-600 hover:bg-blue-500 transition-colors disabled:opacity-50"
            >
              <Save className="w-3.5 h-3.5" />
              {saving ? 'Saving...' : 'Save Draft'}
            </button>

            {templateId && (
              <button
                type="button"
                onClick={() => handleSave(true)}
                disabled={saving}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold text-white bg-gradient-to-r from-emerald-600 to-teal-500 hover:from-emerald-500 hover:to-teal-400 transition-all disabled:opacity-50"
              >
                <CheckCircle className="w-3.5 h-3.5" />
                Publish Version
              </button>
            )}
          </div>
        </header>

        {/* Builder Work Area */}
        <div className="flex-1 flex overflow-hidden">
          {/* Left Sidebar: Elements & Preset Gallery */}
          <aside className="w-64 border-r border-slate-800 bg-slate-900/60 p-4 space-y-6 overflow-y-auto flex-shrink-0">
            <div>
              <h3 className="text-xs font-bold uppercase text-slate-400 tracking-wider mb-2 flex items-center gap-1.5">
                <Plus className="w-3.5 h-3.5 text-cyan-400" /> Add Element
              </h3>
              <div className="space-y-1.5">
                <button
                  type="button"
                  onClick={() => handleAddElement('text', 'Custom Header', 'NEW HEADER')}
                  className="w-full text-left px-3 py-2 rounded-lg text-xs bg-slate-950 border border-slate-800 hover:border-slate-700 text-slate-200 transition-colors"
                >
                  + Add Heading Text
                </button>
                <button
                  type="button"
                  onClick={() => handleAddElement('text', 'Recipient', '{{recipient_name}}')}
                  className="w-full text-left px-3 py-2 rounded-lg text-xs bg-slate-950 border border-slate-800 hover:border-slate-700 text-cyan-400 font-mono transition-colors"
                >
                  + Recipient Variable
                </button>
                <button
                  type="button"
                  onClick={() => handleAddElement('text', 'Course Title', '{{course_title}}')}
                  className="w-full text-left px-3 py-2 rounded-lg text-xs bg-slate-950 border border-slate-800 hover:border-slate-700 text-cyan-400 font-mono transition-colors"
                >
                  + Course Title Variable
                </button>
                <button
                  type="button"
                  onClick={() => handleAddElement('divider', 'Signature Line')}
                  className="w-full text-left px-3 py-2 rounded-lg text-xs bg-slate-950 border border-slate-800 hover:border-slate-700 text-slate-200 transition-colors"
                >
                  + Signature Divider Line
                </button>
                <button
                  type="button"
                  onClick={() => handleAddElement('qr', 'Decentralized QR')}
                  className="w-full text-left px-3 py-2 rounded-lg text-xs bg-slate-950 border border-slate-800 hover:border-slate-700 text-slate-200 transition-colors"
                >
                  + Blockchain QR Proof
                </button>
              </div>
            </div>

            {/* Presets Quick Switcher */}
            <div>
              <h3 className="text-xs font-bold uppercase text-slate-400 tracking-wider mb-2 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-yellow-400" /> Template Presets
              </h3>
              <div className="space-y-2">
                {UI_TEMPLATE_PRESETS.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => handleApplyPreset(p)}
                    className="w-full text-left p-2.5 rounded-xl bg-slate-950 border border-slate-800 hover:border-cyan-500/50 transition-all text-xs"
                  >
                    <div className="flex items-center gap-2 mb-1">
                      <span
                        className="w-2.5 h-2.5 rounded-full"
                        style={{ backgroundColor: p.accentColor }}
                      />
                      <span className="font-semibold text-white">{p.name}</span>
                    </div>
                    <p className="text-[11px] text-slate-400 line-clamp-2">{p.description}</p>
                  </button>
                ))}
              </div>
            </div>
          </aside>

          {/* Center Canvas Viewport */}
          <main
            onClick={() => setSelectedElementId(null)}
            className="flex-1 overflow-auto bg-[#05080E] p-8 flex items-center justify-center relative"
          >
            {statusMessage && (
              <div
                className={`absolute top-4 left-1/2 -translate-x-1/2 px-4 py-2 rounded-xl text-xs font-medium border z-30 shadow-lg ${
                  statusMessage.type === 'success'
                    ? 'bg-emerald-500/20 border-emerald-500 text-emerald-300'
                    : 'bg-rose-500/20 border-rose-500 text-rose-300'
                }`}
              >
                {statusMessage.text}
              </div>
            )}

            <div className="w-full max-w-4xl mx-auto">
              <BuilderCanvas
                layoutConfig={layoutConfig}
                sampleData={sampleData}
                selectedElementId={previewMode ? null : selectedElementId}
                onSelectElement={(id) => setSelectedElementId(id)}
                interactive={!previewMode}
                scale={scale}
              />
            </div>
          </main>

          {/* Right Sidebar: Inspector */}
          {!previewMode && (
            <aside className="w-72 border-l border-slate-800 bg-slate-900/60 overflow-y-auto flex-shrink-0">
              <ElementInspector
                selectedElement={selectedElement}
                layoutConfig={layoutConfig}
                onUpdateElement={handleUpdateElement}
                onDeleteElement={handleDeleteElement}
                onUpdateBackground={(bgUpdate) =>
                  setLayoutConfig((prev) => ({
                    ...prev,
                    background: { ...prev.background, ...bgUpdate },
                  }))
                }
              />
            </aside>
          )}
        </div>
      </div>
    </AppShell>
  );
}

export default function CertificateBuilderPage() {
  return (
    <Suspense
      fallback={
        <AppShell>
          <div className="flex h-screen items-center justify-center bg-slate-950 text-slate-400 text-xs font-mono">
            Loading visual certificate builder...
          </div>
        </AppShell>
      }
    >
      <CertificateBuilderInner />
    </Suspense>
  );
}
