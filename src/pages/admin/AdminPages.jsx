import { useEffect, useState, useCallback } from 'react';
import { analyticsApi, catalogApi, bookingApi, paymentApi, reviewApi, chatApi } from '../../api/client';
import { Card, Btn, Field, StatusBadge, PageLoader, Empty, Confirm, Modal, StatCard, Tabs, Table, StarRating } from '../../components/common';
import { BarChart2, Building2, Calendar, CreditCard, Star, Plus, Edit, Trash2, Check, X, Eye, EyeOff, Shield, Users, Package } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import toast from 'react-hot-toast';
import './AdminPages.css';

const COLORS = ['#6c8fff','#2dd4a0','#f5a623','#a78bfa','#f06060','#60b4f0'];
const TooltipStyle = { contentStyle: { background:'var(--bg-card)', border:'1px solid var(--border)', borderRadius:8, fontSize:12 } };

// ---- Admin Dashboard ----
export function AdminDashboard() {
  const [overview, setOverview] = useState(null);
  const [bookingStats, setBookingStats] = useState(null);
  const [paymentStats, setPaymentStats] = useState(null);
  const [reviewStats, setReviewStats] = useState(null);
  const [vendorStats, setVendorStats] = useState(null);
  const [catStats, setCatStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.allSettled([
      analyticsApi.overview(),
      analyticsApi.bookings(),
      analyticsApi.payments(),
      analyticsApi.reviews(),
      analyticsApi.vendors(),
      analyticsApi.categories(),
    ]).then(([o, b, p, r, v, c]) => {
      // Exact response keys per API testing guide:
      // overview -> data.overview  (nested object with users, catalog, bookings, payments, reviews)
      // bookings -> data.bookings  (bookingsByStatus[], eventRequestsByStatus[])
      // payments -> data.payments  (paymentsByStatus[], paymentsByMethod[], totals)
      // reviews  -> data.reviews   (reviewsByStatus[], reviewsByRating[], averageRating)
      // vendors  -> data.vendors.vendors[]
      // categories -> data.categories.categories[]
      if (o.status === 'fulfilled') setOverview(o.value.data.data.overview);
      if (b.status === 'fulfilled') setBookingStats(b.value.data.data.bookings);
      if (p.status === 'fulfilled') setPaymentStats(p.value.data.data.payments);
      if (r.status === 'fulfilled') setReviewStats(r.value.data.data.reviews);
      if (v.status === 'fulfilled') setVendorStats(v.value.data.data.vendors?.vendors || []);
      if (c.status === 'fulfilled') setCatStats(c.value.data.data.categories?.categories || []);
    }).finally(() => setLoading(false));
  }, []);

  if (loading) return <PageLoader />;

  // Build chart arrays from label/count shape
  const bookingChartData = bookingStats?.bookingsByStatus?.map(i => ({ name: i.label, value: i.count })) || [];
  const paymentStatusData = paymentStats?.paymentsByStatus?.map(i => ({ name: i.label, value: i.count })) || [];
  const paymentMethodData = paymentStats?.paymentsByMethod?.map(i => ({ name: i.label, value: i.count })) || [];
  const reviewRatingData = reviewStats?.reviewsByRating?.map(i => ({ name: `★${i.label}`, value: i.count })) || [];
  const catChartData = catStats?.map(c => ({ name: c.name, count: c.totalBookings || 0 })) || [];
  const vendorTableData = vendorStats || [];

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Analytics Dashboard</h1>
          <p className="page-subtitle">Platform overview and insights</p>
        </div>
        <div style={{ display:'flex', alignItems:'center', gap:6, background:'var(--bg-elevated)', border:'1px solid var(--border)', borderRadius:'var(--radius-sm)', padding:'6px 12px', fontSize:12, color:'var(--success)' }}>
          <div style={{ width:6, height:6, borderRadius:'50%', background:'var(--success)', animation:'pulse 2s infinite' }} />
          Live Data
        </div>
      </div>

      {/* Overview stat cards */}
      {overview && (
        <>
          <div className="grid-4 section">
            <StatCard label="Total Clients" value={overview.users?.totalClients ?? '—'} icon={<Users size={18}/>} color="var(--accent)" />
            <StatCard label="Total Vendors" value={overview.users?.totalVendors ?? '—'} icon={<Building2 size={18}/>} color="var(--purple)" />
            <StatCard label="Active Users" value={overview.users?.activeUsers ?? '—'} icon={<Shield size={18}/>} color="var(--info)" />
            <StatCard label="Approved Vendors" value={overview.catalog?.approvedVendorProfiles ?? '—'} icon={<Check size={18}/>} color="var(--success)" />
          </div>
          <div className="grid-4 section">
            <StatCard label="Total Bookings" value={overview.bookings?.totalBookings ?? '—'} icon={<Calendar size={18}/>} color="var(--accent)" />
            <StatCard label="Completed" value={overview.bookings?.completedBookings ?? '—'} icon={<Check size={18}/>} color="var(--success)" />
            <StatCard label="Total Paid (PKR)" value={overview.payments?.totalPaidAmount?.toLocaleString() ?? '—'} icon={<CreditCard size={18}/>} color="var(--warning)" />
            <StatCard label="Avg Rating" value={overview.reviews?.averageRating ?? '—'} icon={<Star size={18}/>} color="var(--purple)" />
          </div>
        </>
      )}

      <div className="grid-2 section">
        <Card>
          <h3 className="chart-title">Bookings by Status</h3>
          {bookingChartData.length === 0 ? <Empty title="No data yet" /> : (
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={bookingChartData}>
                <XAxis dataKey="name" tick={{ fontSize:10, fill:'var(--text-muted)' }} />
                <YAxis tick={{ fontSize:10, fill:'var(--text-muted)' }} />
                <Tooltip {...TooltipStyle} />
                <Bar dataKey="value" radius={[4,4,0,0]}>
                  {bookingChartData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          )}
        </Card>
        <Card>
          <h3 className="chart-title">Payments by Status</h3>
          {paymentStatusData.length === 0 ? <Empty title="No data yet" /> : (
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie data={paymentStatusData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={75}
                  label={({ name, percent }) => `${name} ${(percent*100).toFixed(0)}%`} labelLine={false} style={{ fontSize:10 }}>
                  {paymentStatusData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Pie>
                <Tooltip {...TooltipStyle} />
              </PieChart>
            </ResponsiveContainer>
          )}
        </Card>
      </div>

      <div className="grid-2 section">
        <Card>
          <h3 className="chart-title">Reviews by Rating</h3>
          {reviewRatingData.length === 0 ? <Empty title="No data yet" /> : (
            <ResponsiveContainer width="100%" height={180}>
              <BarChart data={reviewRatingData}>
                <XAxis dataKey="name" tick={{ fontSize:11, fill:'var(--text-muted)' }} />
                <YAxis tick={{ fontSize:10, fill:'var(--text-muted)' }} />
                <Tooltip {...TooltipStyle} />
                <Bar dataKey="value" fill="var(--warning)" radius={[4,4,0,0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </Card>
        <Card>
          <h3 className="chart-title">Category Popularity (by Bookings)</h3>
          {catChartData.length === 0 ? <Empty title="No data yet" /> : (
            <ResponsiveContainer width="100%" height={180}>
              <BarChart data={catChartData} layout="vertical">
                <XAxis type="number" tick={{ fontSize:10, fill:'var(--text-muted)' }} />
                <YAxis type="category" dataKey="name" tick={{ fontSize:10, fill:'var(--text-muted)' }} width={90} />
                <Tooltip {...TooltipStyle} />
                <Bar dataKey="count" fill="var(--accent)" radius={[0,4,4,0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </Card>
      </div>

      {/* Payment totals */}
      {paymentStats && (
        <div className="grid-4 section">
          <StatCard label="Total Payments" value={paymentStats.totalPayments ?? '—'} icon={<CreditCard size={18}/>} color="var(--accent)" />
          <StatCard label="Total Paid (PKR)" value={paymentStats.totalPaidAmount?.toLocaleString() ?? '—'} icon={<CreditCard size={18}/>} color="var(--success)" />
          <StatCard label="Pending (PKR)" value={paymentStats.totalPendingAmount?.toLocaleString() ?? '—'} icon={<CreditCard size={18}/>} color="var(--warning)" />
          <StatCard label="Refunded (PKR)" value={paymentStats.totalRefundedAmount?.toLocaleString() ?? '—'} icon={<CreditCard size={18}/>} color="var(--danger)" />
        </div>
      )}

      {/* Vendor performance table */}
      {vendorTableData.length > 0 && (
        <Card className="section">
          <h3 className="chart-title">Vendor Performance</h3>
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Business</th><th>City</th><th>Status</th>
                  <th>Services</th><th>Bookings</th><th>Completed</th>
                  <th>Avg Rating</th><th>Paid (PKR)</th>
                </tr>
              </thead>
              <tbody>
                {vendorTableData.map(v => (
                  <tr key={v.vendorProfileId}>
                    <td><strong style={{color:'var(--text-primary)'}}>{v.businessName}</strong></td>
                    <td>{v.city}</td>
                    <td><StatusBadge status={v.approvedStatus} /></td>
                    <td>{v.totalServices}</td>
                    <td>{v.totalBookings}</td>
                    <td>{v.completedBookings}</td>
                    <td style={{color:'var(--warning)'}}>⭐ {v.averageRating ?? '—'}</td>
                    <td style={{color:'var(--success)'}}>{v.paidAmount?.toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  );
}

// ---- Admin Catalog (Categories) ----
export function AdminCatalogPage() {
  const [tab, setTab] = useState('categories');
  const [categories, setCategories] = useState([]);
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(null);
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ name:'', slug:'', description:'', isActive:true });
  const set = (k,v) => setForm(f=>({...f,[k]:v}));

  const load = () => {
    setLoading(true);
    Promise.all([
      catalogApi.getCategories(),
      catalogApi.getServicesAdmin(),
    ]).then(([c, s]) => {
      setCategories(c.data.data.categories || []);
      setServices(s.data.data.services || []);
    }).finally(() => setLoading(false));
  };
  useEffect(load, []);

  const openCreate = () => { setForm({ name:'', slug:'', description:'', isActive:true }); setModal('create'); };
  const openEdit = (c) => { setForm({ name:c.name, slug:c.slug||'', description:c.description||'', isActive:c.isActive }); setModal(c); };

  // Auto-generate slug from name
  const handleNameChange = (val) => {
    set('name', val);
    if (modal === 'create') set('slug', val.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/(^-|-$)/g,''));
  };

  const handleSave = async (e) => {
    e.preventDefault(); setSaving(true);
    try {
      const payload = { ...form };
      if (!payload.description) delete payload.description;
      if (!payload.slug) payload.slug = payload.name.toLowerCase().replace(/[^a-z0-9]+/g,'-');
      if (modal === 'create') { await catalogApi.createCategory(payload); toast.success('Category created!'); }
      else { await catalogApi.updateCategory(modal.id, payload); toast.success('Category updated!'); }
      setModal(null); load();
    } catch(err) { toast.error(err.response?.data?.message || 'Failed'); }
    finally { setSaving(false); }
  };

  const handleDelete = async () => {
    setDeleting(true);
    try { await catalogApi.deleteCategory(deleteConfirm.id); toast.success('Category deleted'); setDeleteConfirm(null); load(); }
    catch(err) { toast.error(err.response?.data?.message || 'Delete failed'); }
    finally { setDeleting(false); }
  };

  const cols = [
    { key:'name', label:'Name', render: r => <strong style={{color:'var(--text-primary)'}}>{r.name}</strong> },
    { key:'slug', label:'Slug', render: r => <code style={{fontSize:11,color:'var(--text-muted)',background:'var(--bg-elevated)',padding:'2px 6px',borderRadius:4}}>{r.slug}</code> },
    { key:'description', label:'Description', render: r => <span style={{color:'var(--text-muted)',fontSize:12}}>{r.description?.slice(0,60) || '—'}</span> },
    { key:'isActive', label:'Status', render: r => <StatusBadge status={r.isActive ? 'ACTIVE' : 'SUSPENDED'} /> },
    { key:'actions', label:'', render: r => (
      <div style={{display:'flex',gap:6}}>
        <Btn variant="secondary" size="sm" icon={<Edit size={12}/>} onClick={()=>openEdit(r)}>Edit</Btn>
        <Btn variant="danger" size="sm" icon={<Trash2 size={12}/>} onClick={()=>setDeleteConfirm(r)}>Delete</Btn>
      </div>
    )},
  ];

  const svcCols = [
    { key:'title', label:'Title', render: r => <strong style={{color:'var(--text-primary)'}}>{r.title}</strong> },
    { key:'city', label:'City', render: r => r.city || '—' },
    { key:'basePrice', label:'Price', render: r => r.basePrice ? <span style={{color:'var(--success)'}}>PKR {r.basePrice.toLocaleString()}</span> : '—' },
    { key:'isAvailable', label:'Available', render: r => <StatusBadge status={r.isAvailable ? 'ACTIVE' : 'SUSPENDED'} /> },
    { key:'description', label:'Description', render: r => <span style={{fontSize:12,color:'var(--text-muted)'}}>{r.description?.slice(0,60) || '—'}</span> },
  ];

  return (
    <div>
      <div className="page-header">
        <div><h1 className="page-title">Catalog</h1><p className="page-subtitle">Manage event categories and monitor services</p></div>
        {tab === 'categories' && <Btn icon={<Plus size={15}/>} onClick={openCreate}>Add Category</Btn>}
      </div>
      <Tabs tabs={[{value:'categories',label:'Categories',count:categories.length},{value:'services',label:'All Services',count:services.length}]} active={tab} onChange={setTab} />
      <div style={{marginTop:20}}>
        {tab === 'categories'
          ? <Table columns={cols} data={categories} loading={loading} />
          : <Table columns={svcCols} data={services} loading={loading} />
        }
      </div>

      <Modal open={!!modal} onClose={()=>setModal(null)} title={modal==='create'?'New Category':'Edit Category'} width={440}>
        <form onSubmit={handleSave}>
          <div style={{display:'flex',flexDirection:'column',gap:14}}>
            <Field label="Category Name" required>
              <input value={form.name} onChange={e=>handleNameChange(e.target.value)} required />
            </Field>
            <Field label="Slug" required>
              <input value={form.slug} onChange={e=>set('slug',e.target.value)} required placeholder="auto-generated from name" />
            </Field>
            <Field label="Description">
              <textarea rows={3} value={form.description} onChange={e=>set('description',e.target.value)} style={{resize:'vertical'}} />
            </Field>
            <div style={{display:'flex',alignItems:'center',gap:8}}>
              <input type="checkbox" id="isActive" checked={form.isActive} onChange={e=>set('isActive',e.target.checked)} style={{width:'auto'}} />
              <label htmlFor="isActive" style={{fontSize:13,color:'var(--text-secondary)',cursor:'pointer'}}>Active</label>
            </div>
          </div>
          <div className="form-actions" style={{marginTop:20}}>
            <Btn variant="ghost" type="button" onClick={()=>setModal(null)}>Cancel</Btn>
            <Btn type="submit" loading={saving}>{modal==='create'?'Create':'Save'}</Btn>
          </div>
        </form>
      </Modal>
      <Confirm open={!!deleteConfirm} onClose={()=>setDeleteConfirm(null)} onConfirm={handleDelete}
        title="Delete Category" message={`Delete category "${deleteConfirm?.name}"? This cannot be undone.`} loading={deleting} danger />
    </div>
  );
}

// ---- Admin Vendor Approval ----
export function AdminVendorsPage() {
  const [vendors, setVendors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('PENDING');
  const [actionConfirm, setActionConfirm] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);

  const load = useCallback(() => {
    setLoading(true);
    catalogApi.getVendorProfilesAdmin(tab !== 'ALL' ? { approvedStatus: tab } : {})
      .then(r => setVendors(r.data.data.profiles || []))
      .finally(() => setLoading(false));
  }, [tab]);
  useEffect(() => { load(); }, [load]);

  const TABS = [
    { value:'PENDING', label:'Pending' },
    { value:'APPROVED', label:'Approved' },
    { value:'REJECTED', label:'Rejected' },
    { value:'ALL', label:'All' },
  ];

  const handleAction = async () => {
    setActionLoading(true);
    try {
      await catalogApi.updateVendorProfileStatus(actionConfirm.id, { approvedStatus: actionConfirm.action });
      toast.success(`Vendor ${actionConfirm.action.toLowerCase()}!`);
      setActionConfirm(null); load();
    } catch(err) { toast.error(err.response?.data?.message || 'Failed'); }
    finally { setActionLoading(false); }
  };

  return (
    <div>
      <div className="page-header">
        <div><h1 className="page-title">Vendor Management</h1><p className="page-subtitle">Approve or reject vendor profiles</p></div>
      </div>
      <Tabs tabs={TABS} active={tab} onChange={setTab} />
      <div style={{marginTop:20}}>
        {loading ? <PageLoader /> : vendors.length === 0 ? (
          <Empty icon={<Building2 size={28}/>} title={`No ${tab === 'ALL' ? '' : tab.toLowerCase()} vendors`} />
        ) : vendors.map(v => (
          <Card key={v.id} style={{marginBottom:12}}>
            <div style={{display:'flex',justifyContent:'space-between',alignItems:'flex-start',flexWrap:'wrap',gap:12}}>
              <div>
                <div style={{display:'flex',alignItems:'center',gap:10,marginBottom:8}}>
                  <h3 style={{fontSize:15,fontWeight:700}}>{v.businessName}</h3>
                  <StatusBadge status={v.approvedStatus} />
                </div>
                <div style={{display:'flex',flexWrap:'wrap',gap:12,fontSize:12,color:'var(--text-muted)'}}>
                  {v.city && <span>📍 {v.city}</span>}
                  {v.contactPhone && <span>📞 {v.contactPhone}</span>}
                  {v.address && <span>🏢 {v.address.slice(0,40)}</span>}
                </div>
                {v.businessDescription && (
                  <p style={{fontSize:12,color:'var(--text-muted)',marginTop:6,maxWidth:500,lineHeight:1.5}}>
                    {v.businessDescription.slice(0,120)}{v.businessDescription.length>120?'...':''}
                  </p>
                )}
              </div>
              <div style={{display:'flex',gap:6}}>
                {v.approvedStatus !== 'APPROVED' && (
                  <Btn variant="success" size="sm" icon={<Check size={13}/>} onClick={()=>setActionConfirm({...v,action:'APPROVED'})}>Approve</Btn>
                )}
                {v.approvedStatus !== 'REJECTED' && (
                  <Btn variant="danger" size="sm" icon={<X size={13}/>} onClick={()=>setActionConfirm({...v,action:'REJECTED'})}>Reject</Btn>
                )}
                {v.approvedStatus !== 'SUSPENDED' && v.approvedStatus === 'APPROVED' && (
                  <Btn variant="secondary" size="sm" onClick={()=>setActionConfirm({...v,action:'SUSPENDED'})}>Suspend</Btn>
                )}
              </div>
            </div>
          </Card>
        ))}
      </div>
      <Confirm
        open={!!actionConfirm}
        onClose={()=>setActionConfirm(null)}
        onConfirm={handleAction}
        title={`${actionConfirm?.action === 'APPROVED' ? 'Approve' : actionConfirm?.action === 'REJECTED' ? 'Reject' : 'Suspend'} Vendor`}
        message={`Are you sure you want to ${actionConfirm?.action?.toLowerCase()} "${actionConfirm?.businessName}"?`}
        loading={actionLoading}
        danger={actionConfirm?.action !== 'APPROVED'}
      />
    </div>
  );
}

// ---- Admin Bookings ----
export function AdminBookingsPage() {
  const [eventRequests, setEventRequests] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('bookings');
  const [chatModal, setChatModal] = useState(null);
  const [chatMessages, setChatMessages] = useState([]);
  const [chatLoading, setChatLoading] = useState(false);

  const openChat = async (booking) => {
    setChatModal(booking);
    setChatLoading(true);
    try {
      const { data } = await chatApi.adminGetMessages(booking.id);
      setChatMessages(data.data.messages || []);
    } catch { setChatMessages([]); }
    finally { setChatLoading(false); }
  };

  useEffect(() => {
    Promise.all([
      bookingApi.adminGetBookings(),
      bookingApi.adminGetEventRequests(),
    ]).then(([b, e]) => {
      setBookings(b.data.data.bookings || []);
      setEventRequests(e.data.data.eventRequests || []);
    }).catch(()=>{}).finally(() => setLoading(false));
  }, []);

  const bookingCols = [
    { key:'id', label:'ID', render: r => <span style={{fontSize:11,color:'var(--text-muted)'}}>{r.id?.slice(0,14)}...</span> },
    { key:'bookingStatus', label:'Status', render: r => <StatusBadge status={r.bookingStatus} /> },
    { key:'quotedPrice', label:'Price', render: r => r.quotedPrice ? <strong style={{color:'var(--success)'}}>PKR {r.quotedPrice.toLocaleString()}</strong> : '—' },
    { key:'clientNotes', label:'Client Notes', render: r => <span style={{fontSize:12,color:'var(--text-muted)'}}>{r.clientNotes?.slice(0,40) || '—'}</span> },
    { key:'vendorNotes', label:'Vendor Notes', render: r => <span style={{fontSize:12,color:'var(--text-muted)'}}>{r.vendorNotes?.slice(0,40) || '—'}</span> },
    { key:'chat', label:'', render: r => <Btn variant="secondary" size="sm" onClick={()=>openChat(r)}>Chat</Btn> },
  ];

  const eventCols = [
    { key:'title', label:'Title', render: r => <strong style={{color:'var(--text-primary)'}}>{r.title}</strong> },
    { key:'status', label:'Status', render: r => <StatusBadge status={r.status} /> },
    { key:'city', label:'City', render: r => r.city || '—' },
    { key:'eventDate', label:'Event Date', render: r => r.eventDate ? new Date(r.eventDate).toLocaleDateString() : '—' },
    { key:'guestCount', label:'Guests', render: r => r.guestCount || '—' },
    { key:'budgetMax', label:'Budget Max', render: r => r.budgetMax ? `PKR ${r.budgetMax.toLocaleString()}` : '—' },
  ];

  return (
    <div>
      <div className="page-header">
        <div><h1 className="page-title">Bookings Monitor</h1><p className="page-subtitle">All platform bookings and event requests</p></div>
      </div>
      <Tabs
        tabs={[
          {value:'bookings', label:'Bookings', count:bookings.length},
          {value:'events', label:'Event Requests', count:eventRequests.length},
        ]}
        active={tab} onChange={setTab}
      />
      <div style={{marginTop:20}}>
        {tab === 'bookings'
          ? <Table columns={bookingCols} data={bookings} loading={loading} />
          : <Table columns={eventCols} data={eventRequests} loading={loading} />
        }
      </div>

      <Modal open={!!chatModal} onClose={()=>setChatModal(null)} title="Booking Chat (Read-only)" width={520}>
        {chatLoading ? <PageLoader /> : (
          <div style={{display:'flex',flexDirection:'column',gap:10,maxHeight:360,overflowY:'auto'}}>
            {chatMessages.length === 0 ? <Empty title="No messages in this booking" /> :
              chatMessages.map(m => (
                <div key={m.id} style={{display:'flex',flexDirection:m.senderRole==='CLIENT'?'row-reverse':'row',gap:8}}>
                  <div>
                    <div style={{fontSize:10,color:'var(--text-muted)',marginBottom:3,fontWeight:600,textTransform:'uppercase',letterSpacing:'0.05em',textAlign:m.senderRole==='CLIENT'?'right':'left'}}>{m.senderRole}</div>
                    <div style={{maxWidth:'70%',padding:'9px 13px',borderRadius:12,fontSize:13,lineHeight:1.5,
                      background:m.senderRole==='CLIENT'?'var(--accent)':'var(--bg-elevated)',
                      color:m.senderRole==='CLIENT'?'white':'var(--text-primary)',
                      border:m.senderRole!=='CLIENT'?'1px solid var(--border)':'none'}}>
                      {m.messageBody}
                    </div>
                  </div>
                </div>
              ))
            }
          </div>
        )}
        <div style={{marginTop:12,padding:'10px 12px',background:'var(--bg-elevated)',borderRadius:'var(--radius-sm)',fontSize:12,color:'var(--text-muted)'}}>
          👁️ Admin view — read only. Cannot send messages.
        </div>
      </Modal>
    </div>
  );
}

// ---- Admin Payments ----
export function AdminPaymentsPage() {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusModal, setStatusModal] = useState(null);
  const [newStatus, setNewStatus] = useState('PAID');
  const [txRef, setTxRef] = useState('');
  const [updating, setUpdating] = useState(false);

  const load = () => {
    paymentApi.adminGetPayments().then(r => setPayments(r.data.data.payments || [])).finally(() => setLoading(false));
  };
  useEffect(load, []);

  const openUpdate = (p) => { setStatusModal(p); setNewStatus(p.paymentStatus); setTxRef(p.transactionReference || ''); };

  const handleUpdateStatus = async () => {
    setUpdating(true);
    try {
      const payload = { paymentStatus: newStatus };
      if (txRef) payload.transactionReference = txRef;
      await paymentApi.adminUpdatePaymentStatus(statusModal.id, payload);
      toast.success('Payment status updated!');
      setStatusModal(null); load();
    } catch(err) { toast.error(err.response?.data?.message || 'Update failed'); }
    finally { setUpdating(false); }
  };

  const totalPaid = payments.filter(p=>p.paymentStatus==='PAID').reduce((s,p)=>s+(p.amount||0),0);

  const cols = [
    { key:'id', label:'ID', render: r => <span style={{fontSize:11,color:'var(--text-muted)'}}>{r.id?.slice(0,14)}...</span> },
    { key:'amount', label:'Amount', render: r => <strong style={{color:'var(--success)'}}>PKR {r.amount?.toLocaleString()}</strong> },
    { key:'paymentMethod', label:'Method', render: r => r.paymentMethod || '—' },
    { key:'transactionReference', label:'Reference', render: r => <span style={{fontSize:12,color:'var(--text-muted)'}}>{r.transactionReference || '—'}</span> },
    { key:'paymentStatus', label:'Status', render: r => <StatusBadge status={r.paymentStatus} /> },
    { key:'actions', label:'', render: r => (
      <Btn variant="secondary" size="sm" icon={<Edit size={12}/>} onClick={()=>openUpdate(r)}>Update</Btn>
    )},
  ];

  return (
    <div>
      <div className="page-header">
        <div><h1 className="page-title">Payments</h1><p className="page-subtitle">All platform transactions</p></div>
      </div>
      <div className="grid-4 section">
        <StatCard label="Total Payments" value={payments.length} icon={<CreditCard size={18}/>} color="var(--accent)" />
        <StatCard label="Paid (PKR)" value={totalPaid.toLocaleString()} icon={<CreditCard size={18}/>} color="var(--success)" />
        <StatCard label="Pending" value={payments.filter(p=>p.paymentStatus==='PENDING').length} icon={<CreditCard size={18}/>} color="var(--warning)" />
        <StatCard label="Failed/Refunded" value={payments.filter(p=>['FAILED','REFUNDED'].includes(p.paymentStatus)).length} icon={<CreditCard size={18}/>} color="var(--danger)" />
      </div>
      <Table columns={cols} data={payments} loading={loading} />

      <Modal open={!!statusModal} onClose={()=>setStatusModal(null)} title="Update Payment Status" width={380}>
        <div style={{display:'flex',flexDirection:'column',gap:14}}>
          <Field label="New Status">
            <select value={newStatus} onChange={e=>setNewStatus(e.target.value)}>
              {['PENDING','PAID','FAILED','REFUNDED'].map(s=><option key={s} value={s}>{s}</option>)}
            </select>
          </Field>
          <Field label="Transaction Reference (optional)">
            <input value={txRef} onChange={e=>setTxRef(e.target.value)} placeholder="SIM-TXN-001" />
          </Field>
          <div style={{background:'var(--warning-bg)',border:'1px solid rgba(245,166,35,0.2)',borderRadius:'var(--radius-sm)',padding:'10px 12px',fontSize:12,color:'var(--warning)'}}>
            ⚠️ This action updates payment status. Please confirm carefully.
          </div>
        </div>
        <div className="form-actions" style={{marginTop:20}}>
          <Btn variant="ghost" onClick={()=>setStatusModal(null)}>Cancel</Btn>
          <Btn loading={updating} onClick={handleUpdateStatus}>Update Status</Btn>
        </div>
      </Modal>
    </div>
  );
}

// ---- Admin Reviews ----
export function AdminReviewsPage() {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [confirm, setConfirm] = useState(null);
  const [confirming, setConfirming] = useState(false);

  const load = () => {
    reviewApi.adminGetReviews().then(r => setReviews(r.data.data.reviews || [])).finally(() => setLoading(false));
  };
  useEffect(load, []);

  const handleToggle = async () => {
    setConfirming(true);
    const newStatus = confirm.reviewStatus === 'VISIBLE' ? 'HIDDEN' : 'VISIBLE';
    try {
      await reviewApi.adminUpdateReviewStatus(confirm.id, { reviewStatus: newStatus });
      toast.success(`Review ${newStatus.toLowerCase()}!`);
      setConfirm(null); load();
    } catch(err) { toast.error(err.response?.data?.message || 'Failed'); }
    finally { setConfirming(false); }
  };

  const cols = [
    { key:'rating', label:'Rating', render: r => <StarRating value={r.rating} size={14}/> },
    { key:'reviewText', label:'Review', render: r => <span style={{fontSize:12,color:'var(--text-secondary)'}}>{r.reviewText?.slice(0,100) || '—'}</span> },
    { key:'reviewStatus', label:'Status', render: r => <StatusBadge status={r.reviewStatus} /> },
    { key:'actions', label:'', render: r => (
      <Btn
        variant={r.reviewStatus==='VISIBLE'?'danger':'success'} size="sm"
        icon={r.reviewStatus==='VISIBLE'?<EyeOff size={12}/>:<Eye size={12}/>}
        onClick={()=>setConfirm(r)}>
        {r.reviewStatus==='VISIBLE'?'Hide':'Show'}
      </Btn>
    )},
  ];

  return (
    <div>
      <div className="page-header">
        <div><h1 className="page-title">Reviews</h1><p className="page-subtitle">Moderate platform reviews</p></div>
      </div>
      <div className="grid-3 section">
        <StatCard label="Total Reviews" value={reviews.length} icon={<Star size={18}/>} color="var(--accent)" />
        <StatCard label="Visible" value={reviews.filter(r=>r.reviewStatus==='VISIBLE').length} icon={<Eye size={18}/>} color="var(--success)" />
        <StatCard label="Hidden" value={reviews.filter(r=>r.reviewStatus==='HIDDEN').length} icon={<EyeOff size={18}/>} color="var(--danger)" />
      </div>
      <Table columns={cols} data={reviews} loading={loading} />
      <Confirm
        open={!!confirm}
        onClose={()=>setConfirm(null)}
        onConfirm={handleToggle}
        title={confirm?.reviewStatus==='VISIBLE'?'Hide Review':'Restore Review'}
        message={`Are you sure you want to ${confirm?.reviewStatus==='VISIBLE'?'hide':'restore'} this review?`}
        loading={confirming}
        danger={confirm?.reviewStatus==='VISIBLE'}
      />
    </div>
  );
}
