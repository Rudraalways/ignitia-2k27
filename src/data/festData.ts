export type EventCategory = 'Technical' | 'Cultural' | 'Pro-Show' | 'Workshop' | 'Sports';
export type EventDay = 'Day 1 · Mar 19' | 'Day 2 · Mar 20' | 'Day 3 · Mar 21';
export type EventStatus = 'Open' | 'Filling Fast' | 'Sold Out' | 'Completed';
export type GalleryCategory = 'Pro-Nite' | 'Technical' | 'Cultural' | 'Campus';
export type PaymentMethod = 'Test Card' | 'Test UPI' | 'Test Netbanking' | 'Free Pass';
export type PaymentStatus = 'Paid (Test)' | 'Refunded' | 'Pending';
export type TicketStatus = 'Active' | 'Checked In' | 'Cancelled';

export interface FestEvent {
  id: string;
  title: string;
  category: EventCategory;
  day: EventDay;
  timeSlot: string;
  venue: string;
  description: string;
  price: number;
  capacity: number;
  registeredCount: number;
  teamSize: string;
  status: EventStatus;
  imageUrl: string;
  featured: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface Registration {
  id: string;
  ticketCode: string;
  userId: string;
  eventId: string;
  eventTitle: string;
  eventDay: string;
  eventTimeSlot: string;
  eventVenue: string;
  attendeeName: string;
  attendeeEmail: string;
  attendeePhone: string;
  college: string;
  quantity: number;
  amountPaid: number;
  paymentMethod: PaymentMethod;
  paymentRef: string;
  paymentStatus: PaymentStatus;
  ticketStatus: TicketStatus;
  checkedIn: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface GalleryItem {
  id: string;
  title: string;
  category: GalleryCategory;
  year: string;
  caption: string;
  imageUrl: string;
  featured: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export const HERO_IMAGE = '/images/campus-crowd.webp';
export const LOGO_URL = '/images/logo.png';
export const ADMIN_EMAIL = '2k24.cs1n.2411033@gmail.com';
export const MAX_PASSES_PER_ORDER = 5;

export const IMAGE_PRESETS = [
  { label: 'Campus Crowd & Twilight Courtyard', url: '/images/campus-crowd.webp' },
  { label: 'Pro-Nite Headliner Live Stage', url: '/images/pronite-headliner.webp' },
  { label: 'Ignitia Pro-Nite & Rock Arena', url: '/images/main-stage.webp' },
  { label: 'Live Fusion & Rock Band', url: '/images/fusion-band.webp' },
  { label: 'Contemporary Choreography Stage', url: '/images/contemporary-dance.webp' },
  { label: 'Western Crew Dance Finals', url: '/images/western-crew.webp' },
  { label: 'Classical Fusion Duet', url: '/images/classical-duet.webp' },
  { label: 'Spotlight Ensemble Dance', url: '/images/spotlight-finale.webp' },
  { label: 'Classical Odissi Solo', url: '/images/odissi-solo.webp' },
  { label: 'Cultural Harmony Ensemble', url: '/images/group-formation.webp' },
  { label: 'Ignitia Cultural Folk Troupe', url: '/images/folk-troupe.webp' },
  { label: 'Opening Ceremony Inauguration', url: '/images/inauguration.webp' },
];

export const DEFAULT_EVENTS: FestEvent[] = [
  {
    id: 'ignitia-hack-27',
    title: 'Ignitia 24H National Hackathon',
    category: 'Technical',
    day: 'Day 1 · Mar 19',
    timeSlot: '09:30 AM - 09:30 AM (+1)',
    venue: 'Innovation Center · Hall A',
    description:
      'Build working prototypes across AI systems, civic tech, and autonomous robotics in 24 nonstop hours with industry mentors and ₹1,50,000 prize pool.',
    price: 399,
    capacity: 240,
    registeredCount: 168,
    teamSize: '2-4 Members',
    status: 'Filling Fast',
    imageUrl: '/images/inauguration.webp',
    featured: true,
  },
  {
    id: 'aether-choreo-clash',
    title: 'Aether Choreography Clash',
    category: 'Cultural',
    day: 'Day 2 · Mar 20',
    timeSlot: '05:00 PM - 08:00 PM',
    venue: 'Main Auditorium',
    description:
      'Inter-collegiate contemporary, classical fusion, and street crew dance championship judged by national touring choreographers.',
    price: 299,
    capacity: 300,
    registeredCount: 194,
    teamSize: '6-14 Members',
    status: 'Open',
    imageUrl: '/images/contemporary-dance.webp',
    featured: true,
  },
  {
    id: 'solstice-pronite-live',
    title: 'Solstice Pro-Nite Concert',
    category: 'Pro-Show',
    day: 'Day 3 · Mar 21',
    timeSlot: '07:30 PM - 11:00 PM',
    venue: 'Central Amphitheater',
    description:
      'Flagship closing night concert featuring live headliner vocals, rock sets, and full stage production under the campus skyline.',
    price: 599,
    capacity: 1500,
    registeredCount: 1180,
    teamSize: 'Solo Pass',
    status: 'Filling Fast',
    imageUrl: '/images/pronite-headliner.webp',
    featured: true,
  },
  {
    id: 'battle-of-bands',
    title: 'Aafat Battle of Bands',
    category: 'Cultural',
    day: 'Day 2 · Mar 20',
    timeSlot: '06:30 PM - 09:30 PM',
    venue: 'Central Stage · Main Lawn',
    description:
      'High-voltage live rock and indie fusion showdown featuring visiting collegiate bands, acoustic percussionists, and touring sound engineers.',
    price: 249,
    capacity: 400,
    registeredCount: 215,
    teamSize: '4-8 Members',
    status: 'Open',
    imageUrl: '/images/fusion-band.webp',
    featured: false,
  },
];

export const DEFAULT_GALLERY: GalleryItem[] = [
  {
    id: 'gal-campus-twilight',
    title: 'Main Lawn Twilight Crowd',
    category: 'Campus',
    year: 'Ignitia 2K26',
    caption: 'Thousands of students gathered across the brick courtyard ahead of the Ignitia Pro-Nite concert.',
    imageUrl: '/images/campus-crowd.webp',
    featured: true,
  },
];

export function makeSlug(text: string): string {
  return (
    text
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9_-]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 64) || `item-${Date.now()}`
  );
}

export function generateTicketCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let suffix = '';
  for (let i = 0; i < 6; i++) {
    suffix += chars[Math.floor(Math.random() * chars.length)];
  }
  return `IGN27-${suffix}`;
}
