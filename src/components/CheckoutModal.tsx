import { useState, useEffect } from 'react';
import { User } from 'firebase/auth';
import {
  doc,
  getDoc,
  writeBatch,
  increment,
  serverTimestamp,
  collection,
} from 'firebase/firestore';
import {
  X,
  CreditCard,
  Smartphone,
  Landmark,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Printer,
  LogIn,
} from 'lucide-react';
import { db } from '../firebase';
import {
  FestEvent,
  MAX_PASSES_PER_ORDER,
  PaymentMethod,
  Registration,
  generateTicketCode,
} from '../data/festData';
import { QrCodeSvg } from './QrCodeSvg';

interface CheckoutModalProps {
  event: FestEvent;
  user: User | null;
  onSignIn: () => Promise<void>;
  onClose: () => void;
  onRegistrationComplete: (registration: Registration, savedToCloud: boolean) => void;
}

type CheckoutStep = 'details' | 'gateway' | 'otp' | 'confirmed';

export function CheckoutModal({
  event,
  user,
  onSignIn,
  onClose,
  onRegistrationComplete,
}: CheckoutModalProps) {
  const remaining = Math.max(1, event.capacity - event.registeredCount);
  const maxQty = Math.min(MAX_PASSES_PER_ORDER, remaining);

  const [step, setStep] = useState<CheckoutStep>('details');
  const [attendeeName, setAttendeeName] = useState(user?.displayName || '');
  const [attendeeEmail, setAttendeeEmail] = useState(user?.email || '');
  const [attendeePhone, setAttendeePhone] = useState('');
  const [college, setCollege] = useState('');
  const [quantity, setQuantity] = useState(1);

  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>(
    event.price === 0 ? 'Free Pass' : 'Test Card'
  );
  const [cardNumber, setCardNumber] = useState('4242 4242 4242 4242');
  const [cardExpiry, setCardExpiry] = useState('12/29');
  const [cardCvv, setCardCvv] = useState('424');
  const [upiId, setUpiId] = useState('student@okaxis');
  const [testBank, setTestBank] = useState('Campus National Test Bank');
  const [otpInput, setOtpInput] = useState('1234');
  const [simulateDecline, setSimulateDecline] = useState(false);

  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [processing, setProcessing] = useState(false);
  const [confirmedTicket, setConfirmedTicket] = useState<Registration | null>(null);
  const [savedToCloud, setSavedToCloud] = useState(true);

  useEffect(() => {
    if (user) {
      setAttendeeName((prev) => prev || user.displayName || '');
      setAttendeeEmail((prev) => prev || user.email || '');
    }
  }, [user]);

  const totalAmount = event.price * quantity;

  const validateDetails = (): boolean => {
    setErrorMsg(null);
    const cleanName = attendeeName.trim();
    const cleanEmail = attendeeEmail.trim();
    const cleanPhone = attendeePhone.trim();
    const cleanCollege = college.trim();

    if (cleanName.length < 2 || cleanName.length > 100) {
      setErrorMsg('Please enter your full name (2–100 characters).');
      return false;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail) || cleanEmail.length > 120) {
      setErrorMsg('Please enter a valid email address.');
      return false;
    }
    if (!/^[0-9+\-\s]{7,20}$/.test(cleanPhone)) {
      setErrorMsg('Please enter a valid phone number (7–20 digits).');
      return false;
    }
    if (cleanCollege.length < 2 || cleanCollege.length > 120) {
      setErrorMsg('Please enter your college or institution name.');
      return false;
    }
    if (quantity < 1 || quantity > maxQty) {
      setErrorMsg(`Ticket quantity must be between 1 and ${maxQty}.`);
      return false;
    }
    return true;
  };

  const handleProceedToPayment = () => {
    if (!user) {
      setErrorMsg('Please sign in with Google before issuing your ticket.');
      return;
    }
    if (!validateDetails()) return;

    if (totalAmount === 0) {
      setPaymentMethod('Free Pass');
      finalizeBooking('Free Pass');
      return;
    }
    setStep('gateway');
  };

  const handleInitiateGatewayAuth = () => {
    setErrorMsg(null);
    if (paymentMethod === 'Test Card') {
      const digits = cardNumber.replace(/\s+/g, '');
      if (digits.length < 12) {
        setErrorMsg('Enter a valid 16-digit test card number.');
        return;
      }
      if (!/^\d{2}\/\d{2}$/.test(cardExpiry.trim())) {
        setErrorMsg('Enter card expiry in MM/YY format.');
        return;
      }
      if (!/^\d{3,4}$/.test(cardCvv.trim())) {
        setErrorMsg('Enter a 3 or 4 digit test CVV.');
        return;
      }
    } else if (paymentMethod === 'Test UPI') {
      if (!upiId.includes('@')) {
        setErrorMsg('Enter a valid test UPI ID (e.g., student@okaxis).');
        return;
      }
    }
    setStep('otp');
  };

  const finalizeBooking = async (chosenMethod: PaymentMethod) => {
    if (!user) return;
    setErrorMsg(null);

    if (
      simulateDecline ||
      (chosenMethod === 'Test Card' && cardNumber.replace(/\s+/g, '') === '4000000000000002') ||
      (chosenMethod === 'Test UPI' && upiId.trim().toLowerCase() === 'fail@upi')
    ) {
      setErrorMsg(
        'Test Payment Declined by Dumpy Sandbox Gateway. Switch to test card 4242 •••• 4242 or disable "Simulate Failure".'
      );
      setStep('gateway');
      return;
    }

    if (totalAmount > 0 && otpInput.trim() !== '1234') {
      setErrorMsg('Invalid sandbox OTP. Use test code 1234 to authorize.');
      return;
    }

    setProcessing(true);

    const ticketCode = generateTicketCode();
    const paymentRef =
      totalAmount === 0
        ? `FREE_${Date.now().toString(36).toUpperCase()}`
        : `DUMPY_TXN_${Math.random().toString(36).substring(2, 10).toUpperCase()}`;

    const regRef = doc(collection(db, 'registrations'));

    const payload = {
      ticketCode,
      userId: user.uid,
      eventId: event.id,
      eventTitle: event.title.slice(0, 120),
      eventDay: event.day,
      eventTimeSlot: event.timeSlot.slice(0, 50),
      eventVenue: event.venue.slice(0, 100),
      attendeeName: attendeeName.trim().slice(0, 100),
      attendeeEmail: attendeeEmail.trim().slice(0, 120),
      attendeePhone: attendeePhone.trim().slice(0, 20),
      college: college.trim().slice(0, 120),
      quantity,
      amountPaid: totalAmount,
      paymentMethod: chosenMethod,
      paymentRef,
      paymentStatus: 'Paid (Test)' as const,
      ticketStatus: 'Active' as const,
      checkedIn: false,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };

    try {
      const eventRef = doc(db, 'events', event.id);
      const eventSnap = await getDoc(eventRef);

      if (eventSnap.exists()) {
        const batch = writeBatch(db);
        batch.set(regRef, payload);
        batch.update(eventRef, {
          registeredCount: increment(quantity),
          updatedAt: serverTimestamp(),
        });
        await batch.commit();

        const createdReg: Registration = {
          id: regRef.id,
          ...payload,
        };
        setSavedToCloud(true);
        setConfirmedTicket(createdReg);
        setStep('confirmed');
        onRegistrationComplete(createdReg, true);
      } else {
        const previewReg: Registration = {
          id: `preview-${Date.now()}`,
          ...payload,
        };
        setSavedToCloud(false);
        setConfirmedTicket(previewReg);
        setStep('confirmed');
        onRegistrationComplete(previewReg, false);
      }
    } catch (error) {
      console.error('Booking error:', error);
      setErrorMsg(
        error instanceof Error
          ? error.message
          : 'Could not complete registration. Please check your connection or account verification.'
      );
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Register for ${event.title}`}
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-[2px] flex items-center justify-center p-4 overflow-y-auto"
    >
      <div className="bg-white border border-zinc-200 rounded-2xl w-full max-w-xl overflow-hidden my-auto">
        <div className="px-6 py-4 border-b border-zinc-200 flex items-center justify-between gap-4">
          <div className="min-w-0">
            <p className="text-xs font-medium text-amber-800">
              {step === 'details' && 'Step 1 of 2 · Attendee Details'}
              {step === 'gateway' && 'Step 2 of 2 · Dumpy Test Payment Gateway'}
              {step === 'otp' && 'Sandbox 3D Secure Verification'}
              {step === 'confirmed' && 'Pass Confirmed'}
            </p>
            <h2 className="font-display text-lg font-bold text-zinc-950 truncate">
              {event.title}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close registration modal"
            className="w-9 h-9 rounded-lg text-zinc-500 hover:bg-zinc-100 hover:text-zinc-950 flex items-center justify-center cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-5 max-h-[82vh] overflow-y-auto">
          {errorMsg && (
            <div className="flex items-start gap-2.5 p-3.5 rounded-lg bg-red-50 border border-red-200 text-red-800 text-xs sm:text-sm">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          {step === 'details' && (
            <>
              <div className="p-4 rounded-xl bg-zinc-50 border border-zinc-200 flex flex-wrap items-center justify-between gap-3 text-xs sm:text-sm">
                <div>
                  <p className="font-semibold text-zinc-950">
                    {event.day} · {event.timeSlot}
                  </p>
                  <p className="text-zinc-600">{event.venue}</p>
                </div>
                <div className="text-right font-mono tabular-nums">
                  <p className="font-bold text-zinc-950">
                    {event.price === 0 ? 'Free' : `₹${event.price} / pass`}
                  </p>
                  <p className="text-xs text-zinc-500">{remaining} spots left</p>
                </div>
              </div>

              {!user ? (
                <div className="p-5 rounded-xl border border-zinc-200 bg-zinc-50 text-center space-y-3">
                  <p className="text-sm font-semibold text-zinc-900">
                    Sign in with Google to bind this pass to your account
                  </p>
                  <p className="text-xs text-zinc-600">
                    Your digital ticket and QR pass are stored securely under your verified campus
                    or personal email.
                  </p>
                  <button
                    type="button"
                    onClick={onSignIn}
                    className="inline-flex items-center gap-2 px-5 py-2.5 min-h-[44px] text-sm font-semibold text-white bg-zinc-950 rounded-lg hover:bg-zinc-800 cursor-pointer"
                  >
                    <LogIn className="w-4 h-4 text-amber-400" />
                    Continue with Google
                  </button>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <label className="block space-y-1.5">
                      <span className="text-xs font-medium text-zinc-700">Full Name</span>
                      <input
                        type="text"
                        value={attendeeName}
                        maxLength={100}
                        onChange={(e) => setAttendeeName(e.target.value)}
                        placeholder="Aarav Sharma"
                        className="w-full px-3.5 py-2.5 text-sm border border-zinc-300 rounded-lg focus:outline-none focus:border-zinc-900"
                      />
                    </label>

                    <label className="block space-y-1.5">
                      <span className="text-xs font-medium text-zinc-700">Email Address</span>
                      <input
                        type="email"
                        value={attendeeEmail}
                        maxLength={120}
                        onChange={(e) => setAttendeeEmail(e.target.value)}
                        placeholder="student@college.edu"
                        className="w-full px-3.5 py-2.5 text-sm border border-zinc-300 rounded-lg focus:outline-none focus:border-zinc-900"
                      />
                    </label>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <label className="block space-y-1.5">
                      <span className="text-xs font-medium text-zinc-700">Phone Number</span>
                      <input
                        type="tel"
                        value={attendeePhone}
                        maxLength={20}
                        onChange={(e) => setAttendeePhone(e.target.value)}
                        placeholder="+91 98765 43210"
                        className="w-full px-3.5 py-2.5 text-sm border border-zinc-300 rounded-lg focus:outline-none focus:border-zinc-900"
                      />
                    </label>

                    <label className="block space-y-1.5">
                      <span className="text-xs font-medium text-zinc-700">
                        College / Institution
                      </span>
                      <input
                        type="text"
                        value={college}
                        maxLength={120}
                        onChange={(e) => setCollege(e.target.value)}
                        placeholder="National Institute of Technology"
                        className="w-full px-3.5 py-2.5 text-sm border border-zinc-300 rounded-lg focus:outline-none focus:border-zinc-900"
                      />
                    </label>
                  </div>

                  <div className="flex items-center justify-between p-4 rounded-xl border border-zinc-200 bg-zinc-50">
                    <div>
                      <p className="text-sm font-semibold text-zinc-900">Pass Quantity</p>
                      <p className="text-xs text-zinc-500">Maximum {maxQty} passes per checkout</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                        className="w-9 h-9 rounded-lg border border-zinc-300 bg-white text-zinc-900 font-semibold hover:bg-zinc-100 cursor-pointer"
                      >
                        -
                      </button>
                      <span className="font-mono text-base font-bold tabular-nums w-6 text-center">
                        {quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => setQuantity((q) => Math.min(maxQty, q + 1))}
                        className="w-9 h-9 rounded-lg border border-zinc-300 bg-white text-zinc-900 font-semibold hover:bg-zinc-100 cursor-pointer"
                      >
                        +
                      </button>
                    </div>
                  </div>
                </div>
              )}

              <div className="pt-2 flex items-center justify-between gap-4 border-t border-zinc-200">
                <div>
                  <p className="text-xs text-zinc-500">Total Payable</p>
                  <p className="font-display text-xl font-bold text-zinc-950 tabular-nums">
                    {totalAmount === 0 ? 'Free' : `₹${totalAmount.toLocaleString('en-IN')}`}
                  </p>
                </div>
                <button
                  type="button"
                  disabled={!user || processing}
                  onClick={handleProceedToPayment}
                  className="px-6 py-3 min-h-[44px] text-sm font-semibold text-white bg-zinc-950 rounded-lg hover:bg-zinc-800 disabled:bg-zinc-200 disabled:text-zinc-400 transition-colors cursor-pointer"
                >
                  {totalAmount === 0 ? 'Confirm Free Pass' : 'Continue to Payment'}
                </button>
              </div>
            </>
          )}

        </div>
      </div>
    </div>
  );
}
