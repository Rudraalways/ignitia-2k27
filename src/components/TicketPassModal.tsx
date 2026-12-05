import { X, Printer } from 'lucide-react';
import { Registration } from '../data/festData';
import { QrCodeSvg } from './QrCodeSvg';

interface TicketPassModalProps {
  ticket: Registration;
  onClose: () => void;
}

export function TicketPassModal({ ticket, onClose }: TicketPassModalProps) {
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Digital pass ${ticket.ticketCode}`}
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-[2px] flex items-center justify-center p-4"
    >
      <div className="bg-white border border-zinc-200 rounded-2xl max-w-md w-full overflow-hidden">
        <div className="px-6 py-4 border-b border-zinc-200 flex items-center justify-between">
          <h2 className="font-display text-lg font-bold text-zinc-950">Digital Event Pass</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close pass dialog"
            className="w-9 h-9 rounded-lg text-zinc-500 hover:bg-zinc-100 flex items-center justify-center cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          <div className="rounded-xl bg-zinc-950 text-white p-5 space-y-4">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-medium text-amber-400">IGNITIA 2K27</p>
                <h3 className="font-display text-xl font-bold mt-1">{ticket.eventTitle}</h3>
                <p className="text-xs text-zinc-400 mt-1">
                  {ticket.eventDay} · {ticket.eventTimeSlot}
                </p>
                <p className="text-xs text-zinc-400">{ticket.eventVenue}</p>
              </div>
              <QrCodeSvg value={ticket.ticketCode} size={96} />
            </div>

            <div className="pt-4 border-t border-zinc-800 grid grid-cols-2 gap-3 text-xs">
              <div>
                <p className="text-zinc-500">Ticket Code</p>
                <p className="font-mono font-semibold text-amber-300 mt-0.5">{ticket.ticketCode}</p>
              </div>
              <div>
                <p className="text-zinc-500">Status</p>
                <p className="font-medium text-white mt-0.5">{ticket.ticketStatus}</p>
              </div>
              <div>
                <p className="text-zinc-500">Attendee</p>
                <p className="font-medium text-white mt-0.5 truncate">{ticket.attendeeName}</p>
              </div>
              <div>
                <p className="text-zinc-500">College</p>
                <p className="font-medium text-white mt-0.5 truncate">{ticket.college}</p>
              </div>
              <div>
                <p className="text-zinc-500">Payment Ref</p>
                <p className="font-mono text-zinc-300 mt-0.5 truncate">{ticket.paymentRef}</p>
              </div>
              <div>
                <p className="text-zinc-500">Amount ({ticket.quantity}x)</p>
                <p className="font-mono text-white mt-0.5 tabular-nums">
                  {ticket.amountPaid === 0 ? 'Free' : `₹${ticket.amountPaid}`}
                </p>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-zinc-800 border border-zinc-300 rounded-lg hover:bg-zinc-50 cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              Print Pass
            </button>
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 text-sm font-semibold text-white bg-zinc-950 rounded-lg hover:bg-zinc-800 cursor-pointer"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
