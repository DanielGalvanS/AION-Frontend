import React, { useEffect, useMemo, useRef, useState } from "react";

const MONTHS_ES = [
  "Ene",
  "Feb",
  "Mar",
  "Abr",
  "May",
  "Jun",
  "Jul",
  "Ago",
  "Sep",
  "Oct",
  "Nov",
  "Dic",
];

function formatDateEs(date) {
  const day = String(date.getDate()).padStart(2, "0");
  const month = MONTHS_ES[date.getMonth()];
  const year = date.getFullYear();
  return `${day} ${month}, ${year}`;
}

function getCalendarGrid(year, month) {
  const firstDay = new Date(year, month, 1);
  const startDay = firstDay.getDay(); // 0: Dom ... 6: Sáb
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const prevMonthDays = new Date(year, month, 0).getDate();
  const leading = (startDay + 6) % 7; // convertir a semana iniciando en Lunes

  const cells = [];
  // días del mes anterior
  for (let i = leading - 1; i >= 0; i -= 1) {
    cells.push({
      date: new Date(year, month - 1, prevMonthDays - i),
      outside: true,
    });
  }
  // días del mes actual
  for (let d = 1; d <= daysInMonth; d += 1) {
    cells.push({ date: new Date(year, month, d), outside: false });
  }
  // días del mes siguiente para completar 42 celdas (6 semanas)
  while (cells.length % 7 !== 0 || cells.length < 42) {
    const last = cells[cells.length - 1].date;
    const next = new Date(last);
    next.setDate(last.getDate() + 1);
    cells.push({ date: next, outside: true });
  }
  return cells;
}

export function DatePicker({ value, onChange, range = false }) {
  const [open, setOpen] = useState(false);
  const initialDate = useMemo(() => {
    if (!range) {
      return value ? new Date(value) : new Date();
    }
    const start = value?.start ? new Date(value.start) : new Date();
    return start;
  }, [value, range]);
  const [current, setCurrent] = useState(initialDate);
  const grid = useMemo(() => getCalendarGrid(current.getFullYear(), current.getMonth()), [current]);
  const ref = useRef(null);
  const [error, setError] = useState("");
  const [tempSelection, setTempSelection] = useState(() => {
    if (!range) return value ? new Date(value) : null;
    return value ? { start: value.start ? new Date(value.start) : null, end: value.end ? new Date(value.end) : null } : { start: null, end: null };
  });

  useEffect(() => {
    function onKey(e) {
      if (e.key === "Escape") setOpen(false);
    }
    function onClick(e) {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    }
    if (open) {
      document.addEventListener("keydown", onKey);
      document.addEventListener("mousedown", onClick);
    }
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onClick);
    };
  }, [open]);

  useEffect(() => {
    if (!range && value) setCurrent(new Date(value));
    if (range && value?.start) setCurrent(new Date(value.start));
  }, [value, range]);

  useEffect(() => {
    if (open) {
      setTempSelection(() => {
        if (!range) return value ? new Date(value) : null;
        return value ? { start: value.start ? new Date(value.start) : null, end: value.end ? new Date(value.end) : null } : { start: null, end: null };
      });
      setError("");
    }
  }, [open, range, value]);

  const singleSelectedTime = !range && tempSelection ? new Date(tempSelection).setHours(0, 0, 0, 0) : null;
  const rangeStartTime = range && tempSelection?.start ? new Date(tempSelection.start).setHours(0, 0, 0, 0) : null;
  const rangeEndTime = range && tempSelection?.end ? new Date(tempSelection.end).setHours(0, 0, 0, 0) : null;

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        className="w-80 h-9 rounded-md bg-white border border-gray-200 text-gray-900 px-4 text-left flex items-center justify-between hover:bg-gray-50 hover:border-gray-300 transition-colors"
        onClick={() => setOpen((o) => !o)}
        aria-label="Abrir calendario"
      >
        <span className="text-sm">
          {!range
            ? (value ? formatDateEs(new Date(value)) : "Selecciona fecha")
            : (value?.start && value?.end
                ? `${formatDateEs(new Date(value.start))} — ${formatDateEs(new Date(value.end))}`
                : (value?.start ? `${formatDateEs(new Date(value.start))} — Selecciona fin` : "Selecciona rango"))}
        </span>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden>
          <path d="M7 2v2M17 2v2M3 9h18M5 5h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="text-gray-500"/>
        </svg>
      </button>

      {open && (
        <div className="absolute left-0 z-50 mt-2 w-80 rounded-lg border border-gray-200 bg-white text-gray-900 shadow-xl">
          <div className="flex items-center justify-between px-3 py-2 border-b border-gray-200">
            <button
              type="button"
              className="px-2 py-1 hover:bg-gray-100 rounded text-gray-700 font-medium"
              onClick={() => setCurrent((d) => new Date(d.getFullYear(), d.getMonth() - 1, 1))}
              aria-label="Mes anterior"
            >
              «
            </button>
            <div className="font-medium text-gray-900">
              {MONTHS_ES[current.getMonth()]} {current.getFullYear()}
            </div>
            <button
              type="button"
              className="px-2 py-1 hover:bg-gray-100 rounded text-gray-700 font-medium"
              onClick={() => setCurrent((d) => new Date(d.getFullYear(), d.getMonth() + 1, 1))}
              aria-label="Mes siguiente"
            >
              »
            </button>
          </div>
          <div className="grid grid-cols-7 gap-1 p-3 text-center text-xs text-gray-600 font-medium">
            {(["L", "M", "X", "J", "V", "S", "D"]).map((d, idx) => (
              <div key={idx} className="py-1">{d}</div>
            ))}
          </div>
          <div className="grid grid-cols-7 gap-1 px-3 pb-2">
            {grid.map(({ date, outside }, idx) => {
              const cellTime = new Date(date).setHours(0, 0, 0, 0);
              const isSingleSelected = !range && singleSelectedTime === cellTime;
              const inRange = range && rangeStartTime != null && rangeEndTime != null && cellTime >= rangeStartTime && cellTime <= rangeEndTime;
              const isStart = range && rangeStartTime != null && cellTime === rangeStartTime;
              const isEnd = range && rangeEndTime != null && cellTime === rangeEndTime;
              return (
                <button
                  key={idx}
                  type="button"
                  className={`h-8 rounded text-sm transition-colors font-medium ${
                    isSingleSelected || isStart || isEnd
                      ? "bg-blue-600 text-white hover:bg-blue-700"
                      : inRange
                      ? "bg-blue-100 text-blue-700 hover:bg-blue-200"
                      : outside
                      ? "text-gray-400 hover:bg-gray-100"
                      : "text-gray-900 hover:bg-gray-100"
                  }`}
                  onClick={() => {
                    setError("");
                    if (!range) {
                      setTempSelection(new Date(date));
                      return;
                    }
                    const start = tempSelection?.start ? new Date(tempSelection.start) : null;
                    const end = tempSelection?.end ? new Date(tempSelection.end) : null;
                    if (!start || (start && end)) {
                      setTempSelection({ start: new Date(date), end: null });
                    } else {
                      if (date < start) {
                        setTempSelection({ start: new Date(date), end: start });
                      } else {
                        setTempSelection({ start, end: new Date(date) });
                      }
                    }
                  }}
                >
                  {date.getDate()}
                </button>
              );
            })}
          </div>
          {error && (
            <div className="px-3 pb-2 text-xs text-red-600">{error}</div>
          )}
          <div className="flex items-center justify-end gap-2 px-3 pb-3 border-t border-gray-200 pt-3">
            <button
              type="button"
              className="px-2.5 h-8 rounded border border-gray-200 text-gray-700 hover:bg-gray-100 transition-colors text-sm"
              onClick={() => {
                try {
                  if (range) {
                    if (!tempSelection) {
                      setError("Selecciona una fecha.");
                      return;
                    }
                    onChange && onChange(new Date(tempSelection));
                    setError("");
                    setTempSelection(null);
                    return;
                  }
                  const start = tempSelection?.start ? new Date(tempSelection.start) : null;
                  const end = tempSelection?.end ? new Date(tempSelection.end) : null;
                  if (!start || !end) {
                    setError("No hay seleccion activa");
                    return;
                  }
                  const normStart = new Date(Math.min(start, end));
                  const normEnd = new Date(Math.max(start, end));
                  onChange && onChange({ start: normStart, end: normEnd });
                  setError("");
                  setTempSelection(null);
                } catch (e) {
                  setError("Ocurrió un error al aplicar la selección.");
                }
              }}
            >
              Reset
            </button>
            <button
              type="button"
              className="px-2.5 h-8 rounded border border-gray-200 text-gray-700 hover:bg-gray-100 transition-colors text-sm"
              onClick={() => {
                setOpen(false);
                setError("");
                setTempSelection(() => {
                  if (!range) return value ? new Date(value) : new Date();
                  return value ? { start: value.start ? new Date(value.start) : new Date(), end: value.end ? new Date(value.end) : null } : { start: new Date(), end: null };
                });
              }}
            >
              Cancelar
            </button>
            <button
              type="button"
              className="px-2.5 h-8 rounded bg-blue-600 text-white hover:bg-blue-700 transition-colors text-sm"
              onClick={() => {
                try {
                  if (!range) {
                    if (!tempSelection) {
                      setError("Selecciona una fecha.");
                      return;
                    }
                    onChange && onChange(new Date(tempSelection));
                    setOpen(false);
                    setError("");
                    return;
                  }
                  const start = tempSelection?.start ? new Date(tempSelection.start) : null;
                  const end = tempSelection?.end ? new Date(tempSelection.end) : null;
                  if (!start || !end) {
                    setError("Selecciona inicio y fin del rango.");
                    return;
                  }
                  const normStart = new Date(Math.min(start, end));
                  const normEnd = new Date(Math.max(start, end));
                  onChange && onChange({ start: normStart, end: normEnd });
                  setOpen(false);
                  setError("");
                } catch (e) {
                  setError("Ocurrió un error al aplicar la selección.");
                }
              }}
            >
              Confirmar
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default DatePicker;


