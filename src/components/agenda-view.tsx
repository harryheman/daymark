import { useMemo } from "react";
import { addDays, format, isSameDay, startOfDay } from "date-fns";
import { CalendarDays, ChevronRight, MapPin, Plus } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  PRIORITY_MAP,
  formatTime,
  parseDateKey,
  sortEvents,
  type CalendarEvent,
} from "@/lib/calendar";
import { cn } from "@/lib/utils";

interface AgendaViewProps {
  events: CalendarEvent[];
  query?: string;
  emptyTitle: string;
  emptyDescription: string;
  onOpenEvent: (event: CalendarEvent) => void;
  onAddEvent: () => void;
  showAddButton?: boolean;
  className?: string;
}

function Highlight({ text, query }: { text: string; query?: string }) {
  const needle = query?.trim().toLowerCase();
  if (!needle) return <>{text}</>;
  const index = text.toLowerCase().indexOf(needle);
  if (index === -1) return <>{text}</>;
  return (
    <>
      {text.slice(0, index)}
      <mark className="rounded-sm bg-brand/15 px-0.5 font-semibold text-foreground">
        {text.slice(index, index + needle.length)}
      </mark>
      {text.slice(index + needle.length)}
    </>
  );
}

function dayLabel(date: Date): string {
  const today = startOfDay(new Date());
  if (isSameDay(date, today)) return "Today";
  if (isSameDay(date, addDays(today, 1))) return "Tomorrow";
  return format(date, "EEEE");
}

export function AgendaView({
  events,
  query,
  emptyTitle,
  emptyDescription,
  onOpenEvent,
  onAddEvent,
  showAddButton = true,
  className,
}: AgendaViewProps) {
  const groups = useMemo(() => {
    const sorted = sortEvents(events);
    const map = new Map<string, CalendarEvent[]>();
    for (const event of sorted) {
      const list = map.get(event.date) ?? [];
      list.push(event);
      map.set(event.date, list);
    }
    return [...map.entries()];
  }, [events]);

  if (groups.length === 0) {
    return (
      <div
        className={cn(
          "flex flex-col items-center justify-center rounded-2xl border bg-card px-6 py-16 text-center shadow-[0_1px_3px_rgba(0,0,0,0.03)] sm:py-24",
          className,
        )}
      >
        <div className="relative flex size-14 items-center justify-center rounded-2xl bg-brand/10 text-brand">
          <CalendarDays className="size-6" strokeWidth={1.7} />
          <span className="absolute -top-1 -right-1 size-3 rounded-full bg-brand ring-4 ring-card" />
        </div>
        <h3 className="mt-4 font-heading text-lg font-semibold tracking-tight">
          {emptyTitle}
        </h3>
        <p className="mt-1.5 max-w-sm text-[13px] leading-relaxed text-muted-foreground">
          {emptyDescription}
        </p>
        {showAddButton && (
          <Button onClick={onAddEvent} className="mt-5 gap-1.5">
            <Plus className="size-4" />
            Create an event
          </Button>
        )}
      </div>
    );
  }

  return (
    <div
      className={cn(
        "overflow-hidden rounded-2xl border bg-card shadow-[0_1px_3px_rgba(0,0,0,0.03)]",
        className,
      )}
    >
      {groups.map(([dateKey, dayEvents]) => {
        const date = parseDateKey(dateKey);
        const isToday = isSameDay(date, new Date());
        return (
          <div
            key={dateKey}
            className="flex gap-3 border-b p-3 last:border-b-0 sm:gap-4 sm:p-4"
          >
            <div className="flex w-[52px] shrink-0 flex-col items-center gap-1 border-r pr-3 sm:w-[64px] sm:pr-4">
              <span className="text-[9px] font-semibold tracking-[0.1em] text-muted-foreground uppercase">
                {format(date, "EEE")}
              </span>
              <span
                className={cn(
                  "flex size-9 items-center justify-center rounded-xl text-[17px] font-semibold tabular-nums",
                  isToday
                    ? "bg-brand text-brand-foreground shadow-sm"
                    : "bg-muted/80 text-foreground",
                )}
              >
                {format(date, "d")}
              </span>
              <span className="text-[9px] font-medium tracking-[0.08em] text-muted-foreground uppercase">
                {format(date, "MMM")}
              </span>
            </div>

            <div className="min-w-0 flex-1 py-0.5">
              <div className="mb-1.5 flex items-center gap-2 px-2">
                <h3 className="text-[12px] font-semibold">{dayLabel(date)}</h3>
                <span className="text-[10.5px] text-muted-foreground">
                  {dayEvents.length}{" "}
                  {dayEvents.length === 1 ? "event" : "events"}
                </span>
              </div>

              <div className="space-y-0.5">
                {dayEvents.map((event) => {
                  const priority = PRIORITY_MAP[event.priority];
                  return (
                    <button
                      key={event.id}
                      type="button"
                      onClick={() => onOpenEvent(event)}
                      className="group flex w-full items-center gap-2.5 rounded-xl border border-transparent px-2 py-2 text-left transition-colors hover:border-border/80 hover:bg-muted/40 sm:gap-3.5"
                    >
                      <div className="w-[52px] shrink-0 text-right whitespace-nowrap sm:w-[56px]">
                        <div className="text-[10.5px] font-semibold tabular-nums sm:text-[11px]">
                          {event.allDay
                            ? "All day"
                            : formatTime(event.startTime)}
                        </div>
                        {!event.allDay && (
                          <div className="mt-0.5 text-[9.5px] text-muted-foreground tabular-nums">
                            {formatTime(event.endTime)}
                          </div>
                        )}
                      </div>

                      <span
                        className={cn(
                          "h-9 w-[3px] shrink-0 rounded-full",
                          priority.dot,
                        )}
                      />

                      <div className="min-w-0 flex-1">
                        <p className="truncate text-[12.5px] font-medium sm:text-[13px]">
                          <Highlight text={event.title} query={query} />
                        </p>
                        <p className="mt-0.5 flex items-center gap-1 truncate text-[10.5px] text-muted-foreground">
                          {event.location ? (
                            <>
                              <MapPin className="size-2.5 shrink-0" />
                              <span className="truncate">{event.location}</span>
                            </>
                          ) : (
                            <span className="truncate">
                              {event.notes || "No location added"}
                            </span>
                          )}
                        </p>
                      </div>

                      <span
                        className={cn(
                          "hidden shrink-0 rounded-full px-2 py-0.5 text-[9.5px] font-medium ring-1 ring-inset sm:inline-flex",
                          priority.chip,
                        )}
                      >
                        {priority.label}
                      </span>
                      <ChevronRight className="size-4 shrink-0 text-muted-foreground/50 transition-transform group-hover:translate-x-0.5 group-hover:text-foreground" />
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
