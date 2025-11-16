import React, { useState, useRef, useEffect } from "react";
import { sendChatMessage } from "../chat/openaiApi";
import "./chat.css";

const FloatingChat = () => {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState([
    { role: "assistant", content: "Hola 👋 ¿En qué puedo ayudarte?" }
  ]);
  const [loading, setLoading] = useState(false);

  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    if (!open) return;
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, open]);

  useEffect(() => {
    if (open) {
      const t = setTimeout(() => inputRef.current?.focus(), 180);
      return () => clearTimeout(t);
    }
  }, [open]);

  const handleToggle = () => setOpen(v => !v);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!input.trim()) return;

    const userMsg = { role: "user", content: input.trim() };
    setMessages(prev => [...prev, userMsg]);
    setInput("");
    setLoading(true);

    try {
      const assistantReply = await sendChatMessage([...messages, userMsg]);
      const assistantMsg = { role: "assistant", content: assistantReply };
      setMessages(prev => [...prev, assistantMsg]);
    } catch {
      const errorMsg = { role: "assistant", content: "Lo siento, ocurrió un error." };
      setMessages(prev => [...prev, errorMsg]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className={`chat-widget ${open ? "open" : "closed"}`}
      aria-label="Chat widget"
      aria-expanded={open}
    >
      <button
        type="button"
        className="chat-header"
        onClick={handleToggle}
        aria-controls="chat-body"
        aria-expanded={open}
      >
        <span className="chat-title">Asistente</span>
        <span className={`chevron ${open ? "up" : "down"}`} aria-hidden="true">⌃</span>
      </button>

      <div id="chat-body" className="chat-body" aria-hidden={!open}>
        <div className="chat-messages">
          {messages.map((msg, idx) => (
            <div
              key={idx}
              className={`message-bubble ${msg.role === "user" ? "sent" : "received"}`}
            >
              <span>{msg.content}</span>
            </div>
          ))}
          <div ref={messagesEndRef} />
        </div>

        <form className="chat-input-form" onSubmit={handleSend}>
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Escribe tu mensaje..."
            disabled={loading}
          />
          <button type="submit" disabled={loading || !input.trim()}>
            {loading ? "..." : "Enviar"}
          </button>
        </form>
      </div>
    </div>
  );
};

export default FloatingChat;