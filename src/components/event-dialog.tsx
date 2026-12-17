import { useState, type FormEvent } from "react";
import { format } from "date-fns";
import { CalendarPlus, Clock, MapPin, Pencil } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { DatePickerButton } from "@/components/date-picker-button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import {
  PRIORITIES,
  PRIORITY_MAP,
  formatDateKey,
  minutesToTime,
  parseDateKey,
  timeToMinutes,
  type CalendarEvent,
  type EventInput,
  type PriorityId,
} from "@/lib/calendar";
import { cn } from "@/lib/utils";

interface EventDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  event: CalendarEvent | null;
  initialDate: Date;
  initialStartTime?: string;
  onSave: (input: EventInput, eventId?: string) => void;
}

interface EventFormProps {
  event: CalendarEvent | null;
  initialDate: Date;
  initialStartTime?: string;
  onCancel: () => void;
  onSave: (input: EventInput, eventId?: string) => void;
}

const priorityItems = PRIORITIES.map((priority) => ({
  value: priority.id,
  label: priority.label,
}));

function defaultStartTime(): string {
  const now = new Date();
  const minutes = now.getHours() * 60 + now.getMinutes();
  const rounded = Math.ceil((minutes + 15) / 30) * 30;
  if (rounded >= 22 * 60) return "09:00";
  return minutesToTime(rounded);
}

function addOneHour(time: string): string {
  return minutesToTime(Math.min(timeToMinutes(time) + 60, 23 * 60 + 59));
}

function EventForm({
  event,
  initialDate,
  initialStartTime,
  onCancel,
  onSave,
}: EventFormProps) {
  const start = event?.startTime ?? initialStartTime ?? defaultStartTime();
  const [title, setTitle] = useState(event?.title ?? "");
  const [date, setDate] = useState(
    event ? parseDateKey(event.date) : initialDate,
  );
  const [startTime, setStartTime] = useState(start);
  const [endTime, setEndTime] = useState(event?.endTime ?? addOneHour(start));
  const [allDay, setAllDay] = useState(event?.allDay ?? false);
  const [priority, setPriority] = useState<PriorityId>(
    event?.priority ?? "medium",
  );
  const [location, setLocation] = useState(event?.location ?? "");
  const [notes, setNotes] = useState(event?.notes ?? "");
  const [error, setError] = useState<string | null>(null);

  const isEditing = Boolean(event);

  function handleSubmit(submitEvent: FormEvent<HTMLFormElement>) {
    submitEvent.preventDefault();
    if (!title.trim()) {
      setError("Give your event a title.");
      return;
    }
    if (!allDay && timeToMinutes(endTime) <= timeToMinutes(startTime)) {
      setError("The end time needs to be after the start time.");
      return;
    }

    onSave(
      {
        title: title.trim(),
        date: formatDateKey(date),
        startTime: allDay ? "00:00" : startTime,
        endTime: allDay ? "23:59" : endTime,
        allDay,
        priority,
        location: location.trim(),
        notes: notes.trim(),
      },
      event?.id,
    );
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col">
      <div className="flex items-start gap-3 border-b p-5 pr-12">
        <div
          className={cn(
            "flex size-10 shrink-0 items-center justify-center rounded-xl",
            PRIORITY_MAP[priority].iconWrap,
          )}
        >
          {isEditing ? (
            <Pencil className="size-[18px]" strokeWidth={1.8} />
          ) : (
            <CalendarPlus className="size-[18px]" strokeWidth={1.8} />
          )}
        </div>
        <div className="min-w-0 flex-1">
          <DialogTitle className="text-[17px] font-semibold tracking-[-0.02em]">
            {isEditing ? "Edit" : "New"}
          </DialogTitle>
          <DialogDescription className="mt-1 text-[12px] leading-relaxed">
            {isEditing
              ? "Update the details. Changes save instantly to your calendar."
              : "Block out some time. You can always change the details later."}
          </DialogDescription>
        </div>
      </div>

      <div className="space-y-4 overflow-y-auto p-5">
        <div className="space-y-1.5">
          <Label htmlFor="event-title">Event title</Label>
          <Input
            id="event-title"
            autoFocus
            value={title}
            onChange={(inputEvent) => {
              setTitle(inputEvent.target.value);
              if (error) setError(null);
            }}
            placeholder="e.g. Product strategy review"
            className="h-9"
            aria-invalid={Boolean(error) && !title.trim()}
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label>Date</Label>
            <DatePickerButton
              value={date}
              onChange={setDate}
              className="h-9 w-full"
            >
              {format(date, "EEE, MMM d, yyyy")}
            </DatePickerButton>
          </div>

          <div className="space-y-1.5">
            <Label>Priority</Label>
            <Select
              value={priority}
              onValueChange={(value) => {
                if (value) setPriority(value as PriorityId);
              }}
              items={priorityItems}
            >
              <SelectTrigger className="h-9 w-full" aria-label="Priority">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {PRIORITIES.map((item) => {
                  const PriorityIcon = item.icon;
                  return (
                    <SelectItem key={item.id} value={item.id}>
                      <span
                        className={cn(
                          "flex size-4 items-center justify-center rounded",
                          item.iconWrap,
                        )}
                      >
                        <PriorityIcon className="size-2.5" strokeWidth={2.4} />
                      </span>
                      {item.label}
                    </SelectItem>
                  );
                })}
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="flex items-center justify-between rounded-xl border bg-muted/30 px-3.5 py-2.5">
          <div>
            <Label htmlFor="all-day" className="text-[13px]">
              All-day event
            </Label>
            <p className="mt-0.5 text-[11px] text-muted-foreground">
              No specific start or end time.
            </p>
          </div>
          <Switch
            id="all-day"
            checked={allDay}
            onCheckedChange={(checked) => {
              setAllDay(checked);
              if (error) setError(null);
            }}
          />
        </div>

        {!allDay && (
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="start-time">Starts</Label>
              <div className="relative">
                <Clock className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground" />
                <Input
                  id="start-time"
                  type="time"
                  value={startTime}
                  onChange={(inputEvent) => {
                    const value = inputEvent.target.value;
                    setStartTime(value);
                    if (timeToMinutes(value) >= timeToMinutes(endTime)) {
                      setEndTime(addOneHour(value));
                    }
                    if (error) setError(null);
                  }}
                  className="h-9 pl-8 [&::-webkit-calendar-picker-indicator]:opacity-50"
                />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="end-time">Ends</Label>
              <div className="relative">
                <Clock className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground" />
                <Input
                  id="end-time"
                  type="time"
                  value={endTime}
                  onChange={(inputEvent) => {
                    setEndTime(inputEvent.target.value);
                    if (error) setError(null);
                  }}
                  className="h-9 pl-8 [&::-webkit-calendar-picker-indicator]:opacity-50"
                />
              </div>
            </div>
          </div>
        )}

        <div className="space-y-1.5">
          <Label htmlFor="event-location">Location</Label>
          <div className="relative">
            <MapPin className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground" />
            <Input
              id="event-location"
              value={location}
              onChange={(inputEvent) => setLocation(inputEvent.target.value)}
              placeholder="Add a place or meeting link"
              className="h-9 pl-8"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <Label htmlFor="event-notes">Notes</Label>
            <span className="text-[10px] text-muted-foreground">Optional</span>
          </div>
          <Textarea
            id="event-notes"
            value={notes}
            onChange={(inputEvent) => setNotes(inputEvent.target.value)}
            placeholder="Agenda, links, things to remember…"
            rows={3}
            className="resize-none"
          />
        </div>

        {error && (
          <p role="alert" className="text-[11px] font-medium text-destructive">
            {error}
          </p>
        )}
      </div>

      <div className="flex flex-col gap-2 border-t bg-muted/30 p-4 sm:flex-row sm:justify-end">
        <Button type="submit" className="h-9 gap-1.5">
          {isEditing ? <>Save</> : <>Create</>}
        </Button>
        <Button
          type="button"
          variant="outline"
          onClick={onCancel}
          className="h-9"
        >
          Cancel
        </Button>
      </div>
    </form>
  );
}

export function EventDialog({
  open,
  onOpenChange,
  event,
  initialDate,
  initialStartTime,
  onSave,
}: EventDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[calc(100dvh-2rem)] gap-0 overflow-y-auto p-0 sm:max-w-[540px]">
        <EventForm
          key={`${open}-${event?.id ?? formatDateKey(initialDate)}-${initialStartTime ?? ""}`}
          event={event}
          initialDate={initialDate}
          initialStartTime={initialStartTime}
          onCancel={() => onOpenChange(false)}
          onSave={onSave}
        />
      </DialogContent>
    </Dialog>
  );
}
