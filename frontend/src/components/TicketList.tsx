import { useEffect, useState } from 'react';
import { apiService, TicketListEntry } from '../services/api';
import { Search, Filter, Sparkles, Inbox, RefreshCcw } from 'lucide-react';

type Props = {
  selectedId: string | null;
  onSelect: (id: string) => void;
  refreshTrigger: number; // Incrementing this forces reload
};

export default function TicketList({ selectedId, onSelect, refreshTrigger }: Props) {
  const [tickets, setTickets] = useState<TicketListEntry[]>([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [search, setSearch] = useState('');
  const [statusTab, setStatusTab] = useState<'ALL' | 'OPEN' | 'IN_PROGRESS' | 'RESOLVED' | 'CLOSED'>('ALL');
  const [priorityFilter, setPriorityFilter] = useState('ALL');
  const [categoryFilter, setCategoryFilter] = useState('ALL');

  useEffect(() => {
    loadTickets();
  }, [refreshTrigger]);

  const loadTickets = async () => {
    try {
      setLoading(true);
      const data = await apiService.getTickets();
      setTickets(data);
    } catch (error) {
      console.error('Failed to load tickets:', error);
    } finally {
      setLoading(false);
    }
  };

  const getPriorityColor = (prio: string) => {
    switch (prio) {
      case 'URGENT':
        return '#ef4444';
      case 'HIGH':
        return '#f59e0b';
      case 'MEDIUM':
        return '#a855f7';
      default:
        return '#64748b';
    }
  };

  // Filter logic
  const filteredTickets = tickets.filter((ticket) => {
    const matchesSearch =
      ticket.title.toLowerCase().includes(search.toLowerCase()) ||
      ticket.customer_name.toLowerCase().includes(search.toLowerCase()) ||
      ticket.customer_email.toLowerCase().includes(search.toLowerCase());

    const matchesStatus = statusTab === 'ALL' || ticket.status === statusTab;
    const matchesPriority = priorityFilter === 'ALL' || ticket.priority === priorityFilter;
    const matchesCategory = categoryFilter === 'ALL' || ticket.category === categoryFilter;

    return matchesSearch && matchesStatus && matchesPriority && matchesCategory;
  });

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
        backgroundColor: '#121824',
        borderRight: '1px solid #232d45',
      }}
    >
      {/* Top Search & Filter Bar */}
      <div
        style={{
          padding: '16px',
          borderBottom: '1px solid #232d45',
          display: 'flex',
          flexDirection: 'column',
          gap: '12px',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            background: '#0a0e17',
            border: '1px solid #232d45',
            borderRadius: '6px',
            padding: '6px 10px',
          }}
        >
          <Search size={14} color="#64748b" style={{ marginRight: '6px' }} />
          <input
            type="text"
            placeholder="Search tickets, customers..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{
              background: 'transparent',
              border: 'none',
              color: 'white',
              outline: 'none',
              fontSize: '12px',
              width: '100%',
            }}
          />
        </div>

        {/* Dropdowns */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
          <select
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
            style={{
              backgroundColor: '#0a0e17',
              color: '#cbd5e1',
              border: '1px solid #232d45',
              borderRadius: '6px',
              padding: '6px',
              fontSize: '11px',
              outline: 'none',
            }}
          >
            <option value="ALL">All Priorities</option>
            <option value="LOW">Low</option>
            <option value="MEDIUM">Medium</option>
            <option value="HIGH">High</option>
            <option value="URGENT">Urgent</option>
          </select>

          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            style={{
              backgroundColor: '#0a0e17',
              color: '#cbd5e1',
              border: '1px solid #232d45',
              borderRadius: '6px',
              padding: '6px',
              fontSize: '11px',
              outline: 'none',
            }}
          >
            <option value="ALL">All Categories</option>
            <option value="BILLING">Billing</option>
            <option value="TECHNICAL">Technical</option>
            <option value="ACCOUNT">Account</option>
            <option value="GENERAL">General</option>
          </select>
        </div>
      </div>

      {/* Tabs */}
      <div
        style={{
          display: 'flex',
          overflowX: 'auto',
          padding: '6px 12px',
          borderBottom: '1px solid #232d45',
          gap: '4px',
          background: '#0f172a',
        }}
      >
        {(['ALL', 'OPEN', 'IN_PROGRESS', 'RESOLVED', 'CLOSED'] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setStatusTab(tab)}
            style={{
              background: statusTab === tab ? '#232d45' : 'transparent',
              color: statusTab === tab ? '#00ff88' : '#94a3b8',
              border: 'none',
              borderRadius: '4px',
              padding: '6px 10px',
              fontSize: '10px',
              fontWeight: 700,
              cursor: 'pointer',
              whiteSpace: 'nowrap',
              textTransform: 'uppercase',
            }}
          >
            {tab.replace('_', ' ')}
          </button>
        ))}
      </div>

      {/* List Feed */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '12px' }}>
        {loading ? (
          <div style={{ textAlign: 'center', padding: '30px 0', color: '#94a3b8' }}>
            <RefreshCcw size={20} className="spin" style={{ animation: 'spin 1.5s linear infinite', marginBottom: '8px' }} />
            <p style={{ fontSize: '12px', margin: 0 }}>Refreshing pipeline...</p>
          </div>
        ) : filteredTickets.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '40px 10px', color: '#64748b' }}>
            <Inbox size={28} style={{ marginBottom: '8px', opacity: 0.5 }} />
            <p style={{ fontSize: '12px', margin: 0 }}>No matching tickets in queue.</p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {filteredTickets.map((ticket) => {
              const isActive = ticket.id === selectedId;
              return (
                <div
                  key={ticket.id}
                  onClick={() => onSelect(ticket.id)}
                  style={{
                    backgroundColor: isActive ? '#1b2336' : '#0f172a',
                    border: isActive ? '1px solid #00ff88' : '1px solid #232d45',
                    borderRadius: '8px',
                    padding: '14px',
                    cursor: 'pointer',
                    transition: 'all 0.15s ease',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                    <span style={{ fontSize: '9px', color: '#64748b', fontFamily: 'monospace' }}>
                      #{ticket.id.substring(0, 6).toUpperCase()}
                    </span>
                    <span
                      style={{
                        fontSize: '9px',
                        fontWeight: 700,
                        color: getPriorityColor(ticket.priority),
                      }}
                    >
                      {ticket.priority}
                    </span>
                  </div>

                  <h4
                    style={{
                      fontSize: '13px',
                      fontWeight: 600,
                      color: 'white',
                      margin: '0 0 6px 0',
                      lineHeight: '1.3',
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                    }}
                  >
                    {ticket.title}
                  </h4>

                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: '11px', color: '#94a3b8' }}>
                      {ticket.customer_name}
                    </span>
                    <span
                      className={`badge badge-${ticket.status.toLowerCase().replace('_', '')}`}
                      style={{ fontSize: '9px', padding: '2px 6px' }}
                    >
                      {ticket.status_display}
                    </span>
                  </div>

                  {ticket.ai_confidence !== null && (
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '4px',
                        marginTop: '10px',
                        borderTop: '1px solid rgba(255,255,255,0.03)',
                        paddingTop: '6px',
                        fontSize: '10px',
                        color: '#00ff88',
                        fontWeight: 600,
                      }}
                    >
                      <Sparkles size={10} color="#00ff88" />
                      <span>Copilot Analyzed: {Math.round(ticket.ai_confidence * 100)}%</span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}