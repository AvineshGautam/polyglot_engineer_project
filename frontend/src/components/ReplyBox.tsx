import React from 'react';
import { Send } from 'lucide-react';

type Props = {
  value: string;
  onChange: (text: string) => void;
  onSubmit: (e: React.FormEvent) => void;
  disabled: boolean;
};

export default function ReplyBox({ value, onChange, onSubmit, disabled }: Props) {
  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      // Trigger submission directly
      const form = e.currentTarget.form;
      if (form) {
        form.requestSubmit();
      }
    }
  };

  return (
    <form
      onSubmit={onSubmit}
      style={{
        padding: '16px 20px',
        borderTop: '1px solid #232d45',
        backgroundColor: '#121824',
        display: 'flex',
        gap: '12px',
        alignItems: 'center',
      }}
    >
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={handleKeyDown}
        disabled={disabled}
        placeholder="Type a response to the customer... (Press Enter to Send)"
        rows={2}
        style={{
          flex: 1,
          backgroundColor: '#0a0e17',
          border: '1px solid #232d45',
          borderRadius: '8px',
          color: '#f1f5f9',
          padding: '10px 14px',
          fontSize: '13px',
          outline: 'none',
          resize: 'none',
          fontFamily: 'inherit',
          transition: 'all 0.15s ease',
        }}
      />
      <button
        type="submit"
        disabled={disabled || !value.trim()}
        style={{
          backgroundColor: value.trim() ? '#00ff88' : '#232d45',
          border: 'none',
          width: '40px',
          height: '40px',
          borderRadius: '8px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          cursor: value.trim() && !disabled ? 'pointer' : 'not-allowed',
          color: '#0a0e17',
          transition: 'all 0.15s ease',
        }}
      >
        <Send size={16} />
      </button>
    </form>
  );
}
