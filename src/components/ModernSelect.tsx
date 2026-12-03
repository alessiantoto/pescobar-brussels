'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown } from 'lucide-react';

interface ModernSelectProps {
  id?: string;
  value: string;
  options: string[];
  onChange: (value: string) => void;
  placeholder?: string;
  icon?: React.ReactNode;
  ariaInvalid?: boolean;
  ariaLabel?: string;
  triggerClassName?: string;
}

/**
 * Custom Midnight Marine & Champagne Gold listbox replacing native OS <select> menus.
 */
export function ModernSelect({
  id,
  value,
  options,
  onChange,
  placeholder = '',
  icon,
  ariaInvalid = false,
  ariaLabel,
  triggerClassName = '',
}: ModernSelectProps) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen) return;

    const handlePointerDown = (e: MouseEvent | TouchEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsOpen(false);
        return;
      }
      if (options.length === 0) return;

      const currentIdx = options.indexOf(value);
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        const nextIdx = currentIdx < options.length - 1 ? currentIdx + 1 : 0;
        onChange(options[nextIdx]);
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        const prevIdx = currentIdx > 0 ? currentIdx - 1 : options.length - 1;
        onChange(options[prevIdx]);
      } else if (e.key === 'Enter') {
        e.preventDefault();
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('touchstart', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('touchstart', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, options, value, onChange]);

  const borderStyle = ariaInvalid
    ? 'border-rose-500/80 bg-[#070D17] text-white'
    : isOpen
    ? 'border-[#C8A96A] bg-[#070D17] text-white shadow-[0_0_0_1px_rgba(200,169,106,0.35)]'
    : 'border-white/15 bg-[#070D17] text-white hover:border-[#C8A96A]/55';

  return (
    <div ref={containerRef} className="relative w-full">
      <button
        id={id}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        aria-invalid={ariaInvalid}
        aria-label={ariaLabel}
        onClick={() => setIsOpen((prev) => !prev)}
        className={`flex h-11 w-full cursor-pointer items-center justify-between gap-2 rounded-xl border px-3.5 text-left text-xs font-bold transition-all sm:text-sm ${borderStyle} ${triggerClassName}`}
      >
        <span className="flex min-w-0 items-center gap-2.5 truncate">
          {icon && <span className="shrink-0">{icon}</span>}
          <span className={value ? 'truncate text-white' : 'truncate text-white/45'}>
            {value || placeholder}
          </span>
        </span>
        <ChevronDown
          className={`h-4 w-4 shrink-0 text-[#DFC286] transition-transform duration-200 ${
            isOpen ? 'rotate-180' : ''
          }`}
        />
      </button>

      {isOpen && (
        <div
          role="listbox"
          aria-labelledby={id}
          className="absolute left-0 right-0 top-full z-40 mt-2 max-h-64 overflow-y-auto rounded-xl border border-[#C8A96A]/40 bg-[#0B1422]/98 p-1.5 shadow-2xl shadow-black/75 backdrop-blur-xl animate-in fade-in slide-in-from-top-1 duration-150"
        >
          {options.map((opt) => {
            const isSelected = opt === value;
            return (
              <button
                key={opt}
                type="button"
                role="option"
                aria-selected={isSelected}
                onClick={() => {
                  onChange(opt);
                  setIsOpen(false);
                }}
                className={`flex min-h-[40px] w-full cursor-pointer items-center justify-between gap-2 rounded-lg px-3 py-2 text-left text-xs transition-colors sm:text-sm ${
                  isSelected
                    ? 'bg-[#C8A96A]/15 font-bold text-[#DFC286]'
                    : 'font-medium text-white/90 hover:bg-white/5 hover:text-white'
                }`}
              >
                <span className="truncate tabular-nums">{opt}</span>
                {isSelected && (
                  <Check className="h-3.5 w-3.5 shrink-0 text-[#DFC286] stroke-[2.75]" />
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
