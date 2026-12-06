import { useState } from 'react';
import { User } from 'firebase/auth';
import { doc, updateDoc, serverTimestamp } from 'firebase/firestore';
import { Ticket, QrCode, LogIn, Calendar, MapPin } from 'lucide-react';
import { db } from '../firebase';
import { Registration } from '../data/festData';
import { TicketPassModal } from './TicketPassModal';

interface MyPassesSectionProps {
  user: User | null;
  registrations: Registration[];
  loading: boolean;
  onSignIn: () => void;
  onBrowseEvents: () => void;
}

export function MyPassesSection({
  user,
  registrations,
  loading,
  onSignIn,
  onBrowseEvents,
}: MyPassesSectionProps) {
  const [selectedTicket, setSelectedTicket] = useState<Registration | null>(null);
  const [cancellingId, setCancellingId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleCancelPass = async (reg: Registration) => {
    if (!user || reg.id.startsWith('preview-')) return;
    setCancellingId(reg.id);
    setErrorMsg(null);
    try {
      await updateDoc(doc(db, 'registrations', reg.id), {
        ticketStatus: 'Cancelled',
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      console.error('Failed to cancel pass:', err);
      setErrorMsg('Could not cancel pass right now. Please try again.');
    } finally {
      setCancellingId(null);
    }
  };

  return (
    <section className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-12 min-h-[70vh]">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8 pb-6 border-b border-zinc-200">
        <div>
          <p className="text-xs font-semibold text-amber-800">Attendee Wallet</p>
          <h1 className="font-display text-3xl font-bold text-zinc-950 mt-1">My Fest Passes</h1>
          <p className="text-sm text-zinc-600 mt-1">
            Present your digital QR code at venue check-in desks during Ignitia 2k27.
          </p>
        </div>
        <button
          type="button"
          onClick={onBrowseEvents}
          className="px-4 py-2.5 text-sm font-semibold text-white bg-zinc-950 rounded-lg hover:bg-zinc-800 whitespace-nowrap shrink-0 cursor-pointer self-start"
        >
          Browse Events
        </button>
      </div>

      {errorMsg && (
        <div className="mb-6 px-4 py-3 rounded-lg bg-red-50 border border-red-200 text-red-800 text-xs sm:text-sm">
          {errorMsg}
        </div>
      )}

      {!user ? (
        <div className="bg-zinc-50 border border-zinc-200 rounded-2xl p-10 text-center max-w-lg mx-auto space-y-4">
          <Ticket className="w-8 h-8 text-amber-700 mx-auto" />
          <div className="space-y-1">
            <h2 className="font-display text-xl font-bold text-zinc-950">Sign in to view your passes</h2>
            <p className="text-sm text-zinc-600">
              Sign in with the Google account you used during event registration to access your QR
              tickets and payment receipts.
            </p>
          </div>
          <button
            type="button"
            onClick={onSignIn}
            className="inline-flex items-center gap-2 px-5 py-2.5 min-h-[44px] text-sm font-semibold text-white bg-zinc-950 rounded-lg hover:bg-zinc-800 cursor-pointer"
          >
            <LogIn className="w-4 h-4 text-amber-400" />
            Sign In with Google
          </button>
        </div>
      ) : loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {[1, 2].map((n) => (
            <div key={n} className="h-44 rounded-xl border border-zinc-200 bg-zinc-100 animate-pulse" />
          ))}
        </div>
      ) : registrations.length === 0 ? (
        <div className="bg-zinc-50 border border-zinc-200 rounded-2xl p-10 text-center max-w-lg mx-auto space-y-4">
          <Ticket className="w-8 h-8 text-zinc-400 mx-auto" />
          <div className="space-y-1">
            <h2 className="font-display text-xl font-bold text-zinc-950">No passes issued yet</h2>
            <p className="text-sm text-zinc-600">
              Register for any Ignitia 2k27 competition, workshop, or pro-nite concert to generate
              your digital pass.
            </p>
          </div>
          <button
            type="button"
            onClick={onBrowseEvents}
            className="px-5 py-2.5 min-h-[44px] text-sm font-semibold text-white bg-zinc-950 rounded-lg hover:bg-zinc-800 cursor-pointer"
          >
            Explore Events
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {registrations.map((reg) => (
            <div
              key={reg.id}
              className="bg-white border border-zinc-200 rounded-xl p-6 flex flex-col justify-between gap-5"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-mono font-semibold text-amber-800">{reg.ticketCode}</span>
                  <span
                    className={`font-semibold ${
                      reg.ticketStatus === 'Checked In'
                        ? 'text-emerald-700'
                        : reg.ticketStatus === 'Cancelled'
                        ? 'text-red-700'
                        : 'text-zinc-900'
                    }`}
                  >
                    {reg.ticketStatus} · {reg.paymentStatus}
                  </span>
                </div>

                <h3 className="font-display text-xl font-bold text-zinc-950">{reg.eventTitle}</h3>

                <div className="space-y-1 text-xs text-zinc-600">
                  <div className="flex items-center gap-2">
                    <Calendar className="w-3.5 h-3.5 text-zinc-400" />
                    <span>
                      {reg.eventDay} · {reg.eventTimeSlot}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <MapPin className="w-3.5 h-3.5 text-zinc-400" />
                    <span>{reg.eventVenue}</span>
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-zinc-100 flex items-center justify-between gap-3">
                <div className="text-xs text-zinc-600 tabular-nums">
                  <span className="font-semibold text-zinc-950">
                    {reg.quantity} {reg.quantity === 1 ? 'Pass' : 'Passes'}
                  </span>
                  <span aria-hidden="true"> · </span>
                  <span>{reg.amountPaid === 0 ? 'Free' : `₹${reg.amountPaid}`}</span>
                </div>

                <div className="flex items-center gap-2">
                  {reg.ticketStatus === 'Active' && !reg.id.startsWith('preview-') && (
                    <button
                      type="button"
                      disabled={cancellingId === reg.id}
                      onClick={() => handleCancelPass(reg)}
                      className="px-3 py-2 text-xs font-medium text-red-700 border border-red-200 rounded-lg hover:bg-red-50 cursor-pointer"
                    >
                      {cancellingId === reg.id ? 'Cancelling...' : 'Cancel'}
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setSelectedTicket(reg)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-zinc-950 rounded-lg hover:bg-zinc-800 cursor-pointer"
                  >
                    <QrCode className="w-3.5 h-3.5 text-amber-400" />
                    View QR Pass
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {selectedTicket && (
        <TicketPassModal ticket={selectedTicket} onClose={() => setSelectedTicket(null)} />
      )}
    </section>
  );
}
