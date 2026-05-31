import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { bookingApi, paymentApi } from '../../api/client';
import { Card, StatCard, StatusBadge, Btn, PageLoader, Empty } from '../../components/common';
import { Calendar, ShoppingBag, CreditCard, Plus, ArrowRight, Clock } from 'lucide-react';
import './ClientPages.css';

export default function ClientDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [events, setEvents] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      bookingApi.getMyEventRequests(),
      bookingApi.getMyBookings(),
      paymentApi.getMyPayments(),
    ]).then(([e, b, p]) => {
      setEvents(e.data.data.eventRequests || []);
      setBookings(b.data.data.bookings || []);
      setPayments(p.data.data.payments || []);
    }).catch(() => {}).finally(() => setLoading(false));
  }, []);

  if (loading) return <PageLoader />;

  const pending = bookings.filter(b => b.bookingStatus === 'PENDING').length;
  const accepted = bookings.filter(b => b.bookingStatus === 'ACCEPTED').length;
  const paidTotal = payments.filter(p => p.paymentStatus === 'PAID').reduce((s, p) => s + (p.amount || 0), 0);

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Hey, {user?.name?.split(' ')[0]} 👋</h1>
          <p className="page-subtitle">Here's what's happening with your events</p>
        </div>
        <Btn icon={<Plus size={15} />} onClick={() => navigate('/client/events/new')}>New Event</Btn>
      </div>

      <div className="grid-4 section">
        <StatCard label="Total Events" value={events.length} icon={<Calendar size={18} />} color="var(--accent)" />
        <StatCard label="Pending Bookings" value={pending} icon={<Clock size={18} />} color="var(--warning)" />
        <StatCard label="Confirmed" value={accepted} icon={<ShoppingBag size={18} />} color="var(--success)" />
        <StatCard label="Total Paid (PKR)" value={paidTotal.toLocaleString()} icon={<CreditCard size={18} />} color="var(--purple)" />
      </div>

      <div className="grid-2">
        <Card>
          <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:16 }}>
            <h3 style={{ fontSize:14, fontWeight:600 }}>Recent Events</h3>
            <Btn variant="ghost" size="sm" icon={<ArrowRight size={13} />} onClick={() => navigate('/client/events')}>View all</Btn>
          </div>
          {events.length === 0 ? (
            <Empty icon={<Calendar size={22} />} title="No events yet" message="Create your first event request"
              action={<Btn size="sm" icon={<Plus size={13} />} onClick={() => navigate('/client/events/new')}>Create Event</Btn>} />
          ) : events.slice(0,5).map(ev => (
            <div key={ev.id} className="list-item" onClick={() => navigate(`/client/events/${ev.id}`)}>
              <div>
                <div className="list-item-title">{ev.title}</div>
                <div className="list-item-sub">{ev.city} · {ev.eventDate ? new Date(ev.eventDate).toLocaleDateString() : ''}</div>
              </div>
              <StatusBadge status={ev.status} />
            </div>
          ))}
        </Card>

        <Card>
          <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:16 }}>
            <h3 style={{ fontSize:14, fontWeight:600 }}>Recent Bookings</h3>
            <Btn variant="ghost" size="sm" icon={<ArrowRight size={13} />} onClick={() => navigate('/client/bookings')}>View all</Btn>
          </div>
          {bookings.length === 0 ? (
            <Empty icon={<ShoppingBag size={22} />} title="No bookings yet" message="Browse services and book a vendor" />
          ) : bookings.slice(0,5).map(b => (
            <div key={b.id} className="list-item" onClick={() => navigate('/client/bookings')}>
              <div>
                <div className="list-item-title">{b.vendorServiceId || 'Booking'}</div>
                <div className="list-item-sub">Quoted: PKR {b.quotedPrice?.toLocaleString() || '—'}</div>
              </div>
              <StatusBadge status={b.bookingStatus} />
            </div>
          ))}
        </Card>
      </div>
    </div>
  );
}
