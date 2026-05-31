import { useEffect, useState, useCallback } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { bookingApi, catalogApi, recommendationApi } from '../../api/client';
import { Card, Btn, Field, StatusBadge, PageLoader, Empty, Confirm, Modal, StatCard } from '../../components/common';
import { Plus, Calendar, MapPin, Users, DollarSign, Sparkles, ShoppingBag, RefreshCw } from 'lucide-react';
import toast from 'react-hot-toast';
import './ClientPages.css';

// ---- Event List ----
export function ClientEventsPage() {
  const navigate = useNavigate();
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(() => {
    bookingApi.getMyEventRequests().then(r => setEvents(r.data.data.eventRequests || []))
      .finally(() => setLoading(false));
  }, []);
  useEffect(() => { load(); }, [load]);

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">My Events</h1>
          <p className="page-subtitle">Manage your event requests</p>
        </div>
        <Btn icon={<Plus size={15} />} onClick={() => navigate('/client/events/new')}>New Event</Btn>
      </div>

      {loading ? <PageLoader /> : events.length === 0 ? (
        <Empty icon={<Calendar size={28} />} title="No events yet" message="Create your first event request to get started"
          action={<Btn icon={<Plus size={14} />} onClick={() => navigate('/client/events/new')}>Create Event</Btn>} />
      ) : (
        <div style={{ display:'flex', flexDirection:'column', gap:12 }}>
          {events.map(ev => (
            <Card key={ev.id} className="card-hover" onClick={() => navigate(`/client/events/${ev.id}`)}>
              <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', flexWrap:'wrap', gap:10 }}>
                <div>
                  <div style={{ display:'flex', alignItems:'center', gap:10, marginBottom:8 }}>
                    <h3 style={{ fontSize:16, fontWeight:700 }}>{ev.title}</h3>
                    <StatusBadge status={ev.status} />
                  </div>
                  <div className="detail-meta" style={{ padding:0, border:0, margin:0 }}>
                    {ev.city && <span className="detail-meta-item"><MapPin size={12} style={{marginRight:4}} />{ev.city}</span>}
                    {ev.eventDate && <span className="detail-meta-item"><Calendar size={12} style={{marginRight:4}} />{new Date(ev.eventDate).toLocaleDateString()}</span>}
                    {ev.guestCount && <span className="detail-meta-item"><Users size={12} style={{marginRight:4}} />{ev.guestCount} guests</span>}
                    {ev.budgetMax && <span className="detail-meta-item"><DollarSign size={12} style={{marginRight:4}} />PKR {ev.budgetMax.toLocaleString()}</span>}
                  </div>
                </div>
                <Btn variant="secondary" size="sm">View Details →</Btn>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

// ---- Create Event ----
export function CreateEventPage() {
  const navigate = useNavigate();
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState({ categoryId:'', title:'', eventDate:'', city:'Lahore', venueAddress:'', guestCount:'', budgetMin:'', budgetMax:'', notes:'' });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    catalogApi.getCategories({ isActive: true }).then(r => setCategories(r.data.data.categories || []));
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const payload = { ...form };
      if (payload.guestCount) payload.guestCount = parseInt(payload.guestCount);
      if (payload.budgetMin) payload.budgetMin = parseInt(payload.budgetMin);
      if (payload.budgetMax) payload.budgetMax = parseInt(payload.budgetMax);
      ['venueAddress','notes'].forEach(k => { if (!payload[k]) delete payload[k]; });
      const { data } = await bookingApi.createEventRequest(payload);
      toast.success('Event request created!');
      navigate(`/client/events/${data.data.eventRequest.id}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create event');
    } finally {
      setLoading(false);
    }
  };

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">New Event Request</h1>
          <p className="page-subtitle">Tell us about your event and we'll find the best vendors</p>
        </div>
      </div>
      <Card style={{ maxWidth:700 }}>
        <form onSubmit={handleSubmit}>
          <div className="form-grid">
            <Field label="Event Title" required>
              <input placeholder="My Wedding Event" value={form.title} onChange={e => set('title', e.target.value)} required />
            </Field>
            <Field label="Category" required>
              <select value={form.categoryId} onChange={e => set('categoryId', e.target.value)} required>
                <option value="">Select category</option>
                {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </Field>
            <Field label="Event Date" required>
              <input type="date" value={form.eventDate} onChange={e => set('eventDate', e.target.value)} required />
            </Field>
            <Field label="City" required>
              <input placeholder="Lahore" value={form.city} onChange={e => set('city', e.target.value)} required />
            </Field>
            <Field label="Venue Address">
              <input placeholder="Main Boulevard, Lahore" value={form.venueAddress} onChange={e => set('venueAddress', e.target.value)} />
            </Field>
            <Field label="Guest Count">
              <input type="number" placeholder="300" value={form.guestCount} onChange={e => set('guestCount', e.target.value)} />
            </Field>
            <Field label="Budget Min (PKR)">
              <input type="number" placeholder="50000" value={form.budgetMin} onChange={e => set('budgetMin', e.target.value)} />
            </Field>
            <Field label="Budget Max (PKR)">
              <input type="number" placeholder="150000" value={form.budgetMax} onChange={e => set('budgetMax', e.target.value)} />
            </Field>
          </div>
          <div style={{ marginTop:14 }}>
            <Field label="Notes">
              <textarea rows={3} placeholder="Any special requirements..." value={form.notes} onChange={e => set('notes', e.target.value)} style={{ resize:'vertical' }} />
            </Field>
          </div>
          <div className="form-actions" style={{ marginTop:20 }}>
            <Btn variant="ghost" type="button" onClick={() => navigate('/client/events')}>Cancel</Btn>
            <Btn type="submit" loading={loading} icon={<Calendar size={14} />}>Create Event</Btn>
          </div>
        </form>
      </Card>
    </div>
  );
}

// ---- Event Detail ----
export function EventDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [event, setEvent] = useState(null);
  const [recs, setRecs] = useState(null);
  const [loading, setLoading] = useState(true);
  const [recLoading, setRecLoading] = useState(false);
  const [bookingModal, setBookingModal] = useState(null);
  const [bookingForm, setBookingForm] = useState({ quotedPrice:'', clientNotes:'' });
  const [bookingLoading, setBookingLoading] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [editForm, setEditForm] = useState({});
  const [editLoading, setEditLoading] = useState(false);

  const load = useCallback(async () => {
    try {
      const [evRes, recRes] = await Promise.allSettled([
        bookingApi.getEventRequest(id),
        recommendationApi.getLatest(id),
      ]);
      if (evRes.status === 'fulfilled') {
        const ev = evRes.value.data.data.eventRequest;
        setEvent(ev);
        setEditForm({ title: ev.title, guestCount: ev.guestCount || '', budgetMin: ev.budgetMin || '', budgetMax: ev.budgetMax || '', notes: ev.notes || '' });
      }
      if (recRes.status === 'fulfilled') setRecs(recRes.value.data.data.recommendation);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => { load(); }, [load]);

  const generateRecs = async () => {
    setRecLoading(true);
    try {
      const { data } = await recommendationApi.generate(id, { maxResults: 5 });
      setRecs(data.data.recommendation);
      toast.success('Recommendations generated!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to generate recommendations');
    } finally {
      setRecLoading(false);
    }
  };

  const handleBook = async () => {
    setBookingLoading(true);
    try {
      const payload = { vendorServiceId: bookingModal.vendorServiceId };
      if (bookingForm.quotedPrice) payload.quotedPrice = parseInt(bookingForm.quotedPrice);
      if (bookingForm.clientNotes) payload.clientNotes = bookingForm.clientNotes;
      await bookingApi.createBooking(id, payload);
      toast.success('Booking request sent!');
      setBookingModal(null);
      setBookingForm({ quotedPrice:'', clientNotes:'' });
      navigate('/client/bookings');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Booking failed');
    } finally {
      setBookingLoading(false);
    }
  };

  const handleEdit = async (e) => {
    e.preventDefault();
    setEditLoading(true);
    try {
      const payload = { ...editForm };
      if (payload.guestCount) payload.guestCount = parseInt(payload.guestCount);
      if (payload.budgetMin) payload.budgetMin = parseInt(payload.budgetMin);
      if (payload.budgetMax) payload.budgetMax = parseInt(payload.budgetMax);
      const { data } = await bookingApi.updateEventRequest(id, payload);
      setEvent(data.data.eventRequest);
      setEditMode(false);
      toast.success('Event updated!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed');
    } finally {
      setEditLoading(false);
    }
  };

  if (loading) return <PageLoader />;
  if (!event) return <Empty title="Event not found" />;

  const canEdit = !['CANCELLED','COMPLETED'].includes(event.status);

  return (
    <div>
      <div className="page-header">
        <div>
          <div style={{ display:'flex', alignItems:'center', gap:10, marginBottom:4 }}>
            <h1 className="page-title">{event.title}</h1>
            <StatusBadge status={event.status} />
          </div>
          <p className="page-subtitle">{event.city} · {event.eventDate ? new Date(event.eventDate).toLocaleDateString() : ''}</p>
        </div>
        <div className="page-actions">
          {canEdit && <Btn variant="secondary" size="sm" onClick={() => setEditMode(!editMode)}>{editMode ? 'Cancel Edit' : 'Edit'}</Btn>}
          <Btn variant="secondary" size="sm" onClick={() => navigate('/client/events')}>← Back</Btn>
        </div>
      </div>

      {editMode ? (
        <Card style={{ maxWidth:700, marginBottom:24 }}>
          <h3 style={{ marginBottom:16, fontSize:14, fontWeight:600 }}>Edit Event</h3>
          <form onSubmit={handleEdit}>
            <div className="form-grid">
              <Field label="Title"><input value={editForm.title} onChange={e => setEditForm(f=>({...f,title:e.target.value}))} /></Field>
              <Field label="Guest Count"><input type="number" value={editForm.guestCount} onChange={e => setEditForm(f=>({...f,guestCount:e.target.value}))} /></Field>
              <Field label="Budget Min"><input type="number" value={editForm.budgetMin} onChange={e => setEditForm(f=>({...f,budgetMin:e.target.value}))} /></Field>
              <Field label="Budget Max"><input type="number" value={editForm.budgetMax} onChange={e => setEditForm(f=>({...f,budgetMax:e.target.value}))} /></Field>
            </div>
            <div style={{ marginTop:14 }}>
              <Field label="Notes"><textarea rows={2} value={editForm.notes} onChange={e => setEditForm(f=>({...f,notes:e.target.value}))} style={{resize:'vertical'}} /></Field>
            </div>
            <div className="form-actions" style={{ marginTop:16 }}><Btn type="submit" loading={editLoading}>Save Changes</Btn></div>
          </form>
        </Card>
      ) : (
        <div className="grid-4 section">
          <StatCard label="Category" value={event.categoryId ? '✓' : '—'} icon={<Calendar size={18}/>} color="var(--accent)" />
          <StatCard label="Guests" value={event.guestCount || '—'} icon={<Users size={18}/>} color="var(--success)" />
          <StatCard label="Budget Max" value={event.budgetMax ? `PKR ${event.budgetMax.toLocaleString()}` : '—'} icon={<DollarSign size={18}/>} color="var(--warning)" />
          <StatCard label="Venue" value={event.venueAddress ? '✓ Set' : '—'} icon={<MapPin size={18}/>} color="var(--purple)" />
        </div>
      )}

      <Card>
        <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:16, flexWrap:'wrap', gap:10 }}>
          <div style={{ display:'flex', alignItems:'center', gap:8 }}>
            <Sparkles size={16} color="var(--accent)" />
            <h3 style={{ fontSize:15, fontWeight:700 }}>AI Recommendations</h3>
            {recs && <span style={{ fontSize:12, color:'var(--text-muted)' }}>({recs.items?.length || 0} services)</span>}
          </div>
          <Btn icon={recLoading ? null : <RefreshCw size={13}/>} loading={recLoading} onClick={generateRecs} size="sm">
            {recs ? 'Regenerate' : 'Get Recommendations'}
          </Btn>
        </div>

        {!recs ? (
          <Empty icon={<Sparkles size={22}/>} title="No recommendations yet" message="Click 'Get Recommendations' to find the best vendors for your event" />
        ) : recs.items?.length === 0 ? (
          <Empty icon={<Sparkles size={22}/>} title="No matches found" message="Try adjusting your budget or city to get more results" />
        ) : recs.items.map(item => (
          <div key={item.vendorServiceId} className="rec-card">
            <div style={{ display:'flex', alignItems:'flex-start', justifyContent:'space-between', flexWrap:'wrap', gap:10 }}>
              <div style={{ display:'flex', alignItems:'flex-start', gap:2 }}>
                <span className="rec-rank">#{item.rank}</span>
                <div>
                  <div style={{ display:'flex', alignItems:'center', gap:8, marginBottom:4 }}>
                    <span style={{ fontSize:13, fontWeight:600, color:'var(--text-primary)' }}>Service ID: {item.vendorServiceId.slice(0,8)}...</span>
                    <span className="rec-score">⭐ {item.matchScore}% match</span>
                  </div>
                  <p style={{ fontSize:12, color:'var(--text-muted)', maxWidth:500 }}>{item.reason}</p>
                </div>
              </div>
              <Btn size="sm" icon={<ShoppingBag size={13}/>} onClick={() => setBookingModal(item)}>Book This</Btn>
            </div>
          </div>
        ))}

        {recs?.run?.summary && (
          <p style={{ fontSize:12, color:'var(--text-muted)', marginTop:12, padding:'10px', background:'var(--bg-elevated)', borderRadius:'var(--radius-sm)' }}>
            💡 {recs.run.summary}
          </p>
        )}
      </Card>

      <Modal open={!!bookingModal} onClose={() => setBookingModal(null)} title="Book Service" width={420}>
        <div style={{ marginBottom:16 }}>
          <p style={{ fontSize:13, color:'var(--text-muted)' }}>You're booking service <strong style={{color:'var(--accent)'}}>#{bookingModal?.vendorServiceId?.slice(0,8)}...</strong></p>
        </div>
        <div style={{ display:'flex', flexDirection:'column', gap:14 }}>
          <Field label="Quoted Price (PKR)">
            <input type="number" placeholder="75000" value={bookingForm.quotedPrice}
              onChange={e => setBookingForm(f=>({...f,quotedPrice:e.target.value}))} />
          </Field>
          <Field label="Notes to Vendor">
            <textarea rows={3} placeholder="Please confirm availability..." value={bookingForm.clientNotes}
              onChange={e => setBookingForm(f=>({...f,clientNotes:e.target.value}))} style={{resize:'vertical'}} />
          </Field>
        </div>
        <div className="form-actions" style={{ marginTop:20 }}>
          <Btn variant="ghost" onClick={() => setBookingModal(null)}>Cancel</Btn>
          <Btn loading={bookingLoading} onClick={handleBook} icon={<ShoppingBag size={13}/>}>Send Booking Request</Btn>
        </div>
      </Modal>
    </div>
  );
}
