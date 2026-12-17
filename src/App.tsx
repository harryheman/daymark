import { useEffect, useMemo, useRef, useState } from "react";
import {
  addMonths,
  addWeeks,
  endOfMonth,
  endOfWeek,
  format,
  isSameMonth,
  startOfDay,
  startOfMonth,
  startOfWeek,
} from "date-fns";
import { Trash2 } from "lucide-react";
import { toast } from "sonner";

import { AgendaView } from "@/components/agenda-view";
import { AppSidebar, SidebarSheet } from "@/components/app-sidebar";
import { CalendarToolbar } from "@/components/calendar-toolbar";
import { DayPanel } from "@/components/day-panel";
import { EventDetailsSheet } from "@/components/event-details-sheet";
import { EventDialog } from "@/components/event-dialog";
import { MonthView } from "@/components/month-view";
import { TopBar } from "@/components/top-bar";
import { WeekView } from "@/components/week-view";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogMedia,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import {
  ALL_PRIORITY_IDS,
  PRIORITY_MAP,
  createEventId,
  formatDateKey,
  loadEvents,
  parseDateKey,
  saveEvents,
  type CalendarEvent,
  type EventInput,
  type PriorityId,
  type ViewMode,
} from "@/lib/calendar";

function getInitialTheme(): "light" | "dark" {
  try {
    const stored = window.localStorage.getItem("daymark.theme");
    if (stored === "light" || stored === "dark") return stored;
  } catch {
    // Ignore unavailable storage.
  }
  return window.matchMedia("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light";
}

function getInitialView(): ViewMode {
  try {
    const stored = window.localStorage.getItem("daymark.view");
    if (stored === "month" || stored === "week" || stored === "agenda") {
      return stored;
    }
  } catch {
    // Ignore unavailable storage.
  }
  return "month";
}

function App() {
  const [events, setEvents] = useState<CalendarEvent[]>(loadEvents);
  const [view, setView] = useState<ViewMode>(getInitialView);
  const [currentDate, setCurrentDate] = useState(() => new Date());
  const [selectedDate, setSelectedDate] = useState(() =>
    startOfDay(new Date()),
  );
  const [query, setQuery] = useState("");
  const [activePriorities, setActivePriorities] =
    useState<PriorityId[]>(ALL_PRIORITY_IDS);
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState<CalendarEvent | null>(null);
  const [editorDate, setEditorDate] = useState(() => new Date());
  const [editorStartTime, setEditorStartTime] = useState<string | undefined>();
  const [detailEventId, setDetailEventId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<CalendarEvent | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [theme, setTheme] = useState<"light" | "dark">(getInitialTheme);
  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    saveEvents(events);
  }, [events]);

  useEffect(() => {
    try {
      window.localStorage.setItem("daymark.theme", theme);
      window.localStorage.setItem("daymark.view", view);
    } catch {
      // Ignore unavailable storage.
    }
    document.documentElement.classList.toggle("dark", theme === "dark");
    document.documentElement.style.colorScheme = theme;
  }, [theme, view]);

  const visibleEvents = useMemo(
    () => events.filter((event) => activePriorities.includes(event.priority)),
    [events, activePriorities],
  );

  const normalizedQuery = query.trim().toLowerCase();

  const searchResults = useMemo(() => {
    if (!normalizedQuery) return [];
    return visibleEvents.filter((event) => {
      const haystack = [
        event.title,
        event.location,
        event.notes,
        PRIORITY_MAP[event.priority].label,
        "priority",
        format(parseDateKey(event.date), "MMMM d yyyy"),
      ]
        .join(" ")
        .toLowerCase();
      return haystack.includes(normalizedQuery);
    });
  }, [visibleEvents, normalizedQuery]);

  const monthEvents = useMemo(() => {
    const start = startOfMonth(currentDate);
    const end = endOfMonth(currentDate);
    return visibleEvents.filter((event) => {
      const date = parseDateKey(event.date);
      return date >= start && date <= end;
    });
  }, [visibleEvents, currentDate]);

  const weekStart = startOfWeek(currentDate, { weekStartsOn: 1 });
  const weekEnd = endOfWeek(currentDate, { weekStartsOn: 1 });
  const weekEvents = visibleEvents.filter((event) => {
    const date = parseDateKey(event.date);
    return date >= weekStart && date <= weekEnd;
  });

  const selectedDayEvents = visibleEvents.filter(
    (event) => event.date === formatDateKey(selectedDate),
  );
  const detailEvent =
    events.find((event) => event.id === detailEventId) ?? null;
  const isSearching = normalizedQuery.length > 0;

  const toolbar = useMemo(() => {
    if (isSearching) {
      return {
        title: "Search results",
        subtitle: `${searchResults.length} ${
          searchResults.length === 1 ? "event" : "events"
        } matching “${query.trim()}”`,
      };
    }

    const filteredSuffix =
      activePriorities.length < ALL_PRIORITY_IDS.length
        ? ` · ${activePriorities.length} of ${ALL_PRIORITY_IDS.length} priorities`
        : "";

    if (view === "week") {
      const title = `${format(weekStart, "MMM d")} – ${format(weekEnd, "d")}`;
      const monthLabel = isSameMonth(weekStart, weekEnd)
        ? format(weekStart, "MMMM yyyy")
        : `${format(weekStart, "MMM")} – ${format(weekEnd, "MMM yyyy")}`;
      const activeDays = new Set(weekEvents.map((event) => event.date)).size;
      return {
        title,
        subtitle:
          weekEvents.length === 0
            ? `${monthLabel} · no plans this week${filteredSuffix}`
            : `${monthLabel} · ${weekEvents.length} ${
                weekEvents.length === 1 ? "event" : "events"
              } across ${activeDays} ${activeDays === 1 ? "day" : "days"}${filteredSuffix}`,
      };
    }

    const activeDays = new Set(monthEvents.map((event) => event.date)).size;
    return {
      title: format(currentDate, "MMMM yyyy"),
      subtitle:
        monthEvents.length === 0
          ? `No plans this month${filteredSuffix}`
          : `${monthEvents.length} ${
              monthEvents.length === 1 ? "event" : "events"
            } across ${activeDays} ${
              activeDays === 1 ? "day" : "days"
            }${filteredSuffix}`,
    };
  }, [
    activePriorities.length,
    currentDate,
    isSearching,
    monthEvents,
    query,
    searchResults.length,
    view,
    weekEnd,
    weekEvents,
    weekStart,
  ]);

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      const target = event.target as HTMLElement | null;
      const isTyping = Boolean(
        target?.closest(
          'input, textarea, select, [contenteditable="true"], [role="textbox"]',
        ),
      );

      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        searchInputRef.current?.focus();
        return;
      }

      if (isTyping || event.metaKey || event.ctrlKey || event.altKey) return;
      if (editorOpen || detailEventId || deleteTarget) return;

      const key = event.key.toLowerCase();
      if (key === "n") {
        event.preventDefault();
        setEditingEvent(null);
        setEditorDate(selectedDate);
        setEditorStartTime(undefined);
        setEditorOpen(true);
      } else if (key === "t") {
        event.preventDefault();
        const now = new Date();
        setCurrentDate(now);
        setSelectedDate(startOfDay(now));
      } else if (key === "m") {
        setView("month");
      } else if (key === "w") {
        setView("week");
      } else if (key === "a") {
        setView("agenda");
      } else if (key === "/") {
        event.preventDefault();
        searchInputRef.current?.focus();
      } else if (key === "escape" && query) {
        setQuery("");
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [deleteTarget, detailEventId, editorOpen, query, selectedDate]);

  function goToday() {
    const now = new Date();
    setCurrentDate(now);
    setSelectedDate(startOfDay(now));
  }

  function handleHome() {
    goToday();
    setView("month");
    setQuery("");
  }

  function navigate(direction: -1 | 1) {
    if (view === "week") {
      setCurrentDate(addWeeks(currentDate, direction));
      setSelectedDate(addWeeks(selectedDate, direction));
      return;
    }
    const next = addMonths(currentDate, direction);
    setCurrentDate(next);
    setSelectedDate(startOfMonth(next));
  }

  function handleJumpDate(date: Date) {
    setCurrentDate(date);
    setSelectedDate(startOfDay(date));
  }

  function handleSelectDate(date: Date) {
    setCurrentDate(date);
    setSelectedDate(startOfDay(date));
  }

  function togglePriority(priority: PriorityId) {
    setActivePriorities((current) =>
      current.includes(priority)
        ? current.filter((item) => item !== priority)
        : [...current, priority],
    );
  }

  function openCreate(date = selectedDate, startTime?: string) {
    setEditingEvent(null);
    setEditorDate(date);
    setEditorStartTime(startTime);
    setEditorOpen(true);
  }

  function openEdit(event: CalendarEvent) {
    setDetailEventId(null);
    setEditingEvent(event);
    setEditorDate(parseDateKey(event.date));
    setEditorStartTime(event.startTime);
    setEditorOpen(true);
  }

  function handleSave(input: EventInput, eventId?: string) {
    const date = parseDateKey(input.date);

    if (eventId) {
      setEvents((current) =>
        current.map((event) =>
          event.id === eventId ? { ...event, ...input } : event,
        ),
      );
      toast.success("Event updated", {
        description: `${input.title} · ${format(date, "MMM d")}`,
      });
    } else {
      const newEvent: CalendarEvent = {
        ...input,
        id: createEventId(),
        createdAt: new Date().toISOString(),
      };
      setEvents((current) => [...current, newEvent]);
      toast.success("Event created", {
        description: `${input.title} · ${format(date, "MMM d")}`,
      });
    }

    setEditorOpen(false);
    setEditingEvent(null);
    setEditorStartTime(undefined);
    setSelectedDate(date);
    setCurrentDate(date);
  }

  function requestDelete(event: CalendarEvent) {
    setDetailEventId(null);
    setDeleteTarget(event);
  }

  function confirmDelete() {
    if (!deleteTarget) return;
    const deleted = deleteTarget;
    setEvents((current) => current.filter((event) => event.id !== deleted.id));
    setDeleteTarget(null);
    toast.success("Event deleted", {
      description: deleted.title,
      action: {
        label: "Undo",
        onClick: () => {
          setEvents((current) =>
            current.some((event) => event.id === deleted.id)
              ? current
              : [...current, deleted],
          );
          setSelectedDate(parseDateKey(deleted.date));
          setCurrentDate(parseDateKey(deleted.date));
        },
      },
    });
  }

  function toggleTheme() {
    setTheme((current) => (current === "dark" ? "light" : "dark"));
  }

  return (
    <TooltipProvider delay={350}>
      <div className="flex min-h-dvh flex-col min-[900px]:h-dvh min-[900px]:overflow-hidden">
        <TopBar
          query={query}
          onQueryChange={setQuery}
          onNewEvent={() => openCreate(selectedDate)}
          onHome={handleHome}
          theme={theme}
          onToggleTheme={toggleTheme}
          searchInputRef={searchInputRef}
          onOpenSidebar={() => setSidebarOpen(true)}
        />

        <div className="flex min-h-0 flex-1">
          <AppSidebar
            selectedDate={selectedDate}
            currentMonth={currentDate}
            events={events}
            activePriorities={activePriorities}
            onSelectDate={handleSelectDate}
            onMonthChange={setCurrentDate}
            onTogglePriority={togglePriority}
            onResetPriorities={() => setActivePriorities([...ALL_PRIORITY_IDS])}
            onAddEvent={() => openCreate(selectedDate)}
            onOpenEvent={(event) => setDetailEventId(event.id)}
            onViewAgenda={() => setView("agenda")}
          />

          <main className="min-w-0 flex-1 min-[900px]:flex min-[900px]:flex-col min-[900px]:overflow-y-auto">
            <div className="mx-auto flex w-full max-w-[1720px] min-[900px]:min-h-0 min-[900px]:flex-1">
              <section className="min-w-0 flex-1 px-3 py-4 sm:px-5 sm:py-5 min-[900px]:flex min-[900px]:min-h-0 min-[900px]:flex-col">
                <CalendarToolbar
                  title={toolbar.title}
                  subtitle={toolbar.subtitle}
                  view={view}
                  isSearching={isSearching}
                  onViewChange={setView}
                  onPrev={() => navigate(-1)}
                  onNext={() => navigate(1)}
                  onToday={goToday}
                  onJumpDate={handleJumpDate}
                  onClearSearch={() => setQuery("")}
                  jumpDate={selectedDate}
                />

                {isSearching ? (
                  <AgendaView
                    events={searchResults}
                    query={query}
                    emptyTitle="No matches found"
                    emptyDescription="Try a different name, place, or priority. Search looks through titles, notes, locations, and priority levels."
                    onOpenEvent={(event) => setDetailEventId(event.id)}
                    onAddEvent={() => openCreate(selectedDate)}
                    showAddButton={false}
                    className="min-[900px]:min-h-0 min-[900px]:flex-1 min-[900px]:overflow-y-auto"
                  />
                ) : view === "month" ? (
                  <MonthView
                    currentDate={currentDate}
                    selectedDate={selectedDate}
                    events={visibleEvents}
                    onSelectDate={handleSelectDate}
                    onOpenEvent={(event) => setDetailEventId(event.id)}
                    onAddEvent={(date) => openCreate(date)}
                  />
                ) : view === "week" ? (
                  <WeekView
                    currentDate={currentDate}
                    events={visibleEvents}
                    onOpenEvent={(event) => setDetailEventId(event.id)}
                    onAddEvent={(date, startTime) =>
                      openCreate(date, startTime)
                    }
                  />
                ) : (
                  <AgendaView
                    events={monthEvents}
                    emptyTitle={`No plans in ${format(currentDate, "MMMM")}`}
                    emptyDescription="This month is wide open. Add an event and give the days a little shape."
                    onOpenEvent={(event) => setDetailEventId(event.id)}
                    onAddEvent={() => openCreate(selectedDate)}
                    className="min-[900px]:min-h-0 min-[900px]:flex-1 min-[900px]:overflow-y-auto"
                  />
                )}

                {!isSearching && view === "month" && (
                  <div className="mt-4 min-[900px]:hidden">
                    <DayPanel
                      compact
                      selectedDate={selectedDate}
                      events={selectedDayEvents}
                      onChangeDate={handleSelectDate}
                      onOpenEvent={(event) => setDetailEventId(event.id)}
                      onAddEvent={(date) => openCreate(date)}
                    />
                  </div>
                )}
              </section>

              <aside className="sticky top-16 hidden h-[calc(100dvh-4rem)] w-[304px] shrink-0 border-l bg-card/20 xl:flex">
                <DayPanel
                  selectedDate={selectedDate}
                  events={selectedDayEvents}
                  onChangeDate={handleSelectDate}
                  onOpenEvent={(event) => setDetailEventId(event.id)}
                  onAddEvent={(date) => openCreate(date)}
                />
              </aside>
            </div>
          </main>
        </div>
      </div>

      <SidebarSheet
        open={sidebarOpen}
        onOpenChange={setSidebarOpen}
        selectedDate={selectedDate}
        currentMonth={currentDate}
        events={events}
        activePriorities={activePriorities}
        onSelectDate={handleSelectDate}
        onMonthChange={setCurrentDate}
        onTogglePriority={togglePriority}
        onResetPriorities={() => setActivePriorities([...ALL_PRIORITY_IDS])}
        onAddEvent={() => openCreate(selectedDate)}
        onOpenEvent={(event) => setDetailEventId(event.id)}
        onViewAgenda={() => setView("agenda")}
      />

      <EventDialog
        open={editorOpen}
        onOpenChange={(open) => {
          setEditorOpen(open);
          if (!open) setEditingEvent(null);
        }}
        event={editingEvent}
        initialDate={editorDate}
        initialStartTime={editorStartTime}
        onSave={handleSave}
      />

      <EventDetailsSheet
        event={detailEvent}
        onOpenChange={(open) => {
          if (!open) setDetailEventId(null);
        }}
        onEdit={openEdit}
        onDelete={requestDelete}
      />

      <AlertDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogMedia className="bg-destructive/10 text-destructive">
              <Trash2 className="size-5" />
            </AlertDialogMedia>
            <AlertDialogTitle>Delete this event?</AlertDialogTitle>
            <AlertDialogDescription>
              “{deleteTarget?.title}” will be removed from your calendar. You
              can undo this right after.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Keep event</AlertDialogCancel>
            <AlertDialogAction variant="destructive" onClick={confirmDelete}>
              Delete event
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <Toaster theme={theme} position="bottom-right" closeButton />
    </TooltipProvider>
  );
}

export default App;
