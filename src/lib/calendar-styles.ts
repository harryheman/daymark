/**
 * DayPicker overrides that bring the shadcn calendar in line with Daymark:
 * coral marks today, while the selected day keeps the primary (ink) fill so
 * today and the current selection stay distinguishable.
 */
export const brandCalendarClassNames = {
  today:
    "rounded-(--cell-radius) bg-brand/12 font-semibold text-brand data-[selected=true]:bg-transparent",
};
