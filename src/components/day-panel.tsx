import { useMemo } from "react";
import { addDays, format, isSameDay } from "date-fns";
import {
  ChevronLeft,
  ChevronRight,
  MapPin,
  Plus,
  Sparkles,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  PRIORITY_MAP,
  eventDurationMinutes,
  formatDateKey,
  formatDuration,
  formatTime,
  sortEvents,
  type CalendarEvent,
} from "@/lib/calendar";
import { cn } from "@/lib/utils";

interface DayPanelProps {
  selectedDate: Date;
  events: CalendarEvent[];
  onChangeDate: (date: Date) => void;
  onOpenEvent: (event: CalendarEvent) => void;
  onAddEvent: (date: Date) => void;
  compact?: boolean;
  className?: string;
}

export function DayPanel({
  selectedDate,
  events,
  onChangeDate,
  onOpenEvent,
  onAddEvent,
  compact = false,
  className,
}: DayPanelProps) {
  const dayKey = formatDateKey(selectedDate);
  const dayEvents = useMemo(
    () => sortEvents(events.filter((event) => event.date === dayKey)),
    [events, dayKey],
  );

  const totalMinutes = dayEvents.reduce(
    (total, event) => total + eventDurationMinutes(event),
    0,
  );
  const allDayCount = dayEvents.filter((event) => event.allDay).length;
  const isToday = isSameDay(selectedDate, new Date());
  const isTomorrow = isSameDay(selectedDate, addDays(new Date(), 1));

  return (
    <div
      className={cn(
        "flex min-h-0 flex-col",
        compact
          ? "overflow-hidden rounded-2xl border bg-card shadow-[0_1px_3px_rgba(0,0,0,0.03)]"
          : "h-full",
        className,
      )}
    >
      <div className={cn("border-b", compact ? "p-4" : "p-5")}>
        <div className="flex items-start justify-between gap-2">
          <div>
            <p className="text-[9.5px] font-semibold tracking-[0.12em] text-muted-foreground uppercase">
              {format(selectedDate, "MMMM yyyy")}
            </p>
            <div className="mt-1 flex items-baseline gap-2">
              <span
                className={cn(
                  "font-heading font-semibold tracking-[-0.04em] tabular-nums",
                  compact ? "text-3xl" : "text-[38px]",
                )}
              >
                {format(selectedDate, "d")}
              </span>
              <span className="text-[13px] font-medium text-muted-foreground">
                {format(selectedDate, "EEEE")}
              </span>
            </div>
          </div>
          <div className="flex items-center gap-0.5">
            <Button
              variant="ghost"
              size="icon-sm"
              onClick={() => onChangeDate(addDays(selectedDate, -1))}
              aria-label="Previous day"
            >
              <ChevronLeft />
            </Button>
            <Button
              variant="ghost"
              size="icon-sm"
              onClick={() => onChangeDate(addDays(selectedDate, 1))}
              aria-label="Next day"
            >
              <ChevronRight />
            </Button>
          </div>
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-2">
          {isToday ? (
            <Badge className="h-[20px] rounded-full bg-brand px-2 text-[9.5px] text-brand-foreground">
              Today
            </Badge>
          ) : isTomorrow ? (
            <Badge
              variant="outline"
              className="h-[20px] rounded-full px-2 text-[9.5px]"
            >
              Tomorrow
            </Badge>
          ) : (
            <span className="text-[10px] font-medium text-muted-foreground">
              {format(selectedDate, "EEE, MMM d")}
            </span>
          )}
          <span className="text-[10.5px] text-muted-foreground">
            {dayEvents.length} {dayEvents.length === 1 ? "event" : "events"}
            {totalMinutes > 0 && ` · ${formatDuration(totalMinutes)}`}
            {allDayCount > 0 && ` · ${allDayCount} all-day`}
          </span>
        </div>
      </div>

      <div
        className={cn(
          "flex-1",
          compact
            ? "p-3"
            : "min-h-0 overflow-y-auto p-4 [scrollbar-width:thin]",
        )}
      >
        {dayEvents.length === 0 ? (
          <div className="flex h-full flex-col items-center justify-center rounded-xl border border-dashed px-4 py-10 text-center">
            <div className="flex size-10 items-center justify-center rounded-xl bg-brand/10 text-brand">
              <Sparkles className="size-5" strokeWidth={1.7} />
            </div>
            <p className="mt-3 text-[13px] font-medium">
              A little breathing room
            </p>
            <p className="mt-1 max-w-[190px] text-[11px] leading-relaxed text-muted-foreground">
              Nothing scheduled. Protect the space or add something worth
              looking forward to.
            </p>
            <Button
              variant="outline"
              size="sm"
              onClick={() => onAddEvent(selectedDate)}
              className="mt-4 gap-1"
            >
              <Plus className="size-3.5" />
              Add event
            </Button>
          </div>
        ) : (
          <div className="relative space-y-2 before:absolute before:top-2 before:bottom-2 before:left-[63px] before:w-px before:bg-border">
            {dayEvents.map((event) => {
              const priority = PRIORITY_MAP[event.priority];
              const PriorityIcon = priority.icon;
              return (
                <button
                  key={event.id}
                  type="button"
                  onClick={() => onOpenEvent(event)}
                  className="group relative flex w-full items-start gap-2.5 text-left"
                >
                  <div className="w-12 shrink-0 pt-1 text-right whitespace-nowrap">
                    <div className="text-[10px] font-semibold tabular-nums">
                      {event.allDay ? "All day" : formatTime(event.startTime)}
                    </div>
                    {!event.allDay && (
                      <div className="mt-0.5 text-[8.5px] text-muted-foreground tabular-nums">
                        {formatTime(event.endTime)}
                      </div>
                    )}
                  </div>

                  <span className="relative z-10 mt-[5px] flex size-2.5 shrink-0 items-center justify-center">
                    <span
                      className={cn(
                        "size-2.5 rounded-full ring-4 ring-card",
                        priority.dot,
                      )}
                    />
                  </span>

                  <div className="min-w-0 flex-1 rounded-xl border bg-card p-2.5 shadow-[0_1px_2px_rgba(0,0,0,0.03)] transition-all group-hover:-translate-y-px group-hover:border-border group-hover:shadow-sm">
                    <div className="flex items-center gap-1.5">
                      <span
                        className={cn(
                          "inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[8.5px] font-medium ring-1 ring-inset",
                          priority.chip,
                        )}
                      >
                        <PriorityIcon className="size-2.5" strokeWidth={2.4} />
                        {priority.label}
                      </span>
                      {event.location && (
                        <span className="flex min-w-0 items-center gap-0.5 text-[9px] text-muted-foreground">
                          <MapPin className="size-2.5 shrink-0" />
                          <span className="truncate">{event.location}</span>
                        </span>
                      )}
                    </div>
                    <p className="mt-1 text-[12px] leading-snug font-semibold">
                      {event.title}
                    </p>
                  </div>
                </button>
              );
            })}

            {compact && (
              <div className="relative flex items-center gap-2.5 pt-1">
                <div className="w-12 shrink-0" />
                <button
                  type="button"
                  onClick={() => onAddEvent(selectedDate)}
                  className="flex h-7 w-7 items-center justify-center rounded-full border border-dashed border-border bg-card text-muted-foreground transition-colors hover:border-brand/50 hover:text-brand"
                  aria-label="Add event on this day"
                >
                  <Plus className="size-3.5" />
                </button>
                <span className="text-[10px] text-muted-foreground">
                  Add to this day
                </span>
              </div>
            )}
          </div>
        )}
      </div>

      {!compact && (
        <div className="border-t p-3">
          <Button
            variant="outline"
            className="h-8 w-full justify-start gap-1.5 rounded-lg bg-card text-[11.5px]"
            onClick={() => onAddEvent(selectedDate)}
          >
            <Plus className="size-3.5" />
            Add event on {format(selectedDate, "MMM d")}
          </Button>
        </div>
      )}
    </div>
  );
}
