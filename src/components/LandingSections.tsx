import { useMemo, useState } from 'react';
import {
  Calendar,
  MapPin,
  Users,
  ArrowRight,
  Search,
  ChevronLeft,
  ChevronRight,
  X,
  Ticket,
} from 'lucide-react';
import {
  EventCategory,
  EventDay,
  FestEvent,
  GalleryCategory,
  GalleryItem,
  HERO_IMAGE,
} from '../data/festData';
import { FestImage } from './FestImage';

interface LandingSectionsProps {
  events: FestEvent[];
  gallery: GalleryItem[];
  loadingEvents: boolean;
  onSelectEventForCheckout: (event: FestEvent) => void;
  onScrollToEvents: () => void;
  onScrollToSchedule: () => void;
}

const EVENT_CATEGORIES: ('All' | EventCategory)[] = [
  'All',
  'Technical',
  'Cultural',
  'Pro-Show',
  'Workshop',
  'Sports',
];

const SCHEDULE_DAYS: EventDay[] = ['Day 1 · Mar 19', 'Day 2 · Mar 20', 'Day 3 · Mar 21'];

const GALLERY_CATEGORIES: ('All' | GalleryCategory)[] = [
  'All',
  'Pro-Nite',
  'Technical',
  'Cultural',
  'Campus',
];

export function LandingSections({
  events,
  gallery,
  loadingEvents,
  onSelectEventForCheckout,
  onScrollToEvents,
  onScrollToSchedule,
}: LandingSectionsProps) {
  const [selectedCategory, setSelectedCategory] = useState<'All' | EventCategory>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDay, setSelectedDay] = useState<EventDay>('Day 1 · Mar 19');
  const [galleryCategory, setGalleryCategory] = useState<'All' | GalleryCategory>('All');
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const filteredEvents = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return events.filter((ev) => {
      const catMatch = selectedCategory === 'All' || ev.category === selectedCategory;
      const qMatch =
        !q ||
        ev.title.toLowerCase().includes(q) ||
        ev.venue.toLowerCase().includes(q) ||
        ev.description.toLowerCase().includes(q);
      return catMatch && qMatch;
    });
  }, [events, selectedCategory, searchQuery]);

  const scheduleEvents = useMemo(
    () => events.filter((ev) => ev.day === selectedDay),
    [events, selectedDay]
  );

  const filteredGallery = useMemo(
    () => gallery.filter((item) => galleryCategory === 'All' || item.category === galleryCategory),
    [gallery, galleryCategory]
  );

  const totalSeats = useMemo(
    () => events.reduce((acc, e) => acc + e.capacity, 0),
    [events]
  );

  return (
    <div>
      <section className="bg-white border-b border-zinc-200">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-between space-y-8">
              <div className="space-y-5">
                <p className="text-sm font-medium text-amber-800 tracking-wide">
                  March 19 – 21, 2027 · Central University Campus
                </p>
                <h1 className="font-display text-4xl sm:text-5xl lg:text-[3.5rem] font-bold tracking-tight text-zinc-950 leading-[1.06] text-wrap-balance">
                  Three Days of Code, Culture, and Live Stage
                </h1>
                <p className="text-base sm:text-lg text-zinc-600 leading-relaxed max-w-xl">
                  Ignitia 2k27 brings together student builders, choreographers, designers, and
                  live indie headliners across 72 hours of competitions, workshops, and pro-nite
                  performances.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-4 pt-2">
                <button
                  type="button"
                  onClick={onScrollToEvents}
                  className="inline-flex items-center gap-2 px-6 py-3 min-h-[44px] text-sm font-semibold text-white bg-zinc-950 rounded-lg hover:bg-zinc-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Register for Events
                  <ArrowRight className="w-4 h-4 text-amber-400" />
                </button>
                <button
                  type="button"
                  onClick={onScrollToSchedule}
                  className="inline-flex items-center gap-2 px-5 py-3 min-h-[44px] text-sm font-semibold text-zinc-900 border border-zinc-300 rounded-lg hover:bg-zinc-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Calendar className="w-4 h-4 text-zinc-600" />
                  View Fest Schedule
                </button>
              </div>
            </div>

            <div className="lg:col-span-6 relative rounded-xl overflow-hidden bg-zinc-900 min-h-[280px] lg:min-h-[400px] border border-zinc-200">
              <FestImage
                src={HERO_IMAGE}
                alt="Ignitia Campus Twilight Crowd and Main Stage"
                fallbackTitle="Ignitia 2k27 Main Courtyard"
                className="w-full h-full object-cover object-center lg:absolute lg:inset-0"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent pointer-events-none" />
              <div className="absolute bottom-0 left-0 right-0 p-5 sm:p-6 flex flex-wrap items-end justify-between gap-4 text-white">
                <div>
                  <p className="text-xs font-medium text-amber-300">Main Stage · Central Courtyard</p>
                  <p className="font-display text-lg sm:text-xl font-semibold">
                    Ignitia Pro-Nite &amp; Cultural Arena
                  </p>
                </div>
                <span className="font-mono text-xs tabular-nums text-zinc-200">
                  Doors 6:30 PM
                </span>
              </div>
            </div>
          </div>

          <div className="mt-12 pt-8 border-t border-zinc-200 grid grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8">
            <div>
              <p className="font-display text-2xl sm:text-3xl font-bold text-zinc-950 tabular-nums">
                {events.length}+
              </p>
              <p className="text-sm text-zinc-600 mt-1">Flagship Events &amp; Labs</p>
            </div>
            <div>
              <p className="font-display text-2xl sm:text-3xl font-bold text-zinc-950 tabular-nums">
                3 Days
              </p>
              <p className="text-sm text-zinc-600 mt-1">March 19 to 21, 2027</p>
            </div>
            <div>
              <p className="font-display text-2xl sm:text-3xl font-bold text-zinc-950 tabular-nums">
                ₹4,50,000
              </p>
              <p className="text-sm text-zinc-600 mt-1">Total Competition Prize Pool</p>
            </div>
            <div>
              <p className="font-display text-2xl sm:text-3xl font-bold text-zinc-950 tabular-nums">
                {totalSeats.toLocaleString('en-IN')}
              </p>
              <p className="text-sm text-zinc-600 mt-1">Total Pass Capacity</p>
            </div>
          </div>
        </div>
      </section>

      <section id="events" className="bg-zinc-50/70 border-b border-zinc-200 py-14 lg:py-20">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
            <div className="space-y-2 max-w-2xl">
              <p className="text-xs font-semibold tracking-wide text-amber-800">
                01. Registrations &amp; Passes
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-zinc-950">
                Events &amp; Ticket Lineup
              </h2>
              <p className="text-sm sm:text-base text-zinc-600">
                Reserve solo passes or team slots with instant QR ticket issuance via our sandbox
                test payment gateway.
              </p>
            </div>

            <div className="relative w-full lg:w-72 shrink-0">
              <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search events or venues..."
                aria-label="Search events or venues"
                className="w-full pl-10 pr-4 py-2.5 min-h-[42px] text-sm bg-white border border-zinc-300 rounded-lg text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-zinc-900"
              />
            </div>
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto pb-2 mb-8">
            <div className="inline-flex items-center gap-1 p-1 bg-zinc-200/70 rounded-lg">
              {EVENT_CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3.5 py-2 text-xs sm:text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    selectedCategory === cat
                      ? 'bg-white text-zinc-950 shadow-sm'
                      : 'text-zinc-600 hover:text-zinc-950'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {loadingEvents ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3].map((n) => (
                <div
                  key={n}
                  className="bg-white border border-zinc-200 rounded-xl overflow-hidden animate-pulse"
                >
                  <div className="aspect-[4/3] bg-zinc-200" />
                  <div className="p-6 space-y-3">
                    <div className="h-4 w-1/3 bg-zinc-200 rounded" />
                    <div className="h-6 w-3/4 bg-zinc-200 rounded" />
                    <div className="h-12 w-full bg-zinc-100 rounded" />
                  </div>
                </div>
              ))}
            </div>
          ) : filteredEvents.length === 0 ? (
            <div className="bg-white border border-zinc-200 rounded-xl p-10 text-center space-y-3">
              <p className="font-display text-lg font-semibold text-zinc-900">
                No matching events found
              </p>
              <p className="text-sm text-zinc-600">
                Try clearing your search filter or switching event categories.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSelectedCategory('All');
                  setSearchQuery('');
                }}
                className="px-4 py-2 text-sm font-medium text-white bg-zinc-900 rounded-lg hover:bg-zinc-800 cursor-pointer"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredEvents.map((event) => {
                const remaining = Math.max(0, event.capacity - event.registeredCount);
                const soldOut = event.status === 'Sold Out' || remaining === 0;
                const fillPct = Math.min(
                  100,
                  Math.round((event.registeredCount / Math.max(1, event.capacity)) * 100)
                );

                return (
                  <article
                    key={event.id}
                    className="bg-white border border-zinc-200 rounded-xl overflow-hidden flex flex-col justify-between transition-transform duration-150 hover:-translate-y-0.5"
                  >
                    <div>
                      <div className="aspect-[4/3] relative bg-zinc-900 overflow-hidden">
                        <FestImage
                          src={event.imageUrl}
                          alt={event.title}
                          fallbackTitle={event.title}
                          className="w-full h-full object-cover object-top"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-transparent to-transparent pointer-events-none" />
                        <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between text-xs font-medium text-white">
                          <span>{event.day}</span>
                          <span className="font-mono tabular-nums">
                            {event.price === 0 ? 'Free Entry' : `₹${event.price}`}
                          </span>
                        </div>
                      </div>

                      <div className="p-5 sm:p-6 space-y-3">
                        <div className="flex items-center flex-wrap gap-2 text-xs text-zinc-500 font-medium">
                          <span className="text-amber-800">{event.category}</span>
                          <span aria-hidden="true">·</span>
                          <span>{event.teamSize}</span>
                          <span aria-hidden="true">·</span>
                          <span
                            className={
                              soldOut
                                ? 'text-red-700 font-semibold'
                                : event.status === 'Filling Fast'
                                ? 'text-amber-800 font-semibold'
                                : 'text-emerald-800'
                            }
                          >
                            {soldOut ? 'Sold Out' : event.status}
                          </span>
                        </div>

                        <h3 className="font-display text-xl font-bold text-zinc-950 leading-snug">
                          {event.title}
                        </h3>

                        <p className="text-sm text-zinc-600 leading-relaxed line-clamp-3">
                          {event.description}
                        </p>

                        <div className="pt-2 space-y-1.5 text-xs text-zinc-600">
                          <div className="flex items-center gap-2">
                            <Calendar className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
                            <span className="truncate">{event.timeSlot}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <MapPin className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
                            <span className="truncate">{event.venue}</span>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="px-5 sm:px-6 pb-5 sm:pb-6 pt-3 border-t border-zinc-100 space-y-3">
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between text-xs text-zinc-500 tabular-nums">
                          <span>{remaining} seats remaining</span>
                          <span>{fillPct}% booked</span>
                        </div>
                        <div className="w-full h-1.5 bg-zinc-100 rounded-full overflow-hidden">
                          <div
                            className={`h-full rounded-full ${
                              soldOut
                                ? 'bg-red-600'
                                : fillPct > 75
                                ? 'bg-amber-600'
                                : 'bg-zinc-900'
                            }`}
                            style={{ width: `${fillPct}%` }}
                          />
                        </div>
                      </div>

                      <button
                        type="button"
                        disabled={soldOut || event.status === 'Completed'}
                        onClick={() => onSelectEventForCheckout(event)}
                        className={`w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[44px] text-sm font-semibold rounded-lg transition-colors whitespace-nowrap ${
                          soldOut || event.status === 'Completed'
                            ? 'bg-zinc-100 text-zinc-400 cursor-not-allowed'
                            : 'bg-zinc-950 text-white hover:bg-zinc-800 cursor-pointer'
                        }`}
                      >
                        <Ticket className="w-4 h-4 text-amber-400" />
                        {soldOut
                          ? 'Registrations Closed'
                          : event.price === 0
                          ? 'Claim Free Pass'
                          : `Register · ₹${event.price}`}
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </section>

      <section id="schedule" className="bg-white border-b border-zinc-200 py-14 lg:py-20">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
            <div className="space-y-2 max-w-2xl">
              <p className="text-xs font-semibold tracking-wide text-amber-800">
                02. Three-Day Timetable
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-zinc-950">
                Live Festival Schedule
              </h2>
              <p className="text-sm sm:text-base text-zinc-600">
                Synced directly with organizer logistics. Select a festival day to inspect stage
                timings, venues, and pass availability.
              </p>
            </div>

            <div className="inline-flex items-center gap-1 p-1 bg-zinc-100 rounded-lg self-start md:self-auto">
              {SCHEDULE_DAYS.map((day) => (
                <button
                  key={day}
                  type="button"
                  onClick={() => setSelectedDay(day)}
                  className={`px-3.5 py-2 text-xs sm:text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    selectedDay === day
                      ? 'bg-zinc-950 text-white'
                      : 'text-zinc-600 hover:text-zinc-950'
                  }`}
                >
                  {day}
                </button>
              ))}
            </div>
          </div>

          <div className="border border-zinc-200 rounded-xl overflow-hidden divide-y divide-zinc-200">
            {scheduleEvents.length === 0 ? (
              <div className="p-8 text-center text-sm text-zinc-500">
                No sessions scheduled for {selectedDay} yet.
              </div>
            ) : (
              scheduleEvents.map((ev) => {
                const soldOut = ev.status === 'Sold Out' || ev.registeredCount >= ev.capacity;
                return (
                  <div
                    key={ev.id}
                    className="p-5 sm:p-6 bg-white hover:bg-zinc-50/80 transition-colors grid grid-cols-1 md:grid-cols-12 gap-4 items-center"
                  >
                    <div className="md:col-span-3">
                      <p className="font-mono text-sm font-semibold text-zinc-950 tabular-nums">
                        {ev.timeSlot}
                      </p>
                      <p className="text-xs text-zinc-500 mt-0.5">{ev.venue}</p>
                    </div>

                    <div className="md:col-span-5 space-y-1">
                      <div className="flex items-center gap-2 text-xs text-zinc-500">
                        <span className="text-amber-800 font-medium">{ev.category}</span>
                        <span aria-hidden="true">·</span>
                        <span>{ev.teamSize}</span>
                      </div>
                      <h3 className="font-display text-lg font-bold text-zinc-950">{ev.title}</h3>
                    </div>

                    <div className="md:col-span-2 flex items-center gap-2 text-xs text-zinc-600 tabular-nums">
                      <Users className="w-4 h-4 text-zinc-400 shrink-0" />
                      <span>
                        {ev.registeredCount}/{ev.capacity}
                      </span>
                    </div>

                    <div className="md:col-span-2 flex md:justify-end">
                      <button
                        type="button"
                        disabled={soldOut}
                        onClick={() => onSelectEventForCheckout(ev)}
                        className={`px-4 py-2 min-h-[40px] text-xs font-semibold rounded-lg whitespace-nowrap shrink-0 transition-colors ${
                          soldOut
                            ? 'bg-zinc-100 text-zinc-400 cursor-not-allowed'
                            : 'bg-zinc-950 text-white hover:bg-zinc-800 cursor-pointer'
                        }`}
                      >
                        {soldOut
                          ? 'Full'
                          : ev.price === 0
                          ? 'Book Free'
                          : `Book · ₹${ev.price}`}
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </section>

      <section id="gallery" className="bg-zinc-950 text-white py-14 lg:py-20">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
            <div className="space-y-2 max-w-2xl">
              <p className="text-xs font-semibold tracking-wide text-amber-400">
                03. Photo Archive
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-white">
                Moments from the Campus Stage
              </h2>
              <p className="text-sm sm:text-base text-zinc-400">
                Documentary frames captured across pro-nite concerts, overnight build sprints, and
                courtyard showcases.
              </p>
            </div>

            <div className="inline-flex items-center gap-1 p-1 bg-zinc-900 border border-zinc-800 rounded-lg self-start md:self-auto overflow-x-auto">
              {GALLERY_CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setGalleryCategory(cat)}
                  className={`px-3.5 py-2 text-xs sm:text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    galleryCategory === cat
                      ? 'bg-amber-500 text-zinc-950 font-semibold'
                      : 'text-zinc-300 hover:text-white'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredGallery.map((photo, idx) => (
              <button
                key={photo.id}
                type="button"
                onClick={() => setLightboxIndex(idx)}
                className="group relative aspect-[4/3] rounded-xl overflow-hidden bg-zinc-900 border border-zinc-800 text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-amber-400"
              >
                <FestImage
                  src={photo.imageUrl}
                  alt={photo.title}
                  fallbackTitle={photo.title}
                  className="w-full h-full object-cover object-top transition-transform duration-300 group-hover:scale-[1.03]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent" />
                <div className="absolute bottom-0 left-0 right-0 p-4 sm:p-5">
                  <div className="flex items-center gap-2 text-xs text-amber-300 mb-1">
                    <span>{photo.category}</span>
                    <span aria-hidden="true">·</span>
                    <span>{photo.year}</span>
                  </div>
                  <p className="font-display text-base sm:text-lg font-semibold text-white">
                    {photo.title}
                  </p>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {lightboxIndex !== null && filteredGallery[lightboxIndex] && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Gallery photo viewer"
          className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4"
        >
          <button
            type="button"
            onClick={() => setLightboxIndex(null)}
            aria-label="Close photo viewer"
            className="absolute top-4 right-4 w-11 h-11 rounded-full bg-zinc-900 text-white flex items-center justify-center hover:bg-zinc-800 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>

          <button
            type="button"
            onClick={() =>
              setLightboxIndex(
                (lightboxIndex - 1 + filteredGallery.length) % filteredGallery.length
              )
            }
            aria-label="Previous photo"
            className="hidden sm:flex w-11 h-11 rounded-full bg-zinc-900 text-white items-center justify-center hover:bg-zinc-800 mr-4 cursor-pointer shrink-0"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>

          <div className="max-w-4xl w-full bg-zinc-950 border border-zinc-800 rounded-xl overflow-hidden">
            <div className="aspect-[16/10] bg-black">
              <FestImage
                src={filteredGallery[lightboxIndex].imageUrl}
                alt={filteredGallery[lightboxIndex].title}
                fallbackTitle={filteredGallery[lightboxIndex].title}
                className="w-full h-full object-contain"
              />
            </div>
            <div className="p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-t border-zinc-800">
              <div>
                <p className="text-xs text-amber-400 font-medium">
                  {filteredGallery[lightboxIndex].category} · {filteredGallery[lightboxIndex].year}
                </p>
                <h3 className="font-display text-lg font-semibold text-white mt-0.5">
                  {filteredGallery[lightboxIndex].title}
                </h3>
                <p className="text-sm text-zinc-400 mt-1">
                  {filteredGallery[lightboxIndex].caption}
                </p>
              </div>
              <div className="flex sm:hidden items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    setLightboxIndex(
                      (lightboxIndex - 1 + filteredGallery.length) % filteredGallery.length
                    )
                  }
                  className="px-4 py-2 bg-zinc-900 text-white text-xs rounded-lg"
                >
                  Previous
                </button>
                <button
                  type="button"
                  onClick={() => setLightboxIndex((lightboxIndex + 1) % filteredGallery.length)}
                  className="px-4 py-2 bg-zinc-900 text-white text-xs rounded-lg"
                >
                  Next
                </button>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setLightboxIndex((lightboxIndex + 1) % filteredGallery.length)}
            aria-label="Next photo"
            className="hidden sm:flex w-11 h-11 rounded-full bg-zinc-900 text-white items-center justify-center hover:bg-zinc-800 ml-4 cursor-pointer shrink-0"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      )}
    </div>
  );
}
