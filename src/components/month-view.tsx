import { useMemo } from "react";
import {
  addDays,
  differenceInCalendarDays,
  eachDayOfInterval,
  endOfMonth,
  format,
  isSameDay,
  isSameMonth,
  startOfMonth,
  startOfWeek,
} from "date-fns";
import { Plus } from "lucide-react";

import {
  PRIORITY_MAP,
  formatDateKey,
  formatShortTime,
  sortEvents,
  type CalendarEvent,
} from "@/lib/calendar";
import { cn } from "@/lib/utils";

const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

interface MonthViewProps {
  currentDate: Date;
  selectedDate: Date;
  events: CalendarEvent[];
  onSelectDate: (date: Date) => void;
  onOpenEvent: (event: CalendarEvent) => void;
  onAddEvent: (date: Date) => void;
}

export function MonthView({
  currentDate,
  selectedDate,
  events,
  onSelectDate,
  onOpenEvent,
  onAddEvent,
}: MonthViewProps) {
  const { days, weeks } = useMemo(() => {
    const gridStart = startOfWeek(startOfMonth(currentDate), {
      weekStartsOn: 1,
    });
    const lastDay = endOfMonth(currentDate);
    const offset = differenceInCalendarDays(
      gridStart,
      startOfMonth(currentDate),
    );
    const weekCount = Math.ceil((offset + lastDay.getDate()) / 7);
    return {
      weeks: weekCount,
      days: eachDayOfInterval({
        start: gridStart,
        end: addDays(gridStart, weekCount * 7 - 1),
      }),
    };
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

  return (
    <div className="overflow-hidden rounded-2xl border bg-card shadow-[0_1px_3px_rgba(0,0,0,0.03)] min-[900px]:flex min-[900px]:min-h-0 min-[900px]:flex-1 min-[900px]:flex-col">
      <div className="grid shrink-0 grid-cols-7 border-b bg-muted/25">
        {WEEKDAYS.map((day, index) => (
          <div
            key={day}
            className={cn(
              "py-2 text-center text-[9.5px] font-semibold tracking-[0.12em] text-muted-foreground uppercase sm:text-[10.5px]",
              index > 4 && "text-muted-foreground/70",
            )}
          >
            {day}
          </div>
        ))}
      </div>

      <div
        className="grid grid-cols-7 gap-px bg-border min-[900px]:min-h-0 min-[900px]:flex-1"
        style={{ gridTemplateRows: `repeat(${weeks}, minmax(0, 1fr))` }}
      >
        {days.map((day) => {
          const dateKey = formatDateKey(day);
          const dayEvents = eventsByDay.get(dateKey) ?? [];
          const inMonth = isSameMonth(day, currentDate);
          const selected = isSameDay(day, selectedDate);
          const today = isSameDay(day, new Date());
          const visibleEvents = dayEvents.slice(0, 3);
          const hiddenCount = dayEvents.length - visibleEvents.length;

          return (
            <div
              key={dateKey}
              role="button"
              tabIndex={0}
              aria-label={`${format(day, "EEEE, MMMM d")}, ${dayEvents.length} events`}
              aria-pressed={selected}
              onClick={() => onSelectDate(day)}
              onDoubleClick={(event) => {
                if (event.target === event.currentTarget) onAddEvent(day);
              }}
              onKeyDown={(event) => {
                if (event.target !== event.currentTarget) return;
                if (event.key === "Enter" || event.key === " ") {
                  event.preventDefault();
                  onSelectDate(day);
                }
              }}
              className={cn(
                "group/day relative flex min-h-[64px] cursor-pointer flex-col overflow-hidden bg-card p-1.5 transition-colors outline-none min-[900px]:min-h-[74px]",
                "hover:bg-accent/35 focus-visible:z-10 focus-visible:ring-2 focus-visible:ring-ring/50",
                !inMonth && "bg-muted/25",
                selected && inMonth && "bg-brand/[0.045]",
                selected && !inMonth && "bg-muted/50",
                today && !selected && "bg-brand/[0.025]",
              )}
            >
              <div className="flex items-center gap-1">
                <span
                  className={cn(
                    "flex size-6 shrink-0 items-center justify-center rounded-full text-[11px] font-semibold tabular-nums",
                    today
                      ? "bg-brand text-brand-foreground shadow-sm"
                      : selected
                        ? "bg-primary text-primary-foreground"
                        : inMonth
                          ? "text-foreground"
                          : "text-muted-foreground/60",
                  )}
                >
                  {format(day, "d")}
                </span>
                {today && (
                  <span className="hidden text-[9px] font-medium tracking-widest text-brand uppercase sm:inline">
                    Today
                  </span>
                )}
                {hiddenCount > 0 && (
                  <span
                    className="text-[9px] font-semibold text-muted-foreground tabular-nums"
                    title={`${hiddenCount} more ${hiddenCount === 1 ? "event" : "events"}`}
                  >
                    +{hiddenCount}
                  </span>
                )}
                <button
                  type="button"
                  onClick={(event) => {
                    event.stopPropagation();
                    onAddEvent(day);
                  }}
                  aria-label={`Add event on ${format(day, "MMMM d")}`}
                  className="hidden ml-auto sm:flex size-5 items-center justify-center rounded-md text-muted-foreground opacity-0 transition-all group-hover/day:opacity-100 hover:bg-background hover:text-foreground focus-visible:opacity-100 focus-visible:ring-1 focus-visible:ring-ring/50"
                >
                  <Plus className="size-3.5" />
                </button>
              </div>

              <div className="mt-1 hidden flex-1 flex-col gap-0.5 sm:flex">
                {visibleEvents.map((event) => {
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
                        "group/event flex h-[18px] w-full items-center gap-1 overflow-hidden rounded-[5px] px-1.5 text-left text-[10px] font-medium ring-1 ring-inset transition-colors",
                        priority.chip,
                      )}
                      title={`${event.title} · ${event.allDay ? "All day" : `${event.startTime}–${event.endTime}`}`}
                    >
                      {event.allDay ? (
                        <span
                          className={cn(
                            "size-1.5 shrink-0 rounded-full",
                            priority.dot,
                          )}
                        />
                      ) : (
                        <>
                          <span className="hidden shrink-0 text-[9px] tabular-nums opacity-65 min-[1700px]:inline">
                            {formatShortTime(event.startTime)}
                          </span>
                          <span
                            className={cn(
                              "size-1.5 shrink-0 rounded-full min-[1700px]:hidden",
                              priority.dot,
                            )}
                          />
                        </>
                      )}
                      <span className="truncate">{event.title}</span>
                    </button>
                  );
                })}
              </div>

              <div className="mt-1.5 flex flex-wrap items-center gap-1 sm:hidden">
                {dayEvents.slice(0, 4).map((event) => (
                  <span
                    key={event.id}
                    className={cn(
                      "size-1.5 rounded-full",
                      PRIORITY_MAP[event.priority].dot,
                    )}
                  />
                ))}
                {dayEvents.length > 4 && (
                  <span className="text-[8.5px] leading-none font-medium text-muted-foreground">
                    +{dayEvents.length - 4}
                  </span>
                )}
              </div>

              {selected && (
                <span className="pointer-events-none absolute inset-0 ring-1 ring-brand/35 ring-inset" />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
