import { format, isSameDay, parse, startOfDay } from "date-fns";
import {
  SignalHigh,
  SignalLow,
  SignalMedium,
  type LucideIcon,
} from "lucide-react";

export type PriorityId = "low" | "medium" | "high";

export type ViewMode = "month" | "week" | "agenda";

export interface CalendarEvent {
  id: string;
  title: string;
  date: string;
  startTime: string;
  endTime: string;
  allDay: boolean;
  priority: PriorityId;
  location: string;
  notes: string;
  createdAt: string;
}

export type EventInput = Omit<CalendarEvent, "id" | "createdAt">;

export interface Priority {
  id: PriorityId;
  label: string;
  icon: LucideIcon;
  hex: string;
  dot: string;
  chip: string;
  block: string;
  iconWrap: string;
}

/** Ordered from most to least urgent so menus and filters read naturally. */
export const PRIORITIES: Priority[] = [
  {
    id: "high",
    label: "High",
    icon: SignalHigh,
    hex: "#E5484D",
    dot: "bg-[#E5484D]",
    chip: "bg-[#E5484D]/10 text-[#c22a30] ring-[#E5484D]/20 group-hover/event:bg-[#E5484D]/15 dark:text-[#ffa5a8] dark:ring-[#ff7d81]/25",
    block:
      "border-[#E5484D] bg-[#E5484D]/10 text-[#b3262c] dark:text-[#ffb3b5]",
    iconWrap: "bg-[#E5484D]/10 text-[#c22a30] dark:text-[#ffa5a8]",
  },
  {
    id: "medium",
    label: "Medium",
    icon: SignalMedium,
    hex: "#4F6FEA",
    dot: "bg-[#4F6FEA]",
    chip: "bg-[#4F6FEA]/10 text-[#3556c9] ring-[#4F6FEA]/20 group-hover/event:bg-[#4F6FEA]/15 dark:text-[#a5b8ff] dark:ring-[#6d8aff]/25",
    block:
      "border-[#4F6FEA] bg-[#4F6FEA]/10 text-[#2f4ec1] dark:text-[#b8c5ff]",
    iconWrap: "bg-[#4F6FEA]/10 text-[#3556c9] dark:text-[#a5b8ff]",
  },
  {
    id: "low",
    label: "Low",
    icon: SignalLow,
    hex: "#2E916D",
    dot: "bg-[#2E916D]",
    chip: "bg-[#2E916D]/10 text-[#217457] ring-[#2E916D]/20 group-hover/event:bg-[#2E916D]/15 dark:text-[#86dbb8] dark:ring-[#4bb98e]/25",
    block:
      "border-[#2E916D] bg-[#2E916D]/10 text-[#1e6c51] dark:text-[#98e6c6]",
    iconWrap: "bg-[#2E916D]/10 text-[#217457] dark:text-[#86dbb8]",
  },
];

export const PRIORITY_MAP = Object.fromEntries(
  PRIORITIES.map((priority) => [priority.id, priority]),
) as Record<PriorityId, Priority>;

export const ALL_PRIORITY_IDS = PRIORITIES.map((priority) => priority.id);

const STORAGE_KEY = "daymark.events";

export function formatDateKey(date: Date): string {
  return format(date, "yyyy-MM-dd");
}

export function parseDateKey(date: string): Date {
  return parse(date, "yyyy-MM-dd", new Date());
}

export function timeToMinutes(time: string): number {
  const [hours, minutes] = time.split(":").map(Number);
  return hours * 60 + minutes;
}

export function minutesToTime(minutes: number): string {
  const normalized = Math.max(0, Math.min(24 * 60 - 1, Math.round(minutes)));
  const hours = Math.floor(normalized / 60);
  const mins = normalized % 60;
  return `${String(hours).padStart(2, "0")}:${String(mins).padStart(2, "0")}`;
}

/**
 * Follow the machine's clock preference so the calendar reads the same way as
 * the native time inputs in the event editor.
 */
const uses24HourClock = (() => {
  try {
    const cycle = new Intl.DateTimeFormat(undefined, {
      hour: "numeric",
    }).resolvedOptions().hourCycle;
    return cycle === "h23" || cycle === "h24";
  } catch {
    return false;
  }
})();

export function formatTime(time: string): string {
  if (uses24HourClock) return time;
  return format(parse(time, "HH:mm", new Date()), "h:mm a");
}

export function formatShortTime(time: string): string {
  if (uses24HourClock) return time;
  return format(parse(time, "HH:mm", new Date()), "h:mm");
}

export function formatHourLabel(hour: number): string {
  if (uses24HourClock) return `${String(hour).padStart(2, "0")}:00`;
  return format(new Date(2000, 0, 1, hour), "ha");
}

export function formatTimeRange(event: CalendarEvent): string {
  if (event.allDay) return "All day";
  return `${formatTime(event.startTime)} – ${formatTime(event.endTime)}`;
}

export function eventStartDate(event: CalendarEvent): Date {
  const date = parseDateKey(event.date);
  if (event.allDay) return startOfDay(date);
  date.setHours(
    Math.floor(timeToMinutes(event.startTime) / 60),
    timeToMinutes(event.startTime) % 60,
    0,
    0,
  );
  return date;
}

export function sortEvents(events: CalendarEvent[]): CalendarEvent[] {
  return [...events].sort((a, b) => {
    if (a.date !== b.date) return a.date.localeCompare(b.date);
    if (a.allDay !== b.allDay) return a.allDay ? -1 : 1;
    return a.startTime.localeCompare(b.startTime);
  });
}

export function eventDurationMinutes(event: CalendarEvent): number {
  if (event.allDay) return 0;
  return Math.max(
    0,
    timeToMinutes(event.endTime) - timeToMinutes(event.startTime),
  );
}

export function formatDuration(totalMinutes: number): string {
  if (totalMinutes <= 0) return "0m";
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  if (!hours) return `${minutes}m`;
  if (!minutes) return `${hours}h`;
  return `${hours}h ${minutes}m`;
}

export function getUpcomingEvents(
  events: CalendarEvent[],
  limit = 4,
): CalendarEvent[] {
  const now = new Date();
  const today = startOfDay(now);
  return sortEvents(events)
    .filter((event) => {
      const eventDay = parseDateKey(event.date);
      if (isSameDay(eventDay, now)) {
        return event.allDay || eventStartDate(event) >= now;
      }
      return eventDay > today;
    })
    .slice(0, limit);
}

function normalizeStoredEvent(value: unknown): CalendarEvent | null {
  if (!value || typeof value !== "object") return null;
  const event = value as Record<string, unknown>;
  const baseValid =
    typeof event.id === "string" &&
    typeof event.title === "string" &&
    typeof event.date === "string" &&
    typeof event.startTime === "string" &&
    typeof event.endTime === "string" &&
    typeof event.allDay === "boolean" &&
    typeof event.location === "string" &&
    typeof event.notes === "string" &&
    typeof event.createdAt === "string" &&
    typeof event.priority === "string";
  if (!baseValid) return null;

  return {
    id: event.id as string,
    title: event.title as string,
    date: event.date as string,
    startTime: event.startTime as string,
    endTime: event.endTime as string,
    allDay: event.allDay as boolean,
    priority: event.priority as PriorityId,
    location: event.location as string,
    notes: event.notes as string,
    createdAt: event.createdAt as string,
  };
}

export function loadEvents(): CalendarEvent[] {
  const stored = window.localStorage.getItem(STORAGE_KEY);
  if (!stored) return [];
  const parsed: CalendarEvent[] = JSON.parse(stored);
  return parsed
    .map(normalizeStoredEvent)
    .filter((event): event is CalendarEvent => event !== null);
}

export function saveEvents(events: CalendarEvent[]): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(events));
  } catch {
    // Storage can be unavailable in private mode. The app still works in memory.
  }
}

export function createEventId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return `event-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}
