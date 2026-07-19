/**
 * Utility functions for formatting dates and times with timezone adjustments.
 */

export function getLocalTime(utcSeconds: number, timezoneOffsetSeconds: number): Date {
  const utcDate = new Date(utcSeconds * 1000);
  // Get UTC milliseconds
  const utcMs = utcDate.getTime() + utcDate.getTimezoneOffset() * 60 * 1000;
  // Apply the target city's timezone offset (in milliseconds)
  return new Date(utcMs + timezoneOffsetSeconds * 1000);
}

export function formatLocalDate(utcSeconds: number, timezoneOffsetSeconds: number): string {
  try {
    const localDate = getLocalTime(utcSeconds, timezoneOffsetSeconds);
    const options: Intl.DateTimeFormatOptions = {
      weekday: 'long',
      month: 'short',
      day: 'numeric',
    };
    return localDate.toLocaleDateString('en-US', options);
  } catch (e) {
    return 'N/A';
  }
}

export function formatLocalTime(utcSeconds: number, timezoneOffsetSeconds: number): string {
  try {
    const localDate = getLocalTime(utcSeconds, timezoneOffsetSeconds);
    const options: Intl.DateTimeFormatOptions = {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    };
    return localDate.toLocaleTimeString('en-US', options);
  } catch (e) {
    return 'N/A';
  }
}

export function formatDayName(utcSeconds: number, timezoneOffsetSeconds: number): string {
  try {
    const localDate = getLocalTime(utcSeconds, timezoneOffsetSeconds);
    const options: Intl.DateTimeFormatOptions = { weekday: 'short' };
    return localDate.toLocaleDateString('en-US', options);
  } catch (e) {
    return 'N/A';
  }
}

export function formatHour(utcSeconds: number, timezoneOffsetSeconds: number): string {
  try {
    const localDate = getLocalTime(utcSeconds, timezoneOffsetSeconds);
    let hours = localDate.getHours();
    const ampm = hours >= 12 ? 'PM' : 'AM';
    hours = hours % 12;
    hours = hours ? hours : 12; // standard 12-hour formatting
    return `${hours} ${ampm}`;
  } catch (e) {
    return 'N/A';
  }
}
