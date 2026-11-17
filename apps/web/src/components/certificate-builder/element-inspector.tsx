'use client';

import React from 'react';
import {
  TemplateElement,
  TemplateLayoutConfig,
} from '@vericred/shared-types';
import {
  Trash2,
  Sliders,
  Type,
  Maximize2,
  Palette,
  Tag,
  AlignLeft,
  AlignCenter,
  AlignRight,
} from 'lucide-react';

interface ElementInspectorProps {
  selectedElement: TemplateElement | null;
  layoutConfig: TemplateLayoutConfig;
  onUpdateElement: (updated: Partial<TemplateElement>) => void;
  onDeleteElement: (id: string) => void;
  onUpdateBackground: (bg: Partial<TemplateLayoutConfig['background']>) => void;
}

export function ElementInspector({
  selectedElement,
  layoutConfig,
  onUpdateElement,
  onDeleteElement,
  onUpdateBackground,
}: ElementInspectorProps) {
  const dynamicVariables = [
    { key: 'recipient_name', label: 'Recipient Name' },
    { key: 'course_title', label: 'Course / Program Title' },
    { key: 'issue_date', label: 'Issue Date' },
    { key: 'credential_id', label: 'Credential ID' },
    { key: 'issuer_name', label: 'Issuer Name' },
    { key: 'signatory_name', label: 'Signatory Name' },
    { key: 'signatory_title', label: 'Signatory Title' },
  ];

  const handleInsertVariable = (varKey: string) => {
    if (!selectedElement) return;
    const current = selectedElement.content || '';
    const updated = `${current} {{${varKey}}}`.trim();
    onUpdateElement({ content: updated, isDynamic: true, variableKey: varKey });
  };

  // If no element is selected, show Canvas Level background & border settings
  if (!selectedElement) {
    const bg = layoutConfig.background;
    return (
      <div className="p-4 space-y-6 text-xs text-slate-300">
        <div className="flex items-center gap-2 border-b border-slate-800 pb-3">
          <Palette className="w-4 h-4 text-cyan-400" />
          <h3 className="font-semibold text-sm text-white">Certificate Styling</h3>
        </div>

        <div>
          <label className="block text-[11px] font-medium text-slate-400 mb-1.5">
            Background Canvas Color
          </label>
          <div className="flex items-center gap-2">
            <input
              type="color"
              value={bg.value.startsWith('#') ? bg.value : '#0B0F17'}
              onChange={(e) => onUpdateBackground({ value: e.target.value })}
              className="w-8 h-8 rounded border border-slate-700 bg-transparent cursor-pointer"
            />
            <input
              type="text"
              value={bg.value}
              onChange={(e) => onUpdateBackground({ value: e.target.value })}
              className="flex-1 bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-white"
            />
          </div>
        </div>

        <div>
          <label className="block text-[11px] font-medium text-slate-400 mb-1.5">
            Outer Border Color & Width
          </label>
          <div className="grid grid-cols-2 gap-2">
            <div className="flex items-center gap-2">
              <input
                type="color"
                value={bg.borderColor || '#06B6D4'}
                onChange={(e) => onUpdateBackground({ borderColor: e.target.value })}
                className="w-8 h-8 rounded border border-slate-700 bg-transparent cursor-pointer"
              />
              <span className="text-[11px] text-slate-400">Color</span>
            </div>
            <div>
              <input
                type="number"
                min={0}
                max={20}
                value={bg.borderWidth || 0}
                onChange={(e) => onUpdateBackground({ borderWidth: Number(e.target.value) })}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-white"
                placeholder="Width (px)"
              />
            </div>
          </div>
        </div>

        <div>
          <label className="block text-[11px] font-medium text-slate-400 mb-1.5">
            Inner Border Padding (Inset)
          </label>
          <input
            type="number"
            min={0}
            max={40}
            value={bg.innerBorderPadding || 0}
            onChange={(e) => onUpdateBackground({ innerBorderPadding: Number(e.target.value) })}
            className="w-full bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-white"
            placeholder="Padding (px)"
          />
        </div>

        <div className="p-3 bg-slate-950 border border-slate-800 rounded-xl">
          <p className="text-[11px] text-slate-400 leading-relaxed">
            Tip: Click on any element on the certificate canvas to inspect and edit typography, coordinates, and dynamic placeholders.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 space-y-5 text-xs text-slate-300">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-slate-800 pb-3">
        <div className="flex items-center gap-2">
          <Sliders className="w-4 h-4 text-cyan-400" />
          <h3 className="font-semibold text-sm text-white">{selectedElement.name}</h3>
        </div>
        <button
          onClick={() => onDeleteElement(selectedElement.id)}
          title="Delete Element"
          className="p-1 rounded hover:bg-rose-500/10 text-slate-400 hover:text-rose-400 transition-colors"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>

      {/* Text Content Editor */}
      {selectedElement.type === 'text' && (
        <div className="space-y-2">
          <label className="block text-[11px] font-medium text-slate-400">
            Element Content Text
          </label>
          <textarea
            value={selectedElement.content || ''}
            onChange={(e) => onUpdateElement({ content: e.target.value })}
            rows={3}
            className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-xs text-white focus:outline-none focus:border-cyan-500 resize-none"
          />

          {/* Quick Variable Insertion Pills */}
          <div>
            <span className="text-[10px] uppercase font-bold text-slate-500 tracking-wider block mb-1.5">
              Insert Variable
            </span>
            <div className="flex flex-wrap gap-1">
              {dynamicVariables.map((v) => (
                <button
                  key={v.key}
                  type="button"
                  onClick={() => handleInsertVariable(v.key)}
                  className="px-2 py-0.5 rounded text-[10px] bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition-colors"
                >
                  +{v.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Typography Options */}
      {selectedElement.type === 'text' && (
        <div className="space-y-3 pt-2 border-t border-slate-800/80">
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-[10px] uppercase font-bold text-slate-500 mb-1">
                Font Family
              </label>
              <select
                value={selectedElement.fontFamily || 'Inter'}
                onChange={(e) => onUpdateElement({ fontFamily: e.target.value })}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-2 py-1.5 text-xs text-white focus:outline-none"
              >
                <option value="Inter, sans-serif">Inter (Modern Sans)</option>
                <option value="Georgia, serif">Georgia (Classical Serif)</option>
                <option value="'Playfair Display', serif">Playfair Display (Luxury)</option>
                <option value="Cinzel, serif">Cinzel (Diplomatic)</option>
                <option value="monospace">Monospace (Terminal)</option>
              </select>
            </div>
            <div>
              <label className="block text-[10px] uppercase font-bold text-slate-500 mb-1">
                Font Size ({selectedElement.fontSize || 14}px)
              </label>
              <input
                type="range"
                min={8}
                max={60}
                value={selectedElement.fontSize || 14}
                onChange={(e) => onUpdateElement({ fontSize: Number(e.target.value) })}
                className="w-full accent-cyan-400"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 items-center">
            <div>
              <label className="block text-[10px] uppercase font-bold text-slate-500 mb-1">
                Text Color
              </label>
              <div className="flex items-center gap-1.5">
                <input
                  type="color"
                  value={selectedElement.color || '#F8FAFC'}
                  onChange={(e) => onUpdateElement({ color: e.target.value })}
                  className="w-7 h-7 rounded border border-slate-700 bg-transparent cursor-pointer"
                />
                <input
                  type="text"
                  value={selectedElement.color || '#F8FAFC'}
                  onChange={(e) => onUpdateElement({ color: e.target.value })}
                  className="w-20 bg-slate-950 border border-slate-800 rounded-lg px-2 py-1 text-[11px] text-white"
                />
              </div>
            </div>

            <div>
              <label className="block text-[10px] uppercase font-bold text-slate-500 mb-1">
                Alignment
              </label>
              <div className="flex items-center gap-1 bg-slate-950 p-1 rounded-lg border border-slate-800">
                <button
                  type="button"
                  onClick={() => onUpdateElement({ textAlign: 'left' })}
                  className={`p-1 rounded flex-1 flex justify-center ${selectedElement.textAlign === 'left' ? 'bg-cyan-500/20 text-cyan-400' : 'text-slate-500'}`}
                >
                  <AlignLeft className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => onUpdateElement({ textAlign: 'center' })}
                  className={`p-1 rounded flex-1 flex justify-center ${(!selectedElement.textAlign || selectedElement.textAlign === 'center') ? 'bg-cyan-500/20 text-cyan-400' : 'text-slate-500'}`}
                >
                  <AlignCenter className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => onUpdateElement({ textAlign: 'right' })}
                  className={`p-1 rounded flex-1 flex justify-center ${selectedElement.textAlign === 'right' ? 'bg-cyan-500/20 text-cyan-400' : 'text-slate-500'}`}
                >
                  <AlignRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Coordinates Positioning */}
      <div className="pt-2 border-t border-slate-800/80 space-y-2">
        <span className="text-[10px] uppercase font-bold text-slate-500 tracking-wider block">
          Canvas Coordinates (%)
        </span>
        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="block text-[11px] text-slate-400 mb-1">X Position ({selectedElement.x}%)</label>
            <input
              type="range"
              min={0}
              max={100}
              value={selectedElement.x}
              onChange={(e) => onUpdateElement({ x: Number(e.target.value) })}
              className="w-full accent-cyan-400"
            />
          </div>
          <div>
            <label className="block text-[11px] text-slate-400 mb-1">Y Position ({selectedElement.y}%)</label>
            <input
              type="range"
              min={0}
              max={100}
              value={selectedElement.y}
              onChange={(e) => onUpdateElement({ y: Number(e.target.value) })}
              className="w-full accent-cyan-400"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
