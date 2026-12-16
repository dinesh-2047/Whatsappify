'use client';

import React from 'react';
import { FileText, Film, ImageOff, Mic, Download } from 'lucide-react';
import { formatWhatsAppText, getSenderColor } from '@/lib/formatMessageText';
import { formatBytes } from '@/lib/whatsappParser';

function DoubleTickIcon({ isDark }) {
  return (
    <svg
      className="wa-ticks"
      viewBox="0 0 16 11"
      width="15"
      height="10"
      aria-hidden="true"
    >
      <path
        d="M11.071.653a.457.457 0 0 0-.304-.102.493.493 0 0 0-.381.178l-6.19 7.636-2.405-2.272a.463.463 0 0 0-.336-.146.47.47 0 0 0-.343.146l-.311.31a.445.445 0 0 0-.14.337c0 .136.047.25.14.343l2.996 2.996a.724.724 0 0 0 .501.203.697.697 0 0 0 .546-.266l6.646-8.417a.497.497 0 0 0 .108-.299.441.441 0 0 0-.19-.374l-.337-.273zm3.621 0a.457.457 0 0 0-.304-.102.493.493 0 0 0-.381.178l-6.19 7.636-1.2-1.134-.635.781 1.608 1.608a.724.724 0 0 0 .501.203.697.697 0 0 0 .546-.266l6.646-8.417a.497.497 0 0 0 .108-.299.441.441 0 0 0-.19-.374l-.309-.214z"
        fill={isDark ? '#53BDEB' : '#53BDEB'}
      />
    </svg>
  );
}

export default function ChatBubble({
  message,
  isOutgoing,
  isFirstInGroup,
  showSenderName,
  theme,
  highlightQuery,
  includeMedia = true,
  isPrint = false,
  onOpenImage,
}) {
  if (message.type === 'system') {
    return (
      <div className="wa-system-row">
        <span className="wa-system-pill">{message.text}</span>
      </div>
    );
  }

  const { attachment, omittedMedia, isDeleted, text, displayTime, sender } = message;
  const senderColor = getSenderColor(sender, theme);
  const isSticker = includeMedia && attachment?.mediaType === 'sticker' && attachment?.url;

  return (
    <div
      className={`wa-msg-row ${isOutgoing ? 'is-out' : 'is-in'} ${
        isFirstInGroup ? 'has-tail' : 'is-continuation'
      }`}
    >
      <div
        className={`wa-bubble ${isOutgoing ? 'is-out' : 'is-in'} ${
          isSticker && !text ? 'is-sticker-only' : ''
        }`}
      >
        {isFirstInGroup && !isSticker && (
          <span className="wa-tail" aria-hidden="true">
            {isOutgoing ? (
              <svg viewBox="0 0 8 13" width="8" height="13">
                <path
                  opacity="0.13"
                  d="M5.188 1H0v11.193l6.467-8.625C7.526 2.156 6.958 1 5.188 1z"
                />
                <path
                  fill="currentColor"
                  d="M5.188 0H0v11.193l6.467-8.625C7.526 1.156 6.958 0 5.188 0z"
                />
              </svg>
            ) : (
              <svg viewBox="0 0 8 13" width="8" height="13">
                <path
                  opacity="0.13"
                  d="M1.533 3.568L8 12.193V1H2.812C1.042 1 .474 2.156 1.533 3.568z"
                />
                <path
                  fill="currentColor"
                  d="M1.533 2.568L8 11.193V0H2.812C1.042 0 .474 1.156 1.533 2.568z"
                />
              </svg>
            )}
          </span>
        )}

        {showSenderName && isFirstInGroup && !isOutgoing && sender && (
          <div className="wa-sender-name" style={{ color: senderColor }}>
            {sender}
          </div>
        )}

        {includeMedia && attachment && (
          <div className="wa-media-block">
            {attachment.mediaType === 'image' && attachment.url && (
              <button
                type="button"
                className="wa-image-btn"
                onClick={() => !isPrint && onOpenImage?.(attachment)}
                disabled={isPrint}
                title={isPrint ? undefined : `Preview ${attachment.filename}`}
              >
                <img
                  src={attachment.url}
                  alt={attachment.filename}
                  className="wa-media-img"
                  loading={isPrint ? 'eager' : 'lazy'}
                />
              </button>
            )}

            {attachment.mediaType === 'sticker' && attachment.url && (
              <img
                src={attachment.url}
                alt={attachment.filename}
                className="wa-media-sticker"
                loading={isPrint ? 'eager' : 'lazy'}
              />
            )}

            {attachment.mediaType === 'audio' && attachment.url && (
              isPrint ? (
                <div className="wa-doc-card">
                  <Mic size={16} />
                  <div>
                    <div className="wa-doc-name">Voice message · {attachment.filename}</div>
                    {attachment.size ? (
                      <div className="wa-doc-meta">{formatBytes(attachment.size)}</div>
                    ) : null}
                  </div>
                </div>
              ) : (
                <div className="wa-audio-wrap">
                  <Mic size={15} className="wa-audio-icon" />
                  <audio controls preload="metadata" src={attachment.url} className="wa-audio" />
                </div>
              )
            )}

            {attachment.mediaType === 'video' && attachment.url && (
              isPrint ? (
                <div className="wa-doc-card">
                  <Film size={16} />
                  <div>
                    <div className="wa-doc-name">Video · {attachment.filename}</div>
                    {attachment.size ? (
                      <div className="wa-doc-meta">{formatBytes(attachment.size)}</div>
                    ) : null}
                  </div>
                </div>
              ) : (
                <video controls preload="metadata" src={attachment.url} className="wa-media-video" />
              )
            )}

            {(attachment.mediaType === 'document' || attachment.missing || !attachment.url) && (
              <div className="wa-doc-card">
                <FileText size={17} className="wa-doc-icon" />
                <div className="wa-doc-info">
                  <div className="wa-doc-name">{attachment.filename}</div>
                  <div className="wa-doc-meta">
                    {attachment.missing
                      ? 'Not included in export'
                      : attachment.size
                      ? formatBytes(attachment.size)
                      : 'Attachment'}
                  </div>
                </div>
                {attachment.url && !isPrint && (
                  <a
                    href={attachment.url}
                    download={attachment.filename}
                    className="wa-doc-dl"
                    title={`Download ${attachment.filename}`}
                  >
                    <Download size={15} />
                  </a>
                )}
              </div>
            )}
          </div>
        )}

        {omittedMedia && (
          <div className="wa-omitted-pill">
            <ImageOff size={13} />
            <span>{omittedMedia}</span>
          </div>
        )}

        {text && (
          <div className={`wa-text ${isDeleted ? 'is-deleted' : ''}`}>
            {formatWhatsAppText(text, highlightQuery)}
          </div>
        )}

        <div className="wa-meta">
          <span className="wa-time">{displayTime}</span>
          {isOutgoing && <DoubleTickIcon isDark={theme === 'dark'} />}
        </div>
      </div>
    </div>
  );
}

