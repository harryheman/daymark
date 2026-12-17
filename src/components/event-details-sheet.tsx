import { format } from 'date-fns'
import {
  AlignLeft,
  CalendarDays,
  Clock,
  MapPin,
  Pencil,
  Trash2,
} from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetTitle,
} from '@/components/ui/sheet'
import {
  PRIORITY_MAP,
  eventDurationMinutes,
  formatDuration,
  formatTimeRange,
  parseDateKey,
  type CalendarEvent,
} from '@/lib/calendar'
import { cn } from '@/lib/utils'

interface EventDetailsSheetProps {
  event: CalendarEvent | null
  onOpenChange: (open: boolean) => void
  onEdit: (event: CalendarEvent) => void
  onDelete: (event: CalendarEvent) => void
}

export function EventDetailsSheet({
  event,
  onOpenChange,
  onEdit,
  onDelete,
}: EventDetailsSheetProps) {
  if (!event) {
    return (
      <Sheet open={false} onOpenChange={onOpenChange}>
        <SheetContent>
          <SheetTitle className='sr-only'>Event details</SheetTitle>
          <SheetDescription className='sr-only'>
            Details for the selected event.
          </SheetDescription>
        </SheetContent>
      </Sheet>
    )
  }

  const priority = PRIORITY_MAP[event.priority]
  const date = parseDateKey(event.date)
  const PriorityIcon = priority.icon
  const duration = eventDurationMinutes(event)

  return (
    <Sheet open onOpenChange={onOpenChange}>
      <SheetContent
        side='right'
        className='w-full max-w-full gap-0 p-0 sm:max-w-[420px]'
      >
        <div
          className='h-1.5 w-full shrink-0'
          style={{ backgroundColor: priority.hex }}
        />

        <div className='flex-1 overflow-y-auto'>
          <div className='p-6 pr-12'>
            <span
              className={cn(
                'inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-semibold ring-1 ring-inset',
                priority.chip,
              )}
            >
              <PriorityIcon className='size-3' strokeWidth={2.4} />
              {priority.label} priority
            </span>

            <SheetTitle className='mt-4 font-heading text-[26px] leading-tight font-semibold tracking-[-0.035em] text-foreground'>
              {event.title}
            </SheetTitle>
            <SheetDescription className='mt-2 text-[12.5px] text-muted-foreground'>
              {event.allDay ? 'All-day event' : formatTimeRange(event)}
              {duration > 0 ? ` · ${formatDuration(duration)}` : ''}
            </SheetDescription>

            <div className='mt-5 space-y-3'>
              <div className='flex items-start gap-3'>
                <div className='flex size-8 shrink-0 items-center justify-center rounded-lg bg-muted/80 text-muted-foreground'>
                  <CalendarDays className='size-4' />
                </div>
                <div className='min-w-0'>
                  <p className='text-[9.5px] font-semibold tracking-[0.1em] text-muted-foreground uppercase'>
                    Date
                  </p>
                  <p className='mt-0.5 text-[12.5px] font-medium'>
                    {format(date, 'EEEE, MMMM d, yyyy')}
                  </p>
                </div>
              </div>

              {!event.allDay && (
                <div className='flex items-start gap-3'>
                  <div className='flex size-8 shrink-0 items-center justify-center rounded-lg bg-muted/80 text-muted-foreground'>
                    <Clock className='size-4' />
                  </div>
                  <div className='min-w-0'>
                    <p className='text-[9.5px] font-semibold tracking-[0.1em] text-muted-foreground uppercase'>
                      Time
                    </p>
                    <p className='mt-0.5 text-[12.5px] font-medium'>
                      {formatTimeRange(event)}
                    </p>
                  </div>
                </div>
              )}

              {event.location && (
                <div className='flex items-start gap-3'>
                  <div className='flex size-8 shrink-0 items-center justify-center rounded-lg bg-muted/80 text-muted-foreground'>
                    <MapPin className='size-4' />
                  </div>
                  <div className='min-w-0'>
                    <p className='text-[9.5px] font-semibold tracking-[0.1em] text-muted-foreground uppercase'>
                      Location
                    </p>
                    <p className='mt-0.5 text-[12.5px] font-medium break-words'>
                      {event.location}
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>

          <Separator />

          <div className='p-6'>
            <div className='flex items-center gap-2'>
              <AlignLeft className='size-3.5 text-muted-foreground' />
              <h3 className='text-[10px] font-semibold tracking-[0.1em] text-muted-foreground uppercase'>
                Notes
              </h3>
            </div>
            {event.notes ? (
              <p className='mt-2.5 text-[12.5px] leading-relaxed whitespace-pre-wrap text-foreground/80'>
                {event.notes}
              </p>
            ) : (
              <p className='mt-2.5 text-[12px] text-muted-foreground italic'>
                No notes for this event.
              </p>
            )}
          </div>

          <Separator />

          <div className='px-6 py-4'>
            <p className='text-[10px] text-muted-foreground'>
              Added{' '}
              {format(new Date(event.createdAt), "MMM d, yyyy 'at' h:mm a")}
            </p>
          </div>
        </div>

        <div className='border-t bg-muted/25 p-4'>
          <div className='flex gap-2 justify-end'>
            <Button className='h-9 gap-1.5' onClick={() => onEdit(event)}>
              Edit
            </Button>
            <Button
              variant='outline'
              className='h-9 gap-1.5 text-destructive hover:bg-destructive/10 hover:text-destructive'
              onClick={() => onDelete(event)}
            >
              Delete
            </Button>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  )
}
