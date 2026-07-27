import { useEffect, useState, useRef } from 'react';
import { apiService, TicketDetail, Agent } from '../services/api';
import TicketHeader from './TicketHeader';
import ConversationPanel from './ConversationPanel';
import ReplyBox from './ReplyBox';
import AICopilot from './AICopilot';

type Props = {
  ticketId: string;
};

export default function TicketDetails({ ticketId }: Props) {
  const [ticket, setTicket] = useState<TicketDetail | null>(null);
  const [agents, setAgents] = useState<Agent[]>([]);
  const [reply, setReply] = useState('');
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    loadTicket();
    loadAgents();
  }, [ticketId]);

  const loadTicket = async () => {
    try {
      setLoading(true);
      const data = await apiService.getTicket(ticketId);
      setTicket(data);
    } catch (error) {
      console.error('Failed to load ticket detail:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadAgents = async () => {
    try {
      const data = await apiService.getAgents();
      setAgents(data);
    } catch (error) {
      console.error('Failed to load agents list:', error);
    }
  };

  const handleStatusChange = async (newStatus: string) => {
    setActionLoading(true);
    try {
      await apiService.updateTicketStatus(ticketId, newStatus);
      const updated = await apiService.getTicket(ticketId);
      setTicket(updated);
    } catch (error) {
      console.error('Failed to update ticket status:', error);
    } finally {
      setActionLoading(false);
    }
  };

  const handleAgentChange = async (agentId: string) => {
    setActionLoading(true);
    try {
      await apiService.assignTicket(ticketId, agentId || null);
      const updated = await apiService.getTicket(ticketId);
      setTicket(updated);
    } catch (error) {
      console.error('Failed to assign ticket:', error);
    } finally {
      setActionLoading(false);
    }
  };

  const handleSendReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reply.trim()) return;

    setActionLoading(true);
    try {
      await apiService.createMessage(ticketId, 'AGENT', reply);
      setReply('');
      const updated = await apiService.getTicket(ticketId);
      setTicket(updated);
    } catch (error) {
      console.error('Failed to send agent reply:', error);
    } finally {
      setActionLoading(false);
    }
  };

  const handleRegenerateSuggestion = async (tone?: string) => {
    setAiLoading(true);
    try {
      await apiService.regenerateAISuggestion(ticketId, tone);
      const updated = await apiService.getTicket(ticketId);
      setTicket(updated);
    } catch (error) {
      console.error('Failed to regenerate suggestion:', error);
    } finally {
      setAiLoading(false);
    }
  };

  const handleApplySuggestion = (text: string) => {
    setReply(text);
  };

  if (loading) {
    return (
      <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%' }}>
        <p style={{ color: '#94a3b8', fontSize: '14px' }}>Loading ticket audit record...</p>
      </div>
    );
  }

  if (!ticket) {
    return (
      <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%' }}>
        <p style={{ color: '#ef4444', fontSize: '14px' }}>Failed to retrieve ticket record.</p>
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', height: '100%', width: '100%', overflow: 'hidden' }}>
      {/* Left: Chat Flow */}
      <div
        style={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          height: '100%',
          overflow: 'hidden',
          backgroundColor: '#0a0e17',
        }}
      >
        <TicketHeader
          ticket={ticket}
          agents={agents}
          onStatusChange={handleStatusChange}
          onAgentChange={handleAgentChange}
          disabled={actionLoading}
        />

        {ticket.ai_suggestion?.summary && (
          <div
            style={{
              margin: '16px 20px 0 20px',
              padding: '12px 16px',
              background: 'rgba(56, 189, 248, 0.04)',
              border: '1px dashed rgba(56, 189, 248, 0.25)',
              borderRadius: '8px',
              display: 'flex',
              flexDirection: 'column',
              gap: '4px',
              animation: 'fadeIn 0.3s ease',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <span style={{ fontSize: '9px', background: 'rgba(56, 189, 248, 0.12)', color: '#38bdf8', padding: '2px 6px', borderRadius: '4px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                🤖 AI Thread Summary
              </span>
            </div>
            <p style={{ fontSize: '12px', color: '#cbd5e1', lineHeight: '1.4', margin: 0 }}>
              {ticket.ai_suggestion.summary}
            </p>
          </div>
        )}

        <ConversationPanel messages={ticket.messages} messagesEndRef={messagesEndRef} />

        <ReplyBox value={reply} onChange={setReply} onSubmit={handleSendReply} disabled={actionLoading} />
      </div>

      {/* Right: AI Copilot Section */}
      <div
        style={{
          width: '380px',
          height: '100%',
          borderLeft: '1px solid #232d45',
          backgroundColor: '#121824',
          flexShrink: 0,
        }}
      >
        <AICopilot
          category={ticket.category}
          categoryDisplay={ticket.category_display}
          suggestion={ticket.ai_suggestion}
          loading={aiLoading}
          onRegenerate={handleRegenerateSuggestion}
          onApply={handleApplySuggestion}
        />
      </div>
    </div>
  );
}