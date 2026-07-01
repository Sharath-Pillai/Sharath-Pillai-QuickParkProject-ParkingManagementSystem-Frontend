import { useState, useEffect } from 'react';
import {
  X, CreditCard, Smartphone, Building2, ShieldCheck,
  CheckCircle, Loader2, Eye, EyeOff, Lock, ChevronRight,
  Banknote, MapPin, Clock, AlertCircle
} from 'lucide-react';

/* ─────────────────────────────────────────────────────────────────
   Stripe Checkout Modal
   ───────────────────────────────────────────────────────────────── */
function StripeModal({ amount, onSuccess, onClose }) {
  const [cardNumber, setCardNumber] = useState('');
  const [expiry, setExpiry] = useState('');
  const [cvc, setCvc] = useState('');
  const [cardName, setCardName] = useState('');
  const [showCvc, setShowCvc] = useState(false);
  const [isFlipped, setIsFlipped] = useState(false);
  const [step, setStep] = useState('form');
  const [processMsg, setProcessMsg] = useState('');
  const [error, setError] = useState('');

  const formatCard = (v) => v.replace(/\D/g, '').slice(0, 16).replace(/(.{4})/g, '$1 ').trim();
  const formatExpiry = (v) => {
    const d = v.replace(/\D/g, '').slice(0, 4);
    return d.length >= 3 ? d.slice(0, 2) + ' / ' + d.slice(2) : d;
  };

  const getCardBrand = () => {
    const num = cardNumber.replace(/\s/g, '');
    if (num.startsWith('4')) return 'VISA';
    if (num.startsWith('5') || num.startsWith('2')) return 'MC';
    if (num.startsWith('37') || num.startsWith('34')) return 'AMEX';
    return 'CARD';
  };

  const getCardGradient = () => {
    const brand = getCardBrand();
    if (brand === 'VISA') return 'linear-gradient(135deg, #4338ca, #6d28d9)';
    if (brand === 'MC') return 'linear-gradient(135deg, #ea580c, #b91c1c)';
    if (brand === 'AMEX') return 'linear-gradient(135deg, #0d9488, #0e7490)';
    return 'linear-gradient(135deg, #334155, #1e293b)';
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    const num = cardNumber.replace(/\s/g, '');
    if (num.length < 16) { setError('Please enter a valid 16-digit card number.'); return; }
    if (expiry.length < 7) { setError('Please enter a valid expiry date.'); return; }
    if (cvc.length < 3) { setError('Please enter a valid CVC.'); return; }
    setStep('processing');
    const msgs = [
      'Encrypting card details with TLS 1.3...',
      'Contacting Stripe payment network...',
      'Authorizing transaction...',
      'Confirming with issuing bank...',
    ];
    for (const msg of msgs) {
      setProcessMsg(msg);
      await new Promise(r => setTimeout(r, 650));
    }
    setStep('success');
    const paymentId = `pi_3${Math.random().toString(36).slice(2, 8).toUpperCase()}${Date.now()}`;
    setTimeout(() => onSuccess({ paymentId, gateway: 'stripe' }), 1500);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: 'rgba(0,0,0,0.75)', backdropFilter: 'blur(6px)' }}>
      <div style={{ background: '#fff', borderRadius: '24px', boxShadow: '0 25px 60px rgba(0,0,0,0.3)', width: '100%', maxWidth: '420px', overflow: 'hidden', animation: 'fadeInUp 0.3s ease' }}>
        {/* Header */}
        <div style={{ background: '#635BFF', padding: '16px 24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div style={{ width: '32px', height: '32px', background: '#fff', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 2px 8px rgba(0,0,0,0.15)' }}>
              <svg viewBox="0 0 32 32" width="20" height="20">
                <path fill="#635BFF" d="M14.5 9.5c0-1.1.9-1.8 2.3-1.8 2.1 0 4.2.7 5.7 1.8l2.1-4.4C22.4 3.6 19.5 2.7 16.8 2.7c-4.6 0-7.7 2.6-7.7 6.8 0 6.7 8.8 5.6 8.8 8.7 0 1.3-1.1 2-2.7 2-2.4 0-4.8-.9-6.6-2.4L6.3 22c2.1 1.9 5.2 3 8.1 3 4.8 0 8.1-2.5 8.1-6.9-.1-7.2-8-5.7-8-8.6z"/>
              </svg>
            </div>
            <div>
              <div style={{ color: '#fff', fontWeight: 700, fontSize: '14px' }}>Stripe</div>
              <div style={{ color: 'rgba(255,255,255,0.7)', fontSize: '11px' }}>Secure Payment</div>
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <span style={{ color: '#fff', fontWeight: 700, fontSize: '18px' }}>&#8377;{amount.toLocaleString()}</span>
            <button onClick={onClose} style={{ color: 'rgba(255,255,255,0.7)', cursor: 'pointer', background: 'none', border: 'none', padding: 0 }}>
              <X size={18} />
            </button>
          </div>
        </div>

        <div style={{ padding: '24px' }}>
          {step === 'form' && (
            <>
              {/* Card Preview */}
              <div style={{ marginBottom: '20px', perspective: '1000px' }}>
                <div style={{ position: 'relative', height: '155px', transformStyle: 'preserve-3d', transform: isFlipped ? 'rotateY(180deg)' : 'rotateY(0)', transition: 'transform 0.6s' }}>
                  {/* Front */}
                  <div style={{ position: 'absolute', inset: 0, borderRadius: '16px', background: getCardGradient(), padding: '20px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', backfaceVisibility: 'hidden', boxShadow: '0 8px 32px rgba(0,0,0,0.25)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                      <div style={{ width: '40px', height: '28px', borderRadius: '4px', background: 'linear-gradient(135deg,#fbbf24,#f59e0b)', position: 'relative' }}>
                        <div style={{ position: 'absolute', top: '6px', left: '6px', width: '28px', height: '16px', borderRadius: '3px', background: 'rgba(245,158,11,0.5)' }} />
                      </div>
                      <span style={{ color: 'rgba(255,255,255,0.85)', fontWeight: 700, fontSize: '13px', letterSpacing: '2px' }}>{getCardBrand()}</span>
                    </div>
                    <div>
                      <div style={{ color: '#fff', fontFamily: 'monospace', fontSize: '15px', letterSpacing: '3px', marginBottom: '8px' }}>
                        {cardNumber || '\u2022\u2022\u2022\u2022 \u2022\u2022\u2022\u2022 \u2022\u2022\u2022\u2022 \u2022\u2022\u2022\u2022'}
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', color: 'rgba(255,255,255,0.7)', fontSize: '11px' }}>
                        <span style={{ textTransform: 'uppercase' }}>{cardName || 'YOUR NAME'}</span>
                        <span>{expiry || 'MM / YY'}</span>
                      </div>
                    </div>
                  </div>
                  {/* Back */}
                  <div style={{ position: 'absolute', inset: 0, borderRadius: '16px', background: getCardGradient(), display: 'flex', flexDirection: 'column', justifyContent: 'center', backfaceVisibility: 'hidden', transform: 'rotateY(180deg)' }}>
                    <div style={{ height: '40px', background: 'rgba(0,0,0,0.4)', width: '100%', marginBottom: '16px' }} />
                    <div style={{ paddingRight: '20px', display: 'flex', justifyContent: 'flex-end' }}>
                      <div style={{ background: 'rgba(255,255,255,0.9)', borderRadius: '4px', padding: '4px 12px', color: '#1e293b', fontFamily: 'monospace', fontWeight: 700, minWidth: '60px', textAlign: 'right', fontSize: '14px' }}>
                        {cvc || '\u2022\u2022\u2022'}
                      </div>
                    </div>
                    <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: '9px', textAlign: 'center', marginTop: '10px' }}>Security Code (CVC)</p>
                  </div>
                </div>
              </div>

              {error && (
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#dc2626', fontSize: '12px', background: '#fef2f2', borderRadius: '12px', padding: '10px 12px', marginBottom: '12px' }}>
                  <AlertCircle size={14} />{error}
                </div>
              )}

              <div style={{ fontSize: '11px', background: '#f8fafc', borderRadius: '12px', padding: '10px 12px', marginBottom: '14px', display: 'flex', alignItems: 'flex-start', gap: '8px' }}>
                <span style={{ background: '#ede9fe', color: '#7c3aed', padding: '1px 6px', borderRadius: '4px', fontSize: '9px', fontWeight: 700, flexShrink: 0 }}>TEST</span>
                <span style={{ color: '#94a3b8' }}>Use <strong style={{ color: '#475569' }}>4111 1111 1111 1111</strong>, any future expiry, and any 3-digit CVC to test.</span>
              </div>

              <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {[
                  { label: 'Cardholder Name', placeholder: 'JOHN DOE', value: cardName, onChange: e => setCardName(e.target.value.toUpperCase()), type: 'text' },
                ].map(f => (
                  <div key={f.label}>
                    <label style={{ fontSize: '11px', fontWeight: 600, color: '#64748b', display: 'block', marginBottom: '4px' }}>{f.label}</label>
                    <input type={f.type} placeholder={f.placeholder} value={f.value} onChange={f.onChange} required
                      style={{ width: '100%', border: '1.5px solid #e2e8f0', borderRadius: '12px', padding: '10px 12px', fontSize: '13px', outline: 'none', fontWeight: 500, boxSizing: 'border-box' }} />
                  </div>
                ))}
                <div>
                  <label style={{ fontSize: '11px', fontWeight: 600, color: '#64748b', display: 'block', marginBottom: '4px' }}>Card Number</label>
                  <div style={{ position: 'relative' }}>
                    <input type="text" placeholder="4111 1111 1111 1111" value={cardNumber} onChange={e => setCardNumber(formatCard(e.target.value))} required
                      style={{ width: '100%', border: '1.5px solid #e2e8f0', borderRadius: '12px', padding: '10px 50px 10px 12px', fontSize: '13px', outline: 'none', fontFamily: 'monospace', boxSizing: 'border-box' }} />
                    <span style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', fontSize: '10px', fontWeight: 700, color: '#94a3b8' }}>{getCardBrand()}</span>
                  </div>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                  <div>
                    <label style={{ fontSize: '11px', fontWeight: 600, color: '#64748b', display: 'block', marginBottom: '4px' }}>Expiry</label>
                    <input type="text" placeholder="MM / YY" value={expiry} onChange={e => setExpiry(formatExpiry(e.target.value))} required
                      style={{ width: '100%', border: '1.5px solid #e2e8f0', borderRadius: '12px', padding: '10px 12px', fontSize: '13px', outline: 'none', fontFamily: 'monospace', boxSizing: 'border-box' }} />
                  </div>
                  <div>
                    <label style={{ fontSize: '11px', fontWeight: 600, color: '#64748b', display: 'block', marginBottom: '4px' }}>CVC</label>
                    <div style={{ position: 'relative' }}>
                      <input type={showCvc ? 'text' : 'password'} placeholder="•••" value={cvc} maxLength={4}
                        onFocus={() => setIsFlipped(true)} onBlur={() => setIsFlipped(false)}
                        onChange={e => setCvc(e.target.value.replace(/\D/g,'').slice(0,4))} required
                        style={{ width: '100%', border: '1.5px solid #e2e8f0', borderRadius: '12px', padding: '10px 36px 10px 12px', fontSize: '13px', outline: 'none', fontFamily: 'monospace', boxSizing: 'border-box' }} />
                      <button type="button" onClick={() => setShowCvc(v => !v)}
                        style={{ position: 'absolute', right: '10px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: '#94a3b8' }}>
                        {showCvc ? <EyeOff size={14} /> : <Eye size={14} />}
                      </button>
                    </div>
                  </div>
                </div>
                <button type="submit"
                  style={{ width: '100%', padding: '12px', borderRadius: '12px', background: '#635BFF', color: '#fff', fontWeight: 700, fontSize: '14px', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', marginTop: '4px' }}>
                  <Lock size={15} />
                  Pay &#8377;{amount.toLocaleString()} with Stripe
                </button>
              </form>

              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px', marginTop: '12px', color: '#94a3b8', fontSize: '10px' }}>
                <Lock size={10} />
                <span>Payments secured by Stripe · 256-bit SSL encrypted</span>
              </div>
            </>
          )}

          {step === 'processing' && (
            <div style={{ padding: '40px 0', display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', gap: '16px' }}>
              <div style={{ width: '64px', height: '64px', borderRadius: '50%', background: '#f0effe', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Loader2 size={32} className="animate-spin" style={{ color: '#635BFF' }} />
              </div>
              <div>
                <h3 style={{ fontWeight: 700, color: '#1e293b', margin: 0 }}>Processing Payment</h3>
                <p className="animate-pulse" style={{ fontSize: '12px', color: '#94a3b8', marginTop: '4px' }}>{processMsg}</p>
              </div>
              <div style={{ width: '100%', background: '#f1f5f9', borderRadius: '99px', height: '6px', overflow: 'hidden' }}>
                <div className="animate-pulse" style={{ background: '#635BFF', width: '70%', height: '100%', borderRadius: '99px' }} />
              </div>
            </div>
          )}

          {step === 'success' && (
            <div style={{ padding: '40px 0', display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', gap: '16px' }}>
              <div style={{ width: '64px', height: '64px', borderRadius: '50%', background: '#d1fae5', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <CheckCircle size={36} style={{ color: '#10b981' }} />
              </div>
              <div>
                <h3 style={{ fontWeight: 700, color: '#1e293b', fontSize: '18px', margin: 0 }}>Payment Successful!</h3>
                <p style={{ fontSize: '12px', color: '#94a3b8', marginTop: '4px' }}>Confirming your booking...</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────────────────────────────
   Razorpay Checkout Modal
   ───────────────────────────────────────────────────────────────── */
function RazorpayModal({ amount, bookingId, onSuccess, onClose }) {
  const [tab, setTab] = useState('upi');
  const [upiId, setUpiId] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [expiry, setExpiry] = useState('');
  const [cvc, setCvc] = useState('');
  const [cardName, setCardName] = useState('');
  const [bank, setBank] = useState('');
  const [step, setStep] = useState('form');
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [processMsg, setProcessMsg] = useState('');
  const [error, setError] = useState('');
  const [timer, setTimer] = useState(30);

  const RZP_BLUE = '#3395FF';
  const RZP_DARK = '#072654';
  const banks = ['State Bank of India', 'HDFC Bank', 'ICICI Bank', 'Axis Bank', 'Kotak Bank', 'Yes Bank', 'Punjab National Bank'];
  const formatCard = (v) => v.replace(/\D/g, '').slice(0, 16).replace(/(.{4})/g, '$1 ').trim();
  const formatExpiry = (v) => { const d = v.replace(/\D/g,'').slice(0,4); return d.length>=3?d.slice(0,2)+' / '+d.slice(2):d; };

  useEffect(() => {
    if (step !== 'otp') return;
    const t = setInterval(() => setTimer(v => v > 0 ? v - 1 : 0), 1000);
    return () => clearInterval(t);
  }, [step]);

  const handleOtpChange = (index, value) => {
    if (!/^\d?$/.test(value)) return;
    const n = [...otp]; n[index] = value; setOtp(n);
    if (value && index < 5) document.getElementById(`rzp-otp-${index + 1}`)?.focus();
  };

  const handleFormSubmit = (e) => {
    e.preventDefault(); setError('');
    if (tab==='upi' && !upiId.includes('@')) { setError('Please enter a valid UPI ID (e.g. name@upi)'); return; }
    if (tab==='card' && cardNumber.replace(/\s/g,'').length<16) { setError('Please enter a valid card number.'); return; }
    if (tab==='netbanking' && !bank) { setError('Please select a bank.'); return; }
    setStep('otp'); setTimer(30);
  };

  const handleOtpSubmit = async (e) => {
    e.preventDefault();
    const otpVal = otp.join('');
    if (otpVal.length < 6) { setError('Please enter the complete 6-digit OTP.'); return; }
    setError(''); setStep('processing');
    const msgs = ['Verifying OTP with bank...','Processing payment via Razorpay...','Confirming with merchant...'];
    for (const msg of msgs) { setProcessMsg(msg); await new Promise(r => setTimeout(r, 700)); }
    setStep('success');
    const paymentId = `pay_${Math.random().toString(36).slice(2,10)}${Date.now().toString(36)}`;
    const orderId = `order_${(bookingId||'').slice(-6).toUpperCase()}${Date.now()}`;
    setTimeout(() => onSuccess({ paymentId, gatewayOrderId: orderId, gateway: 'razorpay' }), 1500);
  };

  const TABS = [
    { id: 'upi', label: 'UPI', icon: Smartphone },
    { id: 'card', label: 'Card', icon: CreditCard },
    { id: 'netbanking', label: 'Net Banking', icon: Building2 },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: 'rgba(0,0,0,0.75)', backdropFilter: 'blur(6px)' }}>
      <div style={{ background: '#fff', borderRadius: '24px', boxShadow: '0 25px 60px rgba(0,0,0,0.3)', width: '100%', maxWidth: '420px', overflow: 'hidden', animation: 'fadeInUp 0.3s ease' }}>
        {/* Header */}
        <div style={{ background: RZP_DARK, padding: '14px 20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <svg viewBox="0 0 40 40" width="26" height="26">
              <polygon points="20,2 38,20 28,20 20,38 12,20 2,20" fill={RZP_BLUE} />
            </svg>
            <span style={{ color: '#fff', fontWeight: 700, fontSize: '16px', letterSpacing: '1px' }}>razorpay</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div style={{ textAlign: 'right' }}>
              <div style={{ color: 'rgba(255,255,255,0.6)', fontSize: '10px' }}>Amount Due</div>
              <div style={{ color: '#fff', fontWeight: 700 }}>&#8377;{amount.toLocaleString()}</div>
            </div>
            <button onClick={onClose} style={{ color: 'rgba(255,255,255,0.6)', cursor: 'pointer', background: 'none', border: 'none', padding: 0 }}><X size={18} /></button>
          </div>
        </div>

        {/* Tabs */}
        {step === 'form' && (
          <div style={{ display: 'flex', borderBottom: '1px solid #f1f5f9', background: '#f7f8fc' }}>
            {TABS.map(t => {
              const Icon = t.icon;
              const active = tab === t.id;
              return (
                <button key={t.id} onClick={() => { setTab(t.id); setError(''); }}
                  style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px', padding: '10px 0', fontSize: '11px', fontWeight: 600, cursor: 'pointer', background: 'none', border: 'none', borderBottom: `2px solid ${active ? RZP_BLUE : 'transparent'}`, color: active ? RZP_BLUE : '#94a3b8', transition: 'all 0.2s' }}>
                  <Icon size={15} />
                  {t.label}
                </button>
              );
            })}
          </div>
        )}

        <div style={{ padding: '20px' }}>
          {step === 'form' && (
            <>
              {error && (
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#dc2626', fontSize: '12px', background: '#fef2f2', borderRadius: '12px', padding: '10px 12px', marginBottom: '12px' }}>
                  <AlertCircle size={14} />{error}
                </div>
              )}
              <form onSubmit={handleFormSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {tab === 'upi' && (
                  <>
                    <div style={{ background: '#e6f0ff', borderRadius: '12px', padding: '10px 12px', fontSize: '11px', display: 'flex', alignItems: 'flex-start', gap: '8px' }}>
                      <span style={{ background: '#bfdbfe', color: RZP_BLUE, padding: '1px 6px', borderRadius: '4px', fontSize: '9px', fontWeight: 700, flexShrink: 0 }}>DEMO</span>
                      <span style={{ color: '#1d4ed8' }}>Enter any UPI ID like <strong>name@upi</strong> to simulate.</span>
                    </div>
                    <div>
                      <label style={{ fontSize: '11px', fontWeight: 600, color: '#64748b', display: 'block', marginBottom: '4px' }}>Enter UPI ID</label>
                      <input type="text" placeholder="yourname@okhdfcbank" value={upiId} onChange={e => setUpiId(e.target.value)} required
                        style={{ width: '100%', border: '1.5px solid #e2e8f0', borderRadius: '12px', padding: '10px 12px', fontSize: '13px', outline: 'none', boxSizing: 'border-box' }} />
                    </div>
                    <p style={{ fontSize: '10px', color: '#94a3b8' }}>Supported: GPay, PhonePe, BHIM, Paytm, Amazon Pay</p>
                  </>
                )}
                {tab === 'card' && (
                  <>
                    <div style={{ background: '#e6f0ff', borderRadius: '12px', padding: '10px 12px', fontSize: '11px', display: 'flex', alignItems: 'flex-start', gap: '8px' }}>
                      <span style={{ background: '#bfdbfe', color: RZP_BLUE, padding: '1px 6px', borderRadius: '4px', fontSize: '9px', fontWeight: 700, flexShrink: 0 }}>TEST</span>
                      <span style={{ color: '#1d4ed8' }}>Use <strong>4111 1111 1111 1111</strong>, any future date, CVC <strong>123</strong>.</span>
                    </div>
                    <div>
                      <label style={{ fontSize: '11px', fontWeight: 600, color: '#64748b', display: 'block', marginBottom: '4px' }}>Cardholder Name</label>
                      <input type="text" placeholder="JOHN DOE" value={cardName} onChange={e => setCardName(e.target.value.toUpperCase())} required
                        style={{ width: '100%', border: '1.5px solid #e2e8f0', borderRadius: '12px', padding: '10px 12px', fontSize: '13px', outline: 'none', boxSizing: 'border-box' }} />
                    </div>
                    <div>
                      <label style={{ fontSize: '11px', fontWeight: 600, color: '#64748b', display: 'block', marginBottom: '4px' }}>Card Number</label>
                      <input type="text" placeholder="4111 1111 1111 1111" value={cardNumber} onChange={e => setCardNumber(formatCard(e.target.value))} required
                        style={{ width: '100%', border: '1.5px solid #e2e8f0', borderRadius: '12px', padding: '10px 12px', fontSize: '13px', fontFamily: 'monospace', outline: 'none', boxSizing: 'border-box' }} />
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                      <div>
                        <label style={{ fontSize: '11px', fontWeight: 600, color: '#64748b', display: 'block', marginBottom: '4px' }}>Expiry</label>
                        <input type="text" placeholder="MM / YY" value={expiry} onChange={e => setExpiry(formatExpiry(e.target.value))} required
                          style={{ width: '100%', border: '1.5px solid #e2e8f0', borderRadius: '12px', padding: '10px 12px', fontSize: '13px', fontFamily: 'monospace', outline: 'none', boxSizing: 'border-box' }} />
                      </div>
                      <div>
                        <label style={{ fontSize: '11px', fontWeight: 600, color: '#64748b', display: 'block', marginBottom: '4px' }}>CVC</label>
                        <input type="password" placeholder="•••" maxLength={3} value={cvc} onChange={e => setCvc(e.target.value.replace(/\D/g,'').slice(0,3))} required
                          style={{ width: '100%', border: '1.5px solid #e2e8f0', borderRadius: '12px', padding: '10px 12px', fontSize: '13px', fontFamily: 'monospace', outline: 'none', boxSizing: 'border-box' }} />
                      </div>
                    </div>
                  </>
                )}
                {tab === 'netbanking' && (
                  <>
                    <div>
                      <label style={{ fontSize: '11px', fontWeight: 600, color: '#64748b', display: 'block', marginBottom: '4px' }}>Select Your Bank</label>
                      <select value={bank} onChange={e => setBank(e.target.value)} required
                        style={{ width: '100%', border: '1.5px solid #e2e8f0', borderRadius: '12px', padding: '10px 12px', fontSize: '13px', outline: 'none', background: '#fff', boxSizing: 'border-box' }}>
                        <option value="">-- Select Bank --</option>
                        {banks.map(b => <option key={b} value={b}>{b}</option>)}
                      </select>
                    </div>
                    <div style={{ background: '#f8fafc', borderRadius: '12px', padding: '10px 12px', fontSize: '11px', color: '#94a3b8' }}>
                      You will be redirected to your bank&#39;s secure portal to authorize this payment.
                    </div>
                  </>
                )}
                <button type="submit"
                  style={{ width: '100%', padding: '12px', borderRadius: '12px', background: RZP_BLUE, color: '#fff', fontWeight: 700, fontSize: '14px', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', marginTop: '4px' }}>
                  {tab==='upi'?'Send Payment Request':tab==='netbanking'?'Proceed to Bank':'Continue'}
                  <ChevronRight size={16} />
                </button>
              </form>
            </>
          )}

          {step === 'otp' && (
            <form onSubmit={handleOtpSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div style={{ textAlign: 'center' }}>
                <div style={{ width: '48px', height: '48px', borderRadius: '50%', background: '#e6f0ff', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 10px' }}>
                  <Smartphone size={24} style={{ color: RZP_BLUE }} />
                </div>
                <h3 style={{ fontWeight: 700, color: '#1e293b', margin: 0 }}>Enter OTP</h3>
                <p style={{ fontSize: '12px', color: '#94a3b8', marginTop: '4px' }}>A 6-digit OTP has been sent to your registered mobile number.</p>
                <p style={{ fontSize: '10px', color: '#94a3b8', marginTop: '2px' }}>
                  {tab==='upi'?`UPI: ${upiId}`:tab==='netbanking'?bank:'Card-linked number'}
                </p>
              </div>
              {error && (
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#dc2626', fontSize: '12px', background: '#fef2f2', borderRadius: '12px', padding: '10px 12px' }}>
                  <AlertCircle size={14} />{error}
                </div>
              )}
              <div style={{ background: '#e6f0ff', borderRadius: '12px', padding: '8px', textAlign: 'center', fontSize: '10px', color: RZP_BLUE, fontWeight: 500 }}>
                &#128161; Demo: enter any 6 digits (e.g. <strong>123456</strong>)
              </div>
              <div style={{ display: 'flex', justifyContent: 'center', gap: '8px' }}>
                {otp.map((digit, i) => (
                  <input key={i} id={`rzp-otp-${i}`} type="text" inputMode="numeric" maxLength={1} value={digit}
                    onChange={e => handleOtpChange(i, e.target.value)}
                    onKeyDown={e => { if(e.key==='Backspace'&&!digit&&i>0) document.getElementById(`rzp-otp-${i-1}`)?.focus(); }}
                    style={{ width: '40px', height: '48px', textAlign: 'center', fontSize: '18px', fontWeight: 700, border: `2px solid ${digit?RZP_BLUE:'#e2e8f0'}`, borderRadius: '10px', outline: 'none', color: RZP_DARK, transition: 'border-color 0.2s' }} />
                ))}
              </div>
              <div style={{ textAlign: 'center', fontSize: '12px', color: '#94a3b8' }}>
                {timer>0
                  ? <>Resend OTP in <strong style={{ color: '#475569' }}>{timer}s</strong></>
                  : <button type="button" style={{ color: RZP_BLUE, fontWeight: 600, cursor: 'pointer', background: 'none', border: 'none' }}
                      onClick={() => { setTimer(30); setOtp(['','','','','','']); }}>Resend OTP</button>}
              </div>
              <button type="submit"
                style={{ width: '100%', padding: '12px', borderRadius: '12px', background: RZP_BLUE, color: '#fff', fontWeight: 700, fontSize: '14px', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
                <ShieldCheck size={16} />
                Verify &amp; Pay &#8377;{amount.toLocaleString()}
              </button>
              <button type="button" onClick={() => { setStep('form'); setError(''); setOtp(['','','','','','']); }}
                style={{ width: '100%', padding: '8px', borderRadius: '12px', fontSize: '12px', color: '#94a3b8', cursor: 'pointer', background: 'none', border: 'none' }}>
                &#8592; Back
              </button>
            </form>
          )}

          {step === 'processing' && (
            <div style={{ padding: '40px 0', display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', gap: '16px' }}>
              <div style={{ width: '64px', height: '64px', borderRadius: '50%', background: '#e6f0ff', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Loader2 size={32} className="animate-spin" style={{ color: RZP_BLUE }} />
              </div>
              <div>
                <h3 style={{ fontWeight: 700, color: '#1e293b', margin: 0 }}>Processing via Razorpay</h3>
                <p className="animate-pulse" style={{ fontSize: '12px', color: '#94a3b8', marginTop: '4px' }}>{processMsg}</p>
              </div>
            </div>
          )}

          {step === 'success' && (
            <div style={{ padding: '40px 0', display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', gap: '16px' }}>
              <div style={{ width: '64px', height: '64px', borderRadius: '50%', background: '#d1fae5', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <CheckCircle size={36} style={{ color: '#10b981' }} />
              </div>
              <div>
                <h3 style={{ fontWeight: 700, color: '#1e293b', fontSize: '18px', margin: 0 }}>Payment Successful!</h3>
                <p style={{ fontSize: '12px', color: '#94a3b8', marginTop: '4px' }}>Confirming your booking...</p>
              </div>
            </div>
          )}
        </div>

        <div style={{ padding: '0 20px 14px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px', color: '#94a3b8', fontSize: '10px' }}>
          <Lock size={10} />
          <span>Secured by Razorpay &middot; PCI DSS Level 1 Compliant</span>
        </div>
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────────────────────────────
   COD Confirmation Modal
   ───────────────────────────────────────────────────────────────── */
function CODModal({ amount, slotNumber, location, onConfirm, onClose, loading }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: 'rgba(0,0,0,0.75)', backdropFilter: 'blur(6px)' }}>
      <div style={{ background: '#fff', borderRadius: '24px', boxShadow: '0 25px 60px rgba(0,0,0,0.3)', width: '100%', maxWidth: '420px', overflow: 'hidden', animation: 'fadeInUp 0.3s ease' }}>
        {/* Header */}
        <div style={{ background: 'linear-gradient(135deg, #f59e0b, #f97316)', padding: '16px 24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div style={{ width: '40px', height: '40px', borderRadius: '14px', background: 'rgba(255,255,255,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Banknote size={22} style={{ color: '#fff' }} />
            </div>
            <div>
              <div style={{ color: '#fff', fontWeight: 700 }}>Cash on Delivery</div>
              <div style={{ color: 'rgba(255,255,255,0.7)', fontSize: '11px' }}>Pay at the parking spot</div>
            </div>
          </div>
          <button onClick={onClose} style={{ color: 'rgba(255,255,255,0.7)', cursor: 'pointer', background: 'none', border: 'none', padding: 0 }}><X size={18} /></button>
        </div>

        <div style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
          {/* Amount card */}
          <div style={{ background: '#fffbeb', border: '1px solid #fde68a', borderRadius: '16px', padding: '14px 16px', display: 'flex', alignItems: 'flex-start', gap: '12px' }}>
            <div style={{ width: '36px', height: '36px', borderRadius: '10px', background: '#fef3c7', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              <Banknote size={18} style={{ color: '#d97706' }} />
            </div>
            <div>
              <p style={{ fontSize: '11px', fontWeight: 700, color: '#92400e', margin: 0 }}>Amount to Pay at Spot</p>
              <p style={{ fontSize: '26px', fontWeight: 700, color: '#b45309', margin: '2px 0' }}>&#8377;{amount.toLocaleString()}</p>
              <p style={{ fontSize: '10px', color: '#d97706', margin: 0 }}>Keep exact change ready if possible</p>
            </div>
          </div>

          {slotNumber && (
            <div style={{ background: '#f8fafc', border: '1px solid #f1f5f9', borderRadius: '16px', padding: '12px 16px', display: 'flex', alignItems: 'center', gap: '12px' }}>
              <div style={{ width: '32px', height: '32px', borderRadius: '10px', background: '#e0e7ff', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <MapPin size={16} style={{ color: '#4f46e5' }} />
              </div>
              <div>
                <p style={{ fontSize: '10px', color: '#94a3b8', fontWeight: 600, textTransform: 'uppercase', margin: 0 }}>Assigned Slot</p>
                <p style={{ fontSize: '14px', fontWeight: 700, color: '#4f46e5', margin: '2px 0 0' }}>{slotNumber}</p>
                {location && <p style={{ fontSize: '10px', color: '#94a3b8', margin: '1px 0 0' }}>{location}</p>}
              </div>
            </div>
          )}

          <div style={{ background: '#f8fafc', border: '1px solid #f1f5f9', borderRadius: '16px', padding: '12px 16px', display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div style={{ width: '32px', height: '32px', borderRadius: '10px', background: '#d1fae5', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              <Clock size={16} style={{ color: '#059669' }} />
            </div>
            <div>
              <p style={{ fontSize: '10px', color: '#94a3b8', fontWeight: 600, textTransform: 'uppercase', margin: 0 }}>Payment Window</p>
              <p style={{ fontSize: '13px', fontWeight: 700, color: '#1e293b', margin: '2px 0 0' }}>Pay within 15 mins of arrival</p>
              <p style={{ fontSize: '10px', color: '#94a3b8', margin: '1px 0 0' }}>Booking auto-cancelled if payment not received</p>
            </div>
          </div>

          <div style={{ background: '#f8fafc', borderRadius: '16px', padding: '14px 16px' }}>
            <p style={{ fontSize: '12px', fontWeight: 700, color: '#475569', marginBottom: '10px' }}>How COD works:</p>
            <ol style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {[
                'Your booking is confirmed immediately',
                'Arrive with your booking QR code',
                'Show QR code to the parking attendant',
                'Pay cash to complete your booking',
              ].map((s, i) => (
                <li key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: '8px', fontSize: '12px', color: '#64748b' }}>
                  <span style={{ width: '18px', height: '18px', borderRadius: '50%', background: '#fef3c7', color: '#92400e', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '9px', fontWeight: 700, flexShrink: 0, marginTop: '1px' }}>{i+1}</span>
                  {s}
                </li>
              ))}
            </ol>
          </div>

          <div style={{ display: 'flex', gap: '10px', paddingTop: '4px' }}>
            <button onClick={onClose}
              style={{ flex: 1, padding: '12px', borderRadius: '12px', border: '1.5px solid #e2e8f0', color: '#64748b', fontSize: '14px', fontWeight: 600, cursor: 'pointer', background: '#fff' }}>
              Cancel
            </button>
            <button onClick={onConfirm} disabled={loading}
              style={{ flex: 1, padding: '12px', borderRadius: '12px', background: 'linear-gradient(135deg, #f59e0b, #f97316)', color: '#fff', fontWeight: 700, fontSize: '14px', border: 'none', cursor: loading?'not-allowed':'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', opacity: loading?0.6:1 }}>
              {loading ? <Loader2 size={16} className="animate-spin" /> : <ShieldCheck size={16} />}
              {loading ? 'Confirming...' : 'Confirm COD Booking'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────────────────────────────
   Main Export
   ───────────────────────────────────────────────────────────────── */
export default function PaymentGatewayModal({ gateway, amount, bookingId, slotNumber, location, onSuccess, onClose, onCODConfirm, codLoading }) {
  if (gateway === 'stripe')   return <StripeModal amount={amount} onSuccess={onSuccess} onClose={onClose} />;
  if (gateway === 'razorpay') return <RazorpayModal amount={amount} bookingId={bookingId} onSuccess={onSuccess} onClose={onClose} />;
  if (gateway === 'cod')      return <CODModal amount={amount} slotNumber={slotNumber} location={location} onConfirm={onCODConfirm} onClose={onClose} loading={codLoading} />;
  return null;
}

