export const VIETNAM_TIME_ZONE = 'Asia/Ho_Chi_Minh';

export interface VietnamClock {
  dateStr: string;
  hour: number;
  minute: number;
}

/**
 * Returns the current date/time in Vietnam regardless of the browser or
 * server timezone. The app targets Vietnam, so all "today"/"now" defaults
 * must use Asia/Ho_Chi_Minh instead of the visitor's local timezone.
 */
export function getVietnamClock(date: Date = new Date()): VietnamClock {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: VIETNAM_TIME_ZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23'
  }).formatToParts(date);

  const value = (type: Intl.DateTimeFormatPartTypes): string =>
    parts.find((part) => part.type === type)?.value ?? '';

  const year = value('year');
  const month = value('month');
  const day = value('day');
  const hour = Number(value('hour')) % 24;
  const minute = Number(value('minute'));

  return {
    dateStr: `${year}-${month}-${day}`,
    hour: Number.isFinite(hour) ? hour : 0,
    minute: Number.isFinite(minute) ? minute : 0
  };
}

export function getVietnamDateString(date: Date = new Date()): string {
  return getVietnamClock(date).dateStr;
}

export function getVietnamHour(date: Date = new Date()): number {
  return getVietnamClock(date).hour;
}
