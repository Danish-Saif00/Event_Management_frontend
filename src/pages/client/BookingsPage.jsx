import { useEffect, useState, useCallback, useRef } from 'react';
import { bookingApi, chatApi, paymentApi, reviewApi } from '../../api/client';
import { Card, Btn, Field, StatusBadge, PageLoader, Empty, Confirm, Modal, Tabs, StarRating } from '../../components/common';
import { ShoppingBag, MessageSquare, CreditCard, Star, X } from 'lucide-react';
import toast from 'react-hot-toast';
import './ClientPages.css';

export default function ClientBookingsPage() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('ALL');
  const [selected, setSelected] = useState(null);
  const [panel, setPanel] = useState(null); // 'chat' | 'pay' | 'review'
  const [cancelConfirm, setCancelConfirm] = useState(null);
  const [cancelLoading, setCancelLoading] = useState(false);

  const load = useCallback(() => {
    bookingApi.getMyBookings().then(r => setBookings(r.data.data.bookings || []))
      .finally(() => setLoading(false));
  }, []);
  useEffect(() => { load(); }, [load]);

  const STATUS_TABS = [
    { value:'ALL', label:'All', count: bookings.length },
    { value:'PENDING', label:'Pending', count: bookings.filter(b=>b.bookingStatus==='PENDING').length },
    { value:'ACCEPTED', label:'Accepted', count: bookings.filter(b=>b.bookingStatus==='ACCEPTED').length },
    { value:'COMPLETED', label:'Completed', count: bookings.filter(b=>b.bookingStatus==='COMPLETED').length },
    { value:'CANCELLED', label:'Cancelled', count: bookings.filter(b=>b.bookingStatus==='CANCELLED').length },
  ];

  const filtered = tab === 'ALL' ? bookings : bookings.filter(b => b.bookingStatus === tab);

  const handleCancel = async () => {
    setCancelLoading(true);
    try {
      await bookingApi.cancelBooking(cancelConfirm.id, { clientNotes: 'Cancelled by client' });
      toast.success('Booking cancelled');
      setCancelConfirm(null);
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Cancel failed');
    } finally {
      setCancelLoading(false);
    }
  };

  const openPanel = (booking, p) => { setSelected(booking); setPanel(p); };

  if (loading) return <PageLoader />;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">My Bookings</h1>
          <p className="page-subtitle">Track your vendor booking requests</p>
        </div>
      </div>

      <Tabs tabs={STATUS_TABS} active={tab} onChange={setTab} />
      <div style={{ marginTop:20 }}>
        {filtered.length === 0 ? (
          <Empty icon={<ShoppingBag size={28}/>} title="No bookings found" message="Book a vendor service from your event recommendations" />
        ) : filtered.map(b => (
          <Card key={b.id} style={{ marginBottom:12 }}>
            <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', flexWrap:'wrap', gap:12 }}>
              <div>
                <div style={{ display:'flex', alignItems:'center', gap:10, marginBottom:8 }}>
                  <StatusBadge status={b.bookingStatus} />
                </div>
                <div style={{ fontSize:12, color:'var(--text-muted)', marginBottom:4 }}>Booking ID: {b.id?.slice(0,12)}...</div>
                {b.quotedPrice && <div style={{ fontSize:13, color:'var(--text-secondary)' }}>Quoted: <strong style={{color:'var(--text-primary)'}}>PKR {b.quotedPrice.toLocaleString()}</strong></div>}
                {b.vendorNotes && <div style={{ fontSize:12, color:'var(--text-muted)', marginTop:4 }}>Vendor: {b.vendorNotes}</div>}
              </div>
              <div style={{ display:'flex', gap:6, flexWrap:'wrap' }}>
                <Btn variant="secondary" size="sm" icon={<MessageSquare size={13}/>} onClick={() => openPanel(b,'chat')}>Chat</Btn>
                {b.bookingStatus === 'ACCEPTED' && (
                  <Btn variant="success" size="sm" icon={<CreditCard size={13}/>} onClick={() => openPanel(b,'pay')}>Pay</Btn>
                )}
                {b.bookingStatus === 'COMPLETED' && (
                  <Btn variant="secondary" size="sm" icon={<Star size={13}/>} onClick={() => openPanel(b,'review')}>Review</Btn>
                )}
                {['PENDING','ACCEPTED'].includes(b.bookingStatus) && (
                  <Btn variant="danger" size="sm" icon={<X size={13}/>} onClick={() => setCancelConfirm(b)}>Cancel</Btn>
                )}
              </div>
            </div>
          </Card>
        ))}
      </div>

      <Confirm open={!!cancelConfirm} onClose={() => setCancelConfirm(null)} onConfirm={handleCancel}
        title="Cancel Booking" message="Are you sure you want to cancel this booking? This cannot be undone."
        loading={cancelLoading} danger />

      {selected && panel === 'chat' && <ChatModal booking={selected} onClose={() => {setSelected(null);setPanel(null);}} />}
      {selected && panel === 'pay' && <PayModal booking={selected} onClose={() => {setSelected(null);setPanel(null);load();}} />}
      {selected && panel === 'review' && <ReviewModal booking={selected} onClose={() => {setSelected(null);setPanel(null);load();}} />}
    </div>
  );
}

function ChatModal({ booking, onClose }) {
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState('');
  const [sending, setSending] = useState(false);
  const bottomRef = useRef(null);

  useEffect(() => {
    chatApi.getMessages(booking.id).then(r => setMessages(r.data.data.messages || [])).catch(() => {});
  }, [booking.id]);
  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior:'smooth' }); }, [messages]);

  const send = async () => {
    if (!text.trim()) return;
    setSending(true);
    try {
      const { data } = await chatApi.sendMessage(booking.id, { messageBody: text });
      setMessages(m => [...m, data.data.message]);
      setText('');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Send failed');
    } finally {
      setSending(false);
    }
  };

  return (
    <Modal open onClose={onClose} title="Booking Chat" width={520}>
      <div className="chat-wrap">
        {messages.length === 0 && <Empty title="No messages yet" message="Start the conversation" />}
        {messages.map(m => (
          <div key={m.id} className={`msg-row ${m.senderRole === 'CLIENT' ? 'msg-row-right' : ''}`}>
            <div>
              <div className="msg-sender">{m.senderRole}</div>
              <div className={`msg-bubble ${m.senderRole === 'CLIENT' ? 'msg-bubble-client' : 'msg-bubble-vendor'}`}>
                {m.messageBody}
              </div>
            </div>
          </div>
        ))}
        <div ref={bottomRef} />
      </div>
      <div className="msg-input-row">
        <input placeholder="Type a message..." value={text} onChange={e => setText(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && send()} />
        <Btn loading={sending} onClick={send}>Send</Btn>
      </div>
    </Modal>
  );
}

function PayModal({ booking, onClose }) {
  const [form, setForm] = useState({ amount: booking.quotedPrice || '', paymentMethod:'SIMULATED', transactionReference:'SIM-TXN-001' });
  const [loading, setLoading] = useState(false);
  const handlePay = async () => {
    setLoading(true);
    try {
      await paymentApi.createPayment(booking.id, { ...form, amount: parseFloat(form.amount) });
      toast.success('Payment created!');
      onClose();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Payment failed');
    } finally {
      setLoading(false);
    }
  };
  return (
    <Modal open onClose={onClose} title="Create Payment" width={420}>
      <div style={{ display:'flex', flexDirection:'column', gap:14 }}>
        <Field label="Amount (PKR)">
          <input type="number" value={form.amount} onChange={e => setForm(f=>({...f,amount:e.target.value}))} />
        </Field>
        <Field label="Transaction Reference">
          <input value={form.transactionReference} onChange={e => setForm(f=>({...f,transactionReference:e.target.value}))} />
        </Field>
        <div style={{ background:'var(--info-bg)', border:'1px solid rgba(96,180,240,0.2)', borderRadius:'var(--radius-sm)', padding:'10px 12px', fontSize:12, color:'var(--info)' }}>
          This is a simulated payment for testing purposes.
        </div>
      </div>
      <div className="form-actions" style={{marginTop:20}}>
        <Btn variant="ghost" onClick={onClose}>Cancel</Btn>
        <Btn loading={loading} onClick={handlePay} icon={<CreditCard size={13}/>}>Submit Payment</Btn>
      </div>
    </Modal>
  );
}

function ReviewModal({ booking, onClose }) {
  const [form, setForm] = useState({ rating:5, reviewText:'' });
  const [loading, setLoading] = useState(false);
  const handleReview = async () => {
    setLoading(true);
    try {
      await reviewApi.createReview(booking.id, form);
      toast.success('Review submitted!');
      onClose();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Review failed');
    } finally {
      setLoading(false);
    }
  };
  return (
    <Modal open onClose={onClose} title="Leave a Review" width={420}>
      <div style={{ display:'flex', flexDirection:'column', gap:14 }}>
        <Field label="Rating">
          <StarRating value={form.rating} onChange={r => setForm(f=>({...f,rating:r}))} size={28} />
        </Field>
        <Field label="Review">
          <textarea rows={4} placeholder="Excellent service, very professional..." value={form.reviewText}
            onChange={e => setForm(f=>({...f,reviewText:e.target.value}))} style={{resize:'vertical'}} />
        </Field>
      </div>
      <div className="form-actions" style={{marginTop:20}}>
        <Btn variant="ghost" onClick={onClose}>Cancel</Btn>
        <Btn loading={loading} onClick={handleReview} icon={<Star size={13}/>}>Submit Review</Btn>
      </div>
    </Modal>
  );
}
