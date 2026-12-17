const timeZone = 'America/Chicago';

export type SocialNetwork = 'facebook' | 'instagram' | 'youtube' | 'other';

export interface EventOccurrence {
  id: string;
  title: string;
  summary: string;
  description: string;
  kind: 'Class' | 'Event';
  start: Date;
  end?: Date;
  dateKey: string;
  monthKey: string;
  dateLabel: string;
  timeLabel: string;
  instructor?: string;
  price?: string;
  location?: string;
  image?: string;
  imageAlt?: string;
  imageLayout?: 'square' | 'original';
  poster?: string;
  registrationUrl?: string;
  socialLinks?: Partial<Record<SocialNetwork, string>>;
  attendanceUnconfirmed?: boolean;
  status: 'upcoming' | 'sold-out' | 'cancelled' | 'past' | 'coming-soon';
  source: 'website' | 'zeffy';
}

interface ZeffyOccurrence {
  id: string;
  start: string;
  end?: string | null;
}

interface ZeffyEvent {
  id: string;
  title: string;
  description?: string;
  type?: string;
  status?: string;
  url?: string | null;
  location?: string | null;
  image?: string | null;
  price?: string | null;
  instructor?: string | null;
  occurrences?: ZeffyOccurrence[];
}

interface ZeffyData {
  events?: ZeffyEvent[];
}

const parts = (date: Date) => Object.fromEntries(
  new Intl.DateTimeFormat('en-US', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(date).filter(({ type }) => type !== 'literal').map(({ type, value }) => [type, value]),
);

const dateKey = (date: Date) => {
  const value = parts(date);
  return `${value.year}-${value.month}-${value.day}`;
};

const monthKey = (date: Date) => dateKey(date).slice(0, 7);

const eventDateFormatter = new Intl.DateTimeFormat('en-US', {
  timeZone,
  month: 'short',
  day: 'numeric',
});

const eventDateLabel = (start: Date, end?: Date) => {
  const startLabel = eventDateFormatter.format(start).toUpperCase();
  if (!end) return startLabel;

  const startDay = dateKey(start);
  const endDay = dateKey(end);
  if (startDay === endDay) return startLabel;

  const endLabel = startDay.slice(0, 7) === endDay.slice(0, 7)
    ? Number(endDay.slice(-2))
    : eventDateFormatter.format(end).toUpperCase();
  return `${startLabel}–${endLabel}`;
};

const eventTimeLabel = (start: Date, end?: Date) => {
  const formatter = new Intl.DateTimeFormat('en-US', {
    timeZone,
    hour: 'numeric',
    minute: '2-digit',
  });
  const startLabel = formatter.format(start).replace(':00', '');
  const endLabel = end ? formatter.format(end).replace(':00', '') : '';
  return endLabel ? `${startLabel}–${endLabel}` : startLabel;
};

const cleanSummary = (value = '') => {
  const summary = value.replace(/\s+/g, ' ').trim();
  return summary.length > 190 ? `${summary.slice(0, 187).trimEnd()}…` : summary;
};

const plainDescription = (value = '') => value.replace(/\s+/g, ' ').trim();

const safeDate = (value: unknown) => {
  const raw = String(value);
  const date = value instanceof Date
    ? value.getUTCHours() === 0 && value.getUTCMinutes() === 0 && value.getUTCSeconds() === 0
      ? new Date(Date.UTC(value.getUTCFullYear(), value.getUTCMonth(), value.getUTCDate(), 12))
      : value
    : /^\d{4}-\d{2}-\d{2}$/.test(raw)
      ? new Date(`${raw}T12:00:00Z`)
      : new Date(raw);
  return Number.isNaN(date.getTime()) ? null : date;
};

export function buildEventOccurrences(classEntries: any[], zeffyData: ZeffyData, now = new Date()): EventOccurrence[] {
  const today = dateKey(now);
  const hasEventDatePassed = (start: Date, end?: Date) => dateKey(end ?? start) < today;
  const websiteEvents: EventOccurrence[] = classEntries
    .map(({ id, data }) => {
      const start = safeDate(data.dateStart)!;
      const lastDay = safeDate(data.dateEnd);
      const startDay = dateKey(start);
      const end = lastDay && dateKey(lastDay) >= startDay ? lastDay : undefined;
      const status = data.status === 'cancelled'
        ? 'cancelled'
        : data.status === 'past' || hasEventDatePassed(start, end)
          ? 'past'
          : data.status;
      return {
        id: `class-${id}`,
        title: data.title,
        summary: cleanSummary(data.summary),
        description: plainDescription(data.summary),
        kind: data.kind ?? 'Class',
        start,
        end,
        dateKey: startDay,
        monthKey: monthKey(start),
        dateLabel: eventDateLabel(start, end),
        timeLabel: data.time,
        instructor: data.instructor,
        price: data.price?.trim() || undefined,
        location: data.location,
        image: data.image,
        imageAlt: data.imageAlt,
        imageLayout: data.imageLayout,
        poster: data.poster,
        registrationUrl: data.registrationUrl,
        socialLinks: data.socialLinks,
        attendanceUnconfirmed: data.attendanceUnconfirmed,
        status,
        source: 'website' as const,
      };
    });

  const zeffyEvents: EventOccurrence[] = (zeffyData.events ?? []).flatMap((event) =>
    (event.occurrences ?? []).flatMap((occurrence, index) => {
      const start = safeDate(occurrence.start);
      if (!start) return [];
      const end = safeDate(occurrence.end) ?? undefined;
      const normalizedStatus = event.status?.toLowerCase() ?? '';
      const status = /cancel/.test(normalizedStatus)
        ? 'cancelled'
        : hasEventDatePassed(start, end)
          ? 'past'
          : /sold|closed/.test(normalizedStatus)
            ? 'sold-out'
            : event.url
              ? 'upcoming'
              : 'coming-soon';
      return [{
        id: `zeffy-${event.id}-${occurrence.id || index + 1}`,
        title: event.title,
        summary: cleanSummary(event.description) || 'See event information and registration details on Zeffy.',
        description: plainDescription(event.description) || 'See event information and registration details on Zeffy.',
        kind: /class|workshop/i.test(`${event.type} ${event.title}`) ? 'Class' as const : 'Event' as const,
        start,
        end,
        dateKey: dateKey(start),
        monthKey: monthKey(start),
        dateLabel: eventDateLabel(start),
        timeLabel: eventTimeLabel(start, end),
        instructor: event.instructor || undefined,
        location: event.location || "Creative Artists’ Studios of Ames",
        image: event.image || undefined,
        imageAlt: event.image ? `${event.title} event image` : undefined,
        price: event.price || 'See registration',
        registrationUrl: event.url || undefined,
        status,
        source: 'zeffy' as const,
      }];
    }),
  );

  const zeffyUrls = new Set(zeffyEvents.map(({ registrationUrl }) => registrationUrl).filter(Boolean));
  return [...websiteEvents.filter(({ registrationUrl }) => !registrationUrl || !zeffyUrls.has(registrationUrl)), ...zeffyEvents]
    .sort((a, b) => a.start.getTime() - b.start.getTime());
}

export function splitEventSchedule(events: EventOccurrence[], now = new Date()) {
  const today = dateKey(now);
  const upcoming: EventOccurrence[] = [];
  const past: EventOccurrence[] = [];

  for (const event of events) {
    const finished = event.status === 'past' || dateKey(event.end ?? event.start) < today;
    (finished ? past : upcoming).push(event);
  }

  upcoming.sort((a, b) => a.start.getTime() - b.start.getTime());
  past.sort((a, b) => (b.end ?? b.start).getTime() - (a.end ?? a.start).getTime());
  return { upcoming, past };
}

const MIN_FEATURED_EVENTS = 3;
const MAX_FEATURED_EVENTS = 15;

const zeffyCampaignSlug = (value?: string) => {
  if (!value) return undefined;
  try {
    const url = new URL(value.trim());
    if (url.protocol !== 'https:' || !['www.zeffy.com', 'zeffy.com'].includes(url.hostname)) return undefined;
    return url.pathname.match(/\/ticketing\/([^/]+)\/?$/i)?.[1];
  } catch {
    return undefined;
  }
};

export function selectFeaturedEvents(
  events: EventOccurrence[],
  featuredClassIds: ReadonlySet<string>,
  featuredZeffyLinks: readonly string[],
  now = new Date(),
): EventOccurrence[] {
  const today = dateKey(now);
  const featuredCampaigns = new Set(featuredZeffyLinks.map(zeffyCampaignSlug).filter(Boolean));
  const unique = new Map(events.filter((event) => event.status !== 'cancelled').map((event) => [event.id, event]));
  const candidates = [...unique.values()]
    .sort((a, b) => a.start.getTime() - b.start.getTime() || a.id.localeCompare(b.id))
    .map((event) => ({
      event,
      endsOn: dateKey(event.end ?? event.start),
      editorPick: event.source === 'zeffy'
        ? featuredCampaigns.has(zeffyCampaignSlug(event.registrationUrl))
        : featuredClassIds.has(event.id),
    }));

  const upcomingOn = (day: string) => {
    const active = candidates.filter(({ event, endsOn }) =>
      endsOn >= day && (event.status !== 'past' || endsOn < today));
    return [
      ...active.slice(0, MIN_FEATURED_EVENTS),
      ...active.slice(MIN_FEATURED_EVENTS).filter(({ editorPick }) => editorPick),
    ].slice(0, MAX_FEATURED_EVENTS);
  };

  // Rebuild each closing day's selection so a recent event gets its grace period
  // only if it qualified for the homepage when it ended.
  const closingDay = new Date(`${today}T00:00:00Z`);
  const graceIds = new Set([1, 2].flatMap((daysAgo) => {
    const day = new Date(closingDay);
    day.setUTCDate(day.getUTCDate() - daysAgo);
    const key = day.toISOString().slice(0, 10);
    return upcomingOn(key).filter(({ endsOn }) => endsOn === key).map(({ event }) => event.id);
  }));

  const past = candidates.filter(({ endsOn }) => endsOn < today)
    .sort((a, b) => b.endsOn.localeCompare(a.endsOn) || b.event.start.getTime() - a.event.start.getTime());
  const featured = [...upcomingOn(today), ...past.filter(({ event }) => graceIds.has(event.id))]
    .slice(0, MAX_FEATURED_EVENTS)
    .map(({ event }) => event);

  const displayedIds = new Set(featured.map(({ id }) => id));
  return [
    ...featured,
    ...past.filter(({ event }) => !displayedIds.has(event.id))
      .slice(0, Math.max(0, MIN_FEATURED_EVENTS - featured.length))
      .map(({ event }) => event),
  ];
}

export function monthLabel(key: string) {
  const [year, month] = key.split('-').map(Number);
  return new Intl.DateTimeFormat('en-US', { month: 'long', year: 'numeric' })
    .format(new Date(Date.UTC(year, month - 1, 1, 12)));
}
