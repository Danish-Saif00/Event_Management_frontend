import { useEffect, useState, useCallback, useRef } from 'react';
import { catalogApi, bookingApi, chatApi, paymentApi, reviewApi } from '../../api/client';
import { Card, Btn, Field, StatusBadge, PageLoader, Empty, Confirm, Modal, StatCard, StarRating, Tabs } from '../../components/common';
import { Building2, Briefcase, ShoppingBag, CreditCard, Star, Plus, Edit, Trash2, Check, X, MessageSquare } from 'lucide-react';
import toast from 'react-hot-toast';

// ---- Vendor Dashboard ----
export function VendorDashboard() {
  const [bookings, setBookings] = useState([]);
  const [services, setServices] = useState([]);
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      bookingApi.getVendorBookings(),
      catalogApi.getMyServices(),
      paymentApi.getVendorPayments(),
    ]).then(([b, s, p]) => {
      setBookings(b.data.data.bookings || []);
      setServices(s.data.data.services || []);
      setPayments(p.data.data.payments || []);
    }).catch(()=>{}).finally(() => setLoading(false));
  }, []);

  if (loading) return <PageLoader />;
  const earned = payments.filter(p=>p.paymentStatus==='PAID').reduce((s,p)=>s+(p.amount||0),0);

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Vendor Dashboard</h1>
          <p className="page-subtitle">Manage your bookings and services</p>
        </div>
      </div>
      <div className="grid-4 section">
        <StatCard label="Services" value={services.length} icon={<Briefcase size={18}/>} color="var(--accent)" />
        <StatCard label="Total Bookings" value={bookings.length} icon={<ShoppingBag size={18}/>} color="var(--info)" />
        <StatCard label="Pending" value={bookings.filter(b=>b.bookingStatus==='PENDING').length} icon={<ShoppingBag size={18}/>} color="var(--warning)" />
        <StatCard label="Earned (PKR)" value={earned.toLocaleString()} icon={<CreditCard size={18}/>} color="var(--success)" />
      </div>
      <div className="grid-2">
        <Card>
          <h3 style={{fontSize:14,fontWeight:600,marginBottom:14}}>Recent Bookings</h3>
          {bookings.length===0 ? <Empty title="No bookings yet" /> : bookings.slice(0,5).map(b=>(
            <div key={b.id} style={{display:'flex',justifyContent:'space-between',alignItems:'center',padding:'8px 0',borderBottom:'1px solid var(--border)'}}>
              <div style={{fontSize:12,color:'var(--text-muted)'}}>ID: {b.id?.slice(0,10)}...</div>
              <StatusBadge status={b.bookingStatus} />
            </div>
          ))}
        </Card>
        <Card>
          <h3 style={{fontSize:14,fontWeight:600,marginBottom:14}}>My Services</h3>
          {services.length===0 ? <Empty title="No services yet" /> : services.slice(0,5).map(s=>(
            <div key={s.id} style={{display:'flex',justifyContent:'space-between',alignItems:'center',padding:'8px 0',borderBottom:'1px solid var(--border)'}}>
              <div style={{fontSize:13,fontWeight:500}}>{s.title}</div>
              <span style={{fontSize:12,color:'var(--success)'}}>PKR {s.basePrice?.toLocaleString()}</span>
            </div>
          ))}
        </Card>
      </div>
    </div>
  );
}

// ---- Vendor Profile ----
export function VendorProfilePage() {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ businessName:'', businessDescription:'', city:'', address:'', contactPhone:'' });
  const set = (k,v) => setForm(f=>({...f,[k]:v}));

  const load = () => {
    catalogApi.getMyVendorProfile()
      .then(r => { const p=r.data.data.profile; setProfile(p); setForm({businessName:p.businessName||'',businessDescription:p.businessDescription||'',city:p.city||'',address:p.address||'',contactPhone:p.contactPhone||''}); })
      .catch(err => { if(err.response?.status===404) setProfile(null); })
      .finally(()=>setLoading(false));
  };
  useEffect(load,[]);

  const handleSubmit = async (e) => {
    e.preventDefault(); setSaving(true);
    try {
      if(profile) { const {data}=await catalogApi.updateMyVendorProfile(form); setProfile(data.data.profile); toast.success('Profile updated!'); }
      else { const {data}=await catalogApi.createMyVendorProfile(form); setProfile(data.data.profile); toast.success('Profile created! Awaiting admin approval.'); }
    } catch(err) { toast.error(err.response?.data?.message||'Failed'); }
    finally { setSaving(false); }
  };

  if (loading) return <PageLoader />;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">My Profile</h1>
          <p className="page-subtitle">Your vendor business profile</p>
        </div>
        {profile && <StatusBadge status={profile.approvedStatus} />}
      </div>
      {profile && profile.approvedStatus === 'PENDING' && (
        <div style={{background:'var(--warning-bg)',border:'1px solid rgba(245,166,35,0.3)',borderRadius:'var(--radius)',padding:'12px 16px',marginBottom:20,fontSize:13,color:'var(--warning)'}}>
          ⏳ Your profile is pending admin approval. You can still update your details.
        </div>
      )}
      <Card style={{maxWidth:700}}>
        <h3 style={{fontSize:14,fontWeight:600,marginBottom:20}}>{profile ? 'Update Profile' : 'Create Your Vendor Profile'}</h3>
        <form onSubmit={handleSubmit}>
          <div className="form-grid">
            <Field label="Business Name" required><input value={form.businessName} onChange={e=>set('businessName',e.target.value)} required /></Field>
            <Field label="City" required><input value={form.city} onChange={e=>set('city',e.target.value)} required /></Field>
            <Field label="Contact Phone"><input value={form.contactPhone} onChange={e=>set('contactPhone',e.target.value)} placeholder="+923001234567" /></Field>
            <Field label="Address"><input value={form.address} onChange={e=>set('address',e.target.value)} /></Field>
          </div>
          <div style={{marginTop:14}}>
            <Field label="Business Description"><textarea rows={3} value={form.businessDescription} onChange={e=>set('businessDescription',e.target.value)} style={{resize:'vertical'}} /></Field>
          </div>
          <div className="form-actions" style={{marginTop:20}}>
            <Btn type="submit" loading={saving} icon={<Building2 size={14}/>}>{profile?'Update Profile':'Create Profile'}</Btn>
          </div>
        </form>
      </Card>
    </div>
  );
}

// ---- Vendor Services ----
export function VendorServicesPage() {
  const [services, setServices] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(null); // null | 'create' | service object
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [saving, setSaving] = useState(false);
  const emptyForm = { categoryId:'', title:'', description:'', basePrice:'', city:'Lahore', isAvailable:true };
  const [form, setForm] = useState(emptyForm);
  const set = (k,v) => setForm(f=>({...f,[k]:v}));

  const load = () => {
    Promise.all([catalogApi.getMyServices(), catalogApi.getCategories({isActive:true})])
      .then(([s,c])=>{ setServices(s.data.data.services||[]); setCategories(c.data.data.categories||[]); })
      .finally(()=>setLoading(false));
  };
  useEffect(load,[]);

  const openEdit = (s) => { setForm({categoryId:s.categoryId||'',title:s.title,description:s.description||'',basePrice:s.basePrice||'',city:s.city||'Lahore',isAvailable:s.isAvailable}); setModal(s); };
  const openCreate = () => { setForm(emptyForm); setModal('create'); };

  const handleSave = async (e) => {
    e.preventDefault(); setSaving(true);
    try {
      const payload = {...form, basePrice: parseFloat(form.basePrice)};
      if(!payload.description) delete payload.description;
      if(modal==='create') { await catalogApi.createMyService(payload); toast.success('Service created!'); }
      else { await catalogApi.updateMyService(modal.id, payload); toast.success('Service updated!'); }
      setModal(null); load();
    } catch(err) { toast.error(err.response?.data?.message||'Failed'); }
    finally { setSaving(false); }
  };

  const handleDelete = async () => {
    setDeleting(true);
    try { await catalogApi.deleteMyService(deleteConfirm.id); toast.success('Service deleted'); setDeleteConfirm(null); load(); }
    catch(err) { toast.error(err.response?.data?.message||'Delete failed'); }
    finally { setDeleting(false); }
  };

  return (
    <div>
      <div className="page-header">
        <div><h1 className="page-title">My Services</h1><p className="page-subtitle">Manage your service offerings</p></div>
        <Btn icon={<Plus size={15}/>} onClick={openCreate}>Add Service</Btn>
      </div>
      {loading ? <PageLoader /> : services.length===0 ? (
        <Empty icon={<Briefcase size={28}/>} title="No services yet" message="Add your first service to start receiving bookings"
          action={<Btn icon={<Plus size={14}/>} onClick={openCreate}>Add Service</Btn>} />
      ) : (
        <div className="grid-2">
          {services.map(s=>(
            <Card key={s.id}>
              <div style={{display:'flex',justifyContent:'space-between',alignItems:'flex-start',marginBottom:10}}>
                <h3 style={{fontSize:14,fontWeight:700,flex:1,marginRight:8}}>{s.title}</h3>
                <StatusBadge status={s.isAvailable?'ACTIVE':'SUSPENDED'} />
              </div>
              <div style={{fontSize:22,fontWeight:800,color:'var(--success)',fontFamily:'var(--font-display)',marginBottom:10}}>
                PKR {s.basePrice?.toLocaleString()}
              </div>
              {s.description && <p style={{fontSize:12,color:'var(--text-muted)',marginBottom:10,lineHeight:1.5}}>{s.description.slice(0,80)}...</p>}
              <div style={{fontSize:12,color:'var(--text-muted)',marginBottom:14}}>{s.city}</div>
              <div style={{display:'flex',gap:8}}>
                <Btn variant="secondary" size="sm" icon={<Edit size={13}/>} onClick={()=>openEdit(s)}>Edit</Btn>
                <Btn variant="danger" size="sm" icon={<Trash2 size={13}/>} onClick={()=>setDeleteConfirm(s)}>Delete</Btn>
              </div>
            </Card>
          ))}
        </div>
      )}
      <Modal open={!!modal} onClose={()=>setModal(null)} title={modal==='create'?'Add New Service':'Edit Service'} width={560}>
        <form onSubmit={handleSave}>
          <div className="form-grid" style={{marginBottom:14}}>
            <Field label="Service Title" required><input value={form.title} onChange={e=>set('title',e.target.value)} required /></Field>
            <Field label="Category" required>
              <select value={form.categoryId} onChange={e=>set('categoryId',e.target.value)} required>
                <option value="">Select category</option>
                {categories.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </Field>
            <Field label="Base Price (PKR)" required><input type="number" value={form.basePrice} onChange={e=>set('basePrice',e.target.value)} required /></Field>
            <Field label="City" required><input value={form.city} onChange={e=>set('city',e.target.value)} required /></Field>
          </div>
          <Field label="Description"><textarea rows={3} value={form.description} onChange={e=>set('description',e.target.value)} style={{resize:'vertical'}} /></Field>
          <div style={{marginTop:14,display:'flex',alignItems:'center',gap:8}}>
            <input type="checkbox" id="avail" checked={form.isAvailable} onChange={e=>set('isAvailable',e.target.checked)} style={{width:'auto'}} />
            <label htmlFor="avail" style={{fontSize:13,color:'var(--text-secondary)',cursor:'pointer'}}>Available for bookings</label>
          </div>
          <div className="form-actions" style={{marginTop:20}}>
            <Btn variant="ghost" type="button" onClick={()=>setModal(null)}>Cancel</Btn>
            <Btn type="submit" loading={saving}>{modal==='create'?'Create Service':'Save Changes'}</Btn>
          </div>
        </form>
      </Modal>
      <Confirm open={!!deleteConfirm} onClose={()=>setDeleteConfirm(null)} onConfirm={handleDelete}
        title="Delete Service" message={`Delete "${deleteConfirm?.title}"? This cannot be undone.`} loading={deleting} danger />
    </div>
  );
}

// ---- Vendor Bookings ----
export function VendorBookingsPage() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('ALL');
  const [chatModal, setChatModal] = useState(null);
  const [actionModal, setActionModal] = useState(null); // {booking, type:'accept'|'reject'|'complete'}
  const [actionForm, setActionForm] = useState({ quotedPrice:'', vendorNotes:'' });
  const [actionLoading, setActionLoading] = useState(false);

  const load = useCallback(()=>{
    bookingApi.getVendorBookings().then(r=>setBookings(r.data.data.bookings||[])).finally(()=>setLoading(false));
  },[]);
  useEffect(()=>{load();},[load]);

  const TABS=[
    {value:'ALL',label:'All',count:bookings.length},
    {value:'PENDING',label:'Pending',count:bookings.filter(b=>b.bookingStatus==='PENDING').length},
    {value:'ACCEPTED',label:'Accepted',count:bookings.filter(b=>b.bookingStatus==='ACCEPTED').length},
    {value:'COMPLETED',label:'Completed',count:bookings.filter(b=>b.bookingStatus==='COMPLETED').length},
  ];
  const filtered = tab==='ALL'?bookings:bookings.filter(b=>b.bookingStatus===tab);

  const handleAction = async () => {
    setActionLoading(true);
    const {booking, type} = actionModal;
    try {
      const payload = {};
      if(actionForm.vendorNotes) payload.vendorNotes = actionForm.vendorNotes;
      if(type==='accept' && actionForm.quotedPrice) payload.quotedPrice = parseFloat(actionForm.quotedPrice);
      if(type==='accept') await bookingApi.acceptBooking(booking.id, payload);
      else if(type==='reject') await bookingApi.rejectBooking(booking.id, payload);
      else if(type==='complete') await bookingApi.completeBooking(booking.id, payload);
      toast.success(`Booking ${type}ed!`);
      setActionModal(null); setActionForm({quotedPrice:'',vendorNotes:''});
      load();
    } catch(err) { toast.error(err.response?.data?.message||'Action failed'); }
    finally { setActionLoading(false); }
  };

  return (
    <div>
      <div className="page-header">
        <div><h1 className="page-title">Booking Inbox</h1><p className="page-subtitle">Manage incoming booking requests</p></div>
      </div>
      <Tabs tabs={TABS} active={tab} onChange={setTab} />
      <div style={{marginTop:20}}>
        {loading ? <PageLoader /> : filtered.length===0 ? (
          <Empty icon={<ShoppingBag size={28}/>} title="No bookings" />
        ) : filtered.map(b=>(
          <Card key={b.id} style={{marginBottom:12}}>
            <div style={{display:'flex',justifyContent:'space-between',alignItems:'flex-start',flexWrap:'wrap',gap:12}}>
              <div>
                <div style={{display:'flex',alignItems:'center',gap:10,marginBottom:8}}>
                  <StatusBadge status={b.bookingStatus} />
                </div>
                <div style={{fontSize:12,color:'var(--text-muted)',marginBottom:4}}>ID: {b.id?.slice(0,14)}...</div>
                {b.quotedPrice && <div style={{fontSize:13,color:'var(--text-secondary)'}}>Price: <strong style={{color:'var(--success)'}}>PKR {b.quotedPrice.toLocaleString()}</strong></div>}
                {b.clientNotes && <div style={{fontSize:12,color:'var(--text-muted)',marginTop:4}}>Client: {b.clientNotes}</div>}
              </div>
              <div style={{display:'flex',gap:6,flexWrap:'wrap'}}>
                <Btn variant="secondary" size="sm" icon={<MessageSquare size={13}/>} onClick={()=>setChatModal(b)}>Chat</Btn>
                {b.bookingStatus==='PENDING' && <>
                  <Btn variant="success" size="sm" icon={<Check size={13}/>} onClick={()=>{setActionModal({booking:b,type:'accept'});setActionForm({quotedPrice:b.quotedPrice||'',vendorNotes:''});}}>Accept</Btn>
                  <Btn variant="danger" size="sm" icon={<X size={13}/>} onClick={()=>{setActionModal({booking:b,type:'reject'});setActionForm({quotedPrice:'',vendorNotes:''});}}>Reject</Btn>
                </>}
                {b.bookingStatus==='ACCEPTED' && (
                  <Btn variant="primary" size="sm" onClick={()=>{setActionModal({booking:b,type:'complete'});setActionForm({quotedPrice:'',vendorNotes:''});}}>Complete</Btn>
                )}
              </div>
            </div>
          </Card>
        ))}
      </div>
      {chatModal && <VendorChatModal booking={chatModal} onClose={()=>setChatModal(null)} />}
      {actionModal && (
        <Modal open onClose={()=>setActionModal(null)} title={`${actionModal.type.charAt(0).toUpperCase()+actionModal.type.slice(1)} Booking`} width={420}>
          <div style={{display:'flex',flexDirection:'column',gap:14}}>
            {actionModal.type==='accept' && (
              <Field label="Quoted Price (PKR)"><input type="number" value={actionForm.quotedPrice} onChange={e=>setActionForm(f=>({...f,quotedPrice:e.target.value}))} /></Field>
            )}
            <Field label="Notes"><textarea rows={3} value={actionForm.vendorNotes} onChange={e=>setActionForm(f=>({...f,vendorNotes:e.target.value}))} style={{resize:'vertical'}} placeholder="Optional notes..." /></Field>
          </div>
          <div className="form-actions" style={{marginTop:20}}>
            <Btn variant="ghost" onClick={()=>setActionModal(null)}>Cancel</Btn>
            <Btn loading={actionLoading} onClick={handleAction} variant={actionModal.type==='reject'?'danger':'primary'}>
              Confirm {actionModal.type.charAt(0).toUpperCase()+actionModal.type.slice(1)}
            </Btn>
          </div>
        </Modal>
      )}
    </div>
  );
}

function VendorChatModal({ booking, onClose }) {
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState('');
  const [sending, setSending] = useState(false);
  const bottomRef = useRef(null);
  useEffect(()=>{ chatApi.getMessages(booking.id).then(r=>setMessages(r.data.data.messages||[])).catch(()=>{}); },[booking.id]);
  useEffect(()=>{ bottomRef.current?.scrollIntoView({behavior:'smooth'}); },[messages]);
  const send = async () => {
    if(!text.trim()) return; setSending(true);
    try { const {data}=await chatApi.sendMessage(booking.id,{messageBody:text}); setMessages(m=>[...m,data.data.message]); setText(''); }
    catch(err) { toast.error(err.response?.data?.message||'Send failed'); }
    finally { setSending(false); }
  };
  return (
    <Modal open onClose={onClose} title="Booking Chat" width={520}>
      <div style={{display:'flex',flexDirection:'column',gap:12,maxHeight:350,overflowY:'auto',padding:'4px 0'}}>
        {messages.length===0 && <Empty title="No messages yet" />}
        {messages.map(m=>(
          <div key={m.id} style={{display:'flex',flexDirection:m.senderRole==='VENDOR'?'row-reverse':'row',gap:8}}>
            <div>
              <div style={{fontSize:10,color:'var(--text-muted)',marginBottom:4,textAlign:m.senderRole==='VENDOR'?'right':'left',fontWeight:600,textTransform:'uppercase',letterSpacing:'0.05em'}}>{m.senderRole}</div>
              <div style={{maxWidth:'70%',padding:'10px 14px',borderRadius:14,fontSize:13,lineHeight:1.5,
                background:m.senderRole==='VENDOR'?'var(--accent)':'var(--bg-elevated)',
                color:m.senderRole==='VENDOR'?'white':'var(--text-primary)',
                border:m.senderRole!=='VENDOR'?'1px solid var(--border)':'none'}}>
                {m.messageBody}
              </div>
            </div>
          </div>
        ))}
        <div ref={bottomRef} />
      </div>
      <div style={{display:'flex',gap:8,marginTop:12}}>
        <input placeholder="Type a message..." value={text} onChange={e=>setText(e.target.value)} onKeyDown={e=>e.key==='Enter'&&send()} style={{flex:1}} />
        <Btn loading={sending} onClick={send}>Send</Btn>
      </div>
    </Modal>
  );
}

// ---- Vendor Payments ----
export function VendorPaymentsPage() {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  useEffect(()=>{ paymentApi.getVendorPayments().then(r=>setPayments(r.data.data.payments||[])).finally(()=>setLoading(false)); },[]);
  const earned = payments.filter(p=>p.paymentStatus==='PAID').reduce((s,p)=>s+(p.amount||0),0);
  return (
    <div>
      <div className="page-header"><div><h1 className="page-title">Earnings</h1><p className="page-subtitle">Payment history from clients</p></div></div>
      <div className="grid-3 section">
        <StatCard label="Total Payments" value={payments.length} icon={<CreditCard size={18}/>} color="var(--accent)" />
        <StatCard label="Total Earned (PKR)" value={earned.toLocaleString()} icon={<CreditCard size={18}/>} color="var(--success)" />
        <StatCard label="Pending" value={payments.filter(p=>p.paymentStatus==='PENDING').length} icon={<CreditCard size={18}/>} color="var(--warning)" />
      </div>
      {loading ? <PageLoader /> : payments.length===0 ? (
        <Empty icon={<CreditCard size={28}/>} title="No payments yet" />
      ) : (
        <Card>
          {payments.map(p=>(
            <div key={p.id} style={{display:'flex',justifyContent:'space-between',alignItems:'center',padding:'12px 0',borderBottom:'1px solid var(--border)',flexWrap:'wrap',gap:8}}>
              <div>
                <div style={{fontSize:14,fontWeight:700,color:'var(--success)',fontFamily:'var(--font-display)'}}>PKR {p.amount?.toLocaleString()}</div>
                <div style={{fontSize:11,color:'var(--text-muted)',marginTop:2}}>{p.paymentMethod} · {p.transactionReference||'—'}</div>
              </div>
              <StatusBadge status={p.paymentStatus} />
            </div>
          ))}
        </Card>
      )}
    </div>
  );
}

// ---- Vendor Reviews ----
export function VendorReviewsPage() {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  useEffect(()=>{ reviewApi.getVendorReviews().then(r=>setReviews(r.data.data.reviews||[])).finally(()=>setLoading(false)); },[]);
  const avg = reviews.length ? (reviews.reduce((s,r)=>s+r.rating,0)/reviews.length).toFixed(1) : '—';
  return (
    <div>
      <div className="page-header"><div><h1 className="page-title">Reviews</h1><p className="page-subtitle">Feedback from clients</p></div></div>
      <div className="grid-3 section">
        <StatCard label="Total Reviews" value={reviews.length} icon={<Star size={18}/>} color="var(--accent)" />
        <StatCard label="Average Rating" value={avg} icon={<Star size={18}/>} color="var(--warning)" />
        <StatCard label="Visible" value={reviews.filter(r=>r.reviewStatus==='VISIBLE').length} icon={<Star size={18}/>} color="var(--success)" />
      </div>
      {loading ? <PageLoader /> : reviews.length===0 ? (
        <Empty icon={<Star size={28}/>} title="No reviews yet" message="Complete bookings to receive client reviews" />
      ) : (
        <div style={{display:'flex',flexDirection:'column',gap:12}}>
          {reviews.map(r=>(
            <Card key={r.id}>
              <div style={{display:'flex',justifyContent:'space-between',marginBottom:8,flexWrap:'wrap',gap:8}}>
                <StarRating value={r.rating} size={18} />
                <StatusBadge status={r.reviewStatus} />
              </div>
              {r.reviewText && <p style={{fontSize:13,color:'var(--text-secondary)',lineHeight:1.6}}>{r.reviewText}</p>}
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
