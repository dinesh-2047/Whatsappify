import JSZip from 'jszip';

const INVISIBLE_CHARS_RE = /[\u200E\u200F\u202A-\u202E\u2066-\u2069\uFEFF]/g;
const NBSP_RE = /[\u00A0\u202F]/g;

// Matches: [12/31/23, 9:45:12 PM] Sender: Message
const IOS_MSG_RE =
  /^\[(\d{1,4}[./-]\d{1,2}[./-]\d{1,4}),?\s+(\d{1,2}:\d{2}(?::\d{2})?(?:\s*[APap][Mm])?)\]\s+([^:]+?):\s(.*)$/;
const IOS_SYS_RE =
  /^\[(\d{1,4}[./-]\d{1,2}[./-]\d{1,4}),?\s+(\d{1,2}:\d{2}(?::\d{2})?(?:\s*[APap][Mm])?)\]\s+(.+)$/;

// Matches: 12/31/23, 21:45 - Sender: Message
const ANDROID_MSG_RE =
  /^(\d{1,4}[./-]\d{1,2}[./-]\d{1,4}),?\s+(\d{1,2}:\d{2}(?::\d{2})?(?:\s*[APap][Mm])?)\s*[-–—]\s+([^:]+?):\s(.*)$/;
const ANDROID_SYS_RE =
  /^(\d{1,4}[./-]\d{1,2}[./-]\d{1,4}),?\s+(\d{1,2}:\d{2}(?::\d{2})?(?:\s*[APap][Mm])?)\s*[-–—]\s+(.+)$/;

const ANDROID_ATTACHED_RE = /^(.+?\.[a-zA-Z0-9]{2,6})\s+\((?:file attached|archivo adjunto|Datei angeh[äa]ngt|fichier joint|file allegato|arquivo anexado|[^)]*attached[^)]*)\)\s*$/i;
const IOS_ATTACHED_RE = /^<[^:>]+:\s*([^>]+\.[a-zA-Z0-9]{2,6})>\s*$/i;

const OMITTED_MEDIA_RE =
  /^(?:<Media omitted>|image omitted|video omitted|audio omitted|sticker omitted|document omitted|GIF omitted|Contact card omitted|<Medien ausgeschlossen>|<Multimedia omitido>|<M[ée]dias omis>)$/i;

const DELETED_MSG_RE =
  /^(?:This message was deleted|You deleted this message|Diese Nachricht wurde gel[öo]scht|Este mensaje fue eliminado|Ce message a [ée]t[ée] supprim[ée])$/i;

const SYSTEM_SENDER_HINTS = [
  'Messages and calls are end-to-end encrypted',
  'Your security code with',
  'Disappearing messages',
];

function sanitizeLine(line) {
  return line.replace(INVISIBLE_CHARS_RE, '').replace(NBSP_RE, ' ');
}

function detectDateOrder(dateStrings) {
  let canBeDMY = true;
  let canBeMDY = true;
  let isYMD = false;
  let dotSeparator = false;

  const parsedParts = [];

  for (let i = 0; i < dateStrings.length; i += 1) {
    const raw = dateStrings[i];
    if (raw.includes('.')) dotSeparator = true;
    const parts = raw.split(/[./-]/).map((n) => parseInt(n, 10));
    if (parts.length !== 3 || parts.some(Number.isNaN)) continue;

    if (parts[0] > 1900) {
      isYMD = true;
      break;
    }
    if (parts[0] > 12) canBeMDY = false;
    if (parts[1] > 12) canBeDMY = false;
    parsedParts.push(parts);
  }

  if (isYMD) return 'YMD';
  if (canBeDMY && !canBeMDY) return 'DMY';
  if (canBeMDY && !canBeDMY) return 'MDY';
  if (dotSeparator) return 'DMY';

  // Monotonicity tie-breaker across chronological lines
  if (parsedParts.length > 5) {
    let dmyBackwards = 0;
    let mdyBackwards = 0;
    const toNum = (y, m, d) => (y < 100 ? 2000 + y : y) * 10000 + m * 100 + d;

    let prevDMY = 0;
    let prevMDY = 0;
    for (const [a, b, c] of parsedParts) {
      const currDMY = toNum(c, b, a);
      const currMDY = toNum(c, a, b);
      if (currDMY < prevDMY) dmyBackwards += 1;
      if (currMDY < prevMDY) mdyBackwards += 1;
      prevDMY = currDMY;
      prevMDY = currMDY;
    }
    if (mdyBackwards < dmyBackwards) return 'MDY';
  }

  return 'DMY';
}

function parseDateTime(dateStr, timeStr, dateOrder) {
  const parts = dateStr.split(/[./-]/).map((n) => parseInt(n, 10));
  let year;
  let month;
  let day;

  if (dateOrder === 'YMD') {
    [year, month, day] = parts;
  } else if (dateOrder === 'MDY') {
    [month, day, year] = parts;
  } else {
    [day, month, year] = parts;
  }

  if (year < 100) year += 2000;

  const timeMatch = timeStr.trim().match(/^(\d{1,2}):(\d{2})(?::(\d{2}))?(?:\s*([APap][Mm]))?$/);
  let hours = 0;
  let minutes = 0;
  let seconds = 0;

  if (timeMatch) {
    hours = parseInt(timeMatch[1], 10);
    minutes = parseInt(timeMatch[2], 10);
    seconds = timeMatch[3] ? parseInt(timeMatch[3], 10) : 0;
    const ampm = timeMatch[4]?.toUpperCase();
    if (ampm === 'PM' && hours < 12) hours += 12;
    if (ampm === 'AM' && hours === 12) hours = 0;
  }

  const date = new Date(year, month - 1, day, hours, minutes, seconds);
  const dateKey = `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
  const displayTime = `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`;
  return { date, dateKey, displayTime, timestamp: date.getTime() };
}

export function classifyMediaType(filename) {
  const lower = filename.toLowerCase();
  const ext = lower.split('.').pop();

  if (ext === 'webp') {
    return lower.includes('stk') || lower.includes('sticker') ? 'sticker' : 'sticker';
  }
  if (['jpg', 'jpeg', 'png', 'gif', 'bmp', 'avif', 'svg'].includes(ext)) {
    return 'image';
  }
  if (['opus', 'ogg', 'mp3', 'm4a', 'wav', 'aac'].includes(ext)) {
    return 'audio';
  }
  if (['mp4', 'mov', 'webm', 'mkv', '3gp'].includes(ext)) {
    return 'video';
  }
  return 'document';
}

function extractAttachment(bodyLine) {
  const trimmed = bodyLine.trim();
  const androidMatch = trimmed.match(ANDROID_ATTACHED_RE);
  if (androidMatch) {
    return { filename: androidMatch[1].trim(), isAttachedLine: true };
  }
  const iosMatch = trimmed.match(IOS_ATTACHED_RE);
  if (iosMatch) {
    return { filename: iosMatch[1].trim(), isAttachedLine: true };
  }
  return null;
}

export function parseWhatsAppText(rawText, mediaMap = new Map(), chatName = 'WhatsApp Chat') {
  const lines = rawText.split(/\r?\n/);
  const rawEntries = [];
  const rawDates = [];

  for (let i = 0; i < lines.length; i += 1) {
    const line = sanitizeLine(lines[i]);
    if (!line.trim() && rawEntries.length === 0) continue;

    let match = line.match(IOS_MSG_RE);
    let kind = 'msg';
    if (!match) {
      match = line.match(ANDROID_MSG_RE);
    }
    if (!match) {
      match = line.match(IOS_SYS_RE) || line.match(ANDROID_SYS_RE);
      kind = 'sys';
    }

    if (match) {
      if (kind === 'msg') {
        const [, dateStr, timeStr, sender, body] = match;
        // Check if sender itself is actually a system notice
        const isActuallySystem = SYSTEM_SENDER_HINTS.some((hint) =>
          sender.toLowerCase().includes(hint.toLowerCase())
        );
        rawDates.push(dateStr);
        rawEntries.push({
          dateStr,
          timeStr,
          sender: isActuallySystem ? null : sender.trim(),
          bodyLines: [isActuallySystem ? `${sender}: ${body}` : body],
          type: isActuallySystem ? 'system' : 'message',
        });
      } else {
        const [, dateStr, timeStr, body] = match;
        rawDates.push(dateStr);
        rawEntries.push({
          dateStr,
          timeStr,
          sender: null,
          bodyLines: [body.trim()],
          type: 'system',
        });
      }
    } else if (rawEntries.length > 0) {
      rawEntries[rawEntries.length - 1].bodyLines.push(line);
    }
  }

  const dateOrder = detectDateOrder(rawDates);
  const participantMap = new Map();
  let mediaCount = 0;

  const messages = rawEntries.map((entry, index) => {
    const { date, dateKey, displayTime, timestamp } = parseDateTime(
      entry.dateStr,
      entry.timeStr,
      dateOrder
    );

    let attachment = null;
    let omittedMedia = false;
    let isDeleted = false;
    const textLines = [];

    for (const bLine of entry.bodyLines) {
      const cleaned = bLine.trim();
      if (!attachment) {
        const found = extractAttachment(cleaned);
        if (found) {
          const lookupKey = found.filename.toLowerCase();
          const fileInfo = mediaMap.get(lookupKey) || null;
          attachment = {
            filename: found.filename,
            mediaType: classifyMediaType(found.filename),
            url: fileInfo?.url || null,
            size: fileInfo?.size || null,
            missing: !fileInfo,
          };
          mediaCount += 1;
          continue;
        }
      }
      if (entry.bodyLines.length === 1 && OMITTED_MEDIA_RE.test(cleaned)) {
        omittedMedia = cleaned;
        continue;
      }
      if (entry.bodyLines.length === 1 && DELETED_MSG_RE.test(cleaned)) {
        isDeleted = true;
      }
      textLines.push(bLine);
    }

    const text = textLines.join('\n').trim();

    if (entry.type === 'message' && entry.sender) {
      const count = participantMap.get(entry.sender) || 0;
      participantMap.set(entry.sender, count + 1);
    }

    return {
      id: `msg-${index}`,
      index,
      type: entry.type,
      sender: entry.sender,
      text,
      attachment,
      omittedMedia,
      isDeleted,
      date,
      dateKey,
      displayTime,
      timestamp,
    };
  });

  const participants = Array.from(participantMap.entries())
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count);

  const validTimestamps = messages.map((m) => m.timestamp).filter((t) => !Number.isNaN(t));
  const startDateKey = messages[0]?.dateKey || '';
  const endDateKey = messages[messages.length - 1]?.dateKey || '';

  return {
    chatName: cleanChatTitle(chatName),
    messages,
    participants,
    stats: {
      totalMessages: messages.filter((m) => m.type === 'message').length,
      systemEvents: messages.filter((m) => m.type === 'system').length,
      mediaCount,
      participantCount: participants.length,
      startDateKey,
      endDateKey,
      firstTimestamp: validTimestamps[0] || null,
      lastTimestamp: validTimestamps[validTimestamps.length - 1] || null,
    },
  };
}

function cleanChatTitle(name) {
  return name
    .replace(/\.zip$/i, '')
    .replace(/\.txt$/i, '')
    .replace(/^WhatsApp Chat (?:with|-) /i, '')
    .replace(/^_chat$/i, 'WhatsApp Conversation')
    .trim() || 'WhatsApp Conversation';
}

export async function parseWhatsAppFile(file) {
  const objectUrls = [];
  const lowerName = file.name.toLowerCase();

  if (lowerName.endsWith('.txt')) {
    const text = await file.text();
    const parsed = parseWhatsAppText(text, new Map(), file.name);
    return { parsed, objectUrls };
  }

  if (lowerName.endsWith('.zip')) {
    const zip = await JSZip.loadAsync(file);
    const entries = Object.values(zip.files).filter(
      (f) => !f.dir && !f.name.startsWith('__MACOSX/') && !f.name.split('/').pop().startsWith('._')
    );

    const txtFiles = entries.filter((f) => f.name.toLowerCase().endsWith('.txt'));
    if (txtFiles.length === 0) {
      throw new Error(
        'No .txt chat transcript found inside this .zip file. Please upload a standard WhatsApp Export Chat archive.'
      );
    }

    // Prefer _chat.txt or WhatsApp Chat*.txt or largest txt file
    txtFiles.sort((a, b) => {
      const aBase = a.name.split('/').pop().toLowerCase();
      const bBase = b.name.split('/').pop().toLowerCase();
      if (aBase === '_chat.txt') return -1;
      if (bBase === '_chat.txt') return 1;
      if (aBase.startsWith('whatsapp chat')) return -1;
      if (bBase.startsWith('whatsapp chat')) return 1;
      return 0;
    });

    const mainTxtFile = txtFiles[0];
    const text = await mainTxtFile.async('string');

    const mediaMap = new Map();
    const mediaEntries = entries.filter((f) => f !== mainTxtFile);

    await Promise.all(
      mediaEntries.map(async (entry) => {
        const basename = entry.name.split('/').pop();
        if (!basename) return;
        const blob = await entry.async('blob');
        const url = URL.createObjectURL(blob);
        objectUrls.push(url);
        const info = { url, size: blob.size, name: basename };
        mediaMap.set(basename.toLowerCase(), info);
        mediaMap.set(entry.name.toLowerCase(), info);
      })
    );

    const chatTitle =
      mainTxtFile.name.split('/').pop().toLowerCase() === '_chat.txt'
        ? file.name
        : mainTxtFile.name.split('/').pop();

    const parsed = parseWhatsAppText(text, mediaMap, chatTitle);
    return { parsed, objectUrls };
  }

  throw new Error('Unsupported file type. Please upload a WhatsApp .zip archive or .txt export.');
}

export function formatDateHeading(dateKey) {
  if (!dateKey) return '';
  const [y, m, d] = dateKey.split('-').map(Number);
  const date = new Date(y, m - 1, d);
  if (Number.isNaN(date.getTime())) return dateKey;
  return date.toLocaleDateString('en-US', {
    weekday: 'short',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

export function formatBytes(bytes) {
  if (!bytes || bytes <= 0) return '';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

