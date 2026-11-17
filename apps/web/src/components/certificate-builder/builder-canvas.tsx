'use client';

import React from 'react';
import {
  TemplateLayoutConfig,
  TemplateElement,
  TemplateOrientation,
} from '@vericred/shared-types';
import { QrCode, Award } from 'lucide-react';

interface BuilderCanvasProps {
  layoutConfig: TemplateLayoutConfig;
  sampleData?: Record<string, string>;
  selectedElementId?: string | null;
  onSelectElement?: (elementId: string) => void;
  interactive?: boolean;
  scale?: number;
}

export function BuilderCanvas({
  layoutConfig,
  sampleData = {},
  selectedElementId = null,
  onSelectElement,
  interactive = true,
  scale = 1,
}: BuilderCanvasProps) {
  const isLandscape = layoutConfig.orientation === TemplateOrientation.LANDSCAPE;
  // Aspect ratio: 297/210 (~1.414) for landscape, 210/297 (~0.707) for portrait
  const aspectRatioClass = isLandscape ? 'aspect-[297/210]' : 'aspect-[210/297]';

  const interpolate = (content?: string) => {
    if (!content) return '';
    let result = content;
    for (const [key, val] of Object.entries(sampleData)) {
      result = result.replace(new RegExp(`{{${key}}}`, 'g'), String(val));
    }
    return result;
  };

  const bg = layoutConfig.background;

  return (
    <div
      className={`relative w-full ${aspectRatioClass} rounded-xl shadow-2xl overflow-hidden transition-all duration-300 select-none`}
      style={{
        backgroundColor: bg?.type === 'color' ? bg.value : '#0B0F17',
        border: bg?.borderWidth ? `${bg.borderWidth}px ${bg.borderStyle || 'solid'} ${bg.borderColor || '#334155'}` : 'none',
        borderRadius: bg?.borderRadius ? `${bg.borderRadius}px` : undefined,
      }}
    >
      {/* Optional Inner Decorative Border */}
      {bg?.innerBorderPadding && bg.innerBorderPadding > 0 && (
        <div
          className="absolute pointer-events-none transition-all"
          style={{
            top: `${bg.innerBorderPadding}px`,
            left: `${bg.innerBorderPadding}px`,
            right: `${bg.innerBorderPadding}px`,
            bottom: `${bg.innerBorderPadding}px`,
            border: `1px solid ${bg.innerBorderColor || 'rgba(255,255,255,0.1)'}`,
            borderRadius: `${Math.max(0, (bg.borderRadius || 0) - 4)}px`,
          }}
        />
      )}

      {/* Elements Rendering Layer */}
      {layoutConfig.elements?.map((el: TemplateElement) => {
        const isSelected = selectedElementId === el.id;

        const style: React.CSSProperties = {
          position: 'absolute',
          left: `${el.x}%`,
          top: `${el.y}%`,
          transform: el.textAlign === 'center' ? 'translate(-50%, -50%)' : el.textAlign === 'right' ? 'translate(-100%, -50%)' : 'translate(0, -50%)',
          width: el.width ? `${el.width}%` : undefined,
          color: el.color || '#F8FAFC',
          fontSize: el.fontSize ? `${el.fontSize * scale}px` : '14px',
          fontFamily: el.fontFamily || 'Inter, sans-serif',
          fontWeight: el.fontWeight || 'normal',
          letterSpacing: el.letterSpacing ? `${el.letterSpacing}px` : undefined,
          textAlign: el.textAlign || 'center',
          lineHeight: el.lineHeight || 1.3,
          zIndex: el.zIndex || 10,
          cursor: interactive ? 'pointer' : 'default',
        };

        const handleClick = (e: React.MouseEvent) => {
          if (interactive && onSelectElement) {
            e.stopPropagation();
            onSelectElement(el.id);
          }
        };

        return (
          <div
            key={el.id}
            style={style}
            onClick={handleClick}
            className={`transition-all duration-150 ${
              interactive && isSelected
                ? 'ring-2 ring-cyan-400 ring-offset-2 ring-offset-slate-900 rounded px-1.5 py-0.5 bg-cyan-500/10'
                : interactive
                ? 'hover:ring-1 hover:ring-cyan-500/40 rounded px-1'
                : ''
            }`}
          >
            {el.type === 'text' && (
              <span className="block whitespace-pre-wrap">{interpolate(el.content)}</span>
            )}

            {el.type === 'divider' && (
              <div
                className="h-[1px] w-full"
                style={{ backgroundColor: el.color || '#334155' }}
              />
            )}

            {el.type === 'qr' && (
              <div className="flex flex-col items-center justify-center p-1.5 bg-white rounded-lg shadow-md border border-slate-200">
                <QrCode className="w-full h-full text-slate-900" style={{ maxWidth: '48px', maxHeight: '48px' }} />
                <span className="text-[7px] font-mono font-bold text-slate-600 mt-0.5 tracking-tighter">
                  VERICRED PROOF
                </span>
              </div>
            )}

            {el.type === 'badge' && (
              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 text-xs font-semibold">
                <Award className="w-3.5 h-3.5 text-cyan-400" />
                <span>{interpolate(el.content) || 'VERIFIED CREDENTIAL'}</span>
              </div>
            )}

            {el.type === 'image' && el.src && (
              <img
                src={el.src}
                alt={el.name}
                className="max-h-12 object-contain mx-auto"
              />
            )}
          </div>
        );
      })}
    </div>
  );
}
