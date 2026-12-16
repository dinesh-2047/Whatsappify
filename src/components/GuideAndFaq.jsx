'use client';

import React, { useState } from 'react';
import { ChevronDown, Lock, Smartphone, FileCheck2, Zap } from 'lucide-react';
import { FAQ_ITEMS } from '@/lib/seoData';

export default function GuideAndFaq() {
  const [platform, setPlatform] = useState('ios');

  return (
    <div className="editorial-sections">
      {/* How to Export Guide */}
      <section id="export-guide" className="section-block">
        <div className="section-head">
          <div className="eyebrow">Step-by-Step Guide</div>
          <h2 className="section-title">How to export a WhatsApp chat as a .zip file</h2>
          <p className="section-lead">
            Takes under 20 seconds on either iPhone or Android. Export with media to see
            photos, stickers, and voice messages inline.
          </p>
        </div>

        <div className="guide-card">
          <div className="guide-tabs" role="tablist" aria-label="Phone operating system">
            <button
              type="button"
              role="tab"
              aria-selected={platform === 'ios'}
              className={`guide-tab ${platform === 'ios' ? 'is-active' : ''}`}
              onClick={() => setPlatform('ios')}
            >
              <Smartphone size={15} />
              <span>iPhone (iOS)</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={platform === 'android'}
              className={`guide-tab ${platform === 'android' ? 'is-active' : ''}`}
              onClick={() => setPlatform('android')}
            >
              <Smartphone size={15} />
              <span>Android</span>
            </button>
          </div>

          {platform === 'ios' ? (
            <ol className="guide-steps">
              <li>
                <strong>Open the conversation</strong> in WhatsApp on your iPhone and tap
                the contact or group name at the top.
              </li>
              <li>
                Scroll down and tap <strong>Export Chat</strong>.
              </li>
              <li>
                Choose <strong>Attach Media</strong> (recommended for photos and voice
                notes) or <strong>Without Media</strong> for a fast text-only archive.
              </li>
              <li>
                Tap <strong>Save to Files</strong> to store the <code>.zip</code> archive,
                then drop it into Whatsappify above.
              </li>
            </ol>
          ) : (
            <ol className="guide-steps">
              <li>
                <strong>Open the chat</strong> in WhatsApp on Android, tap the{' '}
                <strong>⋮ (three dots)</strong> menu in the top-right corner, and tap{' '}
                <strong>More</strong>.
              </li>
              <li>
                Tap <strong>Export chat</strong>.
              </li>
              <li>
                Select <strong>Include media</strong> to pack photos, videos, and voice
                notes into a <code>.zip</code> archive (or <strong>Without media</strong>{' '}
                for a standalone <code>.txt</code> file).
              </li>
              <li>
                Save to your device Downloads or Google Drive, then drop the file into
                Whatsappify above.
              </li>
            </ol>
          )}
        </div>
      </section>

      {/* Architecture / Why it works */}
      <section id="privacy" className="section-block">
        <div className="section-head">
          <div className="eyebrow">Built for Trust</div>
          <h2 className="section-title">Private by architecture, not just a promise</h2>
        </div>

        <div className="pillars-grid">
          <article className="pillar-card">
            <div className="pillar-icon">
              <Lock size={19} />
            </div>
            <h3>Zero server uploads</h3>
            <p>
              Your <code>.zip</code> archive is unpacked inside your browser tab using
              client-side memory. No backend receives, logs, or stores your messages.
            </p>
          </article>

          <article className="pillar-card">
            <div className="pillar-icon">
              <FileCheck2 size={19} />
            </div>
            <h3>Accurate multi-page PDFs</h3>
            <p>
              Messages stay searchable as real vector text, bubbles never get sliced across
              page breaks, and photos embed cleanly on A4 or US Letter paper.
            </p>
          </article>

          <article className="pillar-card">
            <div className="pillar-icon">
              <Zap size={19} />
            </div>
            <h3>Instant search & perspective</h3>
            <p>
              Switch which participant appears on the right-hand green side, filter by date
              range, and jump through multi-year threads without lag.
            </p>
          </article>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="section-block">
        <div className="section-head">
          <div className="eyebrow">FAQ</div>
          <h2 className="section-title">Common questions</h2>
        </div>

        <div className="faq-list">
          {FAQ_ITEMS.map((item) => (
            <details key={item.q} className="faq-item">
              <summary className="faq-question">
                <span>{item.q}</span>
                <ChevronDown size={17} className="faq-chevron" />
              </summary>
              <p className="faq-answer">{item.a}</p>
            </details>
          ))}
        </div>
      </section>
    </div>
  );
}
