import React, { useMemo, useState } from "react";
import { Calendar, ChevronLeft, ChevronRight, Clock, X } from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "./popover";
import { Button } from "./button";
import { cn } from "@/src/lib/utils";

interface DateTimePickerProps {
  value?: string;
  onChange: (value: string) => void;
  placeholder?: string;
  label?: string;
}

const MONTH_NAMES = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

const WEEKDAYS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];

const pad2 = (n: number) => String(n).padStart(2, "0");

const toLocalValue = (d: Date) =>
  `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}T${pad2(d.getHours())}:${pad2(d.getMinutes())}`;

const parseValue = (val?: string): Date | null => {
  if (!val) return null;
  const d = new Date(val);
  return Number.isNaN(d.getTime()) ? null : d;
};

export function DateTimePicker({
  value,
  onChange,
  placeholder = "Select date & time",
  label,
}: DateTimePickerProps) {
  const [open, setOpen] = useState(false);
  const parsed = useMemo(() => parseValue(value), [value]);
  const [viewDate, setViewDate] = useState<Date>(() => parsed || new Date());

  const selectedDate = parsed;
  const year = viewDate.getFullYear();
  const month = viewDate.getMonth();

  const calendarDays = useMemo(() => {
    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const cells: Array<number | null> = [];
    for (let i = 0; i < firstDay; i++) cells.push(null);
    for (let d = 1; d <= daysInMonth; d++) cells.push(d);
    return cells;
  }, [year, month]);

  const currentHour24 = selectedDate ? selectedDate.getHours() : 9;
  const currentMinute = selectedDate ? selectedDate.getMinutes() : 0;
  const isPM = currentHour24 >= 12;
  const currentHour12 = currentHour24 % 12 === 0 ? 12 : currentHour24 % 12;

  const updateDateTime = (next: Date) => {
    onChange(toLocalValue(next));
    setViewDate(next);
  };

  const handleDaySelect = (day: number) => {
    const base = selectedDate ? new Date(selectedDate) : new Date();
    base.setFullYear(year, month, day);
    if (!selectedDate) {
      base.setHours(9, 0, 0, 0);
    }
    updateDateTime(base);
  };

  const handleTimeChange = (hour12: number, minute: number, pm: boolean) => {
    const base = selectedDate ? new Date(selectedDate) : new Date();
    let h24 = hour12 % 12;
    if (pm) h24 += 12;
    base.setHours(h24, minute, 0, 0);
    updateDateTime(base);
  };

  const applyPreset = (offsetMinutes: number) => {
    const next = new Date(Date.now() + offsetMinutes * 60_000);
    next.setSeconds(0, 0);
    updateDateTime(next);
  };

  const formattedDisplay = useMemo(() => {
    if (!selectedDate) return null;
    return selectedDate.toLocaleString(undefined, {
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "numeric",
      minute: "2-digit",
    });
  }, [selectedDate]);

  const today = new Date();

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <div className="relative flex items-center">
        <PopoverTrigger asChild>
          <button
            type="button"
            aria-label={label ? `${label}: ${formattedDisplay || placeholder}` : placeholder}
            className={cn(
              "w-full h-9 px-3 rounded-xl border border-border bg-background text-left text-xs font-medium flex items-center gap-2 transition-all hover:border-primary/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
              formattedDisplay ? "text-foreground pr-8" : "text-muted-foreground"
            )}
          >
            <Calendar size={14} className="text-primary shrink-0" aria-hidden="true" />
            <span className="truncate flex-1">{formattedDisplay || placeholder}</span>
          </button>
        </PopoverTrigger>
        {formattedDisplay && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onChange("");
            }}
            aria-label="Clear date"
            className="absolute right-2 p-1 rounded-md text-muted-foreground hover:text-foreground hover:bg-accent transition-colors"
          >
            <X size={12} aria-hidden="true" />
          </button>
        )}
      </div>

      <PopoverContent align="start" className="w-72 p-3.5 space-y-3">
        {/* Quick Presets */}
        <div className="flex items-center gap-1.5 flex-wrap">
          {[
            { label: "Now", mins: 0 },
            { label: "+1h", mins: 60 },
            { label: "Tomorrow", mins: 24 * 60 },
            { label: "+7d", mins: 7 * 24 * 60 },
          ].map((preset) => (
            <button
              key={preset.label}
              type="button"
              onClick={() => applyPreset(preset.mins)}
              className="px-2 py-1 rounded-lg text-[11px] font-semibold bg-secondary text-secondary-foreground hover:bg-primary hover:text-primary-foreground transition-colors"
            >
              {preset.label}
            </button>
          ))}
        </div>

        {/* Month Navigation */}
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={() => setViewDate(new Date(year, month - 1, 1))}
            aria-label="Previous month"
            className="h-7 w-7 rounded-lg flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-accent transition-colors"
          >
            <ChevronLeft size={15} aria-hidden="true" />
          </button>
          <span className="text-xs font-bold text-foreground">
            {MONTH_NAMES[month]} {year}
          </span>
          <button
            type="button"
            onClick={() => setViewDate(new Date(year, month + 1, 1))}
            aria-label="Next month"
            className="h-7 w-7 rounded-lg flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-accent transition-colors"
          >
            <ChevronRight size={15} aria-hidden="true" />
          </button>
        </div>

        {/* Weekday Headers + Calendar Grid */}
        <div className="grid grid-cols-7 gap-1 text-center">
          {WEEKDAYS.map((wd) => (
            <span key={wd} className="text-[10px] font-semibold text-muted-foreground py-1">
              {wd}
            </span>
          ))}
          {calendarDays.map((day, i) => {
            if (!day) return <span key={`empty-${i}`} />;
            const isSelected =
              selectedDate &&
              selectedDate.getFullYear() === year &&
              selectedDate.getMonth() === month &&
              selectedDate.getDate() === day;
            const isToday =
              today.getFullYear() === year &&
              today.getMonth() === month &&
              today.getDate() === day;

            return (
              <button
                key={day}
                type="button"
                onClick={() => handleDaySelect(day)}
                className={cn(
                  "h-8 w-full rounded-lg text-xs font-semibold transition-all flex items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  isSelected
                    ? "bg-primary text-primary-foreground shadow-sm"
                    : isToday
                      ? "ring-1 ring-primary/60 text-primary hover:bg-accent"
                      : "text-foreground hover:bg-accent"
                )}
              >
                {day}
              </button>
            );
          })}
        </div>

        {/* Time Selector */}
        <div className="pt-2.5 border-t border-border flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <Clock size={13} className="text-primary shrink-0" aria-hidden="true" />
            <select
              aria-label="Hour"
              value={currentHour12}
              onChange={(e) => handleTimeChange(Number(e.target.value), currentMinute, isPM)}
              className="h-7 px-1.5 rounded-lg bg-secondary border border-border text-xs font-semibold text-foreground focus:outline-none"
            >
              {Array.from({ length: 12 }, (_, idx) => idx + 1).map((h) => (
                <option key={h} value={h}>
                  {pad2(h)}
                </option>
              ))}
            </select>
            <span>:</span>
            <select
              aria-label="Minute"
              value={currentMinute}
              onChange={(e) => handleTimeChange(currentHour12, Number(e.target.value), isPM)}
              className="h-7 px-1.5 rounded-lg bg-secondary border border-border text-xs font-semibold text-foreground focus:outline-none"
            >
              {Array.from(new Set([0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55, currentMinute]))
                .sort((a, b) => a - b)
                .map((m) => (
                  <option key={m} value={m}>
                    {pad2(m)}
                  </option>
                ))}
            </select>
            <button
              type="button"
              onClick={() => handleTimeChange(currentHour12, currentMinute, !isPM)}
              className="h-7 px-2 rounded-lg bg-secondary border border-border text-[11px] font-bold text-foreground hover:bg-accent transition-colors"
            >
              {isPM ? "PM" : "AM"}
            </button>
          </div>

          <Button
            type="button"
            size="sm"
            onClick={() => setOpen(false)}
            className="h-7 px-3 rounded-lg text-xs"
          >
            Done
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  );
}
