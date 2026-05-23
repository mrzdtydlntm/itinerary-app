'use client';

import { useState, useRef, useEffect } from 'react';
import styles from './StepTwoChatbot.module.css';

interface StepTwoChatbotProps {
  onComplete: (preferences: string[]) => void;
}

interface Message {
  role: 'assistant' | 'user';
  content: string;
}

export default function StepTwoChatbot({ onComplete }: StepTwoChatbotProps) {
  const [messages, setMessages] = useState<Message[]>([
    {
      role: 'assistant',
      content: 'Hi! Let me know if you have any dietary restrictions (like lactose intolerant or vegetarian) or any specific cravings (like spicy food or noodles).',
    }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim()) return;
    
    const userMsg: Message = { role: 'user', content: input };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: [...messages, userMsg] })
      });
      const data = await res.json();
      
      if (data.reply) {
        setMessages(prev => [...prev, { role: 'assistant', content: data.reply }]);
      }
      
      // If the AI decides we have enough info, it might return preferences
      if (data.extractedPreferences) {
        // We could automatically complete, but let's give the user a button to confirm
        // For now, we'll store them in a state or just wait for user to click "I'm done"
      }
    } catch (err) {
      console.error(err);
      setMessages(prev => [...prev, { role: 'assistant', content: 'Oops, something went wrong. Please try again.' }]);
    } finally {
      setLoading(false);
    }
  };

  const handleDone = () => {
    // In a real scenario, we might want to make a final call to extract all preferences
    // For now, we pass a dummy array or make a final API call if needed.
    onComplete(['processed_preferences_placeholder']);
  };

  return (
    <div className={`${styles.chatContainer} animate-fade-in`}>
      <div className={styles.chatHeader}>
        <h2 className="heading text-primary">Dietary Preferences</h2>
        <p className="text-muted">Chat with our AI to refine your cravings.</p>
      </div>

      <div className={styles.messageBox}>
        {messages.map((msg, idx) => (
          <div key={idx} className={`${styles.messageWrapper} ${msg.role === 'user' ? styles.wrapperUser : styles.wrapperAssistant}`}>
            <div className={`${styles.bubble} ${msg.role === 'user' ? styles.bubbleUser : styles.bubbleAssistant}`}>
              {msg.content}
            </div>
          </div>
        ))}
        {loading && (
          <div className={`${styles.messageWrapper} ${styles.wrapperAssistant}`}>
            <div className={`${styles.bubble} ${styles.bubbleAssistant}`}>
              <div className={styles.typingIndicator}>
                <span></span><span></span><span></span>
              </div>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      <div className={styles.inputArea}>
        <input
          type="text"
          className="input-field"
          placeholder="E.g., No pork, craving spicy..."
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && handleSend()}
        />
        <button onClick={handleSend} disabled={loading || !input.trim()} className="btn btn-secondary">
          Send
        </button>
      </div>

      <div className={styles.actionArea}>
        <button onClick={handleDone} className="btn btn-primary">
          Generate Itinerary
        </button>
      </div>
    </div>
  );
}
