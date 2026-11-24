import React, { useEffect, useState } from 'react';
import * as Select from '@radix-ui/react-select';
import * as Popover from '@radix-ui/react-popover';
import { DayPicker } from 'react-day-picker';
import { ko } from 'date-fns/locale';
import { format, parseISO } from 'date-fns';
import { CalendarDays, Check, ChevronDown } from 'lucide-react';
import 'react-day-picker/dist/style.css';

export function SelectBox<T extends string>({
  value,
  onChange,
  options,
  disabled,
  ariaLabel,
  className = '',
}: {
  value: T;
  onChange: (value: T) => void;
  options: { value: T; label: string }[];
  disabled?: boolean;
  ariaLabel?: string;
  className?: string;
}) {
  return (
    <Select.Root value={value} onValueChange={(v) => onChange(v as T)} disabled={disabled}>
      <Select.Trigger
        aria-label={ariaLabel}
        className={`inline-flex items-center justify-between gap-2 h-9 px-3 rounded-md border border-gray-300 bg-white text-[13px] text-gray-900 focus:outline-none focus:border-gray-900 disabled:bg-gray-100 disabled:text-gray-500 disabled:cursor-not-allowed ${className}`}
      >
        <Select.Value />
        <Select.Icon>
          <ChevronDown className="w-4 h-4 text-gray-400" />
        </Select.Icon>
      </Select.Trigger>
      <Select.Portal>
        <Select.Content position="popper" sideOffset={4} className="z-[110] min-w-[var(--radix-select-trigger-width)] bg-white border border-gray-200 rounded-lg shadow-lg p-1">
          <Select.Viewport>
            {options.map((o) => (
              <Select.Item
                key={o.value}
                value={o.value}
                className="flex items-center justify-between gap-3 px-2.5 py-2 rounded-md text-[13px] text-gray-900 cursor-pointer select-none outline-none data-[highlighted]:bg-gray-100"
              >
                <Select.ItemText>{o.label}</Select.ItemText>
                <Select.ItemIndicator>
                  <Check className="w-3.5 h-3.5 text-gray-900" />
                </Select.ItemIndicator>
              </Select.Item>
            ))}
          </Select.Viewport>
        </Select.Content>
      </Select.Portal>
    </Select.Root>
  );
}

export function DateField({
  value,
  onChange,
  min,
  max,
  placeholder = '날짜 선택',
  ariaLabel,
}: {
  value: string;
  onChange: (value: string) => void;
  min?: string;
  max?: string;
  placeholder?: string;
  ariaLabel?: string;
}) {
  const [open, setOpen] = useState(false);
  const selected = value ? parseISO(value) : undefined;
  return (
    <Popover.Root open={open} onOpenChange={setOpen}>
      <div className="inline-flex items-center gap-1 px-2.5 py-2 bg-gray-50 border border-gray-200 rounded-lg text-[13px] focus-within:border-gray-300">
        <Popover.Trigger aria-label={ariaLabel} className={`inline-flex items-center gap-1.5 focus:outline-none ${value ? 'text-gray-700' : 'text-gray-400'}`}>
          <CalendarDays className="w-3.5 h-3.5 text-gray-400" />
          <span className="tabular-nums whitespace-nowrap">{value || placeholder}</span>
        </Popover.Trigger>
      </div>
      <Popover.Portal>
        <Popover.Content
          align="start"
          sideOffset={6}
          className="z-[110] bg-white border border-gray-200 rounded-xl shadow-lg text-[13px] [--rdp-accent-color:#111827] [--rdp-background-color:#f3f4f6] [--rdp-cell-size:34px]"
        >
          <DayPicker
            mode="single"
            locale={ko}
            formatters={{ formatCaption: (d) => format(d, 'yyyy년 M월') }}
            selected={selected}
            defaultMonth={selected}
            disabled={[...(min ? [{ before: parseISO(min) }] : []), ...(max ? [{ after: parseISO(max) }] : [])]}
            onSelect={(d) => {
              onChange(d ? format(d, 'yyyy-MM-dd') : '');
              setOpen(false);
            }}
          />
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}

export function TooltipHost() {
  const [tip, setTip] = useState<{ text: string; x: number; y: number } | null>(null);
  useEffect(() => {
    const show = (e: Event) => {
      const el = (e.target as Element | null)?.closest?.('[data-tip]');
      const text = el?.getAttribute('data-tip');
      if (!el || !text) return setTip(null);
      const r = el.getBoundingClientRect();
      setTip({ text, x: Math.min(Math.max(r.left + r.width / 2, 120), window.innerWidth - 120), y: r.top });
    };
    const hide = () => setTip(null);
    document.addEventListener('mouseover', show);
    document.addEventListener('focusin', show);
    document.addEventListener('focusout', hide);
    document.addEventListener('scroll', hide, true);
    return () => {
      document.removeEventListener('mouseover', show);
      document.removeEventListener('focusin', show);
      document.removeEventListener('focusout', hide);
      document.removeEventListener('scroll', hide, true);
    };
  }, []);
  if (!tip) return null;
  return (
    <div
      role="tooltip"
      style={{ left: tip.x, top: tip.y - 8 }}
      className="fixed z-[120] -translate-x-1/2 -translate-y-full max-w-[280px] px-2.5 py-1.5 rounded-md bg-gray-900 text-white text-[12px] leading-snug shadow-lg pointer-events-none break-keep"
    >
      {tip.text}
    </div>
  );
}
