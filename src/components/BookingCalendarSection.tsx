import React, { useMemo, useState } from 'react';
import {
  Calendar as CalendarIcon,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Download,
  ExternalLink,
  MapPin,
} from 'lucide-react';
import { useBandData } from '../context/BandDataContext';
import type { BookingEventType, TourShow } from '../types';

const MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

const EVENT_TYPES: BookingEventType[] = [
  'Club / Theater',
  'Festival Slot',
  'Private Event',
  'Session / Broadcast',
];

function formatYmd(year: number, monthIndex: number, day: number): string {
  const mm = String(monthIndex + 1).padStart(2, '0');
  const dd = String(day).padStart(2, '0');
  return `${year}-${mm}-${dd}`;
}

function downloadShowIcs(show: TourShow) {
  const compactDate = show.date.replace(/-/g, '');
  const ics = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Glass Hollow//Tour Calendar//EN',
    'BEGIN:VEVENT',
    `UID:${show.id}@glasshollowband.com`,
    `DTSTART;VALUE=DATE:${compactDate}`,
    `SUMMARY:Glass Hollow at ${show.venue}`,
    `LOCATION:${show.venue}, ${show.city}`,
    `DESCRIPTION:${show.title} · Doors ${show.doorsTime}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');

  const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `glass-hollow-${show.date}.ics`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

function statusLabel(status: TourShow['status']): string {
  switch (status) {
    case 'confirmed':
      return 'Tickets Available';
    case 'low_tickets':
      return 'Low Tickets';
    case 'sold_out':
      return 'Sold Out';
    case 'blocked':
      return 'Studio Hold';
    case 'canceled':
      return 'Canceled';
  }
}

interface BookingCalendarSectionProps {
  externalFocusDate?: string | null;
}

export function BookingCalendarSection({ externalFocusDate }: BookingCalendarSectionProps) {
  const { shows, siteContent, submitBooking } = useBandData();

  // Default to Dec 2026 where the winter tour begins
  const [viewMode, setViewMode] = useState<'calendar' | 'list'>('calendar');
  const [currentYear, setCurrentYear] = useState(2026);
  const [currentMonth, setCurrentMonth] = useState(11); // 0-indexed: 11 = December

  const [selectedDate, setSelectedDate] = useState<string>(externalFocusDate || '2026-12-18');
  const [panelMode, setPanelMode] = useState<'book' | 'show'>('book');

  // Booking form state
  const [eventType, setEventType] = useState<BookingEventType>('Club / Theater');
  const [venueName, setVenueName] = useState('');
  const [city, setCity] = useState('');
  const [capacity, setCapacity] = useState('450');
  const [offerAmount, setOfferAmount] = useState('$2,500 Guarantee');
  const [contactName, setContactName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [confirmedRefId, setConfirmedRefId] = useState<string | null>(null);

  const showsByDate = useMemo(() => {
    const map = new Map<string, TourShow>();
    for (const s of shows) {
      map.set(s.date, s);
    }
    return map;
  }, [shows]);

  const selectedShow = showsByDate.get(selectedDate) ?? null;

  const calendarDays = useMemo(() => {
    const firstDay = new Date(currentYear, currentMonth, 1).getDay();
    const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
    const cells: (number | null)[] = [];
    for (let i = 0; i < firstDay; i++) cells.push(null);
    for (let d = 1; d <= daysInMonth; d++) cells.push(d);
    while (cells.length % 7 !== 0) cells.push(null);
    return cells;
  }, [currentYear, currentMonth]);

  const handlePrevMonth = () => {
    if (currentMonth === 0) {
      setCurrentMonth(11);
      setCurrentYear((y) => y - 1);
    } else {
      setCurrentMonth((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    if (currentMonth === 11) {
      setCurrentMonth(0);
      setCurrentYear((y) => y + 1);
    } else {
      setCurrentMonth((m) => m + 1);
    }
  };

  const handleSelectDay = (ymd: string) => {
    setSelectedDate(ymd);
    setConfirmedRefId(null);
    setSubmitError(null);
    const existingShow = showsByDate.get(ymd);
    if (existingShow) {
      setPanelMode('show');
    } else {
      setPanelMode('book');
    }
  };

  const handleSubmitBooking = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);

    if (!venueName.trim() || !city.trim() || !contactName.trim() || !contactEmail.trim()) {
      setSubmitError('Please complete all required venue and contact fields.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contactEmail.trim())) {
      setSubmitError('Please enter a valid contact email address.');
      return;
    }

    setSubmitting(true);
    try {
      const refId = await submitBooking({
        requestedDate: selectedDate,
        eventType,
        venueName,
        city,
        capacity: Number(capacity) || 300,
        offerAmount,
        contactName,
        contactEmail,
        notes,
      });
      setConfirmedRefId(refId);
      setVenueName('');
      setCity('');
      setNotes('');
    } catch (err: unknown) {
      setSubmitError(
        err instanceof Error ? err.message : 'Unable to submit booking request right now.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="shows" className="scroll-mt-20 border-b border-zinc-800/90 bg-[#0E0E11] py-16 lg:py-20">
      <div id="booking" className="scroll-mt-20 max-w-[1280px] mx-auto px-6 space-y-10">
        {/* Section Heading & View Mode Toggle */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <p className="text-xs font-medium uppercase tracking-wider text-zinc-400">
              Live Dates &amp; Venue Routing
            </p>
            <h2
              className="font-display text-3xl sm:text-4xl font-bold uppercase tracking-tight text-[#F4F4F5]"
              style={{ textWrap: 'balance' }}
            >
              Tour Calendar &amp; Show Booking
            </h2>
            <p className="text-sm text-zinc-400 leading-relaxed">
              Select a confirmed date for tickets and doors info, or click any open date on the
              calendar to submit a venue or festival booking offer directly to management.
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Tour schedule view"
            className="inline-flex items-center p-1 bg-[#16161B] border border-zinc-800 self-start"
          >
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === 'calendar'}
              onClick={() => setViewMode('calendar')}
              className={`px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                viewMode === 'calendar'
                  ? 'bg-[#E11D48] text-white'
                  : 'text-zinc-400 hover:text-white'
              }`}
            >
              Calendar &amp; Booking
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === 'list'}
              onClick={() => setViewMode('list')}
              className={`px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                viewMode === 'list'
                  ? 'bg-[#E11D48] text-white'
                  : 'text-zinc-400 hover:text-white'
              }`}
            >
              Tour Dates List
            </button>
          </div>
        </div>

        {viewMode === 'calendar' ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
            {/* Interactive Monthly Calendar */}
            <div className="lg:col-span-7 border border-zinc-800 bg-[#121216] p-5 sm:p-6 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between gap-4 pb-5 border-b border-zinc-800">
                  <div className="flex items-center gap-3">
                    <CalendarIcon className="w-4 h-4 text-[#E11D48]" aria-hidden="true" />
                    <h3 className="text-lg font-semibold text-[#F4F4F5] tabular-nums">
                      {MONTH_NAMES[currentMonth]} {currentYear}
                    </h3>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handlePrevMonth}
                      aria-label="Previous month"
                      className="p-2 border border-zinc-800 bg-[#18181D] text-zinc-300 hover:text-white hover:border-zinc-600 transition-colors cursor-pointer"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={handleNextMonth}
                      aria-label="Next month"
                      className="p-2 border border-zinc-800 bg-[#18181D] text-zinc-300 hover:text-white hover:border-zinc-600 transition-colors cursor-pointer"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Weekday Headers */}
                <div className="grid grid-cols-7 gap-1.5 pt-4 pb-2 text-center text-xs font-medium text-zinc-500">
                  {WEEKDAYS.map((day) => (
                    <div key={day} className="py-1">
                      {day}
                    </div>
                  ))}
                </div>

                {/* Day Cells */}
                <div className="grid grid-cols-7 gap-1.5">
                  {calendarDays.map((day, idx) => {
                    if (day === null) {
                      return (
                        <div
                          key={`empty-${idx}`}
                          className="min-h-[68px] sm:min-h-[78px] bg-[#0E0E11]/40 border border-zinc-900/60"
                        />
                      );
                    }

                    const ymd = formatYmd(currentYear, currentMonth, day);
                    const show = showsByDate.get(ymd);
                    const isSelected = selectedDate === ymd;

                    let stateStyles =
                      'bg-[#16161B] border-zinc-800/80 hover:border-zinc-600 text-zinc-200';
                    if (show?.status === 'blocked') {
                      stateStyles =
                        'bg-[#121215] border-zinc-800/40 text-zinc-500 hover:border-zinc-700';
                    } else if (show) {
                      stateStyles =
                        'bg-[#1B1318] border-[#E11D48]/50 hover:border-[#E11D48] text-white';
                    }

                    return (
                      <button
                        key={ymd}
                        type="button"
                        onClick={() => handleSelectDay(ymd)}
                        className={`min-h-[68px] sm:min-h-[78px] p-2 border text-left flex flex-col justify-between transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[#E11D48] ${stateStyles} ${
                          isSelected ? 'ring-2 ring-[#E11D48] ring-offset-1 ring-offset-[#121216]' : ''
                        }`}
                      >
                        <span className="font-mono text-xs tabular-nums font-medium">{day}</span>
                        {show ? (
                          <div className="space-y-0.5 overflow-hidden">
                            <p className="text-[11px] font-semibold leading-tight truncate text-zinc-100">
                              {show.status === 'blocked' ? 'Studio' : show.city.split(',')[0]}
                            </p>
                            <p className="text-[10px] leading-tight truncate text-zinc-400">
                              {show.status === 'sold_out'
                                ? 'Sold Out'
                                : show.status === 'low_tickets'
                                ? 'Low Tix'
                                : show.status === 'blocked'
                                ? 'Hold'
                                : 'Show'}
                            </p>
                          </div>
                        ) : (
                          <span className="text-[10px] text-zinc-500 hidden sm:inline">Open</span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Clean unboxed legend */}
              <div className="mt-6 pt-4 border-t border-zinc-800 flex flex-wrap items-center gap-5 text-xs text-zinc-400">
                <span className="inline-flex items-center gap-2">
                  <span className="w-2.5 h-2.5 bg-[#E11D48] inline-block" aria-hidden="true" />
                  Confirmed Tour Show
                </span>
                <span className="inline-flex items-center gap-2">
                  <span className="w-2.5 h-2.5 bg-[#16161B] border border-zinc-600 inline-block" aria-hidden="true" />
                  Open Date (Bookable)
                </span>
                <span className="inline-flex items-center gap-2">
                  <span className="w-2.5 h-2.5 bg-zinc-800 inline-block" aria-hidden="true" />
                  Studio Hold
                </span>
              </div>
            </div>

            {/* Right Panel: Selected Show Details OR Booking Inquiry Form */}
            <div className="lg:col-span-5 border border-zinc-800 bg-[#121216] p-6 flex flex-col justify-between">
              {panelMode === 'show' && selectedShow ? (
                <div className="space-y-6">
                  <div className="flex items-start justify-between gap-4 pb-4 border-b border-zinc-800">
                    <div className="space-y-1">
                      <p className="font-mono text-xs text-[#E11D48] tabular-nums">
                        {selectedShow.date} · {selectedShow.doorsTime}
                      </p>
                      <h3 className="text-xl font-bold text-[#F4F4F5]">{selectedShow.title}</h3>
                      <p className="text-sm text-zinc-400">
                        {selectedShow.venue} — {selectedShow.city}
                      </p>
                    </div>
                  </div>

                  <div className="space-y-3 text-sm">
                    <div className="flex items-center justify-between py-2 border-b border-zinc-800/70">
                      <span className="text-zinc-400">Status</span>
                      <span className="font-medium text-zinc-100">
                        {statusLabel(selectedShow.status)}
                      </span>
                    </div>
                    <div className="flex items-center justify-between py-2 border-b border-zinc-800/70">
                      <span className="text-zinc-400">Admission</span>
                      <span className="font-mono text-zinc-100 tabular-nums">
                        {selectedShow.ticketPrice || 'TBA'}
                      </span>
                    </div>
                    {selectedShow.notes && (
                      <p className="pt-2 text-zinc-300 leading-relaxed">{selectedShow.notes}</p>
                    )}
                  </div>

                  <div className="space-y-3 pt-2">
                    {selectedShow.ticketUrl &&
                      selectedShow.status !== 'sold_out' &&
                      selectedShow.status !== 'blocked' && (
                        <a
                          href={selectedShow.ticketUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold bg-[#E11D48] text-white hover:bg-[#BE123C] transition-colors"
                        >
                          <span>Get Tickets</span>
                          <ExternalLink className="w-4 h-4" aria-hidden="true" />
                        </a>
                      )}

                    <button
                      type="button"
                      onClick={() => downloadShowIcs(selectedShow)}
                      className="w-full inline-flex items-center justify-center gap-2 px-5 py-2.5 text-xs font-medium border border-zinc-700 text-zinc-200 hover:border-zinc-500 hover:text-white transition-colors cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Add Date to Calendar (.ics)</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setPanelMode('book')}
                      className="w-full py-2 text-xs text-zinc-400 hover:text-white underline underline-offset-4 cursor-pointer"
                    >
                      Want to book another date? Open Booking Form
                    </button>
                  </div>
                </div>
              ) : (
                <div className="space-y-5">
                  <div className="pb-4 border-b border-zinc-800 flex items-center justify-between gap-4">
                    <div>
                      <p className="font-mono text-xs text-[#E11D48] tabular-nums">
                        Selected Date: {selectedDate}
                      </p>
                      <h3 className="text-xl font-bold text-[#F4F4F5] mt-1">
                        Request Show Booking
                      </h3>
                    </div>
                    {selectedShow && (
                      <button
                        type="button"
                        onClick={() => setPanelMode('show')}
                        className="text-xs text-zinc-400 hover:text-white underline cursor-pointer"
                      >
                        View Show
                      </button>
                    )}
                  </div>

                  {confirmedRefId ? (
                    <div className="border border-emerald-800/70 bg-emerald-950/20 p-5 space-y-3">
                      <div className="flex items-center gap-2 text-emerald-400 text-sm font-semibold">
                        <CheckCircle2 className="w-4 h-4 shrink-0" />
                        <span>Booking Inquiry Received</span>
                      </div>
                      <p className="text-sm text-zinc-300 leading-relaxed">
                        Your show request for <strong className="text-white">{selectedDate}</strong>{' '}
                        has been logged for band management review.
                      </p>
                      <p className="font-mono text-xs text-zinc-400 tabular-nums">
                        Reference ID: {confirmedRefId}
                      </p>
                      <button
                        type="button"
                        onClick={() => setConfirmedRefId(null)}
                        className="mt-2 px-4 py-2 text-xs font-semibold bg-zinc-800 text-white hover:bg-zinc-700 transition-colors cursor-pointer"
                      >
                        Submit Another Date
                      </button>
                    </div>
                  ) : (
                    <form onSubmit={handleSubmitBooking} className="space-y-3.5">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <label className="block space-y-1">
                          <span className="text-xs text-zinc-400">Event Date</span>
                          <input
                            type="date"
                            required
                            value={selectedDate}
                            onChange={(e) => setSelectedDate(e.target.value)}
                            className="w-full px-3 py-2 text-sm font-mono bg-[#18181D] border border-zinc-800 text-white focus:outline-none focus:border-[#E11D48]"
                          />
                        </label>
                        <label className="block space-y-1">
                          <span className="text-xs text-zinc-400">Show Format</span>
                          <select
                            value={eventType}
                            onChange={(e) => setEventType(e.target.value as BookingEventType)}
                            className="w-full px-3 py-2 text-sm bg-[#18181D] border border-zinc-800 text-white focus:outline-none focus:border-[#E11D48]"
                          >
                            {EVENT_TYPES.map((t) => (
                              <option key={t} value={t}>
                                {t}
                              </option>
                            ))}
                          </select>
                        </label>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <label className="block space-y-1">
                          <span className="text-xs text-zinc-400">Venue Name *</span>
                          <input
                            type="text"
                            required
                            maxLength={120}
                            placeholder="e.g. Neumos"
                            value={venueName}
                            onChange={(e) => setVenueName(e.target.value)}
                            className="w-full px-3 py-2 text-sm bg-[#18181D] border border-zinc-800 text-white placeholder:text-zinc-600 focus:outline-none focus:border-[#E11D48]"
                          />
                        </label>
                        <label className="block space-y-1">
                          <span className="text-xs text-zinc-400">City &amp; State/Country *</span>
                          <input
                            type="text"
                            required
                            maxLength={120}
                            placeholder="e.g. Seattle, WA"
                            value={city}
                            onChange={(e) => setCity(e.target.value)}
                            className="w-full px-3 py-2 text-sm bg-[#18181D] border border-zinc-800 text-white placeholder:text-zinc-600 focus:outline-none focus:border-[#E11D48]"
                          />
                        </label>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <label className="block space-y-1">
                          <span className="text-xs text-zinc-400">Room Capacity</span>
                          <input
                            type="number"
                            min={10}
                            max={250000}
                            required
                            value={capacity}
                            onChange={(e) => setCapacity(e.target.value)}
                            className="w-full px-3 py-2 text-sm font-mono bg-[#18181D] border border-zinc-800 text-white focus:outline-none focus:border-[#E11D48]"
                          />
                        </label>
                        <label className="block space-y-1">
                          <span className="text-xs text-zinc-400">Guarantee / Offer *</span>
                          <input
                            type="text"
                            required
                            maxLength={40}
                            value={offerAmount}
                            onChange={(e) => setOfferAmount(e.target.value)}
                            className="w-full px-3 py-2 text-sm bg-[#18181D] border border-zinc-800 text-white focus:outline-none focus:border-[#E11D48]"
                          />
                        </label>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <label className="block space-y-1">
                          <span className="text-xs text-zinc-400">Promoter / Buyer Name *</span>
                          <input
                            type="text"
                            required
                            maxLength={100}
                            placeholder="Full name"
                            value={contactName}
                            onChange={(e) => setContactName(e.target.value)}
                            className="w-full px-3 py-2 text-sm bg-[#18181D] border border-zinc-800 text-white placeholder:text-zinc-600 focus:outline-none focus:border-[#E11D48]"
                          />
                        </label>
                        <label className="block space-y-1">
                          <span className="text-xs text-zinc-400">Contact Email *</span>
                          <input
                            type="email"
                            required
                            maxLength={140}
                            placeholder="buyer@venue.com"
                            value={contactEmail}
                            onChange={(e) => setContactEmail(e.target.value)}
                            className="w-full px-3 py-2 text-sm bg-[#18181D] border border-zinc-800 text-white placeholder:text-zinc-600 focus:outline-none focus:border-[#E11D48]"
                          />
                        </label>
                      </div>

                      <label className="block space-y-1">
                        <span className="text-xs text-zinc-400">Billing, Backline &amp; Notes</span>
                        <textarea
                          rows={2}
                          maxLength={1000}
                          placeholder="Load-in time, support acts, backline availability..."
                          value={notes}
                          onChange={(e) => setNotes(e.target.value)}
                          className="w-full px-3 py-2 text-sm bg-[#18181D] border border-zinc-800 text-white placeholder:text-zinc-600 focus:outline-none focus:border-[#E11D48]"
                        />
                      </label>

                      {submitError && (
                        <p className="text-xs text-red-400" role="alert">
                          {submitError}
                        </p>
                      )}

                      <button
                        type="submit"
                        disabled={submitting}
                        className="w-full px-5 py-3 text-sm font-semibold bg-[#E11D48] text-white hover:bg-[#BE123C] disabled:opacity-60 transition-colors cursor-pointer"
                      >
                        {submitting ? 'Submitting Booking...' : 'Submit Booking Request'}
                      </button>

                      <p className="text-[11px] text-zinc-500">
                        Direct routing desk: {siteContent.bookingEmail}
                      </p>
                    </form>
                  )}
                </div>
              )}
            </div>
          </div>
        ) : (
          /* Tour Dates List View */
          <div className="border border-zinc-800 bg-[#121216] divide-y divide-zinc-800/80">
            {shows
              .filter((s) => s.status !== 'canceled')
              .map((show) => (
                <div
                  key={show.id}
                  className="p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-[#16161B] transition-colors"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-8">
                    <span className="font-mono text-sm font-medium text-[#E11D48] tabular-nums w-28 shrink-0">
                      {show.date}
                    </span>
                    <div>
                      <h3 className="text-base font-semibold text-[#F4F4F5]">{show.venue}</h3>
                      <p className="text-xs text-zinc-400 flex items-center gap-1.5 mt-0.5">
                        <MapPin className="w-3 h-3 text-zinc-500" aria-hidden="true" />
                        <span>{show.city}</span>
                        <span aria-hidden="true">·</span>
                        <span>{show.doorsTime}</span>
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-4 self-start md:self-auto">
                    <span className="text-xs font-medium text-zinc-400 tabular-nums">
                      {statusLabel(show.status)} {show.ticketPrice ? `· ${show.ticketPrice}` : ''}
                    </span>
                    <button
                      type="button"
                      onClick={() => downloadShowIcs(show)}
                      className="px-3 py-1.5 text-xs font-medium border border-zinc-700 text-zinc-300 hover:text-white hover:border-zinc-500 transition-colors cursor-pointer"
                    >
                      .ICS
                    </button>
                    {show.ticketUrl &&
                      show.status !== 'sold_out' &&
                      show.status !== 'blocked' && (
                        <a
                          href={show.ticketUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-4 py-1.5 text-xs font-semibold bg-[#E11D48] text-white hover:bg-[#BE123C] transition-colors whitespace-nowrap shrink-0"
                        >
                          Tickets
                        </a>
                      )}
                  </div>
                </div>
              ))}
          </div>
        )}
      </div>
    </section>
  );
}
