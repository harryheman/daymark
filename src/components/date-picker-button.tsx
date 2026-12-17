import { useState, type ReactNode } from "react";
import { format } from "date-fns";
import { CalendarDays } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import { brandCalendarClassNames } from "@/lib/calendar-styles";

interface DatePickerButtonProps {
  value: Date;
  onChange: (date: Date) => void;
  children?: ReactNode;
  className?: string;
  align?: "start" | "center" | "end";
  ariaLabel?: string;
}

export function DatePickerButton({
  value,
  onChange,
  children,
  className,
  align = "start",
  ariaLabel,
}: DatePickerButtonProps) {
  const [open, setOpen] = useState(false);

  return (
    <Popover open={open} onOpenChange={(nextOpen) => setOpen(nextOpen)}>
      <PopoverTrigger
        render={
          <Button
            type="button"
            variant="outline"
            aria-label={ariaLabel}
            className={cn("justify-start font-normal", className)}
          />
        }
      >
        {children ?? (
          <>
            <CalendarDays className="text-muted-foreground" />
            {format(value, "EEE, MMM d")}
          </>
        )}
      </PopoverTrigger>
      <PopoverContent align={align} className="w-auto p-1">
        <Calendar
          mode="single"
          selected={value}
          defaultMonth={value}
          onSelect={(date) => {
            if (!date) return;
            onChange(date);
            setOpen(false);
          }}
          classNames={brandCalendarClassNames}
          autoFocus
        />
      </PopoverContent>
    </Popover>
  );
}
