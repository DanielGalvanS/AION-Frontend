
import React, { useState, useRef, useEffect } from "react";
import { sendChatMessage } from "../chat/openaiApi";
import "./chat.css"
const FloatingChat = () => {
    const [visible, setVisible] = useState(false);
    const [input, setInput] = useState("");
    const [messages, setMessages] = useState([
        { role: "assistant", content: "Hola 👋 ¿En qué puedo ayudarte?" }
    ]);
    const [loading, setLoading] = useState(false);
    const messagesEndRef = useRef(null);

    useEffect(() => {
        if (messagesEndRef.current) {
            messagesEndRef.current.scrollIntoView({ behavior: "smooth" });
        }
    }, [messages]);

    const handleToggle = () => {
        setVisible(!visible);
    };

    const handleSend = async (e) => {
        e.preventDefault();
        if (!input.trim()) return;

        const userMsg = { role: "user", content: input.trim() };
        setMessages((prev) => [...prev, userMsg]);
        setInput("");
        setLoading(true);

        try {
            const assistantReply = await sendChatMessage([...messages, userMsg]);
            const assistantMsg = { role: "assistant", content: assistantReply };
            setMessages((prev) => [...prev, assistantMsg]);
        } catch (err) {
            const errorMsg = { role: "assistant", content: "Lo siento, ocurrió un error." };
            setMessages((prev) => [...prev, errorMsg]);
        } finally {
            setLoading(false);
        }
    };

    if (!visible) {
        return (
            <button className="chat-toggle-button" onClick={handleToggle}>
                Chat
            </button>
        );
    }

    return (
        <div className="floating-chat-container">
            <div className="chat-header">
                <span>Asistente</span>
                <button onClick={handleToggle}>×</button>
            </div>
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
    );
};

export default FloatingChat;
