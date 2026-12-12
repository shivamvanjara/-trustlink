import React, { useState, useEffect, useRef } from 'react';
import { X, Send, MessageSquare, ShieldCheck } from 'lucide-react';

const ChatModal = ({ isOpen, onClose, user, recipientName, socket, roomName }) => {
  const [messages, setMessages] = useState([
    {
      sender: 'System',
      text: 'Application messaging room opened. Messages are scoped to this engagement.',
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    },
  ]);
  const [inputText, setInputText] = useState('');
  const endRef = useRef(null);

  useEffect(() => {
    if (!socket || !isOpen) return;

    socket.emit('join_room', roomName);

    const handleReceiveMsg = (data) => {
      setMessages((prev) => [...prev, data]);
    };

    socket.on('receive_message', handleReceiveMsg);

    return () => {
      socket.off('receive_message', handleReceiveMsg);
    };
  }, [socket, isOpen, roomName]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  useEffect(() => {
    if (isOpen && endRef.current) {
      endRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isOpen]);

  if (!isOpen) return null;

  const myIdentity = user?.profile?.fullName || user?.profile?.companyName || user?.email || 'User';

  const handleSend = (e) => {
    e.preventDefault();
    if (!inputText.trim()) return;

    const msgData = {
      room: roomName,
      sender: myIdentity,
      text: inputText.trim(),
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    if (socket) {
      socket.emit('send_message', msgData);
    }
    setMessages((prev) => [...prev, msgData]);
    setInputText('');
  };

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="chat-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal-panel" style={{ maxWidth: '520px', height: '560px', maxHeight: '85vh' }}>
        <div
          style={{
            padding: '16px 20px',
            background: 'var(--bg-surface-alt)',
            borderBottom: '1px solid var(--border-subtle)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div
              className="brand-mark"
              style={{ background: 'var(--accent-primary-soft)', color: 'var(--accent-primary)' }}
            >
              <MessageSquare size={18} />
            </div>
            <div>
              <h3 id="chat-modal-title" style={{ margin: 0, fontSize: '1.02rem', fontWeight: 700 }}>
                {recipientName}
              </h3>
              <span
                style={{
                  fontSize: '0.78rem',
                  color: 'var(--accent-primary)',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '4px',
                  fontWeight: 600,
                }}
              >
                <ShieldCheck size={13} /> Direct Application Channel
              </span>
            </div>
          </div>

          <button
            type="button"
            aria-label="Close messages"
            onClick={onClose}
            style={{ background: 'transparent', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer', padding: '4px' }}
          >
            <X size={20} />
          </button>
        </div>

        <div
          style={{
            flex: 1,
            padding: '18px',
            overflowY: 'auto',
            display: 'flex',
            flexDirection: 'column',
            gap: '10px',
            background: 'var(--bg-canvas)',
          }}
        >
          {messages.map((m, idx) => {
            const isMe = m.sender === myIdentity;
            const isSystem = m.sender === 'System';

            if (isSystem) {
              return (
                <div
                  key={idx}
                  style={{
                    textAlign: 'center',
                    margin: '4px 0',
                    fontSize: '0.78rem',
                    color: 'var(--text-secondary)',
                    background: 'var(--bg-surface)',
                    border: '1px solid var(--border-subtle)',
                    padding: '8px 12px',
                    borderRadius: 'var(--radius-md)',
                  }}
                >
                  {m.text}
                </div>
              );
            }

            return (
              <div key={idx} style={{ display: 'flex', justifyContent: isMe ? 'flex-end' : 'flex-start' }}>
                <div
                  style={{
                    maxWidth: '78%',
                    background: isMe ? 'var(--accent-primary)' : 'var(--bg-surface)',
                    border: isMe ? '1px solid var(--accent-primary)' : '1px solid var(--border-subtle)',
                    color: isMe ? '#FFFFFF' : 'var(--text-primary)',
                    padding: '10px 14px',
                    borderRadius: 'var(--radius-md)',
                    fontSize: '0.9rem',
                  }}
                >
                  <div style={{ fontSize: '0.72rem', opacity: 0.8, marginBottom: '3px', fontWeight: 700 }}>
                    {m.sender}
                  </div>
                  <div>{m.text}</div>
                  <div className="mono-num" style={{ fontSize: '0.68rem', opacity: 0.7, textAlign: 'right', marginTop: '4px' }}>
                    {m.time}
                  </div>
                </div>
              </div>
            );
          })}
          <div ref={endRef} />
        </div>

        <form
          onSubmit={handleSend}
          style={{
            padding: '14px 16px',
            background: 'var(--bg-surface)',
            borderTop: '1px solid var(--border-subtle)',
            display: 'flex',
            gap: '10px',
          }}
        >
          <input
            type="text"
            aria-label="Message text"
            className="form-input"
            placeholder="Write a message..."
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
          />
          <button type="submit" className="btn-primary" aria-label="Send message">
            <Send size={16} />
          </button>
        </form>
      </div>
    </div>
  );
};

export default ChatModal;
