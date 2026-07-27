import { Message } from '../services/api';

type Props = {
  messages: Message[];
  messagesEndRef: React.RefObject<HTMLDivElement>;
};

export default function ConversationPanel({ messages, messagesEndRef }: Props) {
  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: '16px',
        padding: '20px',
        overflowY: 'auto',
        flex: 1,
        background: '#0a0e17',
      }}
    >
      {messages.length === 0 ? (
        <div style={{ textAlign: 'center', color: '#64748b', padding: '40px 0' }}>
          No messages in this ticket yet.
        </div>
      ) : (
        messages.map((msg) => {
          const isAgent = msg.sender === 'AGENT';
          const isSystem = msg.sender === 'SYSTEM';

          return (
            <div
              key={msg.id}
              style={{
                display: 'flex',
                justifyContent: isAgent ? 'flex-end' : isSystem ? 'center' : 'flex-start',
                width: '100%',
              }}
            >
              <div
                style={{
                  maxWidth: '75%',
                  background: isAgent ? 'rgba(0, 255, 136, 0.08)' : isSystem ? '#1b2336' : '#121824',
                  border: isAgent
                    ? '1px solid rgba(0, 255, 136, 0.2)'
                    : isSystem
                    ? '1px solid #232d45'
                    : '1px solid #232d45',
                  borderRadius: '12px',
                  borderBottomRightRadius: isAgent ? '2px' : '12px',
                  borderBottomLeftRadius: isAgent ? '12px' : '2px',
                  padding: '12px 16px',
                  boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
                }}
              >
                {/* Meta details */}
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginBottom: '6px',
                    gap: '16px',
                  }}
                >
                  <span
                    style={{
                      fontSize: '11px',
                      fontWeight: 700,
                      color: isAgent ? '#00ff88' : isSystem ? '#38bdf8' : '#94a3b8',
                    }}
                  >
                    {isAgent ? 'Support Agent' : isSystem ? 'System / AI' : 'Customer'}
                  </span>
                  <span style={{ fontSize: '10px', color: '#64748b' }}>
                    {new Date(msg.created_at).toLocaleTimeString([], {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </span>
                </div>

                {/* Message Body */}
                <p
                  style={{
                    fontSize: '13px',
                    color: '#cbd5e1',
                    lineHeight: '1.4',
                    margin: 0,
                    whiteSpace: 'pre-wrap',
                  }}
                >
                  {msg.content}
                </p>
              </div>
            </div>
          );
        })
      )}
      <div ref={messagesEndRef} />
    </div>
  );
}
