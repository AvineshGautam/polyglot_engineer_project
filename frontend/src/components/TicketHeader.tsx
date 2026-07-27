import { UserCheck } from 'lucide-react';
import { TicketDetail, Agent } from '../services/api';

type Props = {
  ticket: TicketDetail;
  agents: Agent[];
  onStatusChange: (status: string) => void;
  onAgentChange: (agentId: string) => void;
  disabled: boolean;
};

export default function TicketHeader({
  ticket,
  agents,
  onStatusChange,
  onAgentChange,
  disabled,
}: Props) {
  const getSentimentEmoji = (sentiment: string) => {
    switch (sentiment.toUpperCase()) {
      case 'PLEASED':
        return '😊';
      case 'FRUSTRATED':
        return '😠';
      default:
        return '😐';
    }
  };

  const getSentimentBg = (sentiment: string) => {
    switch (sentiment.toUpperCase()) {
      case 'PLEASED':
        return 'rgba(34, 197, 94, 0.1)';
      case 'FRUSTRATED':
        return 'rgba(239, 68, 68, 0.1)';
      default:
        return 'rgba(148, 163, 184, 0.1)';
    }
  };

  const getSentimentColor = (sentiment: string) => {
    switch (sentiment.toUpperCase()) {
      case 'PLEASED':
        return '#22c55e';
      case 'FRUSTRATED':
        return '#ef4444';
      default:
        return '#94a3b8';
    }
  };

  const getSentimentBorder = (sentiment: string) => {
    switch (sentiment.toUpperCase()) {
      case 'PLEASED':
        return 'rgba(34, 197, 94, 0.2)';
      case 'FRUSTRATED':
        return 'rgba(239, 68, 68, 0.2)';
      default:
        return 'rgba(148, 163, 184, 0.2)';
    }
  };

  return (
    <div
      style={{
        padding: '20px 24px',
        borderBottom: '1px solid #232d45',
        backgroundColor: '#121824',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        gap: '20px',
      }}
    >
      {/* Title & Customer Information */}
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '6px', flexWrap: 'wrap' }}>
          <span
            style={{
              fontSize: '10px',
              fontFamily: 'monospace',
              background: '#232d45',
              padding: '2px 6px',
              borderRadius: '4px',
              color: '#94a3b8',
            }}
          >
            #{ticket.id.substring(0, 8).toUpperCase()}
          </span>
          <h2
            style={{
              fontSize: '15px',
              fontWeight: 700,
              color: 'white',
              margin: 0,
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
            }}
          >
            {ticket.title}
          </h2>

          {ticket.ai_suggestion?.sentiment && (
            <span
              style={{
                fontSize: '10px',
                fontWeight: 700,
                padding: '2px 8px',
                borderRadius: '9999px',
                background: getSentimentBg(ticket.ai_suggestion.sentiment),
                color: getSentimentColor(ticket.ai_suggestion.sentiment),
                border: '1px solid',
                borderColor: getSentimentBorder(ticket.ai_suggestion.sentiment),
                display: 'inline-flex',
                alignItems: 'center',
                gap: '4px',
                marginLeft: '8px',
                textTransform: 'uppercase',
              }}
            >
              {getSentimentEmoji(ticket.ai_suggestion.sentiment)} {ticket.ai_suggestion.sentiment}
            </span>
          )}
        </div>

        <p style={{ fontSize: '12px', color: '#94a3b8', margin: 0 }}>
          Customer: <strong style={{ color: '#cbd5e1' }}>{ticket.customer_name}</strong> ({ticket.customer_email})
        </p>
      </div>

      {/* Control Actions (Status & Agent Assignment) */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexShrink: 0 }}>
        {/* Status Dropdown */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
          <span style={{ fontSize: '9px', color: '#64748b', fontWeight: 700, textTransform: 'uppercase' }}>
            Ticket Status
          </span>
          <select
            value={ticket.status}
            onChange={(e) => onStatusChange(e.target.value)}
            disabled={disabled}
            style={{
              backgroundColor: '#0a0e17',
              color: 'white',
              border: '1px solid #232d45',
              borderRadius: '6px',
              padding: '6px 12px',
              fontSize: '12px',
              outline: 'none',
              cursor: 'pointer',
            }}
          >
            <option value="OPEN">Open</option>
            <option value="IN_PROGRESS">In Progress</option>
            <option value="RESOLVED">Resolved</option>
            <option value="CLOSED">Closed</option>
          </select>
        </div>

        {/* Agent Assignment Selector */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
          <span style={{ fontSize: '9px', color: '#64748b', fontWeight: 700, textTransform: 'uppercase' }}>
            Assignee
          </span>
          <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
            <select
              value={ticket.assigned_agent || ''}
              onChange={(e) => onAgentChange(e.target.value)}
              disabled={disabled}
              style={{
                backgroundColor: '#0a0e17',
                color: 'white',
                border: '1px solid #232d45',
                borderRadius: '6px',
                padding: '6px 12px 6px 28px',
                fontSize: '12px',
                outline: 'none',
                cursor: 'pointer',
              }}
            >
              <option value="">Unassigned</option>
              {agents.map((ag) => (
                <option key={ag.id} value={ag.id}>
                  {ag.name}
                </option>
              ))}
            </select>
            <UserCheck
              size={12}
              color="#94a3b8"
              style={{ position: 'absolute', left: '10px', pointerEvents: 'none' }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
