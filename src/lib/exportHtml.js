import { formatDateHeading } from './whatsappParser';

function escapeHtml(str = '') {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function formatTextHtml(str = '') {
  const escaped = escapeHtml(str);
  return escaped
    .replace(/(https?:\/\/[^\s<]+)/g, '<a href="$1" target="_blank" rel="noopener noreferrer">$1</a>')
    .replace(/\*(?=\S)([^\n*]+?)(?<=\S)\*/g, '<strong>$1</strong>')
    .replace(/_(?=\S)([^\n_]+?)(?<=\S)_/g, '<em>$1</em>')
    .replace(/~(?=\S)([^\n~]+?)(?<=\S)~/g, '<del>$1</del>')
    .replace(/`([^`\n]+)`/g, '<code>$1</code>')
    .replace(/\n/g, '<br/>');
}

async function blobUrlToDataUrl(url) {
  if (!url) return null;
  if (url.startsWith('data:')) return url;
  try {
    const res = await fetch(url);
    const blob = await res.blob();
    return await new Promise((resolve) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(reader.result);
      reader.onerror = () => resolve(null);
      reader.readAsDataURL(blob);
    });
  } catch {
    return null;
  }
}

export async function downloadStandaloneHtml({
  chat,
  messages,
  myIdentity,
  theme = 'light',
  includeMedia = true,
  includeSystem = true,
}) {
  const filtered = includeSystem
    ? messages
    : messages.filter((m) => m.type !== 'system');

  // Embed images as data URLs so the exported HTML works completely offline
  const imageDataCache = new Map();
  if (includeMedia) {
    const imageMsgs = filtered.filter(
      (m) =>
        m.attachment &&
        (m.attachment.mediaType === 'image' || m.attachment.mediaType === 'sticker') &&
        m.attachment.url
    );
    await Promise.all(
      imageMsgs.map(async (m) => {
        if (!imageDataCache.has(m.attachment.url)) {
          const dataUrl = await blobUrlToDataUrl(m.attachment.url);
          if (dataUrl) imageDataCache.set(m.attachment.url, dataUrl);
        }
      })
    );
  }

  const isDark = theme === 'dark';
  const bg = isDark ? '#0B141A' : theme === 'print' ? '#FFFFFF' : '#EFEAE2';
  const ink = isDark ? '#E9EDEF' : '#111B21';
  const outBg = isDark ? '#005C4B' : theme === 'print' ? '#EDF8F0' : '#D9FDD3';
  const inBg = isDark ? '#202C33' : theme === 'print' ? '#F8F9FA' : '#FFFFFF';
  const muted = isDark ? '#8696A0' : '#667781';

  let lastDate = '';
  let lastSender = null;
  const rowsHtml = filtered
    .map((m) => {
      let chunk = '';
      if (m.dateKey && m.dateKey !== lastDate) {
        lastDate = m.dateKey;
        lastSender = null;
        chunk += `<div class="date-row"><span>${escapeHtml(formatDateHeading(m.dateKey))}</span></div>`;
      }

      if (m.type === 'system') {
        lastSender = null;
        chunk += `<div class="sys-row"><span>${escapeHtml(m.text)}</span></div>`;
        return chunk;
      }

      const isOut = myIdentity && m.sender === myIdentity;
      const isFirstInGroup = m.sender !== lastSender;
      lastSender = m.sender;

      let mediaHtml = '';
      if (includeMedia && m.attachment) {
        const src = imageDataCache.get(m.attachment.url);
        if (src) {
          mediaHtml = `<img class="media-img" src="${src}" alt="${escapeHtml(m.attachment.filename)}" />`;
        } else {
          mediaHtml = `<div class="att-pill">📎 ${escapeHtml(m.attachment.filename)}</div>`;
        }
      } else if (m.omittedMedia) {
        mediaHtml = `<div class="att-pill">${escapeHtml(m.omittedMedia)}</div>`;
      }

      const senderLabel =
        !isOut && isFirstInGroup && chat.participants.length > 1
          ? `<div class="sender">${escapeHtml(m.sender || '')}</div>`
          : '';

      chunk += `
      <div class="msg-row ${isOut ? 'out' : 'in'}">
        <div class="bubble ${isOut ? 'out' : 'in'}">
          ${senderLabel}
          ${mediaHtml}
          ${m.text ? `<div class="txt">${formatTextHtml(m.text)}</div>` : ''}
          <div class="meta">${escapeHtml(m.displayTime)}${isOut ? ' ✓✓' : ''}</div>
        </div>
      </div>`;
      return chunk;
    })
    .join('\n');

  const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width,initial-scale=1" />
<title>${escapeHtml(chat.chatName)} — Exported by Whatsappify</title>
<style>
  *{box-sizing:border-box}
  body{margin:0;background:${bg};color:${ink};font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,Helvetica,Arial,sans-serif;padding:24px 16px}
  .wrap{max-width:820px;margin:0 auto}
  .header{background:${isDark ? '#202C33' : '#075E54'};color:#fff;padding:16px 20px;border-radius:12px 12px 0 0;display:flex;justify-content:space-between;align-items:center}
  .header h1{margin:0;font-size:18px;font-weight:600}
  .header p{margin:3px 0 0;font-size:12px;opacity:.85}
  .stream{padding:18px 16px;border:1px solid ${isDark ? '#2A3942' : '#DDD6CB'};border-top:none;border-radius:0 0 12px 12px;background:${bg}}
  .date-row,.sys-row{text-align:center;margin:14px 0;break-inside:avoid}
  .date-row span,.sys-row span{display:inline-block;padding:5px 12px;border-radius:8px;font-size:12px;background:${isDark ? '#182229' : '#FFFFFF'};color:${muted};box-shadow:0 1px 1px rgba(0,0,0,.06)}
  .msg-row{display:flex;margin-bottom:4px;break-inside:avoid}
  .msg-row.out{justify-content:flex-end}
  .msg-row.in{justify-content:flex-start}
  .bubble{max-width:74%;padding:7px 10px 6px;border-radius:8px;box-shadow:0 1px 1px rgba(0,0,0,.08);position:relative;font-size:14.2px;line-height:1.42;word-wrap:break-word}
  .bubble.out{background:${outBg}}
  .bubble.in{background:${inBg}}
  .sender{font-size:12.5px;font-weight:600;color:#0E7490;margin-bottom:2px}
  .txt a{color:${isDark ? '#53BDEB' : '#027EB5'}}
  .txt code{background:rgba(0,0,0,.07);padding:1px 4px;border-radius:4px;font-family:monospace;font-size:13px}
  .meta{font-size:11px;color:${muted};text-align:right;margin-top:3px}
  .media-img{max-width:100%;max-height:360px;border-radius:6px;display:block;margin-bottom:5px}
  .att-pill{font-size:12.5px;padding:6px 10px;border-radius:6px;background:rgba(0,0,0,.06);margin-bottom:4px}
  @media print{body{padding:0;background:#fff}.stream{border:none}*{-webkit-print-color-adjust:exact;print-color-adjust:exact}}
</style>
</head>
<body>
  <div class="wrap">
    <div class="header">
      <div>
        <h1>${escapeHtml(chat.chatName)}</h1>
        <p>${filtered.length.toLocaleString()} messages · ${escapeHtml(chat.participants.map((p) => p.name).join(', '))}</p>
      </div>
      <div style="font-size:11px;opacity:.8">Exported via Whatsappify</div>
    </div>
    <div class="stream">${rowsHtml}</div>
  </div>
</body>
</html>`;

  const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${chat.chatName.replace(/[^a-z0-9-_ ]/gi, '').trim() || 'whatsapp-chat'}.html`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

