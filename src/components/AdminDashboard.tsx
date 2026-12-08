import { useEffect, useMemo, useState } from 'react';
import { User } from 'firebase/auth';
import {
  collection,
  doc,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  deleteDoc,
  writeBatch,
} from 'firebase/firestore';
import {
  ShieldCheck,
  Search,
  Download,
  Plus,
  CheckCircle2,
  XCircle,
  Edit3,
  Trash2,
  Users,
  Calendar,
  Image as ImageIcon,
  UserPlus,
  LogIn,
  UploadCloud,
  X,
} from 'lucide-react';
import { db } from '../firebase';
import {
  ADMIN_EMAIL,
  DEFAULT_EVENTS,
  DEFAULT_GALLERY,
  EventCategory,
  EventDay,
  EventStatus,
  FestEvent,
  GalleryCategory,
  GalleryItem,
  IMAGE_PRESETS,
  Registration,
  makeSlug,
} from '../data/festData';

interface AdminRoleRecord {
  id: string;
  uid: string;
  email: string;
  role: string;
  addedBy: string;
}

interface AdminDashboardProps {
  user: User | null;
  authReady: boolean;
  isAdmin: boolean;
  onSignIn: () => void;
  onBackHome: () => void;
}

type AdminTab = 'attendees' | 'events' | 'gallery' | 'team';

const EMPTY_EVENT: FestEvent = {
  id: '',
  title: '',
  category: 'Technical',
  day: 'Day 1 · Mar 19',
  timeSlot: '10:00 AM - 01:00 PM',
  venue: 'Main Auditorium',
  description: '',
  price: 299,
  capacity: 200,
  registeredCount: 0,
  teamSize: 'Solo',
  status: 'Open',
  imageUrl: IMAGE_PRESETS[0].url,
  featured: false,
};

export function AdminDashboard({
  user,
  authReady,
  isAdmin,
  onSignIn,
  onBackHome,
}: AdminDashboardProps) {
  const [activeTab, setActiveTab] = useState<AdminTab>('attendees');
  const [registrations, setRegistrations] = useState<Registration[]>([]);
  const [events, setEvents] = useState<FestEvent[]>([]);
  const [gallery, setGallery] = useState<GalleryItem[]>([]);
  const [admins, setAdmins] = useState<AdminRoleRecord[]>([]);
  const [loadingData, setLoadingData] = useState(true);

  const [attendeeSearch, setAttendeeSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | 'Checked In' | 'Active' | 'Cancelled'>('All');
  const [seeding, setSeeding] = useState(false);
  const [actionNotice, setActionNotice] = useState<string | null>(null);

  const [eventForm, setEventForm] = useState<FestEvent | null>(null);
  const [isNewEvent, setIsNewEvent] = useState(false);

  const [galTitle, setGalTitle] = useState('');
  const [galCategory, setGalCategory] = useState<GalleryCategory>('Campus');
  const [galYear, setGalYear] = useState('Ignitia 2K27');
  const [galCaption, setGalCaption] = useState('');
  const [galImageUrl, setGalImageUrl] = useState(IMAGE_PRESETS[4].url);

  const [newAdminUid, setNewAdminUid] = useState('');
  const [newAdminEmail, setNewAdminEmail] = useState('');

  useEffect(() => {
    if (!authReady || !user || !isAdmin) {
      setLoadingData(false);
      return;
    }

    setLoadingData(true);

    const onSnapshotErr = (label: string) => (err: unknown) => {
      console.error(`Failed to load ${label}:`, err);
      setLoadingData(false);
    };

    const unsubRegs = onSnapshot(
      query(collection(db, 'registrations'), limit(100)),
      (snap) => {
        setRegistrations(
          snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Registration, 'id'>) }))
        );
        setLoadingData(false);
      },
      onSnapshotErr('registrations')
    );

    const unsubEvents = onSnapshot(
      query(collection(db, 'events'), limit(50)),
      (snap) => {
        setEvents(snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<FestEvent, 'id'>) })));
      },
      onSnapshotErr('events')
    );

    const unsubGallery = onSnapshot(
      query(collection(db, 'gallery'), limit(50)),
      (snap) => {
        setGallery(snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<GalleryItem, 'id'>) })));
      },
      onSnapshotErr('gallery')
    );

    const unsubAdmins = onSnapshot(
      query(collection(db, 'admins'), limit(25)),
      (snap) => {
        setAdmins(
          snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<AdminRoleRecord, 'id'>) }))
        );
      },
      onSnapshotErr('admins')
    );

    return () => {
      unsubRegs();
      unsubEvents();
      unsubGallery();
      unsubAdmins();
    };
  }, [authReady, user, isAdmin]);

  const filteredAttendees = useMemo(() => {
    const q = attendeeSearch.trim().toLowerCase();
    return registrations.filter((r) => {
      const statusOk = statusFilter === 'All' || r.ticketStatus === statusFilter;
      const queryOk =
        !q ||
        r.ticketCode.toLowerCase().includes(q) ||
        r.attendeeName.toLowerCase().includes(q) ||
        r.attendeeEmail.toLowerCase().includes(q) ||
        r.college.toLowerCase().includes(q) ||
        r.eventTitle.toLowerCase().includes(q);
      return statusOk && queryOk;
    });
  }, [registrations, attendeeSearch, statusFilter]);

  const kpis = useMemo(() => {
    const activeRegs = registrations.filter((r) => r.ticketStatus !== 'Cancelled');
    const totalPasses = activeRegs.reduce((sum, r) => sum + (r.quantity || 1), 0);
    const revenue = activeRegs
      .filter((r) => r.paymentStatus === 'Paid (Test)')
      .reduce((sum, r) => sum + (r.amountPaid || 0), 0);
    const checkedInCount = activeRegs.filter((r) => r.checkedIn).length;
    return {
      totalBookings: registrations.length,
      totalPasses,
      revenue,
      checkedInCount,
      liveEvents: events.length,
    };
  }, [registrations, events]);

  const handlePublishStarterCatalog = async () => {
    if (!user || !isAdmin || seeding) return;
    setSeeding(true);
    try {
      const batch = writeBatch(db);
      DEFAULT_EVENTS.slice(0, 6).forEach((ev) => {
        batch.set(doc(db, 'events', ev.id), {
          ...ev,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      });
      DEFAULT_GALLERY.slice(0, 4).forEach((item) => {
        batch.set(doc(db, 'gallery', item.id), {
          title: item.title,
          category: item.category,
          year: item.year,
          caption: item.caption,
          imageUrl: item.imageUrl,
          featured: item.featured,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      });
      await batch.commit();
      setActionNotice('Published 6 starter events and 4 gallery highlights to Firestore.');
    } catch (error) {
      console.error('Starter catalog publish error:', error);
      setActionNotice('Could not publish starter catalog. Check permissions and try again.');
    } finally {
      setSeeding(false);
    }
  };

  const handleToggleCheckIn = async (reg: Registration) => {
    try {
      const nextCheckedIn = !reg.checkedIn;
      await updateDoc(doc(db, 'registrations', reg.id), {
        checkedIn: nextCheckedIn,
        ticketStatus: nextCheckedIn ? 'Checked In' : 'Active',
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      console.error('Check-in update error:', error);
      setActionNotice('Failed to update attendee check-in status.');
    }
  };

  const handleRefundCancel = async (reg: Registration) => {
    try {
      await updateDoc(doc(db, 'registrations', reg.id), {
        ticketStatus: 'Cancelled',
        paymentStatus: reg.amountPaid > 0 ? 'Refunded' : reg.paymentStatus,
        checkedIn: false,
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      console.error('Cancel registration error:', error);
      setActionNotice('Failed to cancel registration.');
    }
  };

  const handleDeleteRegistration = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'registrations', id));
    } catch (error) {
      console.error('Delete registration error:', error);
      setActionNotice('Failed to remove registration record.');
    }
  };

  const handleExportCsv = () => {
    const headers = [
      'Ticket Code',
      'Attendee Name',
      'Email',
      'Phone',
      'College',
      'Event',
      'Quantity',
      'Amount Paid',
      'Payment Method',
      'Payment Ref',
      'Ticket Status',
      'Checked In',
    ];
    const rows = filteredAttendees.map((r) => [
      r.ticketCode,
      r.attendeeName,
      r.attendeeEmail,
      r.attendeePhone,
      r.college,
      r.eventTitle,
      String(r.quantity),
      String(r.amountPaid),
      r.paymentMethod,
      r.paymentRef,
      r.ticketStatus,
      r.checkedIn ? 'Yes' : 'No',
    ]);
    const csv = [headers, ...rows]
      .map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(','))
      .join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `ignitia-2k27-attendees-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const openNewEventModal = () => {
    setIsNewEvent(true);
    setEventForm({ ...EMPTY_EVENT });
  };

  const openEditEventModal = (ev: FestEvent) => {
    setIsNewEvent(false);
    setEventForm({ ...ev });
  };

  const handleSaveEvent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!eventForm) return;
    const cleanTitle = eventForm.title.trim().slice(0, 120);
    const cleanDesc = eventForm.description.trim().slice(0, 800);
    const cleanVenue = eventForm.venue.trim().slice(0, 100);
    const cleanTimeSlot = eventForm.timeSlot.trim().slice(0, 50);
    const cleanTeamSize = eventForm.teamSize.trim().slice(0, 40);

    if (cleanTitle.length < 2 || cleanDesc.length < 5 || cleanVenue.length < 2) {
      setActionNotice('Please fill out event title, venue, and description.');
      return;
    }

    const priceNum = Math.max(0, Math.min(50000, Number(eventForm.price) || 0));
    const capacityNum = Math.max(1, Math.min(10000, Math.round(Number(eventForm.capacity) || 100)));
    const eventId = isNewEvent ? makeSlug(cleanTitle) : eventForm.id;

    try {
      const commonFields = {
        title: cleanTitle,
        category: eventForm.category,
        day: eventForm.day,
        timeSlot: cleanTimeSlot || '10:00 AM - 01:00 PM',
        venue: cleanVenue,
        description: cleanDesc,
        price: priceNum,
        capacity: capacityNum,
        teamSize: cleanTeamSize || 'Solo',
        status: eventForm.status,
        imageUrl: eventForm.imageUrl.trim().slice(0, 500),
        featured: eventForm.featured,
        updatedAt: serverTimestamp(),
      };

      if (isNewEvent) {
        await setDoc(doc(db, 'events', eventId), {
          id: eventId,
          ...commonFields,
          registeredCount: 0,
          createdAt: serverTimestamp(),
        });
        setActionNotice(`Created event "${cleanTitle}".`);
      } else {
        await updateDoc(doc(db, 'events', eventId), commonFields);
        setActionNotice(`Updated event "${cleanTitle}".`);
      }
      setEventForm(null);
    } catch (error) {
      console.error('Save event error:', error);
      setActionNotice('Failed to save event. Check field values and try again.');
    }
  };

  const handleDeleteEvent = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'events', id));
      setActionNotice('Event removed from live schedule.');
    } catch (error) {
      console.error('Delete event error:', error);
      setActionNotice('Failed to delete event.');
    }
  };

  const handleAddGalleryItem = async (e: React.FormEvent) => {
    e.preventDefault();
    const title = galTitle.trim().slice(0, 120);
    const caption = galCaption.trim().slice(0, 300);
    if (title.length < 2 || caption.length < 2) {
      setActionNotice('Provide both a gallery title and caption.');
      return;
    }
    const id = makeSlug(`${title}-${Date.now()}`);
    try {
      await setDoc(doc(db, 'gallery', id), {
        title,
        category: galCategory,
        year: galYear.trim().slice(0, 20) || 'Ignitia 2K27',
        caption,
        imageUrl: galImageUrl.trim().slice(0, 500),
        featured: true,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setGalTitle('');
      setGalCaption('');
      setActionNotice(`Added "${title}" to gallery.`);
    } catch (error) {
      console.error('Add gallery error:', error);
      setActionNotice('Failed to publish gallery photo.');
    }
  };

  const handleDeleteGalleryItem = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'gallery', id));
    } catch (error) {
      console.error('Delete gallery error:', error);
      setActionNotice('Failed to delete gallery photo.');
    }
  };

  const handleAddAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    const uid = newAdminUid.trim();
    const email = newAdminEmail.trim();
    if (!/^[a-zA-Z0-9_-]+$/.test(uid) || !email.includes('@')) {
      setActionNotice('Enter a valid Firebase UID and email address.');
      return;
    }
    try {
      await setDoc(doc(db, 'admins', uid), {
        uid,
        email: email.slice(0, 120),
        role: 'Organizer Admin',
        addedBy: user.uid,
        createdAt: serverTimestamp(),
      });
      setNewAdminUid('');
      setNewAdminEmail('');
      setActionNotice(`Added organizer access for ${email}.`);
    } catch (error) {
      console.error('Add organizer error:', error);
      setActionNotice('Failed to add co-organizer.');
    }
  };

  if (!authReady) {
    return (
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="h-48 rounded-xl bg-zinc-100 animate-pulse" />
      </div>
    );
  }

  if (!user) {
    return (
      <section className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-16 min-h-[70vh] flex items-center justify-center">
        <div className="max-w-md w-full bg-zinc-50 border border-zinc-200 rounded-2xl p-8 text-center space-y-5">
          <div className="w-12 h-12 rounded-xl bg-zinc-950 text-amber-400 flex items-center justify-center mx-auto">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div className="space-y-1.5">
            <h1 className="font-display text-2xl font-bold text-zinc-950">
              Organizer Admin Dashboard
            </h1>
            <p className="text-sm text-zinc-600">
              Sign in with an authorized Ignitia 2k27 organizer Google account to manage live
              attendees, check-ins, schedules, and gallery updates.
            </p>
          </div>
          <button
            type="button"
            onClick={onSignIn}
            className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 min-h-[44px] text-sm font-semibold text-white bg-zinc-950 rounded-lg hover:bg-zinc-800 cursor-pointer"
          >
            <LogIn className="w-4 h-4 text-amber-400" />
            Sign In as Organizer
          </button>
        </div>
      </section>
    );
  }

  if (!isAdmin) {
    return (
      <section className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-16 min-h-[70vh] flex items-center justify-center">
        <div className="max-w-lg w-full bg-white border border-zinc-200 rounded-2xl p-8 text-center space-y-5">
          <div className="w-12 h-12 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center mx-auto">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div className="space-y-2">
            <h1 className="font-display text-2xl font-bold text-zinc-950">
              Organizer Permissions Required
            </h1>
            <p className="text-sm text-zinc-600">
              You are signed in as <strong className="text-zinc-900">{user.email}</strong> (UID:{' '}
              <code className="font-mono text-xs bg-zinc-100 px-1.5 py-0.5 rounded">{user.uid}</code>
              ), which does not have organizer privileges.
            </p>
            <p className="text-xs text-zinc-500">
              Lead organizer access is active for {ADMIN_EMAIL}, who can grant access to your UID
              from the Organizer Team tab.
            </p>
          </div>
          <button
            type="button"
            onClick={onBackHome}
            className="px-5 py-2.5 text-sm font-semibold text-white bg-zinc-950 rounded-lg hover:bg-zinc-800 cursor-pointer"
          >
            Return to Festival Site
          </button>
        </div>
      </section>
    );
  }

  return (
    <section className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-10 min-h-[78vh] space-y-8">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-6 border-b border-zinc-200">
        <div>
          <p className="text-xs font-semibold text-amber-800">
            Organizers / Real-Time Operations
          </p>
          <h1 className="font-display text-3xl font-bold text-zinc-950 mt-1">
            Ignitia 2k27 Logistics &amp; Attendee Console
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {events.length === 0 && (
            <button
              type="button"
              disabled={seeding}
              onClick={handlePublishStarterCatalog}
              className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[40px] text-xs sm:text-sm font-semibold text-zinc-950 bg-amber-400 rounded-lg hover:bg-amber-300 transition-colors cursor-pointer whitespace-nowrap"
            >
              <UploadCloud className="w-4 h-4" />
              {seeding ? 'Publishing...' : 'Publish Starter Catalog'}
            </button>
          )}
          <button
            type="button"
            onClick={openNewEventModal}
            className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[40px] text-xs sm:text-sm font-semibold text-white bg-zinc-950 rounded-lg hover:bg-zinc-800 transition-colors cursor-pointer whitespace-nowrap"
          >
            <Plus className="w-4 h-4 text-amber-400" />
            Create Event
          </button>
        </div>
      </div>

      {actionNotice && (
        <div className="flex items-center justify-between gap-4 px-4 py-3 rounded-lg bg-zinc-900 text-white text-xs sm:text-sm">
          <span>{actionNotice}</span>
          <button
            type="button"
            onClick={() => setActionNotice(null)}
            className="text-zinc-400 hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-zinc-200 rounded-xl p-5">
          <p className="text-xs font-medium text-zinc-500">Total Bookings</p>
          <p className="font-display text-2xl sm:text-3xl font-bold text-zinc-950 tabular-nums mt-1">
            {kpis.totalBookings}
          </p>
          <p className="text-xs text-zinc-500 mt-1 tabular-nums">{kpis.totalPasses} active passes</p>
        </div>
        <div className="bg-white border border-zinc-200 rounded-xl p-5">
          <p className="text-xs font-medium text-zinc-500">Test Gateway Revenue</p>
          <p className="font-display text-2xl sm:text-3xl font-bold text-zinc-950 tabular-nums mt-1">
            ₹{kpis.revenue.toLocaleString('en-IN')}
          </p>
          <p className="text-xs text-zinc-500 mt-1">Sandbox verified receipts</p>
        </div>
        <div className="bg-white border border-zinc-200 rounded-xl p-5">
          <p className="text-xs font-medium text-zinc-500">Checked-In Attendees</p>
          <p className="font-display text-2xl sm:text-3xl font-bold text-emerald-700 tabular-nums mt-1">
            {kpis.checkedInCount}
          </p>
          <p className="text-xs text-zinc-500 mt-1">Live gate check-ins</p>
        </div>
        <div className="bg-white border border-zinc-200 rounded-xl p-5">
          <p className="text-xs font-medium text-zinc-500">Published Cloud Events</p>
          <p className="font-display text-2xl sm:text-3xl font-bold text-zinc-950 tabular-nums mt-1">
            {kpis.liveEvents}
          </p>
          <p className="text-xs text-zinc-500 mt-1">Synced to Firestore</p>
        </div>
      </div>

      <div className="flex items-center gap-1 p-1 bg-zinc-100 rounded-lg overflow-x-auto w-full sm:w-fit">
        <button
          type="button"
          onClick={() => setActiveTab('attendees')}
          className={`inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-medium rounded-md whitespace-nowrap shrink-0 cursor-pointer ${
            activeTab === 'attendees' ? 'bg-white text-zinc-950 shadow-sm' : 'text-zinc-600'
          }`}
        >
          <Users className="w-4 h-4" />
          Attendees ({registrations.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('events')}
          className={`inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-medium rounded-md whitespace-nowrap shrink-0 cursor-pointer ${
            activeTab === 'events' ? 'bg-white text-zinc-950 shadow-sm' : 'text-zinc-600'
          }`}
        >
          <Calendar className="w-4 h-4" />
          Events &amp; Schedule ({events.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('gallery')}
          className={`inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-medium rounded-md whitespace-nowrap shrink-0 cursor-pointer ${
            activeTab === 'gallery' ? 'bg-white text-zinc-950 shadow-sm' : 'text-zinc-600'
          }`}
        >
          <ImageIcon className="w-4 h-4" />
          Gallery ({gallery.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('team')}
          className={`inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-medium rounded-md whitespace-nowrap shrink-0 cursor-pointer ${
            activeTab === 'team' ? 'bg-white text-zinc-950 shadow-sm' : 'text-zinc-600'
          }`}
        >
          <UserPlus className="w-4 h-4" />
          Organizer Team
        </button>
      </div>

      {activeTab === 'attendees' && (
        <div className="space-y-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2 flex-1">
              <div className="relative flex-1 min-w-[220px] max-w-md">
                <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="search"
                  value={attendeeSearch}
                  onChange={(e) => setAttendeeSearch(e.target.value)}
                  placeholder="Search ticket code, name, college, or event..."
                  className="w-full pl-9 pr-3 py-2 text-sm border border-zinc-300 rounded-lg bg-white focus:outline-none focus:border-zinc-900"
                />
              </div>

              <select
                value={statusFilter}
                onChange={(e) =>
                  setStatusFilter(e.target.value as 'All' | 'Checked In' | 'Active' | 'Cancelled')
                }
                aria-label="Filter by ticket status"
                className="px-3 py-2 text-sm border border-zinc-300 rounded-lg bg-white focus:outline-none focus:border-zinc-900"
              >
                <option value="All">All Statuses</option>
                <option value="Active">Active</option>
                <option value="Checked In">Checked In</option>
                <option value="Cancelled">Cancelled</option>
              </select>
            </div>

            <button
              type="button"
              onClick={handleExportCsv}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-medium text-zinc-800 border border-zinc-300 rounded-lg hover:bg-zinc-50 cursor-pointer self-start md:self-auto whitespace-nowrap"
            >
              <Download className="w-4 h-4" />
              Download CSV
            </button>
          </div>

          <div className="bg-white border border-zinc-200 rounded-xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-zinc-200 bg-zinc-50 text-xs font-semibold text-zinc-600">
                    <th className="py-3 px-4">Ticket</th>
                    <th className="py-3 px-4">Attendee</th>
                    <th className="py-3 px-4">Event</th>
                    <th className="py-3 px-4 text-right">Amount</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100 text-xs sm:text-sm">
                  {loadingData ? (
                    <tr>
                      <td colSpan={6} className="py-8 text-center text-zinc-500">
                        Syncing live attendee data...
                      </td>
                    </tr>
                  ) : filteredAttendees.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="py-10 text-center text-zinc-500">
                        No attendee registrations match the current filter.
                      </td>
                    </tr>
                  ) : (
                    filteredAttendees.map((reg) => (
                      <tr key={reg.id} className="hover:bg-zinc-50/70">
                        <td className="py-3 px-4 font-mono text-xs font-semibold text-zinc-900 whitespace-nowrap">
                          {reg.ticketCode}
                        </td>
                        <td className="py-3 px-4">
                          <p className="font-medium text-zinc-950">{reg.attendeeName}</p>
                          <p className="text-xs text-zinc-500">
                            {reg.college} · {reg.attendeePhone}
                          </p>
                        </td>
                        <td className="py-3 px-4">
                          <p className="font-medium text-zinc-900">{reg.eventTitle}</p>
                          <p className="text-xs text-zinc-500">
                            {reg.quantity} pass · {reg.eventDay}
                          </p>
                        </td>
                        <td className="py-3 px-4 text-right font-mono tabular-nums whitespace-nowrap">
                          <p className="font-semibold text-zinc-950">
                            {reg.amountPaid === 0 ? 'Free' : `₹${reg.amountPaid}`}
                          </p>
                          <p className="text-[11px] text-zinc-500">{reg.paymentStatus}</p>
                        </td>
                        <td className="py-3 px-4 whitespace-nowrap">
                          <span
                            className={`text-xs font-semibold ${
                              reg.ticketStatus === 'Checked In'
                                ? 'text-emerald-700'
                                : reg.ticketStatus === 'Cancelled'
                                ? 'text-red-700'
                                : 'text-amber-800'
                            }`}
                          >
                            {reg.ticketStatus}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-1.5">
                            {reg.ticketStatus !== 'Cancelled' && (
                              <button
                                type="button"
                                onClick={() => handleToggleCheckIn(reg)}
                                className={`inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-md cursor-pointer ${
                                  reg.checkedIn
                                    ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                                    : 'bg-zinc-950 text-white hover:bg-zinc-800'
                                }`}
                              >
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                {reg.checkedIn ? 'Checked In' : 'Check In'}
                              </button>
                            )}
                            {reg.ticketStatus !== 'Cancelled' && (
                              <button
                                type="button"
                                onClick={() => handleRefundCancel(reg)}
                                title="Cancel & Mark Refunded"
                                className="p-1.5 text-zinc-500 hover:text-amber-800 rounded cursor-pointer"
                              >
                                <XCircle className="w-4 h-4" />
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => handleDeleteRegistration(reg.id)}
                              title="Remove Record"
                              className="p-1.5 text-zinc-400 hover:text-red-700 rounded cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

    </section>
  );
}
