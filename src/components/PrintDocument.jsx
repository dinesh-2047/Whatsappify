'use client';

import React from 'react';
import ChatBubble from './ChatBubble';
import { formatDateHeading } from '@/lib/whatsappParser';

export default function PrintDocument({
  chat,
  messages,
  myIdentity,
  config,
}) {
  if (!chat || !config) return null;

  const {
    theme = 'light',
    includeCover = true,
    includeMedia = true,
    includeSystem = true,
  } = config;

  const visibleMessages = includeSystem
    ? messages
    : messages.filter((m) => m.type !== 'system');

  const isGroup = chat.participants.length > 2;
  let lastDateKey = '';
  let lastSender = null;

  const firstDate = visibleMessages[0]?.dateKey
    ? formatDateHeading(visibleMessages[0].dateKey)
    : '';
  const lastDate = visibleMessages[visibleMessages.length - 1]?.dateKey
    ? formatDateHeading(visibleMessages[visibleMessages.length - 1].dateKey)
    : '';

  return (
    <div id="whatsappify-print-root" className={`print-doc wa-theme-${theme}`} aria-hidden="true">
      {includeCover && (
        <div className="print-cover">
          <div className="print-cover-top">
            <div>
              <div className="print-brand">Whatsappify Archive</div>
              <h1 className="print-title">{chat.chatName}</h1>
            </div>
            <div className="print-badge">
              {visibleMessages.length.toLocaleString()} messages
            </div>
          </div>
          <div className="print-cover-meta">
            <div>
              <span className="print-meta-label">Participants:</span>{' '}
              {chat.participants.map((p) => p.name).join(', ') || 'Unknown'}
            </div>
            {firstDate && (
              <div>
                <span className="print-meta-label">Date range:</span>{' '}
                {firstDate === lastDate ? firstDate : `${firstDate} — ${lastDate}`}
              </div>
            )}
          </div>
        </div>
      )}

      <div className="print-stream">
        {visibleMessages.map((msg) => {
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
                  <span className="wa-date-pill">{formatDateHeading(msg.dateKey)}</span>
                </div>
              )}
              <ChatBubble
                message={msg}
                isOutgoing={isOutgoing}
                isFirstInGroup={isFirstInGroup}
                showSenderName={isGroup || !myIdentity}
                theme={theme}
                includeMedia={includeMedia}
                isPrint
              />
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
}

