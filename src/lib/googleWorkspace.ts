import { getAccessToken } from './firebaseAuth';

export interface CalendarEventPayload {
  summary: string;
  description: string;
  location?: string;
  startDateTime: string; // ISO String
  endDateTime: string;   // ISO String
  reminders?: {
    useDefault: boolean;
    overrides?: Array<{ method: 'email' | 'popup'; minutes: number }>;
  };
}

export interface GoogleCalendarEvent {
  id: string;
  summary: string;
  description?: string;
  location?: string;
  start: { dateTime?: string; date?: string };
  end: { dateTime?: string; date?: string };
  htmlLink?: string;
}

export interface GmailSendPayload {
  to: string;
  subject: string;
  bodyText: string;
  bodyHtml?: string;
}

// Helper to base64url encode UTF-8 string for Gmail API
function base64UrlEncode(str: string): string {
  const utf8Bytes = new TextEncoder().encode(str);
  let binary = '';
  for (let i = 0; i < utf8Bytes.length; i++) {
    binary += String.fromCharCode(utf8Bytes[i]);
  }
  return btoa(binary)
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');
}

/**
 * Creates an event in the user's primary Google Calendar
 */
export async function createGoogleCalendarEvent(payload: CalendarEventPayload): Promise<GoogleCalendarEvent> {
  const token = await getAccessToken();
  if (!token) {
    throw new Error('Chưa đăng nhập tài khoản Google hoặc phiên làm việc đã hết hạn. Vui lòng kết nối Google trước.');
  }

  const response = await fetch('https://www.googleapis.com/calendar/v3/calendars/primary/events', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      summary: payload.summary,
      description: payload.description,
      location: payload.location || 'Việt Nam',
      start: {
        dateTime: payload.startDateTime,
        timeZone: 'Asia/Ho_Chi_Minh'
      },
      end: {
        dateTime: payload.endDateTime,
        timeZone: 'Asia/Ho_Chi_Minh'
      },
      reminders: payload.reminders || {
        useDefault: false,
        overrides: [
          { method: 'popup', minutes: 30 },
          { method: 'popup', minutes: 120 }
        ]
      }
    })
  });

  if (!response.ok) {
    const errData = await response.json().catch(() => ({}));
    throw new Error(errData?.error?.message || `Lỗi tạo sự kiện lịch (${response.status})`);
  }

  return await response.json();
}

/**
 * Fetches upcoming calendar events to cross-reference with weather forecast
 */
export async function listUpcomingCalendarEvents(maxResults: number = 6): Promise<GoogleCalendarEvent[]> {
  const token = await getAccessToken();
  if (!token) {
    return [];
  }

  const now = new Date().toISOString();
  const url = `https://www.googleapis.com/calendar/v3/calendars/primary/events?timeMin=${encodeURIComponent(now)}&maxResults=${maxResults}&singleEvents=true&orderBy=startTime`;

  const response = await fetch(url, {
    headers: {
      'Authorization': `Bearer ${token}`
    }
  });

  if (!response.ok) {
    return [];
  }

  const data = await response.json();
  return data.items || [];
}

/**
 * Sends an email via user's Gmail account
 */
export async function sendGmailMessage(payload: GmailSendPayload): Promise<{ id: string; threadId: string }> {
  const token = await getAccessToken();
  if (!token) {
    throw new Error('Chưa đăng nhập tài khoản Google hoặc phiên làm việc đã hết hạn. Vui lòng kết nối Google trước.');
  }

  // Construct raw MIME email
  const utf8Subject = `=?utf-8?B?${btoa(unescape(encodeURIComponent(payload.subject)))}?=`;
  const messageParts = [
    `To: ${payload.to}`,
    'Content-Type: text/html; charset=utf-8',
    'MIME-Version: 1.0',
    `Subject: ${utf8Subject}`,
    '',
    payload.bodyHtml || payload.bodyText.replace(/\n/g, '<br/>')
  ];
  const rawMessage = messageParts.join('\r\n');
  const encodedMessage = base64UrlEncode(rawMessage);

  const response = await fetch('https://gmail.googleapis.com/gmail/v1/users/me/messages/send', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      raw: encodedMessage
    })
  });

  if (!response.ok) {
    const errData = await response.json().catch(() => ({}));
    throw new Error(errData?.error?.message || `Lỗi gửi email qua Gmail (${response.status})`);
  }

  return await response.json();
}
