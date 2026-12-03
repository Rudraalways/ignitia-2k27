import { useState } from 'react';
import { User } from 'firebase/auth';
import { Menu, X, Ticket, ShieldCheck, LogOut, LogIn } from 'lucide-react';
import { LOGO_URL } from '../data/festData';

export type AppView = 'home' | 'passes' | 'admin';

interface NavbarProps {
  activeView: AppView;
  onNavigateView: (view: AppView, anchor?: string) => void;
  user: User | null;
  isAdmin: boolean;
  onSignIn: () => void;
  onSignOut: () => void;
  onOpenQuickRegister: () => void;
  passCount: number;
}

const SECTION_LINKS = [
  { label: 'Events', anchor: 'events' },
  { label: 'Schedule', anchor: 'schedule' },
  { label: 'Gallery', anchor: 'gallery' },
];

export function Navbar({
  activeView,
  onNavigateView,
  user,
  isAdmin,
  onSignIn,
  onSignOut,
  onOpenQuickRegister,
  passCount,
}: NavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navigate = (view: AppView, anchor?: string) => {
    setMobileMenuOpen(false);
    onNavigateView(view, anchor);
  };

  return (
    <header className="sticky top-0 z-40 bg-white border-b border-zinc-200">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 h-16 sm:h-[72px] grid grid-cols-3 items-center gap-4">
        <div className="flex items-center justify-start">
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="md:hidden inline-flex items-center justify-center w-11 h-11 -ml-2 rounded-lg text-zinc-800 hover:bg-zinc-100 transition-colors focus-visible:outline-2 focus-visible:outline-amber-700"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>

          <nav aria-label="Primary" className="hidden md:flex items-center gap-6 text-sm font-medium text-zinc-600">
            {SECTION_LINKS.map((item) => (
              <button
                key={item.anchor}
                type="button"
                onClick={() => navigate('home', item.anchor)}
                className="hover:text-zinc-950 transition-colors whitespace-nowrap shrink-0 cursor-pointer py-1"
              >
                {item.label}
              </button>
            ))}
            <button
              type="button"
              onClick={() => navigate('passes')}
              className={`hover:text-zinc-950 transition-colors whitespace-nowrap shrink-0 cursor-pointer py-1 ${
                activeView === 'passes' ? 'text-zinc-950 font-semibold underline underline-offset-4' : ''
              }`}
            >
              My Passes{passCount > 0 ? ` (${passCount})` : ''}
            </button>
          </nav>
        </div>

        <div className="flex items-center justify-center">
          <button
            type="button"
            onClick={() => navigate('home')}
            aria-label="Ignitia 2k27 Home"
            className="focus-visible:outline-2 focus-visible:outline-amber-700 rounded-md cursor-pointer"
          >
            <img
              src={LOGO_URL}
              alt="Ignitia 2k27"
              className="h-10 sm:h-12 w-auto object-contain mx-auto"
            />
          </button>
        </div>

        <div className="flex items-center justify-end gap-3 shrink-0">
          <button
            type="button"
            onClick={() => navigate('admin')}
            className={`hidden sm:inline-flex items-center gap-1.5 text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer px-2.5 py-1.5 rounded-lg ${
              activeView === 'admin'
                ? 'bg-zinc-100 text-zinc-950 font-semibold'
                : 'text-zinc-600 hover:text-zinc-950 hover:bg-zinc-50'
            }`}
          >
            <ShieldCheck className="w-4 h-4 text-amber-700" />
            {isAdmin ? 'Organizer Hub' : 'Admin'}
          </button>

          {user ? (
            <div className="hidden lg:flex items-center gap-2">
              <button
                type="button"
                onClick={onSignOut}
                title={`Signed in as ${user.email}`}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-zinc-700 border border-zinc-200 rounded-lg hover:bg-zinc-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                Sign Out
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={onSignIn}
              className="hidden lg:inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-zinc-700 border border-zinc-200 rounded-lg hover:bg-zinc-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <LogIn className="w-3.5 h-3.5" />
              Sign In
            </button>
          )}

          <button
            type="button"
            onClick={onOpenQuickRegister}
            className="inline-flex items-center gap-1.5 px-4 py-2 min-h-[40px] text-xs sm:text-sm font-semibold text-white bg-zinc-950 rounded-lg hover:bg-zinc-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Ticket className="w-4 h-4 text-amber-400" />
            Get Passes
          </button>
        </div>
      </div>

      {mobileMenuOpen && (
        <div className="md:hidden border-t border-zinc-200 bg-white px-4 py-4 space-y-2">
          {SECTION_LINKS.map((item) => (
            <button
              key={item.anchor}
              type="button"
              onClick={() => navigate('home', item.anchor)}
              className="w-full text-left px-3 py-3 text-sm font-medium text-zinc-800 rounded-lg hover:bg-zinc-50 min-h-[44px]"
            >
              {item.label}
            </button>
          ))}
          <button
            type="button"
            onClick={() => navigate('passes')}
            className="w-full text-left px-3 py-3 text-sm font-medium text-zinc-800 rounded-lg hover:bg-zinc-50 min-h-[44px]"
          >
            My Passes {passCount > 0 ? `(${passCount})` : ''}
          </button>
          <button
            type="button"
            onClick={() => navigate('admin')}
            className="w-full text-left px-3 py-3 text-sm font-medium text-zinc-800 rounded-lg hover:bg-zinc-50 min-h-[44px] flex items-center gap-2"
          >
            <ShieldCheck className="w-4 h-4 text-amber-700" />
            Organizer Admin Dashboard
          </button>
          <div className="pt-2 border-t border-zinc-100">
            {user ? (
              <div className="flex items-center justify-between px-3 py-2">
                <span className="text-xs text-zinc-500 truncate max-w-[200px]">{user.email}</span>
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onSignOut();
                  }}
                  className="text-xs font-semibold text-zinc-900 px-3 py-2 border border-zinc-200 rounded-lg"
                >
                  Sign Out
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onSignIn();
                }}
                className="w-full px-3 py-3 text-sm font-semibold text-zinc-900 bg-zinc-100 rounded-lg min-h-[44px]"
              >
                Sign In with Google
              </button>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
