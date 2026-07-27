import { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import TicketList from './components/TicketList';
import TicketDetails from './components/TicketDetails';
import LoginPage from './pages/LoginPage';
import CustomerPortal from './pages/CustomerPortal';
import { useAuth } from './context/AuthContext';
import {
  apiService,
  TicketListEntry,
  Agent,
  DashboardMetrics
} from './services/api';
import {
  PlusCircle, Sparkles, Activity, CheckCircle,
  HelpCircle, Clock, FolderDot
} from 'lucide-react';

// ─── Agent Portal (full Zendesk-like dashboard) ───────────────────────────────
function AgentPortal() {
  const { logout, user } = useAuth();
  const [page, setPage] = useState('Dashboard');
  const [selectedTicketId, setSelectedTicketId] = useState<string | null>(null);

  const [tickets, setTickets] = useState<TicketListEntry[]>([]);
  const [agents, setAgents] = useState<Agent[]>([]);
  const [metrics, setMetrics] = useState<DashboardMetrics | null>(null);

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newCustName, setNewCustName] = useState('');
  const [newCustEmail, setNewCustEmail] = useState('');
  const [newAgentId, setNewAgentId] = useState('');

  const [testTitle, setTestTitle] = useState('');
  const [testDesc, setTestDesc] = useState('');
  const [testResult, setTestResult] = useState<any>(null);
  const [aiPlaygroundLoading, setAiPlaygroundLoading] = useState(false);

  const [refreshTrigger, setRefreshTrigger] = useState(0);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadBaseData();
  }, [refreshTrigger]);

  const loadBaseData = async () => {
    setLoading(true);
    try {
      const [ticketsList, agentsList, analytics] = await Promise.all([
        apiService.getTickets(),
        apiService.getAgents(),
        apiService.getAnalytics(),
      ]);
      setTickets(ticketsList);
      setAgents(agentsList);
      setMetrics(analytics);
    } catch (error) {
      console.error('Failed to load portal data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateTicketSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle || !newDesc || !newCustName || !newCustEmail) return;
    try {
      await apiService.createTicket({
        title: newTitle, description: newDesc,
        customer_name: newCustName, customer_email: newCustEmail,
        assigned_agent: newAgentId || null,
      } as any);
      setNewTitle(''); setNewDesc(''); setNewCustName(''); setNewCustEmail(''); setNewAgentId('');
      setShowCreateModal(false);
      setRefreshTrigger((p) => p + 1);
      setPage('Tickets');
    } catch (e) {
      console.error('Failed to create ticket:', e);
    }
  };

  const handleRunAIPlayground = async () => {
    if (!testTitle || !testDesc) return;
    setAiPlaygroundLoading(true);
    setTestResult(null);
    try {
      const result = await apiService.createTicket({
        title: testTitle, description: testDesc,
        customer_name: 'Playground User', customer_email: 'playground@dev.io',
      } as any);
      setTestResult(result);
    } catch (e) {
      console.error('AI playground failed:', e);
    } finally {
      setAiPlaygroundLoading(false);
    }
  };

  const renderContent = () => {
    if (loading && tickets.length === 0) {
      return (
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '300px' }}>
          <p style={{ color: '#94a3b8' }}>Loading portal data...</p>
        </div>
      );
    }

    switch (page) {
      case 'Dashboard':
        return (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
            {/* Metrics */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px' }}>
              {[
                { label: 'TOTAL FLUX', value: metrics?.total_tickets || 0, icon: <Activity size={14} color="#00ff88" /> },
                { label: 'UNRESOLVED', value: (metrics?.status_distribution['OPEN'] || 0) + (metrics?.status_distribution['IN_PROGRESS'] || 0), icon: <HelpCircle size={14} color="#ef4444" /> },
                { label: 'RESOLVED', value: metrics?.status_distribution['RESOLVED'] || 0, icon: <CheckCircle size={14} color="#10b981" /> },
                { label: 'AVG RESPONSE', value: `${metrics?.average_response_time_hours || 0}h`, icon: <Clock size={14} color="#38bdf8" /> },
              ].map((m) => (
                <div key={m.label} style={{ background: '#121824', border: '1px solid #232d45', borderRadius: '10px', padding: '20px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#94a3b8', fontSize: '11px', fontWeight: 600, marginBottom: '8px' }}>
                    {m.icon} <span>{m.label}</span>
                  </div>
                  <h3 style={{ fontSize: '28px', fontWeight: 800, margin: 0, color: 'white' }}>{m.value}</h3>
                </div>
              ))}
            </div>

            {/* Active tickets + agent workloads */}
            <div style={{ display: 'grid', gridTemplateColumns: '1.8fr 1fr', gap: '24px' }}>
              <div style={{ background: '#121824', border: '1px solid #232d45', borderRadius: '10px', padding: '20px' }}>
                <h3 style={{ fontSize: '15px', fontWeight: 700, marginBottom: '16px' }}>Active Tickets</h3>
                {tickets.filter(t => t.status !== 'RESOLVED' && t.status !== 'CLOSED').slice(0, 5).map((t) => (
                  <div key={t.id} onClick={() => { setPage('Tickets'); setSelectedTicketId(t.id); }}
                    style={{ background: '#0a0e17', border: '1px solid #232d45', borderRadius: '8px', padding: '12px 16px', cursor: 'pointer', display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                    <div>
                      <h4 style={{ fontSize: '13px', fontWeight: 600, color: 'white', margin: '0 0 4px 0' }}>{t.title}</h4>
                      <span style={{ fontSize: '11px', color: '#94a3b8' }}>{t.customer_name} · {t.priority}</span>
                    </div>
                    <span style={{ fontSize: '10px', padding: '3px 8px', borderRadius: '4px', fontWeight: 700, background: t.status === 'OPEN' ? 'rgba(59,130,246,0.15)' : 'rgba(245,158,11,0.15)', color: t.status === 'OPEN' ? '#60a5fa' : '#f59e0b' }}>
                      {t.status_display}
                    </span>
                  </div>
                ))}
              </div>
              <div style={{ background: '#121824', border: '1px solid #232d45', borderRadius: '10px', padding: '20px' }}>
                <h3 style={{ fontSize: '15px', fontWeight: 700, marginBottom: '16px' }}>Staff Workload</h3>
                {metrics && Object.entries(metrics.agent_workloads).map(([name, count]) => (
                  <div key={name} style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 0', borderBottom: '1px solid #232d45', fontSize: '13px' }}>
                    <span style={{ color: '#cbd5e1' }}>{name}</span>
                    <strong style={{ color: '#00ff88' }}>{count}</strong>
                  </div>
                ))}
              </div>
            </div>
          </div>
        );

      case 'Tickets':
        return (
          <div style={{ display: 'flex', height: 'calc(100vh - 130px)', margin: '-30px', overflow: 'hidden' }}>
            <div style={{ width: '380px', height: '100%', flexShrink: 0 }}>
              <TicketList selectedId={selectedTicketId} onSelect={setSelectedTicketId} refreshTrigger={refreshTrigger} />
            </div>
            <div style={{ flex: 1, height: '100%' }}>
              {selectedTicketId ? (
                <TicketDetails ticketId={selectedTicketId} />
              ) : (
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', background: '#0a0e17', color: '#64748b' }}>
                  <div style={{ textAlign: 'center' }}>
                    <FolderDot size={32} style={{ opacity: 0.3, marginBottom: '12px' }} />
                    <p style={{ fontSize: '13px', margin: 0 }}>Select a ticket to view its audit record.</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        );

      case 'Analytics':
        return (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '24px' }}>
              <div style={{ background: '#121824', border: '1px solid #232d45', borderRadius: '10px', padding: '24px' }}>
                <h3 style={{ fontSize: '15px', fontWeight: 700, marginBottom: '20px' }}>Category Breakdown</h3>
                {metrics && Object.entries(metrics.category_distribution).map(([cat, count]) => {
                  const pct = metrics.total_tickets > 0 ? (count / metrics.total_tickets) * 100 : 0;
                  return (
                    <div key={cat} style={{ marginBottom: '16px' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', marginBottom: '6px' }}>
                        <span style={{ color: '#cbd5e1' }}>{cat}</span>
                        <span style={{ fontWeight: 700 }}>{count} ({Math.round(pct)}%)</span>
                      </div>
                      <div style={{ height: '8px', background: '#0a0e17', borderRadius: '4px', overflow: 'hidden' }}>
                        <div style={{ width: `${pct}%`, height: '100%', background: 'linear-gradient(90deg, #00ff88, #00d4ff)', borderRadius: '4px', transition: 'width 0.5s ease' }} />
                      </div>
                    </div>
                  );
                })}
              </div>
              <div style={{ background: '#121824', border: '1px solid #232d45', borderRadius: '10px', padding: '24px' }}>
                <h3 style={{ fontSize: '15px', fontWeight: 700, marginBottom: '20px' }}>Priority Breakdown</h3>
                {metrics && Object.entries(metrics.priority_distribution).map(([prio, val]) => (
                  <div key={prio} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#0a0e17', padding: '12px', borderRadius: '6px', border: '1px solid #232d45', marginBottom: '8px' }}>
                    <span style={{ fontSize: '12px', color: '#94a3b8' }}>{prio}</span>
                    <strong style={{ color: '#38bdf8', fontSize: '14px' }}>{val}</strong>
                  </div>
                ))}
              </div>
            </div>
            <div style={{ background: '#121824', border: '1px solid #232d45', borderRadius: '10px', padding: '24px' }}>
              <h3 style={{ fontSize: '15px', fontWeight: 700, marginBottom: '16px' }}>Daily Influx</h3>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid #232d45', color: '#64748b', textAlign: 'left' }}>
                    <th style={{ padding: '8px' }}>Date</th>
                    <th style={{ padding: '8px', textAlign: 'right' }}>Count</th>
                  </tr>
                </thead>
                <tbody>
                  {metrics?.daily_volume_trends.map((t) => (
                    <tr key={t.date} style={{ borderBottom: '1px solid rgba(255,255,255,0.02)' }}>
                      <td style={{ padding: '8px', color: '#cbd5e1' }}>{t.date}</td>
                      <td style={{ padding: '8px', textAlign: 'right', color: '#00ff88', fontWeight: 700 }}>{t.count}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        );

      case 'Agents':
        return (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '20px' }}>
            {agents.map((ag) => (
              <div key={ag.id} style={{ background: '#121824', border: '1px solid #232d45', borderRadius: '10px', padding: '20px' }}>
                <h3 style={{ fontSize: '16px', fontWeight: 700, color: 'white', margin: '0 0 4px 0' }}>{ag.name}</h3>
                <span style={{ fontSize: '11px', color: '#00ff88', fontWeight: 600, textTransform: 'uppercase' }}>{ag.role_display}</span>
                <p style={{ fontSize: '12px', color: '#cbd5e1', margin: '8px 0 0 0' }}>{ag.email}</p>
                <div style={{ marginTop: '12px', paddingTop: '12px', borderTop: '1px solid #232d45', display: 'flex', justifyContent: 'space-between', fontSize: '12px' }}>
                  <span style={{ color: '#64748b' }}>Workload</span>
                  <strong style={{ color: '#cbd5e1' }}>{metrics?.agent_workloads[ag.name] || 0} tickets</strong>
                </div>
              </div>
            ))}
          </div>
        );

      case 'AI Copilot':
        return (
          <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '24px' }}>
            <div style={{ background: '#121824', border: '1px solid #232d45', borderRadius: '10px', padding: '24px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Sparkles size={18} color="#00ff88" />
                <h3 style={{ fontSize: '15px', fontWeight: 700, margin: 0 }}>AWS Bedrock Playground</h3>
              </div>
              <p style={{ fontSize: '12px', color: '#94a3b8', margin: 0 }}>Submit a mock ticket to test Claude 3 classification output.</p>
              <div>
                <label style={{ fontSize: '10px', color: '#64748b', fontWeight: 700, textTransform: 'uppercase', display: 'block', marginBottom: '6px' }}>Title</label>
                <input type="text" value={testTitle} onChange={(e) => setTestTitle(e.target.value)} placeholder="e.g. Card charge failing at checkout" style={{ width: '100%', backgroundColor: '#0a0e17', border: '1px solid #232d45', borderRadius: '6px', padding: '10px', color: 'white', outline: 'none', boxSizing: 'border-box' }} />
              </div>
              <div>
                <label style={{ fontSize: '10px', color: '#64748b', fontWeight: 700, textTransform: 'uppercase', display: 'block', marginBottom: '6px' }}>Description</label>
                <textarea value={testDesc} onChange={(e) => setTestDesc(e.target.value)} placeholder="Describe the issue..." rows={4} style={{ width: '100%', backgroundColor: '#0a0e17', border: '1px solid #232d45', borderRadius: '6px', padding: '10px', color: 'white', outline: 'none', resize: 'vertical', boxSizing: 'border-box' }} />
              </div>
              <button onClick={handleRunAIPlayground} disabled={aiPlaygroundLoading || !testTitle || !testDesc}
                style={{ backgroundColor: '#00ff88', color: 'black', border: 'none', borderRadius: '6px', padding: '10px', fontWeight: 700, fontSize: '13px', cursor: 'pointer', width: '100%' }}>
                {aiPlaygroundLoading ? 'Invoking Bedrock...' : 'Execute Prompt'}
              </button>
            </div>
            <div style={{ background: '#121824', border: '1px solid #232d45', borderRadius: '10px', padding: '24px' }}>
              <h3 style={{ fontSize: '15px', fontWeight: 700, marginBottom: '16px' }}>Execution Results</h3>
              {testResult ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  {[
                    { label: 'Category', value: testResult.category_display, color: '#00ff88' },
                    { label: 'Priority', value: testResult.priority_display, color: '#ef4444' },
                  ].map((r) => (
                    <div key={r.label} style={{ background: '#0a0e17', padding: '12px', border: '1px solid #232d45', borderRadius: '6px', fontSize: '12px' }}>
                      <span style={{ color: '#64748b', display: 'block', marginBottom: '4px' }}>{r.label}:</span>
                      <strong style={{ color: r.color }}>{r.value}</strong>
                    </div>
                  ))}
                  <div style={{ background: '#0a0e17', padding: '12px', border: '1px solid #232d45', borderRadius: '6px', fontSize: '12px' }}>
                    <span style={{ color: '#64748b', display: 'block', marginBottom: '4px' }}>Suggested Reply:</span>
                    <p style={{ color: '#cbd5e1', margin: 0, lineHeight: '1.5' }}>{testResult.ai_suggestion?.suggested_reply || 'No suggestion generated'}</p>
                  </div>
                </div>
              ) : (
                <p style={{ fontSize: '13px', color: '#64748b' }}>Submit a prompt to see results.</p>
              )}
            </div>
          </div>
        );

      case 'Settings':
        return (
          <div style={{ background: '#121824', border: '1px solid #232d45', borderRadius: '10px', padding: '24px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <h3 style={{ fontSize: '15px', fontWeight: 700, margin: 0 }}>Portal Configurations</h3>
              <button onClick={logout} style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.2)', color: '#f87171', borderRadius: '6px', padding: '8px 14px', cursor: 'pointer', fontSize: '12px', fontWeight: 600 }}>
                Sign Out
              </button>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', fontSize: '13px' }}>
              {[
                { k: 'Logged in as', v: `${user?.username} (${user?.is_superuser ? 'Superadmin' : 'Staff'})` },
                { k: 'AWS Bedrock Mock Mode', v: 'ACTIVE' },
                { k: 'LLM Target', v: 'anthropic.claude-3-haiku' },
                { k: 'Database', v: 'PostgreSQL 15' },
                { k: 'CORS', v: 'Permissive (all origins)' },
              ].map((row) => (
                <div key={row.k} style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 0', borderBottom: '1px solid #232d45' }}>
                  <span style={{ color: '#94a3b8' }}>{row.k}</span>
                  <span style={{ color: '#cbd5e1' }}>{row.v}</span>
                </div>
              ))}
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div style={{ display: 'flex', height: '100vh', background: '#0a0e17', overflow: 'hidden' }}>
      <Sidebar active={page} onChange={(p) => { setPage(p); setSelectedTicketId(null); }} />
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
        <Header title={page} onCreateClick={() => setShowCreateModal(true)} />
        <div style={{ flex: 1, padding: '30px', overflowY: 'auto', color: 'white' }}>
          {renderContent()}
        </div>
      </div>

      {/* Create Ticket Modal */}
      {showCreateModal && (
        <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.8)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 9999 }}>
          <div style={{ background: '#121824', border: '1px solid #232d45', borderRadius: '12px', width: '550px', padding: '24px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <h3 style={{ fontSize: '16px', fontWeight: 700, color: 'white', margin: 0 }}>Submit Support Case</h3>
            <form onSubmit={handleCreateTicketSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div>
                  <label style={{ fontSize: '10px', color: '#64748b', fontWeight: 700, display: 'block', marginBottom: '4px' }}>Name</label>
                  <input type="text" required value={newCustName} onChange={(e) => setNewCustName(e.target.value)} style={{ width: '100%', backgroundColor: '#0a0e17', border: '1px solid #232d45', borderRadius: '6px', padding: '8px', color: 'white', outline: 'none', boxSizing: 'border-box' }} />
                </div>
                <div>
                  <label style={{ fontSize: '10px', color: '#64748b', fontWeight: 700, display: 'block', marginBottom: '4px' }}>Email</label>
                  <input type="email" required value={newCustEmail} onChange={(e) => setNewCustEmail(e.target.value)} style={{ width: '100%', backgroundColor: '#0a0e17', border: '1px solid #232d45', borderRadius: '6px', padding: '8px', color: 'white', outline: 'none', boxSizing: 'border-box' }} />
                </div>
              </div>
              <div>
                <label style={{ fontSize: '10px', color: '#64748b', fontWeight: 700, display: 'block', marginBottom: '4px' }}>Subject</label>
                <input type="text" required value={newTitle} onChange={(e) => setNewTitle(e.target.value)} style={{ width: '100%', backgroundColor: '#0a0e17', border: '1px solid #232d45', borderRadius: '6px', padding: '8px', color: 'white', outline: 'none', boxSizing: 'border-box' }} />
              </div>
              <div>
                <label style={{ fontSize: '10px', color: '#64748b', fontWeight: 700, display: 'block', marginBottom: '4px' }}>Details</label>
                <textarea required value={newDesc} onChange={(e) => setNewDesc(e.target.value)} rows={4} style={{ width: '100%', backgroundColor: '#0a0e17', border: '1px solid #232d45', borderRadius: '6px', padding: '8px', color: 'white', outline: 'none', resize: 'none', boxSizing: 'border-box' }} />
              </div>
              <div>
                <label style={{ fontSize: '10px', color: '#64748b', fontWeight: 700, display: 'block', marginBottom: '4px' }}>Assignee</label>
                <select value={newAgentId} onChange={(e) => setNewAgentId(e.target.value)} style={{ width: '100%', backgroundColor: '#0a0e17', border: '1px solid #232d45', borderRadius: '6px', padding: '8px', color: 'white', outline: 'none', cursor: 'pointer', boxSizing: 'border-box' }}>
                  <option value="">Unassigned</option>
                  {agents.map((ag) => <option key={ag.id} value={ag.id}>{ag.name}</option>)}
                </select>
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
                <button type="button" onClick={() => setShowCreateModal(false)} style={{ background: 'transparent', border: '1px solid #232d45', color: '#94a3b8', borderRadius: '6px', padding: '8px 16px', cursor: 'pointer' }}>Cancel</button>
                <button type="submit" style={{ background: '#22c55e', color: 'black', fontWeight: 700, border: 'none', borderRadius: '6px', padding: '8px 16px', cursor: 'pointer' }}>Submit</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Root Router ──────────────────────────────────────────────────────────────
export default function App() {
  const { user, loading, isAgent } = useAuth();

  if (loading) {
    return (
      <div style={{ height: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#060b14' }}>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '12px', color: '#64748b' }}>
          <div style={{ width: '32px', height: '32px', border: '3px solid #00ff88', borderTopColor: 'transparent', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
          <span style={{ fontSize: '13px' }}>Restoring session...</span>
        </div>
      </div>
    );
  }

  if (!user) return <LoginPage />;
  if (!isAgent) return <CustomerPortal />;
  return <AgentPortal />;
}