import { useEffect, useState } from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  where,
} from 'firebase/firestore';
import { auth, db, logOut, signInWithGoogle } from './firebase';
import {
  ADMIN_EMAIL,
  DEFAULT_EVENTS,
  DEFAULT_GALLERY,
  FestEvent,
  GalleryItem,
  LOGO_URL,
  Registration,
} from './data/festData';
import { ErrorBoundary } from './components/ErrorBoundary';
import { AppView, Navbar } from './components/Navbar';
import { LandingSections } from './components/LandingSections';
import { CheckoutModal } from './components/CheckoutModal';
import { MyPassesSection } from './components/MyPassesSection';
import { AdminDashboard } from './components/AdminDashboard';

const FOOTER_LINKS: { label: string; view: AppView; anchor?: string }[] = [
  { label: 'Events', view: 'home', anchor: 'events' },
  { label: 'Schedule', view: 'home', anchor: 'schedule' },
  { label: 'Gallery', view: 'home', anchor: 'gallery' },
  { label: 'My Passes', view: 'passes' },
  { label: 'Organizer Console', view: 'admin' },
];

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);

  const [activeView, setActiveView] = useState<AppView>('home');
  const [events, setEvents] = useState<FestEvent[]>(DEFAULT_EVENTS);
  const [gallery, setGallery] = useState<GalleryItem[]>(DEFAULT_GALLERY);
  const [loadingEvents, setLoadingEvents] = useState(true);

  const [myRegistrations, setMyRegistrations] = useState<Registration[]>([]);
  const [loadingPasses, setLoadingPasses] = useState(false);

  const [checkoutEvent, setCheckoutEvent] = useState<FestEvent | null>(null);
  const [authError, setAuthError] = useState<string | null>(null);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);

      if (!currentUser) {
        setIsAdmin(false);
        setMyRegistrations([]);
        setAuthReady(true);
        return;
      }

      if (currentUser.emailVerified && currentUser.email) {
        const userRef = doc(db, 'users', currentUser.uid);
        getDoc(userRef)
          .then((snap) => {
            if (!snap.exists()) {
              return setDoc(userRef, {
                uid: currentUser.uid,
                displayName: (currentUser.displayName || 'Fest Attendee').slice(0, 100),
                email: currentUser.email!.slice(0, 120),
                createdAt: serverTimestamp(),
                updatedAt: serverTimestamp(),
              });
            }
            return undefined;
          })
          .catch((err) => console.error('Failed to sync user profile:', err));
      }

      if (currentUser.email === ADMIN_EMAIL && currentUser.emailVerified) {
        setIsAdmin(true);
        setAuthReady(true);
      } else {
        try {
          const adminSnap = await getDoc(doc(db, 'admins', currentUser.uid));
          setIsAdmin(adminSnap.exists());
        } catch {
          setIsAdmin(false);
        } finally {
          setAuthReady(true);
        }
      }
    });

    return () => unsub();
  }, []);

  useEffect(() => {
    const unsubEvents = onSnapshot(
      query(collection(db, 'events'), limit(50)),
      (snap) => {
        if (!snap.empty) {
          setEvents(
            snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<FestEvent, 'id'>) }))
          );
        } else {
          setEvents(DEFAULT_EVENTS);
        }
        setLoadingEvents(false);
      },
      (err) => {
        console.error('Failed to load events:', err);
        setLoadingEvents(false);
      }
    );

    const unsubGallery = onSnapshot(
      query(collection(db, 'gallery'), limit(50)),
      (snap) => {
        if (!snap.empty) {
          setGallery(
            snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<GalleryItem, 'id'>) }))
          );
        } else {
          setGallery(DEFAULT_GALLERY);
        }
      },
      (err) => console.error('Failed to load gallery:', err)
    );

    return () => {
      unsubEvents();
      unsubGallery();
    };
  }, []);

  const uid = user?.uid;
  useEffect(() => {
    if (!authReady || !uid) return;
    setLoadingPasses(true);
    const passesQuery = query(
      collection(db, 'registrations'),
      where('userId', '==', uid),
      limit(50)
    );
    const unsub = onSnapshot(
      passesQuery,
      (snap) => {
        setMyRegistrations(
          snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Registration, 'id'>) }))
        );
        setLoadingPasses(false);
      },
      (err) => {
        console.error('Failed to load passes:', err);
        setLoadingPasses(false);
      }
    );
    return () => unsub();
  }, [authReady, uid]);

  const handleSignIn = async () => {
    setAuthError(null);
    try {
      await signInWithGoogle();
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to sign in with Google.';
      if (!msg.includes('popup-closed-by-user')) {
        setAuthError(msg);
      }
    }
  };

  const handleSignOut = async () => {
    await logOut();
    if (activeView === 'admin') {
      setActiveView('home');
    }
  };

  const handleNavigateView = (view: AppView, anchor?: string) => {
    setActiveView(view);
    if (view === 'home' && anchor) {
      setTimeout(() => {
        document.getElementById(anchor)?.scrollIntoView({ behavior: 'smooth' });
      }, 60);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <ErrorBoundary>
      <div className="min-h-screen flex flex-col bg-white text-zinc-900">
        <Navbar
          activeView={activeView}
          onNavigateView={handleNavigateView}
          user={user}
          isAdmin={isAdmin}
          onSignIn={handleSignIn}
          onSignOut={handleSignOut}
          onOpenQuickRegister={() => {
            if (events.length > 0) {
              setCheckoutEvent(events[0]);
            }
          }}
          passCount={myRegistrations.length}
        />

        {authError && (
          <div className="bg-red-50 border-b border-red-200 px-4 py-2.5 text-xs text-red-800 text-center">
            {authError}
          </div>
        )}

        <main className="flex-1">
          {activeView === 'home' && (
            <LandingSections
              events={events}
              gallery={gallery}
              loadingEvents={loadingEvents}
              onSelectEventForCheckout={(ev) => setCheckoutEvent(ev)}
              onScrollToEvents={() =>
                document.getElementById('events')?.scrollIntoView({ behavior: 'smooth' })
              }
              onScrollToSchedule={() =>
                document.getElementById('schedule')?.scrollIntoView({ behavior: 'smooth' })
              }
            />
          )}

          {activeView === 'passes' && (
            <MyPassesSection
              user={user}
              registrations={myRegistrations}
              loading={loadingPasses}
              onSignIn={handleSignIn}
              onBrowseEvents={() => handleNavigateView('home', 'events')}
            />
          )}

          {activeView === 'admin' && (
            <AdminDashboard
              user={user}
              authReady={authReady}
              isAdmin={isAdmin}
              onSignIn={handleSignIn}
              onBackHome={() => handleNavigateView('home')}
            />
          )}
        </main>

        <footer className="bg-white border-t border-zinc-200 py-10">
          <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-4">
              <img src={LOGO_URL} alt="Ignitia 2k27" className="h-8 w-auto object-contain" />
              <span className="text-xs text-zinc-500">
                March 19 – 21, 2027 · Central Campus
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-6 text-xs text-zinc-600">
              {FOOTER_LINKS.map((link) => (
                <button
                  key={link.label}
                  type="button"
                  onClick={() => handleNavigateView(link.view, link.anchor)}
                  className="hover:text-zinc-950 cursor-pointer"
                >
                  {link.label}
                </button>
              ))}
            </div>
          </div>
        </footer>

        {checkoutEvent && (
          <CheckoutModal
            event={checkoutEvent}
            user={user}
            onSignIn={handleSignIn}
            onClose={() => setCheckoutEvent(null)}
            onRegistrationComplete={(reg, savedToCloud) => {
              if (!savedToCloud) {
                setMyRegistrations((prev) => [reg, ...prev]);
              }
            }}
          />
        )}
      </div>
    </ErrorBoundary>
  );
}
