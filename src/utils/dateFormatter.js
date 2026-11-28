/**
 * Providers return timestamps already shifted into the location's local wall
 * clock, formatted as `YYYY-MM-DDTHH:mm`. Keeping the string in that shape
 * avoids timezone bugs entirely: formatting happens on a UTC parse of the same
 * wall-clock digits.
 */

function parseLocalWallClockIso(localIso) {
  const normalizedValue = String(localIso ?? '').trim();

  if (!normalizedValue) {
    return null;
  }

  const parsedDate = new Date(`${normalizedValue}Z`);

  return Number.isNaN(parsedDate.getTime()) ? null : parsedDate;
}

const HOUR_FORMATTER = new Intl.DateTimeFormat('en-GB', {
  hour: '2-digit',
  minute: '2-digit',
  hour12: false,
  timeZone: 'UTC',
});

const SHORT_WEEKDAY_FORMATTER = new Intl.DateTimeFormat('en-GB', {
  weekday: 'short',
  timeZone: 'UTC',
});

const SHORT_DATE_FORMATTER = new Intl.DateTimeFormat('en-GB', {
  day: '2-digit',
  month: 'short',
  timeZone: 'UTC',
});

const LONG_DATE_FORMATTER = new Intl.DateTimeFormat('en-GB', {
  weekday: 'short',
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  timeZone: 'UTC',
});

const MONTH_DAY_FORMATTER = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'long',
  timeZone: 'UTC',
});

export function formatHourLabel(localIso) {
  const parsedDate = parseLocalWallClockIso(localIso);

  return parsedDate ? HOUR_FORMATTER.format(parsedDate) : '--:--';
}

export function formatShortWeekday(localDate) {
  const parsedDate = parseLocalWallClockIso(`${localDate}T00:00`);

  return parsedDate ? SHORT_WEEKDAY_FORMATTER.format(parsedDate) : '--';
}

export function formatShortDate(localDate) {
  const parsedDate = parseLocalWallClockIso(`${localDate}T00:00`);

  return parsedDate ? SHORT_DATE_FORMATTER.format(parsedDate) : '--';
}

export function formatLongDate(localDate) {
  const parsedDate = parseLocalWallClockIso(`${localDate}T00:00`);

  return parsedDate ? LONG_DATE_FORMATTER.format(parsedDate) : '--';
}

export function formatMonthAndDay(localDate) {
  const parsedDate = parseLocalWallClockIso(`${localDate}T00:00`);

  return parsedDate ? MONTH_DAY_FORMATTER.format(parsedDate) : '--';
}

export function formatDateTimeLabel(localIso) {
  const parsedDate = parseLocalWallClockIso(localIso);

  if (!parsedDate) {
    return '--';
  }

  return `${SHORT_WEEKDAY_FORMATTER.format(parsedDate)}, ${SHORT_DATE_FORMATTER.format(parsedDate)} · ${HOUR_FORMATTER.format(parsedDate)}`;
}

export function formatObservationTime(localIso) {
  const parsedDate = parseLocalWallClockIso(localIso);

  return parsedDate ? `Updated ${HOUR_FORMATTER.format(parsedDate)}` : 'Updated recently';
}

export function isSameLocalDate(firstLocalIso, secondLocalIso) {
  return String(firstLocalIso ?? '').slice(0, 10) === String(secondLocalIso ?? '').slice(0, 10);
}
