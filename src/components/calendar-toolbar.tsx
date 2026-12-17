import {
  CalendarDays,
  CalendarRange,
  ChevronLeft,
  ChevronRight,
  LayoutGrid,
  List,
  X,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { DatePickerButton } from "@/components/date-picker-button";
import type { ViewMode } from "@/lib/calendar";
import { cn } from "@/lib/utils";

interface CalendarToolbarProps {
  title: string;
  subtitle: string;
  view: ViewMode;
  isSearching: boolean;
  onViewChange: (view: ViewMode) => void;
  onPrev: () => void;
  onNext: () => void;
  onToday: () => void;
  onJumpDate: (date: Date) => void;
  onClearSearch: () => void;
  jumpDate: Date;
}

const VIEWS: {
  id: ViewMode;
  label: string;
  icon: typeof LayoutGrid;
}[] = [
  { id: "month", label: "Month", icon: LayoutGrid },
  { id: "week", label: "Week", icon: CalendarRange },
  { id: "agenda", label: "Agenda", icon: List },
];

export function CalendarToolbar({
  title,
  subtitle,
  view,
  isSearching,
  onViewChange,
  onPrev,
  onNext,
  onToday,
  onJumpDate,
  onClearSearch,
  jumpDate,
}: CalendarToolbarProps) {
  return (
    <div className="flex flex-col gap-3 pb-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        <div className="flex items-center gap-2.5">
          <h1 className="truncate font-heading text-[24px] leading-none font-semibold tracking-[-0.035em] sm:text-[28px]">
            {title}
          </h1>
          {isSearching && (
            <span className="rounded-full border bg-card px-2 py-0.5 text-[10px] font-medium text-muted-foreground">
              Search
            </span>
          )}
        </div>
        <p className="mt-1.5 truncate text-[11.5px] text-muted-foreground">
          {subtitle}
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {isSearching ? (
          <Button
            variant="outline"
            size="sm"
            onClick={onClearSearch}
            className="h-8 gap-1.5 bg-card"
          >
            <X className="size-3.5" />
            Clear search
          </Button>
        ) : (
          <>
            <div className="flex items-center rounded-lg border bg-card p-0.5 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
              <Button
                variant="ghost"
                size="icon-sm"
                onClick={onPrev}
                aria-label="Previous"
              >
                <ChevronLeft />
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={onToday}
                className="h-7 px-2.5 text-[11.5px]"
              >
                Today
              </Button>
              <Button
                variant="ghost"
                size="icon-sm"
                onClick={onNext}
                aria-label="Next"
              >
                <ChevronRight />
              </Button>
            </div>

            <DatePickerButton
              value={jumpDate}
              onChange={onJumpDate}
              className="size-8 bg-card p-0 justify-center"
              ariaLabel="Jump to date"
            >
              <CalendarDays className="size-3.5" />
            </DatePickerButton>

            <div className="flex items-center rounded-lg bg-muted p-0.5">
              {VIEWS.map((item) => {
                const Icon = item.icon;
                const active = view === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onViewChange(item.id)}
                    aria-pressed={active}
                    className={cn(
                      "flex h-7 items-center gap-1.5 rounded-md px-2 text-[11px] font-medium transition-all sm:px-2.5",
                      active
                        ? "bg-card text-foreground shadow-sm"
                        : "text-muted-foreground hover:text-foreground",
                    )}
                  >
                    <Icon className="size-3.5" />
                    {item.label}
                  </button>
                );
              })}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
