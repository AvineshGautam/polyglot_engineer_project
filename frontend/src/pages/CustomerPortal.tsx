import { useState, useEffect } from 'react';
import { apiService, TicketListEntry, TicketDetail } from '../services/api';
import { useAuth } from '../context/AuthContext';
import {
  Bot, PlusCircle, Ticket, Clock, CheckCircle2,
  ChevronRight, LogOut, Send, X, RefreshCcw, Sparkles
} from 'lucide-react';

type View = 'list' | 'detail' | 'new';

export default function CustomerPortal() {
  const { user, logout } = useAuth();
  const [view, setView] = useState<View>('list');
  const [tickets, setTickets] = useState<TicketListEntry[]>([]);
  const [selectedTicket, setSelectedTicket] = useState<TicketDetail | null>(null);
  const [loading, setLoading] = useState(true);

  // New ticket form
  const [newTitle, setNewTitle] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Reply
  const [replyText, setReplyText] = useState('');
  const [sendingReply, setSendingReply] = useState(false);

  useEffect(() => {
    loadTickets();
  }, []);

  const loadTickets = async () => {
    setLoading(true);
    try {
      const data = await apiService.getMyTickets();
      setTickets(data);
    } catch (e) {
      console.error('Failed to load customer tickets:', e);
    } finally {
      setLoading(false);
    }
  };

  const loadDetail = async (id: string) => {
    try {
      const data = await apiService.getMyTicket(id);
      setSelectedTicket(data);
      setView('detail');
    } catch (e) {
      console.error('Failed to load ticket detail:', e);
    }
  };

  const handleSubmitTicket = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle || !newDesc) return;
    setSubmitting(true);
    try {
      await apiService.createMyTicket({ title: newTitle, description: newDesc });
      setNewTitle('');
      setNewDesc('');
      await loadTickets();
      setView('list');
    } catch (e) {
      console.error('Failed to submit ticket:', e);
    } finally {
      setSubmitting(false);
    }
  };

  const handleSendReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!replyText.trim() || !selectedTicket) return;
    setSendingReply(true);
    try {
      await apiService.createMessage(selectedTicket.id, 'CUSTOMER', replyText);
      setReplyText('');
      await loadDetail(selectedTicket.id);
    } catch (e) {
      console.error('Failed to send reply:', e);
    } finally {
      setSendingReply(false);
    }
  };

  const getPriorityColor = (p: string) =>
    ({ URGENT: '#ef4444', HIGH: '#f59e0b', MEDIUM: '#a855f7', LOW: '#64748b' }[p] || '#64748b');

  const getStatusColor = (s: string) =>
    ({ OPEN: '#3b82f6', IN_PROGRESS: '#f59e0b', RESOLVED: '#22c55e', CLOSED: '#64748b' }[s] || '#64748b');

  return (
    <div style={{ minHeight: '100vh', background: '#060b14', fontFamily: "'Outfit', sans-serif", color: 'white' }}>

      {/* ── Top Navigation ── */}
      <nav style={{
        height: '64px', background: '#0a0e17',
        borderBottom: '1px solid rgba(255,255,255,0.06)',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '0 30px',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div style={{
            width: '34px', height: '34px',
            background: 'linear-gradient(135deg, #00ff88, #00d4ff)',
            borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            <Bot size={18} color="#000" />
          </div>
          <span style={{ fontWeight: 800, fontSize: '16px' }}>SupportAI</span>
          <span style={{ fontSize: '12px', color: '#64748b', marginLeft: '8px' }}>Customer Portal</span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <span style={{ fontSize: '13px', color: '#94a3b8' }}>
            Hello, <strong style={{ color: 'white' }}>{user?.first_name || user?.username}</strong>
          </span>
          <button
            onClick={logout}
            style={{
              background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.2)',
              color: '#f87171', borderRadius: '6px', padding: '6px 12px',
              cursor: 'pointer', fontSize: '12px', fontWeight: 600,
              display: 'flex', alignItems: 'center', gap: '6px',
            }}
          >
            <LogOut size={13} /> Sign Out
          </button>
        </div>
      </nav>

      <div style={{ maxWidth: '900px', margin: '0 auto', padding: '40px 20px' }}>

        {/* ── Stats Row ── */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px', marginBottom: '32px' }}>
          {[
            { label: 'Total Tickets', value: tickets.length, icon: <Ticket size={16} color="#00ff88" />, color: '#00ff88' },
            { label: 'Open / In Progress', value: tickets.filter(t => t.status === 'OPEN' || t.status === 'IN_PROGRESS').length, icon: <Clock size={16} color="#f59e0b" />, color: '#f59e0b' },
            { label: 'Resolved', value: tickets.filter(t => t.status === 'RESOLVED' || t.status === 'CLOSED').length, icon: <CheckCircle2 size={16} color="#22c55e" />, color: '#22c55e' },
          ].map((stat) => (
            <div key={stat.label} style={{
              background: '#0f172a', border: '1px solid rgba(255,255,255,0.06)',
              borderRadius: '10px', padding: '20px',
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '10px', color: '#64748b', fontSize: '12px', fontWeight: 600 }}>
                {stat.icon}
                <span style={{ textTransform: 'uppercase', letterSpacing: '0.05em' }}>{stat.label}</span>
              </div>
              <span style={{ fontSize: '30px', fontWeight: 800, color: stat.color }}>{stat.value}</span>
            </div>
          ))}
        </div>

        {/* ── View: Ticket List ── */}
        {view === 'list' && (
          <>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <h2 style={{ fontSize: '18px', fontWeight: 700, margin: 0 }}>My Support Tickets</h2>
              <button
                onClick={() => setView('new')}
                style={{
                  background: 'linear-gradient(90deg, #00ff88, #00d4aa)',
                  color: '#000', border: 'none', borderRadius: '8px',
                  padding: '10px 18px', fontWeight: 700, fontSize: '13px',
                  cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px',
                }}
              >
                <PlusCircle size={15} /> New Ticket
              </button>
            </div>

            {loading ? (
              <div style={{ textAlign: 'center', padding: '60px', color: '#64748b' }}>
                <RefreshCcw size={24} style={{ marginBottom: '12px', opacity: 0.4 }} />
                <p>Loading your tickets...</p>
              </div>
            ) : tickets.length === 0 ? (
              <div style={{
                background: '#0f172a', border: '1px solid rgba(255,255,255,0.06)',
                borderRadius: '12px', padding: '60px', textAlign: 'center',
              }}>
                <Ticket size={40} style={{ opacity: 0.2, marginBottom: '16px' }} />
                <h3 style={{ fontWeight: 600, marginBottom: '8px' }}>No tickets yet</h3>
                <p style={{ color: '#64748b', fontSize: '14px', marginBottom: '24px' }}>Submit your first support request and our AI will route it instantly.</p>
                <button onClick={() => setView('new')} style={{
                  background: '#00ff88', color: '#000', border: 'none', borderRadius: '8px',
                  padding: '10px 20px', fontWeight: 700, cursor: 'pointer',
                }}>
                  Submit a Ticket
                </button>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {tickets.map((t) => (
                  <div
                    key={t.id}
                    onClick={() => loadDetail(t.id)}
                    style={{
                      background: '#0f172a', border: '1px solid rgba(255,255,255,0.06)',
                      borderRadius: '10px', padding: '18px 20px',
                      cursor: 'pointer', transition: '0.2s',
                      display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                    }}
                    onMouseEnter={(e) => { (e.currentTarget as HTMLDivElement).style.borderColor = 'rgba(0,255,136,0.3)'; }}
                    onMouseLeave={(e) => { (e.currentTarget as HTMLDivElement).style.borderColor = 'rgba(255,255,255,0.06)'; }}
                  >
                    <div style={{ flex: 1 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
                        <span style={{ fontSize: '10px', fontFamily: 'monospace', color: '#475569' }}>#{t.id.substring(0, 8).toUpperCase()}</span>
                        <span style={{ fontSize: '10px', fontWeight: 700, color: getPriorityColor(t.priority), background: `${getPriorityColor(t.priority)}18`, padding: '2px 8px', borderRadius: '4px' }}>{t.priority}</span>
                        <span style={{ fontSize: '10px', fontWeight: 700, color: getStatusColor(t.status), background: `${getStatusColor(t.status)}18`, padding: '2px 8px', borderRadius: '4px' }}>{t.status_display}</span>
                      </div>
                      <h4 style={{ fontSize: '14px', fontWeight: 600, margin: '0 0 4px 0' }}>{t.title}</h4>
                      <span style={{ fontSize: '11px', color: '#475569' }}>{new Date(t.created_at).toLocaleString()}</span>
                    </div>
                    <ChevronRight size={18} color="#475569" />
                  </div>
                ))}
              </div>
            )}
          </>
        )}

        {/* ── View: New Ticket ── */}
        {view === 'new' && (
          <div style={{ background: '#0f172a', border: '1px solid rgba(255,255,255,0.06)', borderRadius: '12px', padding: '32px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
              <h2 style={{ fontSize: '18px', fontWeight: 700, margin: 0 }}>Submit Support Request</h2>
              <button onClick={() => setView('list')} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748b' }}><X size={20} /></button>
            </div>

            <form onSubmit={handleSubmitTicket} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              <div>
                <label style={{ fontSize: '11px', fontWeight: 700, color: '#64748b', textTransform: 'uppercase', display: 'block', marginBottom: '8px', letterSpacing: '0.05em' }}>Subject</label>
                <input
                  type="text" required value={newTitle} onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="Briefly describe your issue..."
                  style={{ width: '100%', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '8px', padding: '12px 14px', color: 'white', fontSize: '14px', outline: 'none', boxSizing: 'border-box' }}
                />
              </div>

              <div>
                <label style={{ fontSize: '11px', fontWeight: 700, color: '#64748b', textTransform: 'uppercase', display: 'block', marginBottom: '8px', letterSpacing: '0.05em' }}>Details</label>
                <textarea
                  required rows={6} value={newDesc} onChange={(e) => setNewDesc(e.target.value)}
                  placeholder="Provide as much detail as possible — steps to reproduce, error messages, account info..."
                  style={{ width: '100%', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '8px', padding: '12px 14px', color: 'white', fontSize: '14px', outline: 'none', resize: 'vertical', boxSizing: 'border-box' }}
                />
              </div>

              <div style={{ background: 'rgba(0,255,136,0.05)', border: '1px solid rgba(0,255,136,0.15)', borderRadius: '8px', padding: '12px 14px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                <Sparkles size={14} color="#00ff88" />
                <span style={{ fontSize: '12px', color: '#94a3b8' }}>Our AI will automatically classify your ticket and route it to the right team.</span>
              </div>

              <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
                <button type="button" onClick={() => setView('list')} style={{ background: 'transparent', border: '1px solid rgba(255,255,255,0.1)', color: '#94a3b8', borderRadius: '8px', padding: '10px 20px', cursor: 'pointer', fontWeight: 600 }}>
                  Cancel
                </button>
                <button type="submit" disabled={submitting} style={{ background: 'linear-gradient(90deg, #00ff88, #00d4aa)', color: '#000', border: 'none', borderRadius: '8px', padding: '10px 24px', fontWeight: 700, cursor: submitting ? 'not-allowed' : 'pointer' }}>
                  {submitting ? 'Submitting...' : 'Submit Ticket'}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* ── View: Ticket Detail ── */}
        {view === 'detail' && selectedTicket && (
          <div>
            <button onClick={() => setView('list')} style={{ background: 'none', border: 'none', color: '#64748b', cursor: 'pointer', fontSize: '13px', display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '20px', padding: 0 }}>
              ← Back to my tickets
            </button>

            <div style={{ background: '#0f172a', border: '1px solid rgba(255,255,255,0.06)', borderRadius: '12px', overflow: 'hidden' }}>
              {/* Header */}
              <div style={{ padding: '24px', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <div>
                    <div style={{ display: 'flex', gap: '8px', marginBottom: '10px' }}>
                      <span style={{ fontSize: '10px', fontFamily: 'monospace', color: '#475569' }}>#{selectedTicket.id.substring(0, 8).toUpperCase()}</span>
                      <span style={{ fontSize: '10px', fontWeight: 700, color: getPriorityColor(selectedTicket.priority), background: `${getPriorityColor(selectedTicket.priority)}18`, padding: '2px 8px', borderRadius: '4px' }}>{selectedTicket.priority}</span>
                      <span style={{ fontSize: '10px', fontWeight: 700, color: getStatusColor(selectedTicket.status), background: `${getStatusColor(selectedTicket.status)}18`, padding: '2px 8px', borderRadius: '4px' }}>{selectedTicket.status_display}</span>
                    </div>
                    <h2 style={{ fontSize: '18px', fontWeight: 700, margin: '0 0 4px 0' }}>{selectedTicket.title}</h2>
                    <span style={{ fontSize: '12px', color: '#475569' }}>Opened {new Date(selectedTicket.created_at).toLocaleString()}</span>
                  </div>
                  {selectedTicket.assigned_agent_details && (
                    <div style={{ textAlign: 'right' }}>
                      <p style={{ fontSize: '11px', color: '#64748b', margin: '0 0 4px 0' }}>ASSIGNED TO</p>
                      <p style={{ fontSize: '13px', fontWeight: 600, color: '#00ff88', margin: 0 }}>{selectedTicket.assigned_agent_details.name}</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Conversation */}
              <div style={{ padding: '24px', maxHeight: '400px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '14px' }}>
                {selectedTicket.messages.map((msg) => (
                  <div
                    key={msg.id}
                    style={{
                      display: 'flex',
                      justifyContent: msg.sender === 'CUSTOMER' ? 'flex-end' : 'flex-start',
                    }}
                  >
                    <div style={{
                      maxWidth: '75%',
                      background: msg.sender === 'CUSTOMER'
                        ? 'linear-gradient(135deg, #00ff88, #00d4aa)'
                        : msg.sender === 'AGENT' ? '#1e2a3a' : 'rgba(165,85,247,0.1)',
                      color: msg.sender === 'CUSTOMER' ? '#000' : 'white',
                      borderRadius: msg.sender === 'CUSTOMER' ? '14px 14px 4px 14px' : '14px 14px 14px 4px',
                      padding: '12px 16px',
                      fontSize: '13px',
                      lineHeight: '1.5',
                      border: msg.sender === 'AGENT' ? '1px solid rgba(255,255,255,0.08)' : 'none',
                    }}>
                      <div style={{ fontSize: '10px', fontWeight: 700, opacity: 0.6, marginBottom: '4px', textTransform: 'uppercase' }}>
                        {msg.sender === 'CUSTOMER' ? 'You' : msg.sender === 'AGENT' ? 'Support Agent' : '🤖 AI System'}
                      </div>
                      {msg.content}
                    </div>
                  </div>
                ))}
              </div>

              {/* Reply box — only if not resolved/closed */}
              {selectedTicket.status !== 'RESOLVED' && selectedTicket.status !== 'CLOSED' && (
                <form onSubmit={handleSendReply} style={{ padding: '16px 24px', borderTop: '1px solid rgba(255,255,255,0.06)', display: 'flex', gap: '12px' }}>
                  <input
                    type="text" value={replyText} onChange={(e) => setReplyText(e.target.value)}
                    placeholder="Add a reply or additional information..."
                    style={{ flex: 1, background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '8px', padding: '10px 14px', color: 'white', fontSize: '13px', outline: 'none' }}
                  />
                  <button type="submit" disabled={sendingReply || !replyText.trim()} style={{
                    background: '#00ff88', color: '#000', border: 'none', borderRadius: '8px',
                    padding: '10px 16px', cursor: 'pointer', fontWeight: 700,
                    display: 'flex', alignItems: 'center', gap: '6px', fontSize: '13px',
                  }}>
                    <Send size={14} /> Send
                  </button>
                </form>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
