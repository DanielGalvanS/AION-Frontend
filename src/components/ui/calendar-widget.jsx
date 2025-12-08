import { ChevronLeft, ChevronRight } from "lucide-react";
import { useState } from "react";

/**
 * WeekCalendar - Clean week view (like Monday.com)
 */
export function WeekCalendar({ events = [], onDayClick, highlightToday = true }) {
  const [currentWeek, setCurrentWeek] = useState(getWeekDays(new Date()));

  function getWeekDays(date) {
    const curr = new Date(date);
    const first = curr.getDate() - curr.getDay();

    return Array.from({ length: 7 }, (_, i) => {
      const day = new Date(curr);
      day.setDate(first + i);
      return day;
    });
  }

  const nextWeek = () => {
    const newDate = new Date(currentWeek[0]);
    newDate.setDate(newDate.getDate() + 7);
    setCurrentWeek(getWeekDays(newDate));
  };

  const prevWeek = () => {
    const newDate = new Date(currentWeek[0]);
    newDate.setDate(newDate.getDate() - 7);
    setCurrentWeek(getWeekDays(newDate));
  };

  const isToday = (date) => {
    const today = new Date();
    return date.toDateString() === today.toDateString();
  };

  const getDayEvents = (date) => {
    return events.filter(event => {
      const eventDate = new Date(event.date);
      return eventDate.toDateString() === date.toDateString();
    });
  };

  const dayNames = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];
  const monthNames = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];

  return (
    <div className="bg-[var(--panel)] border border-gray-700 rounded-lg p-4">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-semibold text-white">
          {monthNames[currentWeek[0].getMonth()]} {currentWeek[0].getFullYear()}
        </h3>
        <div className="flex items-center gap-1">
          <button
            onClick={prevWeek}
            className="p-1 hover:bg-gray-800 rounded transition-colors"
          >
            <ChevronLeft className="w-4 h-4 text-gray-400" />
          </button>
          <button
            onClick={nextWeek}
            className="p-1 hover:bg-gray-800 rounded transition-colors"
          >
            <ChevronRight className="w-4 h-4 text-gray-400" />
          </button>
        </div>
      </div>

      {/* Days Grid */}
      <div className="grid grid-cols-7 gap-2">
        {currentWeek.map((day, index) => {
          const dayEvents = getDayEvents(day);
          const today = isToday(day);

          return (
            <div
              key={index}
              onClick={() => onDayClick?.(day)}
              className={`
                text-center p-2 rounded-lg cursor-pointer transition-all
                ${today && highlightToday ? 'bg-blue-500/20 border border-blue-500/40' : 'hover:bg-gray-800/50'}
              `}
            >
              <div className="text-xs text-gray-500 mb-1">{dayNames[day.getDay()]}</div>
              <div className={`text-lg font-semibold ${today ? 'text-blue-400' : 'text-white'}`}>
                {day.getDate()}
              </div>
              {dayEvents.length > 0 && (
                <div className="mt-1 flex justify-center gap-1">
                  {dayEvents.slice(0, 3).map((_, i) => (
                    <div key={i} className="w-1 h-1 rounded-full bg-blue-500" />
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

/**
 * ScheduleList - Clean schedule/timeline view
 */
export function ScheduleList({ events = [], emptyMessage = "No events scheduled" }) {
  if (!events || events.length === 0) {
    return (
      <div className="text-center py-8 text-gray-500 text-sm">
        {emptyMessage}
      </div>
    );
  }

  const groupByDate = (events) => {
    const groups = {};
    events.forEach(event => {
      const date = new Date(event.date).toDateString();
      if (!groups[date]) groups[date] = [];
      groups[date].push(event);
    });
    return groups;
  };

  const grouped = groupByDate(events);

  return (
    <div className="space-y-4">
      {Object.entries(grouped).map(([date, dayEvents]) => (
        <div key={date}>
          <div className="text-xs font-medium text-gray-500 mb-2">
            {new Date(date).toLocaleDateString('es-MX', {
              weekday: 'short',
              month: 'short',
              day: 'numeric'
            })}
          </div>
          <div className="space-y-2">
            {dayEvents.map((event, i) => (
              <ScheduleItem key={i} event={event} />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

/**
 * ScheduleItem - Single event in schedule
 */
export function ScheduleItem({ event }) {
  const { title, time, attendees = [], type = "meeting" } = event;

  const getTypeColor = () => {
    const colors = {
      meeting: "border-l-blue-500",
      deadline: "border-l-red-500",
      reminder: "border-l-amber-500",
      oncall: "border-l-purple-500"
    };
    return colors[type] || "border-l-gray-500";
  };

  return (
    <div className={`flex items-center gap-3 p-3 bg-gray-800/30 rounded-lg border-l-2 ${getTypeColor()}`}>
      <div className="text-xs font-mono text-gray-500 w-16">
        {time}
      </div>
      <div className="flex-1">
        <div className="text-sm font-medium text-white">{title}</div>
        {attendees.length > 0 && (
          <div className="flex items-center gap-1 mt-1">
            {attendees.slice(0, 3).map((attendee, i) => (
              <div
                key={i}
                className="w-5 h-5 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white text-xs font-semibold"
              >
                {attendee.charAt(0).toUpperCase()}
              </div>
            ))}
            {attendees.length > 3 && (
              <span className="text-xs text-gray-500 ml-1">+{attendees.length - 3}</span>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

/**
 * OnCallSchedule - Who's on-call widget
 */
export function OnCallSchedule({ schedule = [] }) {
  const getCurrentOnCall = () => {
    const now = new Date();
    return schedule.find(s => {
      const start = new Date(s.start);
      const end = new Date(s.end);
      return now >= start && now <= end;
    });
  };

  const getUpcoming = () => {
    const now = new Date();
    return schedule.filter(s => new Date(s.start) > now).slice(0, 2);
  };

  const current = getCurrentOnCall();
  const upcoming = getUpcoming();

  return (
    <div className="bg-[var(--panel)] border border-gray-700 rounded-lg p-4 space-y-4">
      <h3 className="text-sm font-semibold text-white">On-Call Schedule</h3>

      {/* Current */}
      {current && (
        <div className="p-3 bg-blue-500/10 border border-blue-500/20 rounded-lg">
          <div className="flex items-center gap-2 mb-1">
            <div className="w-2 h-2 rounded-full bg-blue-500 animate-pulse" />
            <span className="text-xs font-medium text-blue-400">ON-CALL NOW</span>
          </div>
          <div className="text-sm font-medium text-white mb-1">{current.user}</div>
          <div className="text-xs text-gray-400">
            Until {new Date(current.end).toLocaleTimeString('es-MX', {
              hour: '2-digit',
              minute: '2-digit'
            })}
          </div>
        </div>
      )}

      {/* Upcoming */}
      {upcoming.length > 0 && (
        <div className="space-y-2">
          <div className="text-xs font-medium text-gray-500">Upcoming</div>
          {upcoming.map((shift, i) => (
            <div key={i} className="flex items-center justify-between text-sm">
              <span className="text-white">{shift.user}</span>
              <span className="text-gray-500 text-xs">
                {new Date(shift.start).toLocaleDateString('es-MX', {
                  month: 'short',
                  day: 'numeric'
                })}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
