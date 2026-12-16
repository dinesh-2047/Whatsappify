'use client';

import React, { useState } from 'react';
import { FileDown, Printer, X, FileCode, Check } from 'lucide-react';
import { downloadStandaloneHtml } from '@/lib/exportHtml';

export default function ExportPdfModal({
  isOpen,
  onClose,
  chat,
  allMessages,
  filteredMessages,
  hasActiveFilters,
  myIdentity,
  currentTheme,
  onPreparePrint,
}) {
  const [paperSize, setPaperSize] = useState('A4');
  const [pdfTheme, setPdfTheme] = useState(currentTheme || 'light');
  const [scope, setScope] = useState(hasActiveFilters ? 'filtered' : 'all');
  const [includeCover, setIncludeCover] = useState(true);
  const [includeMedia, setIncludeMedia] = useState(true);
  const [includeSystem, setIncludeSystem] = useState(true);
  const [isExportingHtml, setIsExportingHtml] = useState(false);

  if (!isOpen || !chat) return null;

  const targetMessages = scope === 'filtered' ? filteredMessages : allMessages;
  const effectiveCount = includeSystem
    ? targetMessages.length
    : targetMessages.filter((m) => m.type !== 'system').length;

  const handlePrintPdf = () => {
    onPreparePrint({
      paperSize,
      theme: pdfTheme,
      includeCover,
      includeMedia,
      includeSystem,
      messages: targetMessages,
    });
  };

  const handleDownloadHtml = async () => {
    setIsExportingHtml(true);
    try {
      await downloadStandaloneHtml({
        chat,
        messages: targetMessages,
        myIdentity,
        theme: pdfTheme,
        includeMedia,
        includeSystem,
      });
    } finally {
      setIsExportingHtml(false);
    }
  };

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="export-modal-title"
      onClick={onClose}
    >
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div>
            <h2 id="export-modal-title" className="modal-title">
              Export Chat to PDF
            </h2>
            <p className="modal-subtitle">
              Crisp vector text, unbroken bubbles, and embedded photos.
            </p>
          </div>
          <button
            type="button"
            className="icon-btn"
            onClick={onClose}
            aria-label="Close export modal"
          >
            <X size={18} />
          </button>
        </div>

        <div className="modal-body">
          <div className="form-group">
            <label className="form-label">Paper Size</label>
            <div className="segmented-row">
              {[
                { id: 'A4', label: 'A4 (210 × 297 mm)' },
                { id: 'letter', label: 'US Letter (8.5 × 11 in)' },
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  className={`seg-btn ${paperSize === opt.id ? 'is-active' : ''}`}
                  onClick={() => setPaperSize(opt.id)}
                >
                  {paperSize === opt.id && <Check size={14} />}
                  <span>{opt.label}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">PDF Appearance</label>
            <div className="segmented-row triple">
              {[
                { id: 'light', label: 'WhatsApp Classic' },
                { id: 'print', label: 'Ink-Saver White' },
                { id: 'dark', label: 'WhatsApp Dark' },
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  className={`seg-btn ${pdfTheme === opt.id ? 'is-active' : ''}`}
                  onClick={() => setPdfTheme(opt.id)}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {hasActiveFilters && (
            <div className="form-group">
              <label className="form-label">Message Scope</label>
              <div className="segmented-row">
                <button
                  type="button"
                  className={`seg-btn ${scope === 'filtered' ? 'is-active' : ''}`}
                  onClick={() => setScope('filtered')}
                >
                  Filtered ({filteredMessages.length.toLocaleString()})
                </button>
                <button
                  type="button"
                  className={`seg-btn ${scope === 'all' ? 'is-active' : ''}`}
                  onClick={() => setScope('all')}
                >
                  Full Chat ({allMessages.length.toLocaleString()})
                </button>
              </div>
            </div>
          )}

          <div className="form-group">
            <label className="form-label">Include in Document</label>
            <div className="checkbox-stack">
              <label className="checkbox-row">
                <input
                  type="checkbox"
                  checked={includeCover}
                  onChange={(e) => setIncludeCover(e.target.checked)}
                />
                <span>Summary header (title, participants & date span)</span>
              </label>
              <label className="checkbox-row">
                <input
                  type="checkbox"
                  checked={includeMedia}
                  onChange={(e) => setIncludeMedia(e.target.checked)}
                />
                <span>Photos, stickers & attachment cards</span>
              </label>
              <label className="checkbox-row">
                <input
                  type="checkbox"
                  checked={includeSystem}
                  onChange={(e) => setIncludeSystem(e.target.checked)}
                />
                <span>System events (encryption notice, group edits)</span>
              </label>
            </div>
          </div>

          <div className="pdf-tip-box">
            <strong>Tip for accurate colors:</strong> In the print dialog, set{' '}
            <strong>Destination → Save as PDF</strong> and turn on{' '}
            <strong>Background graphics</strong>. Exporting{' '}
            <strong>{effectiveCount.toLocaleString()}</strong> messages.
          </div>
        </div>

        <div className="modal-footer">
          <button
            type="button"
            className="btn-secondary"
            onClick={handleDownloadHtml}
            disabled={isExportingHtml || effectiveCount === 0}
          >
            <FileCode size={15} />
            <span>{isExportingHtml ? 'Packing HTML…' : 'Offline HTML'}</span>
          </button>

          <button
            type="button"
            className="btn-primary"
            onClick={handlePrintPdf}
            disabled={effectiveCount === 0}
          >
            <Printer size={16} />
            <span>Save as PDF</span>
            <FileDown size={15} />
          </button>
        </div>
      </div>
    </div>
  );
}

