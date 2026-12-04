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

    </div>
  );
}