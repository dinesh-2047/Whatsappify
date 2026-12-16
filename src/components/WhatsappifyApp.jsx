'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { MessageCircle, ShieldCheck, Star } from 'lucide-react';
import UploadDropzone from './UploadDropzone';
import ChatStudio from './ChatStudio';
import ExportPdfModal from './ExportPdfModal';
import PrintDocument from './PrintDocument';
import GuideAndFaq from './GuideAndFaq';
import { parseWhatsAppFile } from '@/lib/whatsappParser';
import { createSampleChat } from '@/lib/sampleChat';

function GitHubStarButton({ compact = false }) {
  return (
    <a
      href="https://github.com/dinesh-2047/whatsappify"
      target="_blank"
      rel="noopener noreferrer"
      className={`github-star-btn ${compact ? 'is-compact' : ''}`}
      aria-label="Star Whatsappify on GitHub"
    >
      <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true">
        <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0 0 24 12c0-6.63-5.37-12-12-12z" />
      </svg>
      <span>Star on GitHub</span>
      <Star size={14} strokeWidth={2.2} className="github-star-icon" aria-hidden="true" />
    </a>
  );
}

export default function WhatsappifyApp() {
  const [chat, setChat] = useState(null);
  const [isParsing, setIsParsing] = useState(false);
  const [error, setError] = useState('');
  const [myIdentity, setMyIdentity] = useState('');
  const [theme, setTheme] = useState('light');
  const [isExportOpen, setIsExportOpen] = useState(false);
  const [printConfig, setPrintConfig] = useState(null);
  const [filters, setFilters] = useState({
    query: '',
    sender: 'ALL',
    startDate: '',
    endDate: '',
    showMedia: true,
    showSystem: true,
  });

  const objectUrlsRef = useRef([]);

  const cleanupUrls = () => {
    objectUrlsRef.current.forEach((url) => URL.revokeObjectURL(url));
    objectUrlsRef.current = [];
  };

  useEffect(() => {
    return () => cleanupUrls();
  }, []);

  useEffect(() => {
    const handleAfterPrint = () => {
      setPrintConfig(null);
    };
    window.addEventListener('afterprint', handleAfterPrint);
    return () => window.removeEventListener('afterprint', handleAfterPrint);
  }, []);

  const applyLoadedChat = (parsed, urls = [], defaultIdentity = '') => {
    cleanupUrls();
    objectUrlsRef.current = urls;
    setChat(parsed);
    setMyIdentity(defaultIdentity || parsed.participants[0]?.name || '');
    setFilters({
      query: '',
      sender: 'ALL',
      startDate: parsed.stats.startDateKey || '',
      endDate: parsed.stats.endDateKey || '',
      showMedia: true,
      showSystem: true,
    });
    setError('');
  };

  const handleFileSelected = async (file) => {
    setIsParsing(true);
    setError('');
    try {
      const { parsed, objectUrls } = await parseWhatsAppFile(file);
      if (!parsed.messages.length) {
        throw new Error(
          'We could not find any WhatsApp messages in this file. Make sure it is a standard WhatsApp Export Chat .zip or .txt file.'
        );
      }
      applyLoadedChat(parsed, objectUrls);
    } catch (err) {
      setError(err?.message || 'Could not read this WhatsApp export file.');
    } finally {
      setIsParsing(false);
    }
  };

  const handleLoadSample = () => {
    const sample = createSampleChat();
    applyLoadedChat(sample, [], 'Aarav Mehta');
  };

  const handleResetChat = () => {
    cleanupUrls();
    setChat(null);
    setError('');
    setIsExportOpen(false);
    setPrintConfig(null);
  };

  const filteredMessages = useMemo(() => {
    if (!chat) return [];
    const q = filters.query.trim().toLowerCase();

    return chat.messages.filter((m) => {
      if (filters.sender !== 'ALL') {
        if (m.type === 'system' || m.sender !== filters.sender) return false;
      }
      if (filters.startDate && m.dateKey && m.dateKey < filters.startDate) {
        return false;
      }
      if (filters.endDate && m.dateKey && m.dateKey > filters.endDate) {
        return false;
      }
      if (q) {
        const inText = m.text?.toLowerCase().includes(q);
        const inSender = m.sender?.toLowerCase().includes(q);
        const inFile = m.attachment?.filename?.toLowerCase().includes(q);
        if (!inText && !inSender && !inFile) return false;
      }
      return true;
    });
  }, [chat, filters]);

  const hasActiveFilters = Boolean(
    chat &&
      (filters.query.trim() ||
        filters.sender !== 'ALL' ||
        (filters.startDate && filters.startDate !== chat.stats.startDateKey) ||
        (filters.endDate && filters.endDate !== chat.stats.endDateKey))
  );

  const handlePreparePrint = (config) => {
    setPrintConfig(config);
    setIsExportOpen(false);

    // Inject dynamic @page rule for selected paper size
    let styleEl = document.getElementById('whatsappify-page-rule');
    if (!styleEl) {
      styleEl = document.createElement('style');
      styleEl.id = 'whatsappify-page-rule';
      document.head.appendChild(styleEl);
    }
    styleEl.textContent = `@page { size: ${config.paperSize}; margin: 10mm; }`;

    // Wait for PrintDocument to mount and decode any images before triggering print
    requestAnimationFrame(() => {
      setTimeout(async () => {
        const root = document.getElementById('whatsappify-print-root');
        if (root) {
          const imgs = Array.from(root.querySelectorAll('img'));
          await Promise.all(
            imgs.map((img) =>
              img.complete
                ? Promise.resolve()
                : new Promise((res) => {
                    img.onload = res;
                    img.onerror = res;
                  })
            )
          );
        }
        window.print();
      }, 120);
    });
  };

  return (
    <>
      <div className="app-shell">
        <header className="site-header">
          <div className="container header-inner">
            <a href="/" className="brand-link" onClick={(e) => { if (chat) { e.preventDefault(); handleResetChat(); } }}>
              <span className="brand-mark" aria-hidden="true">
                <MessageCircle size={18} strokeWidth={2.2} />
              </span>
              <span className="brand-name">Whatsappify</span>
            </a>

            <nav className="site-nav" aria-label="Primary navigation">
              <a href="#export-guide">How to Export</a>
              <a href="#privacy">Privacy</a>
              <a href="#faq">FAQ</a>
            </nav>

            <div className="header-actions">
              <div className="header-pill">
                <ShieldCheck size={14} />
                <span>Free · No Sign-up</span>
              </div>
              <GitHubStarButton compact />
            </div>
          </div>
        </header>

        <main className="main-content">
          {!chat ? (
            <div className="container hero-wrap">
              <div className="hero-grid">
                <div className="hero-copy">
                  <div className="hero-kicker">100% Client-Side WhatsApp Viewer & PDF Studio</div>
                  <h1 className="hero-title">
                    Read your exported WhatsApp chats the way they were meant to look.
                  </h1>
                  <p className="hero-desc">
                    Turn messy <code>.zip</code> and <code>.txt</code> WhatsApp chat
                    exports into an authentic, searchable WhatsApp conversation with
                    inline photos and voice notes — then save an accurate, multi-page PDF.
                    No account, no upload, completely free.
                  </p>

                  <div className="hero-specs">
                    <div className="spec-item">
                      <span className="spec-dot" />
                      <span>Supports iOS & Android .zip exports</span>
                    </div>
                    <div className="spec-item">
                      <span className="spec-dot" />
                      <span>Vector PDF export (A4 & Letter)</span>
                    </div>
                    <div className="spec-item">
                      <span className="spec-dot" />
                      <span>Zero files leave your browser</span>
                    </div>
                  </div>
                </div>

                <div className="hero-drop">
                  <UploadDropzone
                    onFileSelected={handleFileSelected}
                    onLoadSample={handleLoadSample}
                    isParsing={isParsing}
                    error={error}
                  />
                </div>
              </div>
            </div>
          ) : (
            <div className="container studio-container">
              <ChatStudio
                chat={chat}
                myIdentity={myIdentity}
                onChangeIdentity={setMyIdentity}
                theme={theme}
                onChangeTheme={setTheme}
                onOpenExportModal={() => setIsExportOpen(true)}
                onResetChat={handleResetChat}
                filteredMessages={filteredMessages}
                filters={filters}
                onUpdateFilters={setFilters}
              />
            </div>
          )}

          <div className="container">
            <GuideAndFaq />
          </div>
        </main>

        <footer className="site-footer">
          <div className="container footer-inner">
            <div className="footer-copy">
              <div className="footer-brand">
                <strong>Whatsappify</strong> — Free offline-first WhatsApp chat viewer & PDF
                exporter.
              </div>
              <div className="footer-note">
                Not affiliated with WhatsApp LLC or Meta. All processing happens locally in
                your browser.
              </div>
            </div>

            <GitHubStarButton />
          </div>
        </footer>
      </div>

      <ExportPdfModal
        isOpen={isExportOpen}
        onClose={() => setIsExportOpen(false)}
        chat={chat}
        allMessages={chat?.messages || []}
        filteredMessages={filteredMessages}
        hasActiveFilters={hasActiveFilters}
        myIdentity={myIdentity}
        currentTheme={theme}
        onPreparePrint={handlePreparePrint}
      />

      {printConfig && (
        <PrintDocument
          chat={chat}
          messages={printConfig.messages}
          myIdentity={myIdentity}
          config={printConfig}
        />
      )}
    </>
  );
}

