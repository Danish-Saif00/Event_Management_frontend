import { useEffect, useState, useCallback } from 'react';
import { catalogApi, paymentApi, reviewApi } from '../../api/client';
import { Card, Btn, StatusBadge, PageLoader, Empty, StatCard, StarRating } from '../../components/common';
import { Package, CreditCard, Star, MapPin, Filter } from 'lucide-react';

// ---- Browse Services ----
export function BrowseServicesPage() {
  const [services, setServices] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ city:'', categoryId:'' });

  const load = useCallback(() => {
    const params = {};
    if (filters.city) params.city = filters.city;
    if (filters.categoryId) params.categoryId = filters.categoryId;
    Promise.all([
      catalogApi.getServices(params),
      catalogApi.getCategories({ isActive: true }),
    ]).then(([s, c]) => {
      setServices(s.data.data.services || []);
      setCategories(c.data.data.categories || []);
    }).finally(() => setLoading(false));
  }, [filters]);

  useEffect(() => { load(); }, [load]);

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Browse Services</h1>
          <p className="page-subtitle">Find vendors for your event</p>
        </div>
      </div>
      <div className="filters-bar">
        <Filter size={14} style={{ color:'var(--text-muted)' }} />
        <input placeholder="Filter by city..." value={filters.city}
          onChange={e => setFilters(f=>({...f,city:e.target.value}))} style={{maxWidth:160}} />
        <select value={filters.categoryId} onChange={e => setFilters(f=>({...f,categoryId:e.target.value}))} style={{maxWidth:200}}>
          <option value="">All Categories</option>
          {categories.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
      </div>

      {loading ? <PageLoader /> : services.length === 0 ? (
        <Empty icon={<Package size={28}/>} title="No services found" message="Try adjusting your filters" />
      ) : (
        <div className="grid-3">
          {services.map(s => (
            <Card key={s.id} className="card-hover">
              <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:10 }}>
                <h3 style={{ fontSize:14, fontWeight:700, lineHeight:1.3 }}>{s.title}</h3>
                <span style={{ background:'var(--success-bg)', color:'var(--success)', fontSize:11, fontWeight:700, padding:'2px 7px', borderRadius:20, flexShrink:0, marginLeft:8 }}>
                  PKR {s.basePrice?.toLocaleString()}
                </span>
              </div>
              {s.description && <p style={{ fontSize:12, color:'var(--text-muted)', marginBottom:10, lineHeight:1.5 }}>{s.description.slice(0,100)}{s.description.length>100?'...':''}</p>}
              <div style={{ display:'flex', alignItems:'center', gap:12, fontSize:12, color:'var(--text-muted)' }}>
                {s.city && <span><MapPin size={11} style={{marginRight:3}} />{s.city}</span>}
                {s.isAvailable !== undefined && <StatusBadge status={s.isAvailable ? 'ACTIVE' : 'SUSPENDED'} />}
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

// ---- Client Payments ----
export function ClientPaymentsPage() {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    paymentApi.getMyPayments().then(r => setPayments(r.data.data.payments || []))
      .finally(() => setLoading(false));
  }, []);

  const total = payments.filter(p=>p.paymentStatus==='PAID').reduce((s,p)=>s+(p.amount||0),0);

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Payments</h1>
          <p className="page-subtitle">Your payment history</p>
        </div>
      </div>
      <div className="grid-3 section">
        <StatCard label="Total Payments" value={payments.length} icon={<CreditCard size={18}/>} color="var(--accent)" />
        <StatCard label="Total Paid (PKR)" value={total.toLocaleString()} icon={<CreditCard size={18}/>} color="var(--success)" />
        <StatCard label="Pending" value={payments.filter(p=>p.paymentStatus==='PENDING').length} icon={<CreditCard size={18}/>} color="var(--warning)" />
      </div>
      {loading ? <PageLoader /> : payments.length === 0 ? (
        <Empty icon={<CreditCard size={28}/>} title="No payments yet" message="Payments will appear after you book a vendor" />
      ) : (
        <Card>
          <div style={{ display:'flex', flexDirection:'column', gap:0 }}>
            {payments.map(p => (
              <div key={p.id} style={{ display:'flex', justifyContent:'space-between', alignItems:'center', padding:'12px 0', borderBottom:'1px solid var(--border)', flexWrap:'wrap', gap:8 }}>
                <div>
                  <div style={{ fontSize:13, fontWeight:500, marginBottom:3 }}>PKR {p.amount?.toLocaleString()}</div>
                  <div style={{ fontSize:11, color:'var(--text-muted)' }}>Ref: {p.transactionReference || '—'} · {p.paymentMethod}</div>
                </div>
                <StatusBadge status={p.paymentStatus} />
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}

// ---- Client Reviews ----
export function ClientReviewsPage() {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    reviewApi.getMyReviews().then(r => setReviews(r.data.data.reviews || []))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">My Reviews</h1>
          <p className="page-subtitle">Feedback you've left for vendors</p>
        </div>
      </div>
      {loading ? <PageLoader /> : reviews.length === 0 ? (
        <Empty icon={<Star size={28}/>} title="No reviews yet" message="Complete a booking to leave a review" />
      ) : (
        <div style={{ display:'flex', flexDirection:'column', gap:12 }}>
          {reviews.map(r => (
            <Card key={r.id}>
              <div style={{ display:'flex', justifyContent:'space-between', marginBottom:8, flexWrap:'wrap', gap:8 }}>
                <StarRating value={r.rating} size={18} />
                <StatusBadge status={r.reviewStatus} />
              </div>
              {r.reviewText && <p style={{ fontSize:13, color:'var(--text-secondary)', lineHeight:1.6 }}>{r.reviewText}</p>}
              <div style={{ fontSize:11, color:'var(--text-muted)', marginTop:8 }}>Booking: {r.bookingId?.slice(0,12)}...</div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
