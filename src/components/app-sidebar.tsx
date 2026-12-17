import { useMemo } from "react";
import { format, startOfDay, startOfMonth, endOfMonth } from "date-fns";
import { ArrowUpRight, Check, Plus } from "lucide-react";

import { Calendar } from "@/components/ui/calendar";
import { Button } from "@/components/ui/button";
import { PwaInstallButton } from "@/components/pwa-install-button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetTitle,
} from "@/components/ui/sheet";
import { Separator } from "@/components/ui/separator";
import {
  ALL_PRIORITY_IDS,
  PRIORITIES,
  PRIORITY_MAP,
  formatDateKey,
  formatTime,
  getUpcomingEvents,
  parseDateKey,
  type CalendarEvent,
  type PriorityId,
} from "@/lib/calendar";
import { brandCalendarClassNames } from "@/lib/calendar-styles";
import { cn } from "@/lib/utils";

interface SidebarContentProps {
  selectedDate: Date;
  currentMonth: Date;
  events: CalendarEvent[];
  activePriorities: PriorityId[];
  onSelectDate: (date: Date) => void;
  onMonthChange: (date: Date) => void;
  onTogglePriority: (priority: PriorityId) => void;
  onResetPriorities: () => void;
  onAddEvent: () => void;
  onOpenEvent: (event: CalendarEvent) => void;
  onViewAgenda: () => void;
  onNavigate?: () => void;
}

interface AppSidebarProps extends Omit<SidebarContentProps, "onNavigate"> {}

interface SidebarSheetProps extends SidebarContentProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

function greeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 18) return "Good afternoon";
  return "Good evening";
}

function SidebarContent({
  selectedDate,
  currentMonth,
  events,
  activePriorities,
  onSelectDate,
  onMonthChange,
  onTogglePriority,
  onResetPriorities,
  onAddEvent,
  onOpenEvent,
  onViewAgenda,
  onNavigate,
}: SidebarContentProps) {
  const today = new Date();
  const todayKey = formatDateKey(today);

  const todayEvents = events.filter((event) => event.date === todayKey);
  const upcoming = getUpcomingEvents(events, 4);
  const allPrioritiesActive =
    activePriorities.length === ALL_PRIORITY_IDS.length;

  const eventDates = useMemo(
    () => events.map((event) => parseDateKey(event.date)),
    [events],
  );

  const priorityCounts = useMemo(() => {
    const counts = new Map<PriorityId, number>();
    for (const priority of PRIORITIES) counts.set(priority.id, 0);
    for (const event of events) {
      counts.set(event.priority, (counts.get(event.priority) ?? 0) + 1);
    }
    return counts;
  }, [events]);

  const monthEventCount = useMemo(() => {
    const start = startOfMonth(currentMonth);
    const end = endOfMonth(currentMonth);
    return events.filter((event) => {
      const date = parseDateKey(event.date);
      return date >= start && date <= end;
    }).length;
  }, [events, currentMonth]);

  return (
    <div className="flex h-full min-h-0 flex-col overflow-x-hidden overflow-y-auto">
      <div className="p-4 pb-3">
        <p className="text-[11px] font-medium tracking-[0.08em] text-muted-foreground uppercase">
          {format(today, "EEEE, MMMM d")}
        </p>
        <h2 className="mt-1 font-heading text-[20px] font-semibold tracking-[-0.025em]">
          {greeting()}
        </h2>
        <p className="mt-1 text-[12.5px] leading-relaxed text-muted-foreground">
          {todayEvents.length === 0
            ? "A clear day. Make it count."
            : `${todayEvents.length} ${todayEvents.length === 1 ? "event" : "events"} on your plate today.`}
        </p>
        <Button
          onClick={() => {
            onAddEvent();
            onNavigate?.();
          }}
          className="mt-3.5 h-9 w-full justify-start rounded-lg shadow-sm"
        >
          <Plus className="size-4" />
          New event
          <kbd className="ml-auto rounded border border-primary-foreground/20 bg-primary-foreground/10 px-1.5 py-0.5 text-[10px] font-medium text-primary-foreground/70">
            N
          </kbd>
        </Button>
      </div>

      <div className="px-3 pb-3">
        <Calendar
          mode="single"
          selected={selectedDate}
          month={currentMonth}
          onMonthChange={onMonthChange}
          onSelect={(date) => {
            if (!date) return;
            onSelectDate(startOfDay(date));
            onNavigate?.();
          }}
          showOutsideDays={false}
          modifiers={{ hasEvents: eventDates }}
          modifiersClassNames={{
            hasEvents:
              "relative after:absolute after:bottom-0.5 after:left-1/2 after:size-1 after:-translate-x-1/2 after:rounded-full after:bg-brand",
          }}
          classNames={brandCalendarClassNames}
          className="w-full rounded-xl border bg-card p-1.5 shadow-[0_1px_2px_rgba(0,0,0,0.03)] [--cell-size:1.85rem]"
        />
      </div>

      <Separator />

      <div className="px-3 py-3.5">
        <div className="flex items-center justify-between px-1.5 pb-1.5">
          <h3 className="text-[11px] font-semibold tracking-[0.08em] text-muted-foreground uppercase">
            Priorities
          </h3>
          {!allPrioritiesActive ? (
            <button
              type="button"
              onClick={onResetPriorities}
              className="text-[11px] font-medium text-muted-foreground transition-colors hover:text-foreground"
            >
              Show all
            </button>
          ) : (
            <span className="text-[10px] tabular-nums text-muted-foreground">
              {monthEventCount} this month
            </span>
          )}
        </div>

        <div className="space-y-0.5">
          {PRIORITIES.map((priority) => {
            const active = activePriorities.includes(priority.id);
            const PriorityIcon = priority.icon;
            return (
              <button
                key={priority.id}
                type="button"
                onClick={() => onTogglePriority(priority.id)}
                className={cn(
                  "group flex w-full items-center gap-2.5 rounded-lg px-2 py-1.5 text-left transition-colors hover:bg-sidebar-accent",
                  !active && "opacity-45",
                )}
                aria-pressed={active}
              >
                <span
                  className={cn(
                    "flex size-5 items-center justify-center rounded-md",
                    priority.iconWrap,
                  )}
                >
                  <PriorityIcon className="size-3" strokeWidth={2.2} />
                </span>
                <span className="flex-1 text-[12.5px] font-medium">
                  {priority.label}
                </span>
                <span className="text-[11px] tabular-nums text-muted-foreground">
                  {priorityCounts.get(priority.id) ?? 0}
                </span>
                <span
                  className={cn(
                    "flex size-4 items-center justify-center rounded-full border transition-colors",
                    active
                      ? "border-foreground/15 bg-foreground/5 text-foreground"
                      : "border-transparent text-transparent",
                  )}
                >
                  <Check className="size-2.5" strokeWidth={2.5} />
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <Separator />

      <div className="flex-1 px-3 py-3.5">
        <div className="flex items-center justify-between px-1.5 pb-2">
          <h3 className="text-[11px] font-semibold tracking-[0.08em] text-muted-foreground uppercase">
            Upcoming
          </h3>
          <button
            type="button"
            onClick={() => {
              onViewAgenda();
              onNavigate?.();
            }}
            className="flex items-center gap-0.5 text-[11px] font-medium text-muted-foreground transition-colors hover:text-foreground"
          >
            Agenda
            <ArrowUpRight className="size-3" />
          </button>
        </div>

        {upcoming.length === 0 ? (
          <div className="rounded-xl border border-dashed p-4 text-center">
            <p className="text-[12px] font-medium">Nothing coming up</p>
            <p className="mt-1 text-[11px] leading-relaxed text-muted-foreground">
              Your calendar has room for something new.
            </p>
          </div>
        ) : (
          <div className="space-y-0.5">
            {upcoming.map((event) => {
              const priority = PRIORITY_MAP[event.priority];
              const date = parseDateKey(event.date);
              const isToday = event.date === todayKey;
              return (
                <button
                  key={event.id}
                  type="button"
                  onClick={() => {
                    onOpenEvent(event);
                    onNavigate?.();
                  }}
                  className="group flex w-full items-start gap-2 rounded-lg px-1.5 py-2 text-left transition-colors hover:bg-sidebar-accent"
                >
                  <span className="flex w-8 shrink-0 flex-col items-center pt-0.5">
                    <span className="text-[9px] font-medium tracking-wide text-muted-foreground uppercase">
                      {format(date, "MMM")}
                    </span>
                    <span className="text-[15px] leading-tight font-semibold tabular-nums">
                      {format(date, "d")}
                    </span>
                  </span>
                  <span className="min-w-0 flex-1 border-l border-border/80 pl-2.5">
                    <span className="flex items-center gap-1.5">
                      <span
                        className={cn(
                          "size-1.5 shrink-0 rounded-full",
                          priority.dot,
                        )}
                      />
                      <span className="truncate text-[12px] font-medium">
                        {event.title}
                      </span>
                    </span>
                    <span className="mt-0.5 block truncate text-[10.5px] text-muted-foreground">
                      {isToday ? "Today" : format(date, "EEE")} ·{" "}
                      {event.allDay ? "All day" : formatTime(event.startTime)}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      <div className="mt-auto border-t px-5 py-4">
        <PwaInstallButton />
        <p className="flex items-center gap-2 text-[10.5px] text-muted-foreground">
          <span className="size-1.5 rounded-full bg-brand" />
          Make room for what matters.
        </p>
      </div>
    </div>
  );
}

export function AppSidebar(props: AppSidebarProps) {
  return (
    <aside className="sticky top-16 hidden h-[calc(100dvh-4rem)] w-[268px] shrink-0 border-r bg-sidebar/65 min-[900px]:block">
      <SidebarContent {...props} />
    </aside>
  );
}

export function SidebarSheet({
  open,
  onOpenChange,
  ...props
}: SidebarSheetProps) {
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="left"
        className="w-[312px] max-w-[88vw] gap-0 border-r p-0"
      >
        <SheetTitle className="sr-only">Calendar navigation</SheetTitle>
        <SheetDescription className="sr-only">
          Browse dates, filter by priority, and see upcoming events.
        </SheetDescription>
        <SidebarContent {...props} onNavigate={() => onOpenChange(false)} />
      </SheetContent>
    </Sheet>
  );
}
