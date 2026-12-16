import { parseWhatsAppText } from './whatsappParser';

// Lightweight architectural sketch SVG as a crisp sample photo attachment
const SAMPLE_IMAGE_SVG = `data:image/svg+xml;utf8,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" width="720" height="440" viewBox="0 0 720 440">
    <defs>
      <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#D9E6E2"/>
        <stop offset="100%" stop-color="#F5EFE6"/>
      </linearGradient>
    </defs>
    <rect width="720" height="440" fill="url(#sky)"/>
    <circle cx="570" cy="115" r="46" fill="#E89D6C" opacity="0.85"/>
    <path d="M0 320 Q160 250 320 295 T720 265 L720 440 L0 440 Z" fill="#2A4A3E"/>
    <path d="M0 355 Q210 315 430 350 T720 335 L720 440 L0 440 Z" fill="#182D26"/>
    <rect x="78" y="34" width="215" height="36" rx="8" fill="#121B17" opacity="0.72"/>
    <text x="95" y="57" font-family="system-ui, sans-serif" font-size="14" font-weight="600" fill="#FAF8F4">IMG-20251018-WA0042.jpg</text>
  </svg>`
)}`;

const SAMPLE_TRANSCRIPT = `18/10/2025, 09:14 - Messages and calls are end-to-end encrypted. No one outside of this chat, not even WhatsApp, can read or listen to them. Tap to learn more.
18/10/2025, 09:15 - Maya Lin: Morning! Did you manage to pull the Kyoto train schedule before the booking window opened?
18/10/2025, 09:16 - Aarav Mehta: Just got it. The 08:21 Nozomi from Tokyo Station gets us in before lunch.
18/10/2025, 09:17 - Aarav Mehta: Also picked seats on the *right side* (Row 12, D & E) so we catch Mt. Fuji if the sky stays clear.
18/10/2025, 09:19 - Maya Lin: You remembered!! Thank you 🙌
18/10/2025, 09:20 - Maya Lin: Can you drop the ryokan confirmation PDF here too? I want to save our whole planning thread before we lose signal in the valley.
18/10/2025, 09:22 - Aarav Mehta: Kyoto-Ryokan-Reservation.pdf (file attached)
18/10/2025, 09:22 - Aarav Mehta: Check-in opens at 15:00 — dinner is served at 18:30 sharp, so let's not miss the 16:40 local bus.
18/10/2025, 14:48 - Maya Lin: IMG-20251018-WA0042.jpg (file attached)
Quick test shot from the ridge trail — visibility is unreal today!
19/10/2025, 10:05 - Aarav Mehta: ~Let's grab coffee at 7~ Make that 07:30, the bakery opens half an hour later on Sundays.
19/10/2025, 10:07 - Maya Lin: Works for me. Send me the exact pin when you wake up:
https://maps.example.com/kyoto-roastery
19/10/2025, 10:09 - Aarav Mehta: Locked in. See you tomorrow morning!`;

export function createSampleChat() {
  const mediaMap = new Map([
    [
      'img-20251018-wa0042.jpg',
      {
        url: SAMPLE_IMAGE_SVG,
        size: 184320,
        name: 'IMG-20251018-WA0042.jpg',
      },
    ],
    [
      'kyoto-ryokan-reservation.pdf',
      {
        url: null,
        size: 428100,
        name: 'Kyoto-Ryokan-Reservation.pdf',
      },
    ],
  ]);

  const parsed = parseWhatsAppText(
    SAMPLE_TRANSCRIPT,
    mediaMap,
    'Kyoto Trip Planning (Sample)'
  );

  // Mark the sample PDF attachment as non-missing metadata preview
  parsed.messages = parsed.messages.map((m) => {
    if (m.attachment && m.attachment.filename === 'Kyoto-Ryokan-Reservation.pdf') {
      return {
        ...m,
        attachment: {
          ...m.attachment,
          missing: false,
          isSampleDoc: true,
        },
      };
    }
    return m;
  });

  return parsed;
}

