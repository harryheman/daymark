import { useEffect, useMemo, useRef } from "react";
import {
  eachDayOfInterval,
  endOfWeek,
  format,
  isSameDay,
  startOfWeek,
} from "date-fns";
import { Plus } from "lucide-react";

import {
  PRIORITY_MAP,
  formatDateKey,
  formatHourLabel,
  formatTime,
  minutesToTime,
  sortEvents,
  timeToMinutes,
  type CalendarEvent,
} from "@/lib/calendar";
import { cn } from "@/lib/utils";

const START_HOUR = 6;
const END_HOUR = 22;
const HOUR_HEIGHT = 52;
const HOURS = Array.from(
  { length: END_HOUR - START_HOUR },
  (_, index) => START_HOUR + index,
);
const GRID_HEIGHT = HOURS.length * HOUR_HEIGHT;

interface WeekViewProps {
  currentDate: Date;
  events: CalendarEvent[];
  onOpenEvent: (event: CalendarEvent) => void;
  onAddEvent: (date: Date, startTime?: string) => void;
}

export function WeekView({
  currentDate,
  events,
  onOpenEvent,
  onAddEvent,
}: WeekViewProps) {
  const days = useMemo(() => {
    const start = startOfWeek(currentDate, { weekStartsOn: 1 });
    return eachDayOfInterval({
      start,
      end: endOfWeek(currentDate, { weekStartsOn: 1 }),
    });
  }, [currentDate]);

  const eventsByDay = useMemo(() => {
    const map = new Map<string, CalendarEvent[]>();
    for (const event of events) {
      const list = map.get(event.date) ?? [];
      list.push(event);
      map.set(event.date, list);
    }
    for (const [key, list] of map) map.set(key, sortEvents(list));
    return map;
  }, [events]);

  const hasAllDayEvents = days.some((day) =>
    (eventsByDay.get(formatDateKey(day)) ?? []).some((event) => event.allDay),
  );

  const now = new Date();
  const nowMinutes = now.getHours() * 60 + now.getMinutes();
  const showNowLine =
    nowMinutes >= START_HOUR * 60 && nowMinutes < END_HOUR * 60;
  const scrollRef = useRef<HTMLDivElement>(null);
  const timezoneLabel = useMemo(() => {
    const offset = -new Date().getTimezoneOffset();
    const sign = offset >= 0 ? "+" : "−";
    const hours = Math.floor(Math.abs(offset) / 60);
    const minutes = Math.abs(offset) % 60;
    return `GMT${sign}${hours}${minutes ? `:${String(minutes).padStart(2, "0")}` : ""}`;
  }, []);

  useEffect(() => {
    const container = scrollRef.current;
    if (!container) return;
    const focusMinutes = Math.max(nowMinutes - 90, START_HOUR * 60);
    container.scrollTop =
      ((focusMinutes - START_HOUR * 60) / 60) * HOUR_HEIGHT - 12;
    // Only position the timeline once, on mount.
  }, []);

  return (
    <div className="overflow-hidden rounded-2xl border bg-card shadow-[0_1px_3px_rgba(0,0,0,0.03)] min-[900px]:flex min-[900px]:min-h-0 min-[900px]:flex-1 min-[900px]:flex-col">
      <div
        ref={scrollRef}
        className="overflow-x-auto min-[900px]:min-h-0 min-[900px]:flex-1 min-[900px]:overflow-y-auto"
      >
        <div className="min-w-[700px] min-[900px]:min-w-0">
          <div className="sticky top-0 z-30 grid h-14 grid-cols-[58px_repeat(7,minmax(84px,1fr))] border-b bg-card/95 backdrop-blur-sm">
            <div className="flex items-center justify-center">
              <span className="text-[8.5px] font-medium tracking-wider text-muted-foreground tabular-nums uppercase">
                {timezoneLabel}
              </span>
            </div>
            {days.map((day) => {
              const isToday = isSameDay(day, new Date());
              const count = (eventsByDay.get(formatDateKey(day)) ?? []).length;
              return (
                <div
                  key={day.toISOString()}
                  className={cn(
                    "flex h-14 flex-col items-center justify-center border-l px-2",
                    isToday && "bg-brand/[0.035]",
                  )}
                >
                  <p className="text-[9px] font-semibold tracking-[0.12em] text-muted-foreground uppercase">
                    {format(day, "EEE")}
                  </p>
                  <div className="mt-0.5 flex items-center justify-center gap-1.5">
                    <span
                      className={cn(
                        "flex size-6 items-center justify-center rounded-full text-[12px] font-semibold tabular-nums",
                        isToday
                          ? "bg-brand text-brand-foreground shadow-sm"
                          : "text-foreground",
                      )}
                    >
                      {format(day, "d")}
                    </span>
                    {count > 0 && (
                      <span className="text-[9px] font-medium text-muted-foreground">
                        {count}
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {hasAllDayEvents && (
            <div className="sticky top-14 z-20 grid grid-cols-[58px_repeat(7,minmax(84px,1fr))] border-b bg-card/95 backdrop-blur-sm">
              <div className="flex items-start justify-end pt-2 pr-1.5">
                <span className="text-[8.5px] font-medium tracking-wider text-muted-foreground uppercase">
                  All day
                </span>
              </div>
              {days.map((day) => {
                const allDay = (
                  eventsByDay.get(formatDateKey(day)) ?? []
                ).filter((event) => event.allDay);
                return (
                  <div
                    key={day.toISOString()}
                    className="min-h-8 space-y-0.5 border-l p-1"
                  >
                    {allDay.slice(0, 2).map((event) => {
                      const priority = PRIORITY_MAP[event.priority];
                      return (
                        <button
                          key={event.id}
                          type="button"
                          onClick={() => onOpenEvent(event)}
                          className={cn(
                            "group/event flex h-[18px] w-full items-center gap-1 overflow-hidden rounded px-1.5 text-left text-[9.5px] font-medium ring-1 ring-inset",
                            priority.chip,
                          )}
                        >
                          <span
                            className={cn(
                              "size-1.5 shrink-0 rounded-full",
                              priority.dot,
                            )}
                          />
                          <span className="truncate">{event.title}</span>
                        </button>
                      );
                    })}
                    {allDay.length > 2 && (
                      <p className="px-1.5 text-[8.5px] text-muted-foreground">
                        +{allDay.length - 2} more
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          <div className="grid grid-cols-[58px_repeat(7,minmax(84px,1fr))]">
            <div className="relative" style={{ height: GRID_HEIGHT }}>
              {HOURS.map((hour, index) => (
                <div
                  key={hour}
                  className="absolute right-2 text-[9px] font-medium tabular-nums text-muted-foreground"
                  style={{ top: index * HOUR_HEIGHT + 4 }}
                >
                  {formatHourLabel(hour)}
                </div>
              ))}
            </div>

            {days.map((day) => {
              const dateKey = formatDateKey(day);
              const dayEvents = (eventsByDay.get(dateKey) ?? []).filter(
                (event) => !event.allDay,
              );
              const isToday = isSameDay(day, new Date());

              return (
                <div
                  key={dateKey}
                  className="group/column relative cursor-crosshair border-l transition-colors hover:bg-accent/15"
                  style={{ height: GRID_HEIGHT }}
                  onClick={(event) => {
                    const rect = event.currentTarget.getBoundingClientRect();
                    const y = event.clientY - rect.top;
                    const rawMinutes = START_HOUR * 60 + (y / HOUR_HEIGHT) * 60;
                    const snapped = Math.round(rawMinutes / 30) * 30;
                    const clamped = Math.min(
                      Math.max(snapped, START_HOUR * 60),
                      END_HOUR * 60 - 30,
                    );
                    onAddEvent(day, minutesToTime(clamped));
                  }}
                  aria-label={`Add event on ${format(day, "EEEE, MMMM d")}`}
                >
                  {HOURS.map((hour, index) => (
                    <div
                      key={hour}
                      className={cn(
                        "pointer-events-none absolute inset-x-0 border-t",
                        index === 0 ? "border-border/60" : "border-border/45",
                      )}
                      style={{ top: index * HOUR_HEIGHT }}
                    />
                  ))}

                  {dayEvents.map((event) => {
                    const start = timeToMinutes(event.startTime);
                    const end = timeToMinutes(event.endTime);
                    const clampedStart = Math.max(start, START_HOUR * 60);
                    const clampedEnd = Math.min(end, END_HOUR * 60);
                    if (
                      clampedEnd <= START_HOUR * 60 ||
                      clampedStart >= END_HOUR * 60
                    ) {
                      return null;
                    }

                    const top =
                      ((clampedStart - START_HOUR * 60) / 60) * HOUR_HEIGHT;
                    const height = Math.max(
                      ((clampedEnd - clampedStart) / 60) * HOUR_HEIGHT,
                      24,
                    );
                    const priority = PRIORITY_MAP[event.priority];

                    return (
                      <button
                        key={event.id}
                        type="button"
                        onClick={(clickEvent) => {
                          clickEvent.stopPropagation();
                          onOpenEvent(event);
                        }}
                        className={cn(
                          "group/event absolute inset-x-1 z-10 overflow-hidden rounded-md border-l-[3px] px-1.5 py-1 text-left shadow-[0_1px_2px_rgba(0,0,0,0.04)] transition-all hover:z-20 hover:shadow-md",
                          priority.block,
                        )}
                        style={{ top, height }}
                        title={`${event.title} · ${formatTime(event.startTime)} – ${formatTime(event.endTime)}`}
                      >
                        <p className="truncate text-[10px] leading-tight font-semibold">
                          {event.title}
                        </p>
                        {height > 38 && (
                          <p className="mt-0.5 truncate text-[8.5px] leading-tight opacity-75">
                            {formatTime(event.startTime)}
                          </p>
                        )}
                      </button>
                    );
                  })}

                  {isToday && showNowLine && (
                    <div
                      className="pointer-events-none absolute inset-x-0 z-20 border-t-2 border-brand"
                      style={{
                        top:
                          ((nowMinutes - START_HOUR * 60) / 60) * HOUR_HEIGHT,
                      }}
                    >
                      <span className="absolute -top-[5px] -left-[3px] size-2 rounded-full bg-brand shadow-sm" />
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={(event) => {
                      event.stopPropagation();
                      onAddEvent(day);
                    }}
                    className="absolute top-2 right-2 z-20 flex size-6 items-center justify-center rounded-md bg-card/90 text-muted-foreground opacity-0 shadow-sm ring-1 ring-border transition-all group-hover/column:opacity-100 hover:text-foreground focus-visible:opacity-100 focus-visible:ring-ring/50"
                    aria-label={`Add event on ${format(day, "MMMM d")}`}
                  >
                    <Plus className="size-3.5" />
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
