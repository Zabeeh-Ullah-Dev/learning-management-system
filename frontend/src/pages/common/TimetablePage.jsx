import { useMemo, useState } from 'react';
import { Calendar, Clock, MapPin, User } from 'lucide-react';
import { useLms } from '../../context/LmsContext';
import EmptyState from '../../components/common/EmptyState';

const DAYS = ['All', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];

export default function TimetablePage() {
  const { timetable, departments } = useLms();
  const [selectedDay, setSelectedDay] = useState('All');
  const [selectedDept, setSelectedDept] = useState('All');

  const filtered = useMemo(() => {
    return timetable.filter((slot) => {
      const dayMatch = selectedDay === 'All' || slot.day === selectedDay;
      const deptMatch = selectedDept === 'All' || slot.department === selectedDept;
      return dayMatch && deptMatch;
    });
  }, [timetable, selectedDay, selectedDept]);

  const groupedByDay = useMemo(() => {
    const daysToRender = selectedDay === 'All' ? DAYS.slice(1) : [selectedDay];
    return daysToRender.map((day) => ({
      day,
      slots: filtered.filter((s) => s.day === day),
    }));
  }, [filtered, selectedDay]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-heading text-2xl font-bold text-slate-900">Weekly Class Timetable</h1>
          <p className="mt-1 text-sm text-slate-500">
            Fall 2026 academic schedule — Government Degree College Badraga
          </p>
        </div>

        <select
          value={selectedDept}
          onChange={(e) => setSelectedDept(e.target.value)}
          aria-label="Filter timetable by department"
          className="rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-700 focus:border-emerald-600 focus:outline-none"
        >
          <option value="All">All Departments</option>
          {departments.map((d) => (
            <option key={d.id} value={d.name}>
              {d.name}
            </option>
          ))}
        </select>
      </div>

      {/* Day Tabs */}
      <div className="flex flex-wrap gap-2">
        {DAYS.map((day) => (
          <button
            key={day}
            type="button"
            onClick={() => setSelectedDay(day)}
            className={`rounded-xl px-4 py-2 text-xs font-semibold transition ${
              selectedDay === day
                ? 'bg-emerald-700 text-white shadow-xs'
                : 'border border-slate-200 bg-white text-slate-600 hover:bg-emerald-50 hover:text-emerald-800'
            }`}
          >
            {day}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          title="No classes scheduled"
          description="Try selecting a different day or department filter."
        />
      ) : (
        <div className="space-y-5">
          {groupedByDay.map(
            ({ day, slots }) =>
              slots.length > 0 && (
                <section
                  key={day}
                  className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs"
                >
                  <div className="flex items-center gap-2 border-b border-slate-200 bg-emerald-50/70 px-5 py-3">
                    <Calendar className="h-4 w-4 text-emerald-700" />
                    <h2 className="font-heading text-sm font-bold text-emerald-900">{day}</h2>
                    <span className="ml-auto rounded-full bg-white px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                      {slots.length} {slots.length === 1 ? 'Class' : 'Classes'}
                    </span>
                  </div>

                  <div className="divide-y divide-slate-100">
                    {slots.map((slot) => (
                      <div
                        key={slot.id}
                        className="flex flex-col gap-3 px-5 py-4 transition hover:bg-slate-50 sm:flex-row sm:items-center sm:justify-between"
                      >
                        <div className="flex items-start gap-3.5">
                          <span className="rounded-lg bg-emerald-50 px-2.5 py-1.5 font-mono text-xs font-bold text-emerald-800">
                            {slot.code}
                          </span>
                          <div>
                            <h3 className="text-sm font-semibold text-slate-900">{slot.subject}</h3>
                            <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500">
                              <span className="inline-flex items-center gap-1">
                                <User className="h-3.5 w-3.5 text-slate-400" />
                                {slot.teacher}
                              </span>
                              <span className="inline-flex items-center gap-1">
                                <MapPin className="h-3.5 w-3.5 text-slate-400" />
                                Room {slot.room}
                              </span>
                            </div>
                          </div>
                        </div>
                        <div className="inline-flex items-center gap-1.5 self-start rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 sm:self-center">
                          <Clock className="h-3.5 w-3.5 text-emerald-700" />
                          {slot.time}
                        </div>
                      </div>
                    ))}
                  </div>
                </section>
              )
          )}
        </div>
      )}
    </div>
  );
}
