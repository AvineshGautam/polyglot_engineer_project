import { Sparkles, RotateCw, Copy, Check, Info } from 'lucide-react';
import { useState } from 'react';
import { AISuggestion } from '../services/api';

type Props = {
  category: string;
  categoryDisplay: string;
  suggestion: AISuggestion | null;
  loading: boolean;
  onRegenerate: (tone?: string) => void;
  onApply: (text: string) => void;
};

export default function AICopilot({
  category,
  categoryDisplay,
  suggestion,
  loading,
  onRegenerate,
  onApply,
}: Props) {
  const [copied, setCopied] = useState(false);
  const [selectedTone, setSelectedTone] = useState<string>('PROFESSIONAL');

  const handleCopy = () => {
    if (!suggestion) return;
    navigator.clipboard.writeText(suggestion.suggested_reply);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const getConfidenceColor = (score: number) => {
    if (score >= 0.85) return '#22c55e'; // green
    if (score >= 0.70) return '#eab308'; // yellow
    return '#ef4444'; // red
  };

  const getCategoryColor = (cat: string) => {
    switch (cat) {
      case 'BILLING':
        return '#f59e0b';
      case 'TECHNICAL':
        return '#ef4444';
      case 'ACCOUNT':
        return '#a855f7';
      default:
        return '#10b981';
    }
  };

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: '20px',
        background: '#131b2e',
        borderRadius: '12px',
        border: '1px solid #25304d',
        padding: '20px',
        height: '100%',
        overflowY: 'auto',
      }}
    >
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Sparkles size={18} color="#22c55e" />
          <h3 style={{ fontSize: '15px', fontWeight: 700, color: 'white', margin: 0 }}>
            AI Copilot Sidecar
          </h3>
        </div>
        <button
          onClick={() => onRegenerate(selectedTone)}
          disabled={loading}
          style={{
            background: 'transparent',
            border: '1px solid #25304d',
            borderRadius: '6px',
            padding: '6px 12px',
            fontSize: '12px',
            color: '#94a3b8',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            transition: '0.2s',
          }}
        >
          <RotateCw size={12} style={{ animation: loading ? 'spin 1s linear infinite' : 'none' }} />
          <span>Regen</span>
        </button>
      </div>

      {/* Tone Selection */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', borderBottom: '1px solid #25304d', paddingBottom: '16px' }}>
        <span style={{ fontSize: '10px', color: '#64748b', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
          Response Draft Tone
        </span>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '8px' }}>
          {[
            { id: 'PROFESSIONAL', label: '👔 Professional' },
            { id: 'EMPATHETIC', label: '🤝 Empathetic' },
            { id: 'TECHNICAL', label: '⚙️ Technical' },
            { id: 'CONCISE', label: '⚡ Concise' },
          ].map((t) => {
            const active = selectedTone === t.id;
            return (
              <button
                key={t.id}
                onClick={() => {
                  setSelectedTone(t.id);
                  onRegenerate(t.id);
                }}
                disabled={loading}
                style={{
                  background: active ? '#00ff88' : '#0f172a',
                  border: '1px solid',
                  borderColor: active ? '#00ff88' : '#25304d',
                  borderRadius: '6px',
                  padding: '8px 10px',
                  color: active ? 'black' : '#94a3b8',
                  fontSize: '11px',
                  fontWeight: 700,
                  cursor: 'pointer',
                  transition: 'all 0.15s ease',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '4px',
                }}
              >
                {t.label}
              </button>
            );
          })}
        </div>
      </div>

      {loading ? (
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            height: '200px',
            gap: '12px',
          }}
        >
          <RotateCw size={24} style={{ color: '#22c55e', animation: 'spin 1s linear infinite' }} />
          <span style={{ fontSize: '13px', color: '#94a3b8' }}>Analyzing ticket thread...</span>
        </div>
      ) : suggestion ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {/* Metadata Grid */}
          <div
            style={{
              background: '#0f172a',
              borderRadius: '8px',
              padding: '12px 14px',
              border: '1px solid #25304d',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
            }}
          >
            <div>
              <span
                style={{
                  fontSize: '10px',
                  color: '#64748b',
                  fontWeight: 700,
                  textTransform: 'uppercase',
                  display: 'block',
                  marginBottom: '4px',
                }}
              >
                AI Category
              </span>
              <span
                style={{
                  fontSize: '12px',
                  fontWeight: 700,
                  color: getCategoryColor(category),
                }}
              >
                {categoryDisplay}
              </span>
            </div>

            <div style={{ textAlign: 'right' }}>
              <span
                style={{
                  fontSize: '10px',
                  color: '#64748b',
                  fontWeight: 700,
                  textTransform: 'uppercase',
                  display: 'block',
                  marginBottom: '4px',
                }}
              >
                Confidence
              </span>
              <span
                style={{
                  fontSize: '14px',
                  fontWeight: 800,
                  color: getConfidenceColor(suggestion.confidence_score),
                }}
              >
                {Math.round(suggestion.confidence_score * 100)}%
              </span>
            </div>
          </div>

          {/* Draft Reply proposal */}
          <div
            style={{
              background: '#0f172a',
              borderRadius: '8px',
              padding: '15px',
              border: '1px solid #25304d',
              position: 'relative',
            }}
          >
            <span
              style={{
                fontSize: '10px',
                color: '#22c55e',
                fontWeight: 700,
                textTransform: 'uppercase',
                display: 'block',
                marginBottom: '8px',
              }}
            >
              Suggested Draft Reply
            </span>

            <p
              style={{
                fontSize: '13px',
                color: '#cbd5e1',
                lineHeight: '1.5',
                whiteSpace: 'pre-wrap',
                margin: '0 0 16px 0',
              }}
            >
              {suggestion.suggested_reply}
            </p>

            <div style={{ display: 'flex', gap: '8px' }}>
              <button
                onClick={() => onApply(suggestion.suggested_reply)}
                style={{
                  flex: 1,
                  background: '#22c55e',
                  color: 'black',
                  border: 'none',
                  borderRadius: '6px',
                  padding: '8px 12px',
                  fontSize: '13px',
                  fontWeight: 700,
                  cursor: 'pointer',
                  transition: '0.2s',
                }}
              >
                Apply to Reply Box
              </button>

              <button
                onClick={handleCopy}
                style={{
                  background: 'transparent',
                  border: '1px solid #25304d',
                  borderRadius: '6px',
                  padding: '8px 12px',
                  cursor: 'pointer',
                  color: '#cbd5e1',
                  transition: '0.2s',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                {copied ? <Check size={14} color="#22c55e" /> : <Copy size={14} />}
              </button>
            </div>
          </div>

          {/* Classification reasoning */}
          {suggestion.classification_reason && (
            <div
              style={{
                background: '#0f172a',
                borderRadius: '8px',
                padding: '12px 14px',
                border: '1px solid #25304d',
                display: 'flex',
                gap: '8px',
                alignItems: 'flex-start',
              }}
            >
              <Info size={14} color="#38bdf8" style={{ marginTop: '2px', flexShrink: 0 }} />
              <div>
                <span
                  style={{
                    fontSize: '10px',
                    color: '#64748b',
                    fontWeight: 700,
                    textTransform: 'uppercase',
                    display: 'block',
                    marginBottom: '2px',
                  }}
                >
                  AI Classification Logs
                </span>
                <p style={{ fontSize: '12px', color: '#94a3b8', margin: 0, lineHeight: '1.4' }}>
                  {suggestion.classification_reason}
                </p>
              </div>
            </div>
          )}
        </div>
      ) : (
        <div style={{ textAlign: 'center', padding: '40px 10px', color: '#64748b' }}>
          <Sparkles size={24} style={{ opacity: 0.3, marginBottom: '8px' }} />
          <p style={{ fontSize: '13px', margin: 0 }}>No suggestions available for this ticket.</p>
        </div>
      )}
    </div>
  );
}
