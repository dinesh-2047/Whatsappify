'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Calendar,
  Download,
  FileDown,
  Filter,
  FolderUp,
  Image as ImageIcon,
  MessageSquare,
  RotateCcw,
  Search,
  SlidersHorizontal,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import ChatBubble from './ChatBubble';
import { formatDateHeading } from '@/lib/whatsappParser';

const PAGE_STEP = 300;

export default function ChatStudio({
  chat,
  myIdentity,
  onChangeIdentity,
  theme,
  onChangeTheme,
  onOpenExportModal,
  onResetChat,
  filteredMessages,
  filters,
  onUpdateFilters,
}) {
  const [showMobileSidebar, setShowMobileSidebar] = useState(false);
  const [visibleLimit, setVisibleLimit] = useState(PAGE_STEP);
  const [lightboxMedia, setLightboxMedia] = useState(null);
  const scrollRef = useRef(null);

  useEffect(() => {
    setVisibleLimit(PAGE_STEP);
  }, [chat, filters.query, filters.sender, filters.startDate, filters.endDate]);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setLightboxMedia(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const hasActiveFilters = Boolean(
    filters.query.trim() ||
      filters.sender !== 'ALL' ||
      (filters.startDate && filters.startDate !== chat.stats.startDateKey) ||
      (filters.endDate && filters.endDate !== chat.stats.endDateKey)
  );

  const displayMessages = useMemo(() => {
    const list = filters.showSystem
      ? filteredMessages
      : filteredMessages.filter((m) => m.type !== 'system');
    return list;
  }, [filteredMessages, filters.showSystem]);

  const slicedMessages = useMemo(
    () => displayMessages.slice(0, visibleLimit),
    [displayMessages, visibleLimit]
  );

  const remainingCount = Math.max(0, displayMessages.length - slicedMessages.length);
  const isGroup = chat.participants.length > 2;

  const initials = useMemo(() => {
    const parts = chat.chatName.trim().split(/\s+/);
    if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
    return chat.chatName.slice(0, 2).toUpperCase();
  }, [chat.chatName]);

  const scrollToTop = () => {
    scrollRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const scrollToBottom = () => {
    if (!scrollRef.current) return;
    if (remainingCount > 0 && displayMessages.length <= 3000) {
      setVisibleLimit(displayMessages.length);
      setTimeout(() => {
        scrollRef.current?.scrollTo({
          top: scrollRef.current.scrollHeight,
          behavior: 'smooth',
        });
      }, 60);
    } else {
      scrollRef.current.scrollTo({
        top: scrollRef.current.scrollHeight,
        behavior: 'smooth',
      });
    }
  };

  const resetFilters = () => {
    onUpdateFilters({
      query: '',
      sender: 'ALL',
      startDate: chat.stats.startDateKey || '',
      endDate: chat.stats.endDateKey || '',
      showMedia: true,
      showSystem: true,
    });
  };

  let lastDateKey = '';
  let lastSender = null;

  return (
    <section className="studio-shell" aria-label="WhatsApp Chat Viewer Workspace">
      {/* Left Control Rail */}
      <aside className={`studio-rail ${showMobileSidebar ? 'is-open' : ''}`}>
        <div className="rail-mobile-head">
          <span>Chat Controls</span>
          <button
            type="button"
            className="icon-btn"
            onClick={() => setShowMobileSidebar(false)}
            aria-label="Close controls"
          >
            <X size={18} />
          </button>
        </div>

        {/* Summary Card */}
        <div className="rail-card">
          <div className="rail-chat-title">{chat.chatName}</div>
          <div className="rail-stats-grid">
            <div className="rail-stat">
              <MessageSquare size={14} />
              <span>{chat.stats.totalMessages.toLocaleString()} msgs</span>
            </div>
            <div className="rail-stat">
              <ImageIcon size={14} />
              <span>{chat.stats.mediaCount.toLocaleString()} media</span>
            </div>
            <div className="rail-stat">
              <Users size={14} />
              <span>{chat.stats.participantCount} people</span>
            </div>
          </div>
          {chat.stats.startDateKey && (
            <div className="rail-date-span">
              {chat.stats.startDateKey} → {chat.stats.endDateKey}
            </div>
          )}
        </div>

        {/* Primary Export & Reset */}
        <div className="rail-actions">
          <button
            type="button"
            className="btn-primary btn-full"
            onClick={onOpenExportModal}
          >
            <FileDown size={16} />
            <span>Export PDF / HTML</span>
          </button>
          <button
            type="button"
            className="btn-secondary btn-full"
            onClick={onResetChat}
          >
            <FolderUp size={15} />
            <span>Open another chat</span>
          </button>
        </div>

        {/* Who am I */}
        {chat.participants.length > 0 && (
          <div className="rail-section">
            <div className="rail-label">
              <UserCheck size={14} />
              <span>Your perspective (right side)</span>
            </div>
            <div className="chip-list">
              {chat.participants.slice(0, 8).map((p) => (
                <button
                  key={p.name}
                  type="button"
                  className={`chip-btn ${myIdentity === p.name ? 'is-active' : ''}`}
                  onClick={() => onChangeIdentity(myIdentity === p.name ? '' : p.name)}
                  title={`${p.count.toLocaleString()} messages`}
                >
                  <span className="chip-name">{p.name}</span>
                  <span className="chip-count">{p.count}</span>
                </button>
              ))}
              {chat.participants.length > 8 && (
                <select
                  className="rail-select"
                  value={myIdentity}
                  onChange={(e) => onChangeIdentity(e.target.value)}
                  aria-label="Choose your participant name"
                >
                  <option value="">Neutral (all left-aligned)</option>
                  {chat.participants.map((p) => (
                    <option key={p.name} value={p.name}>
                      {p.name} ({p.count})
                    </option>
                  ))}
                </select>
              )}
            </div>
          </div>
        )}

        {/* Search & Filter */}
        <div className="rail-section">
          <div className="rail-label-row">
            <div className="rail-label">
              <Filter size={14} />
              <span>Search & Filter</span>
            </div>
            {hasActiveFilters && (
              <button type="button" className="text-link-btn" onClick={resetFilters}>
                <RotateCcw size={12} />
                <span>Reset</span>
              </button>
            )}
          </div>

          <div className="search-input-wrap">
            <Search size={14} className="search-icon" />
            <input
              type="text"
              value={filters.query}
              onChange={(e) => onUpdateFilters({ ...filters, query: e.target.value })}
              placeholder="Search messages…"
              className="rail-input"
              aria-label="Search messages"
            />
            {filters.query && (
              <button
                type="button"
                className="clear-input-btn"
                onClick={() => onUpdateFilters({ ...filters, query: '' })}
                aria-label="Clear search"
              >
                <X size={13} />
              </button>
            )}
          </div>

          <select
            className="rail-select"
            value={filters.sender}
            onChange={(e) => onUpdateFilters({ ...filters, sender: e.target.value })}
            aria-label="Filter by sender"
          >
            <option value="ALL">All senders ({chat.participants.length})</option>
            {chat.participants.map((p) => (
              <option key={p.name} value={p.name}>
                {p.name} ({p.count})
              </option>
            ))}
          </select>

          <div className="date-range-grid">
            <label className="date-field">
              <span>
                <Calendar size={11} /> From
              </span>
              <input
                type="date"
                value={filters.startDate}
                min={chat.stats.startDateKey}
                max={filters.endDate || chat.stats.endDateKey}
                onChange={(e) =>
                  onUpdateFilters({ ...filters, startDate: e.target.value })
                }
              />
            </label>
            <label className="date-field">
              <span>
                <Calendar size={11} /> To
              </span>
              <input
                type="date"
                value={filters.endDate}
                min={filters.startDate || chat.stats.startDateKey}
                max={chat.stats.endDateKey}
                onChange={(e) =>
                  onUpdateFilters({ ...filters, endDate: e.target.value })
                }
              />
            </label>
          </div>
        </div>

        {/* Appearance */}
        <div className="rail-section">
          <div className="rail-label">
            <SlidersHorizontal size={14} />
            <span>Chat Theme</span>
          </div>
          <div className="segmented-row triple compact">
            {[
              { id: 'light', label: 'Classic' },
              { id: 'dark', label: 'Dark' },
              { id: 'print', label: 'Paper' },
            ].map((opt) => (
              <button
                key={opt.id}
                type="button"
                className={`seg-btn ${theme === opt.id ? 'is-active' : ''}`}
                onClick={() => onChangeTheme(opt.id)}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <div className="checkbox-stack compact">
            <label className="checkbox-row">
              <input
                type="checkbox"
                checked={filters.showMedia}
                onChange={(e) =>
                  onUpdateFilters({ ...filters, showMedia: e.target.checked })
                }
              />
              <span>Show photos & attachments</span>
            </label>
            <label className="checkbox-row">
              <input
                type="checkbox"
                checked={filters.showSystem}
                onChange={(e) =>
                  onUpdateFilters({ ...filters, showSystem: e.target.checked })
                }
              />
              <span>Show system notices</span>
            </label>
          </div>
        </div>
      </aside>

      {/* Authentic WhatsApp Window */}
      <div className={`wa-window wa-theme-${theme}`}>
        <div className="wa-topbar">
          <div className="wa-topbar-left">
            <button
              type="button"
              className="wa-mobile-filter-btn"
              onClick={() => setShowMobileSidebar(true)}
              aria-label="Open filters and controls"
            >
              <SlidersHorizontal size={17} />
            </button>

            <div className="wa-avatar" aria-hidden="true">
              {initials}
            </div>

            <div className="wa-topbar-meta">
              <div className="wa-topbar-title">{chat.chatName}</div>
              <div className="wa-topbar-sub">
                {displayMessages.length.toLocaleString()} shown ·{' '}
                {chat.participants
                  .slice(0, 3)
                  .map((p) => p.name)
                  .join(', ')}
                {chat.participants.length > 3 ? ` +${chat.participants.length - 3}` : ''}
              </div>
            </div>
          </div>

          <div className="wa-topbar-actions">
            <button
              type="button"
              className="wa-bar-btn"
              onClick={scrollToTop}
              title="Jump to first message"
              aria-label="Jump to top"
            >
              <ArrowUp size={16} />
            </button>
            <button
              type="button"
              className="wa-bar-btn"
              onClick={scrollToBottom}
              title="Jump to latest message"
              aria-label="Jump to bottom"
            >
              <ArrowDown size={16} />
            </button>
            <button
              type="button"
              className="wa-export-pill"
              onClick={onOpenExportModal}
            >
              <FileDown size={15} />
              <span>Export PDF</span>
            </button>
          </div>
        </div>

        <div className="wa-canvas" ref={scrollRef}>
          <div className="wa-wallpaper" aria-hidden="true" />
          <div className="wa-stream">
            {slicedMessages.length === 0 ? (
              <div className="wa-empty-state">
                <p>No messages match your current search or date filters.</p>
                <button type="button" className="btn-secondary" onClick={resetFilters}>
                  Reset filters
                </button>
              </div>
            ) : (
              slicedMessages.map((msg) => {
                const showDate = msg.dateKey && msg.dateKey !== lastDateKey;
                if (showDate) {
                  lastDateKey = msg.dateKey;
                  lastSender = null;
                }

                const isSystem = msg.type === 'system';
                const isOutgoing = !isSystem && myIdentity && msg.sender === myIdentity;
                const isFirstInGroup = !isSystem && msg.sender !== lastSender;
                lastSender = isSystem ? null : msg.sender;

                return (
                  <React.Fragment key={msg.id}>
                    {showDate && (
                      <div className="wa-date-row">
                        <span className="wa-date-pill">
                          {formatDateHeading(msg.dateKey)}
                        </span>
                      </div>
                    )}
                    <ChatBubble
                      message={msg}
                      isOutgoing={isOutgoing}
                      isFirstInGroup={isFirstInGroup}
                      showSenderName={isGroup || !myIdentity}
                      theme={theme}
                      highlightQuery={filters.query}
                      includeMedia={filters.showMedia}
                      onOpenImage={setLightboxMedia}
                    />
                  </React.Fragment>
                );
              })
            )}

            {remainingCount > 0 && (
              <div className="wa-load-more-bar">
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => setVisibleLimit((v) => v + PAGE_STEP)}
                >
                  Load next {Math.min(PAGE_STEP, remainingCount).toLocaleString()} messages (
                  {remainingCount.toLocaleString()} remaining)
                </button>
                {remainingCount <= 2500 && (
                  <button
                    type="button"
                    className="text-link-btn"
                    onClick={() => setVisibleLimit(displayMessages.length)}
                  >
                    Show all
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Image Lightbox */}
      {lightboxMedia && (
        <div
          className="lightbox-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label="Image preview"
          onClick={() => setLightboxMedia(null)}
        >
          <div className="lightbox-toolbar" onClick={(e) => e.stopPropagation()}>
            <span className="lightbox-filename">{lightboxMedia.filename}</span>
            <div className="lightbox-btns">
              <a
                href={lightboxMedia.url}
                download={lightboxMedia.filename}
                className="lightbox-btn"
                title="Download image"
              >
                <Download size={16} />
              </a>
              <button
                type="button"
                className="lightbox-btn"
                onClick={() => setLightboxMedia(null)}
                aria-label="Close preview"
              >
                <X size={18} />
              </button>
            </div>
          </div>
          <img
            src={lightboxMedia.url}
            alt={lightboxMedia.filename}
            className="lightbox-img"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}
    </section>
  );
}

