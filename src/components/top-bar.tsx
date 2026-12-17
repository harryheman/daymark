import { useState, type RefObject } from "react";
import { CalendarDays, Menu, Moon, Plus, Search, Sun, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

interface TopBarProps {
  query: string;
  onQueryChange: (query: string) => void;
  onNewEvent: () => void;
  onHome: () => void;
  theme: "light" | "dark";
  onToggleTheme: () => void;
  searchInputRef: RefObject<HTMLInputElement | null>;
  onOpenSidebar: () => void;
}

interface SearchFieldProps {
  query: string;
  onQueryChange: (query: string) => void;
  inputRef?: RefObject<HTMLInputElement | null>;
  autoFocus?: boolean;
}

function SearchField({
  query,
  onQueryChange,
  inputRef,
  autoFocus,
}: SearchFieldProps) {
  return (
    <div className="relative w-full">
      <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
      <Input
        ref={inputRef}
        autoFocus={autoFocus}
        value={query}
        onChange={(event) => onQueryChange(event.target.value)}
        placeholder="Search events…"
        aria-label="Search events"
        className="h-9 rounded-full border-border/70 bg-card pr-16 pl-9 shadow-[0_1px_0_rgba(0,0,0,0.02)] focus-visible:border-ring focus-visible:ring-2"
      />
      {query ? (
        <Button
          type="button"
          variant="ghost"
          size="icon-xs"
          onClick={() => onQueryChange("")}
          aria-label="Clear search"
          className="absolute top-1/2 right-1.5 -translate-y-1/2 text-muted-foreground"
        >
          <X />
        </Button>
      ) : (
        <kbd className="pointer-events-none absolute top-1/2 right-2.5 hidden -translate-y-1/2 rounded border bg-muted/70 px-1.5 py-0.5 font-sans text-[10px] font-medium text-muted-foreground sm:block">
          Ctrl K
        </kbd>
      )}
    </div>
  );
}

export function TopBar({
  query,
  onQueryChange,
  onNewEvent,
  onHome,
  theme,
  onToggleTheme,
  searchInputRef,
  onOpenSidebar,
}: TopBarProps) {
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);

  return (
    <div className="sticky top-0 z-40 border-b bg-background/88 backdrop-blur-xl supports-backdrop-filter:bg-background/75">
      <header className="flex h-16 items-center gap-2 px-3 sm:px-4 lg:px-5">
        <Button
          variant="ghost"
          size="icon"
          className="min-[900px]:hidden"
          onClick={onOpenSidebar}
          aria-label="Open menu"
        >
          <Menu />
        </Button>

        <button
          type="button"
          onClick={onHome}
          className="flex shrink-0 items-center gap-2.5 rounded-xl text-left outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
          aria-label="Daymark - go to today"
        >
          <span className="relative flex size-9 items-center justify-center rounded-[11px] bg-primary text-primary-foreground shadow-sm">
            <CalendarDays className="size-[18px]" strokeWidth={1.9} />
            <span className="absolute -top-0.5 -right-0.5 size-2.5 rounded-full bg-brand ring-2 ring-background" />
          </span>
          <span className="hidden leading-none sm:block">
            <span className="block font-heading text-[15px] font-semibold tracking-[-0.02em]">
              Daymark
            </span>
            <span className="mt-1 block text-[9px] font-medium tracking-[0.16em] text-muted-foreground uppercase">
              Personal calendar
            </span>
          </span>
        </button>

        <div className="mx-auto hidden w-full max-w-[420px] md:block">
          <SearchField
            query={query}
            onQueryChange={onQueryChange}
            inputRef={searchInputRef}
          />
        </div>

        <div className="ml-auto flex shrink-0 items-center gap-1.5 md:ml-0">
          <Button
            variant="ghost"
            size="icon"
            className="md:hidden"
            onClick={() => setMobileSearchOpen((open) => !open)}
            aria-label="Search"
          >
            <Search />
          </Button>

          <Tooltip>
            <TooltipTrigger
              render={
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={onToggleTheme}
                  aria-label="Toggle theme"
                />
              }
            >
              {theme === "dark" ? <Sun /> : <Moon />}
            </TooltipTrigger>
            <TooltipContent>
              {theme === "dark" ? "Light mode" : "Dark mode"}
            </TooltipContent>
          </Tooltip>

          <Button
            onClick={onNewEvent}
            className="ml-0.5 hidden h-9 gap-1.5 rounded-full px-3.5 shadow-sm sm:inline-flex"
          >
            <Plus className="size-4" />
            New event
            <kbd className="ml-1 hidden rounded border border-primary-foreground/20 bg-primary-foreground/10 px-1.5 py-0.5 text-[10px] font-medium text-primary-foreground/70 lg:inline">
              N
            </kbd>
          </Button>
          <Button
            onClick={onNewEvent}
            size="icon"
            className="ml-0.5 sm:hidden"
            aria-label="New event"
          >
            <Plus />
          </Button>
        </div>
      </header>

      {mobileSearchOpen && (
        <div className="border-t px-3 py-2.5 md:hidden">
          <div className="flex items-center gap-2">
            <SearchField
              query={query}
              onQueryChange={onQueryChange}
              autoFocus
            />
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setMobileSearchOpen(false)}
              aria-label="Close search"
            >
              <X />
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
