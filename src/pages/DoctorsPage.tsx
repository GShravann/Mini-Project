import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { appointmentStorage, notificationStorage } from '../utils/storage';
import type { Appointment } from '../utils/storage';
import { Calendar, Clock, MapPin, Phone, Star, X, CheckCircle, Trash2, Video } from 'lucide-react';

const DOCTORS = [
  { id: 'd1', name: 'Dr. Priya Sharma', specialty: 'Gynecologist & PCOS Specialist', rating: 4.9, reviews: 312, experience: '15 yrs', location: 'Apollo Hospital, Mumbai', phone: '+91 98765 43210', available: true, fee: '₹800', tags: ['PCOS', 'Fertility', 'Hormones'] },
  { id: 'd2', name: 'Dr. Ananya Reddy', specialty: 'Reproductive Endocrinologist', rating: 4.8, reviews: 245, experience: '12 yrs', location: 'AIIMS, Delhi', phone: '+91 87654 32109', available: true, fee: '₹1200', tags: ['PCOD', 'Diabetes', 'Thyroid'] },
  { id: 'd3', name: 'Dr. Meera Iyer', specialty: 'Laparoscopic Surgeon & Gynecologist', rating: 4.7, reviews: 198, experience: '18 yrs', location: 'Fortis Hospital, Bangalore', phone: '+91 76543 21098', available: false, fee: '₹1000', tags: ['PCOS', 'Laparoscopy', 'Infertility'] },
  { id: 'd4', name: 'Dr. Sunita Patel', specialty: 'Obstetrician & Gynecologist', rating: 4.9, reviews: 428, experience: '20 yrs', location: 'Kokilaben Hospital, Mumbai', phone: '+91 65432 10987', available: true, fee: '₹900', tags: ['PCOS', 'Pregnancy', 'Hormones'] },
  { id: 'd5', name: 'Dr. Kavitha Nair', specialty: 'Fertility Specialist', rating: 4.6, reviews: 167, experience: '10 yrs', location: 'Manipal Hospital, Chennai', phone: '+91 54321 09876', available: true, fee: '₹1500', tags: ['Fertility', 'IVF', 'PCOS'] },
];

const TIME_SLOTS = ['09:00 AM','09:30 AM','10:00 AM','10:30 AM','11:00 AM','11:30 AM','02:00 PM','02:30 PM','03:00 PM','03:30 PM','04:00 PM','04:30 PM'];

interface BookingModal {
  doctor: typeof DOCTORS[0];
}

export default function DoctorsPage() {
  const { user } = useAuth();
  const [tab, setTab] = useState<'find' | 'appointments'>('find');
  const [bookingFor, setBookingFor] = useState<BookingModal | null>(null);
  const [selDate, setSelDate] = useState('');
  const [selTime, setSelTime] = useState('');
  const [selType, setSelType] = useState<'in-person' | 'video'>('in-person');
  const [notes, setNotes] = useState('');
  const [appointments, setAppointments] = useState<Appointment[]>(
    user ? appointmentStorage.getAll(user.id) : []
  );
  const [booked, setBooked] = useState(false);
  const [search, setSearch] = useState('');

  const filteredDoctors = DOCTORS.filter((d: typeof DOCTORS[0]) =>
    d.name.toLowerCase().includes(search.toLowerCase()) ||
    d.specialty.toLowerCase().includes(search.toLowerCase()) ||
    d.tags.some(t => t.toLowerCase().includes(search.toLowerCase()))
  );

  const handleBook = () => {
    if (!user || !bookingFor || !selDate || !selTime) return;
    appointmentStorage.add(user.id, {
      doctorName: bookingFor.doctor.name,
      specialty: bookingFor.doctor.specialty,
      date: selDate,
      time: selTime,
      location: selType === 'video' ? 'Video Consultation' : bookingFor.doctor.location,
      status: 'upcoming',
      notes,
    });
    notificationStorage.add(user.id, {
      title: 'Appointment Booked! 🏥',
      message: `Your appointment with ${bookingFor.doctor.name} on ${selDate} at ${selTime} is confirmed.`,
      type: 'success',
    });
    setAppointments(appointmentStorage.getAll(user.id));
    setBooked(true);
    setTimeout(() => {
      setBookingFor(null);
      setBooked(false);
      setSelDate(''); setSelTime(''); setNotes('');
      setTab('appointments');
    }, 1800);
  };

  const cancelAppointment = (id: string) => {
    appointmentStorage.update(id, { status: 'cancelled' });
    setAppointments(appointmentStorage.getAll(user!.id));
  };

  const deleteAppointment = (id: string) => {
    appointmentStorage.delete(id);
    setAppointments(appointmentStorage.getAll(user!.id));
  };

  const todayStr = new Date().toISOString().split('T')[0];

  return (
    <div className="px-4 py-5 space-y-4">
      {/* Header */}
      <div className="bg-gradient-to-r from-[#D63384] to-[#6F42C1] rounded-2xl p-4 text-white">
        <h2 className="text-lg font-bold mb-0.5">🏥 Doctor Consultation</h2>
        <p className="text-xs text-white/80">Find PCOS specialists & book appointments</p>
      </div>

      {/* Tabs */}
      <div className="flex bg-gray-100 rounded-2xl p-1">
        {(['find', 'appointments'] as const).map(t => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`flex-1 py-2 text-xs font-semibold rounded-xl transition-all duration-200 ${
              tab === t ? 'bg-white text-[#D63384] shadow-sm' : 'text-gray-500'
            }`}
          >
            {t === 'find' ? '🔍 Find Doctors' : `📅 My Appointments (${appointments.filter(a => a.status === 'upcoming').length})`}
          </button>
        ))}
      </div>

      {tab === 'find' && (
        <>
          {/* Search */}
          <input
            type="text"
            placeholder="🔍 Search doctors, specialty..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm bg-white focus:border-[#D63384] focus:ring-2 focus:ring-pink-100 transition-all"
          />

          {/* Doctor Cards */}
          <div className="space-y-3">
            {filteredDoctors.map(doc => (
              <div key={doc.id} className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100">
                <div className="flex items-start gap-3 mb-3">
                  <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-pink-100 to-purple-100 flex items-center justify-center text-2xl flex-shrink-0">
                    👩‍⚕️
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-1">
                      <h3 className="font-bold text-gray-800 text-sm leading-tight">{doc.name}</h3>
                      <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full flex-shrink-0 ${
                        doc.available ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'
                      }`}>
                        {doc.available ? '● Available' : '● Busy'}
                      </span>
                    </div>
                    <p className="text-xs text-purple-600 mt-0.5">{doc.specialty}</p>
                    <div className="flex items-center gap-2 mt-1">
                      <div className="flex items-center gap-0.5">
                        <Star size={11} className="text-yellow-400 fill-yellow-400" />
                        <span className="text-xs font-semibold text-gray-700">{doc.rating}</span>
                      </div>
                      <span className="text-gray-300">|</span>
                      <span className="text-xs text-gray-500">{doc.reviews} reviews</span>
                      <span className="text-gray-300">|</span>
                      <span className="text-xs text-gray-500">{doc.experience}</span>
                    </div>
                  </div>
                </div>

                <div className="space-y-1.5 mb-3">
                  <div className="flex items-center gap-1.5 text-xs text-gray-500">
                    <MapPin size={12} className="text-pink-400" />
                    <span className="truncate">{doc.location}</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-xs text-gray-500">
                    <Phone size={12} className="text-pink-400" />
                    <span>{doc.phone}</span>
                  </div>
                </div>

                <div className="flex flex-wrap gap-1.5 mb-3">
                  {doc.tags.map(tag => (
                    <span key={tag} className="text-[10px] bg-pink-50 text-pink-600 px-2 py-0.5 rounded-full font-medium">{tag}</span>
                  ))}
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-sm font-bold text-gray-800">{doc.fee} <span className="text-xs font-normal text-gray-500">/ visit</span></span>
                  <button
                    onClick={() => doc.available && setBookingFor({ doctor: doc })}
                    className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
                      doc.available
                        ? 'bg-gradient-to-r from-[#D63384] to-[#6F42C1] text-white shadow-md active:scale-95'
                        : 'bg-gray-100 text-gray-400 cursor-not-allowed'
                    }`}
                  >
                    {doc.available ? '📅 Book Now' : 'Unavailable'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {tab === 'appointments' && (
        <div className="space-y-3">
          {appointments.length === 0 ? (
            <div className="bg-white rounded-2xl p-8 text-center shadow-sm">
              <div className="text-4xl mb-3">📅</div>
              <p className="font-semibold text-gray-700">No appointments yet</p>
              <p className="text-xs text-gray-500 mt-1">Find a doctor and book your first consultation</p>
              <button onClick={() => setTab('find')} className="mt-4 px-5 py-2 bg-gradient-to-r from-[#D63384] to-[#6F42C1] text-white text-xs font-semibold rounded-xl">
                Find Doctors
              </button>
            </div>
          ) : appointments.map(apt => (
            <div key={apt.id} className={`bg-white rounded-2xl p-4 shadow-sm border ${
              apt.status === 'upcoming' ? 'border-green-100' : apt.status === 'cancelled' ? 'border-red-100' : 'border-gray-100'
            }`}>
              <div className="flex items-start justify-between mb-2">
                <div>
                  <h3 className="font-bold text-gray-800 text-sm">{apt.doctorName}</h3>
                  <p className="text-xs text-purple-600">{apt.specialty}</p>
                </div>
                <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                  apt.status === 'upcoming' ? 'bg-green-100 text-green-700' :
                  apt.status === 'cancelled' ? 'bg-red-100 text-red-600' :
                  'bg-gray-100 text-gray-500'
                }`}>
                  {apt.status === 'upcoming' ? '✓ Upcoming' : apt.status === 'cancelled' ? '✗ Cancelled' : '✓ Done'}
                </span>
              </div>
              <div className="space-y-1 mb-3">
                <div className="flex items-center gap-1.5 text-xs text-gray-500">
                  <Calendar size={11} className="text-pink-400" />
                  <span>{apt.date}</span>
                  <Clock size={11} className="text-pink-400 ml-1" />
                  <span>{apt.time}</span>
                </div>
                <div className="flex items-center gap-1.5 text-xs text-gray-500">
                  {apt.location === 'Video Consultation' ? <Video size={11} className="text-blue-400" /> : <MapPin size={11} className="text-pink-400" />}
                  <span>{apt.location}</span>
                </div>
              </div>
              {apt.status === 'upcoming' && (
                <div className="flex gap-2">
                  <button
                    onClick={() => cancelAppointment(apt.id)}
                    className="flex-1 py-1.5 rounded-lg border border-red-200 text-red-500 text-xs font-semibold active:scale-95 transition-all"
                  >
                    Cancel
                  </button>
                </div>
              )}
              {apt.status !== 'upcoming' && (
                <button
                  onClick={() => deleteAppointment(apt.id)}
                  className="flex items-center gap-1 text-xs text-gray-400 hover:text-red-400 transition-colors"
                >
                  <Trash2 size={11} /> Remove
                </button>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Booking Modal */}
      {bookingFor && (
        <div className="fixed inset-0 z-[100] flex items-end justify-center bg-black/50 px-4 pb-0">
          <div className="bg-white rounded-t-3xl w-full max-w-lg max-h-[90vh] overflow-y-auto pb-8 animate-slide-up">
            <div className="sticky top-0 bg-white pt-4 pb-3 px-5 border-b border-gray-100 flex items-center justify-between">
              <h3 className="font-bold text-gray-800">Book Appointment</h3>
              <button onClick={() => setBookingFor(null)}>
                <X size={20} className="text-gray-500" />
              </button>
            </div>

            {booked ? (
              <div className="flex flex-col items-center py-12 px-5">
                <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center mb-4">
                  <CheckCircle size={32} className="text-green-500" />
                </div>
                <h3 className="text-lg font-bold text-gray-800 mb-1">Appointment Booked!</h3>
                <p className="text-sm text-gray-500 text-center">Your appointment with {bookingFor.doctor.name} is confirmed</p>
              </div>
            ) : (
              <div className="p-5 space-y-4">
                {/* Doctor info */}
                <div className="bg-pink-50 rounded-xl p-3 flex items-center gap-3">
                  <div className="text-2xl">👩‍⚕️</div>
                  <div>
                    <p className="font-bold text-sm text-gray-800">{bookingFor.doctor.name}</p>
                    <p className="text-xs text-purple-600">{bookingFor.doctor.specialty}</p>
                    <p className="text-xs text-gray-500">{bookingFor.doctor.fee} / visit</p>
                  </div>
                </div>

                {/* Type */}
                <div>
                  <p className="text-xs font-semibold text-gray-600 mb-2">Consultation Type</p>
                  <div className="flex gap-2">
                    {(['in-person', 'video'] as const).map(t => (
                      <button
                        key={t}
                        onClick={() => setSelType(t)}
                        className={`flex-1 py-2 rounded-xl text-xs font-semibold border transition-all ${
                          selType === t ? 'border-[#D63384] bg-pink-50 text-[#D63384]' : 'border-gray-200 text-gray-500'
                        }`}
                      >
                        {t === 'in-person' ? '🏥 In-Person' : '📹 Video Call'}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Date */}
                <div>
                  <p className="text-xs font-semibold text-gray-600 mb-2">Select Date</p>
                  <input
                    type="date"
                    min={todayStr}
                    value={selDate}
                    onChange={e => setSelDate(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl border border-gray-200 text-sm focus:border-[#D63384] transition-all"
                  />
                </div>

                {/* Time Slots */}
                {selDate && (
                  <div>
                    <p className="text-xs font-semibold text-gray-600 mb-2">Select Time Slot</p>
                    <div className="grid grid-cols-3 gap-2">
                      {TIME_SLOTS.map(t => (
                        <button
                          key={t}
                          onClick={() => setSelTime(t)}
                          className={`py-2 rounded-xl text-xs font-semibold border transition-all ${
                            selTime === t ? 'border-[#D63384] bg-pink-50 text-[#D63384]' : 'border-gray-200 text-gray-600 hover:border-pink-200'
                          }`}
                        >
                          {t}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Notes */}
                <div>
                  <p className="text-xs font-semibold text-gray-600 mb-2">Notes (optional)</p>
                  <textarea
                    rows={2}
                    placeholder="Any specific concerns or questions..."
                    value={notes}
                    onChange={e => setNotes(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl border border-gray-200 text-sm resize-none focus:border-[#D63384] transition-all"
                  />
                </div>

                <button
                  onClick={handleBook}
                  disabled={!selDate || !selTime}
                  className="w-full py-3.5 rounded-xl bg-gradient-to-r from-[#D63384] to-[#6F42C1] text-white font-semibold text-sm shadow-lg disabled:opacity-50 active:scale-98 transition-all"
                >
                  ✅ Confirm Appointment
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
