// ============================================================
// 💬 Shabana Styles AI Chatbot Component
// client/src/components/ChatBot.js
//
// A floating chat widget that connects to our backend AI server.
// The Gemini API key is NOT used here — it stays in the backend!
// ============================================================

import { useEffect, useRef, useState } from "react";
import "./ChatBot.css";

// ── Backend URL ───────────────────────────────────────────────
// This points to your local Express chatbot server.
// Change this if you deploy the backend to a cloud server.
const BACKEND_URL = "http://127.0.0.1:5001";

// ── ChatBot Component ─────────────────────────────────────────
/**
 * Props:
 * - products (Array): The product list from the store.
 *   This is sent to the backend so the AI knows what to recommend.
 */
function ChatBot({ products }) {
    // ── State ───────────────────────────────────────────────────

    // Whether the chat window is open or closed
    const [isOpen, setIsOpen] = useState(false);

    // The text the user is currently typing
    const [userInput, setUserInput] = useState("");

    // All messages in the conversation
    // Each message: { role: "user" | "ai", text: string }
    const [messages, setMessages] = useState([
        {
            role: "ai",
            text: "Hi! 👋 I'm Shabana Styles AI. Ask me to suggest outfits, find a saree for a wedding, or anything fashion! 💜✨",
        },
    ]);

    // True while waiting for the AI response
    const [loading, setLoading] = useState(false);

    // Ref to auto-scroll to the latest message
    const messagesEndRef = useRef(null);

    // ── Auto-scroll to bottom when new messages arrive ──────────
    useEffect(() => {
        if (messagesEndRef.current) {
            messagesEndRef.current.scrollIntoView({ behavior: "smooth" });
        }
    }, [messages, loading]);

    // ── Toggle chat window open/close ───────────────────────────
    const toggleChat = () => {
        setIsOpen((prev) => !prev);
    };

    // ── Send a message ───────────────────────────────────────────
    const sendMessage = async () => {
        const trimmedInput = userInput.trim();

        // Don't send empty messages
        if (!trimmedInput || loading) return;

        // Add the user's message to the conversation
        const newMessages = [...messages, { role: "user", text: trimmedInput }];
        setMessages(newMessages);

        // Clear the input box
        setUserInput("");

        // Show "Typing..." indicator
        setLoading(true);

        try {
            // ── POST request to our secure backend ─────────────────
            // Note: The Gemini API key is NOT sent here.
            // The backend handles all communication with Gemini.
            const response = await fetch(`${BACKEND_URL}/chat`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    userInput: trimmedInput,  // What the user asked
                    // Send only essential product info to keep request size small
                    products: (products || []).map(p => ({
                        name: p.name,
                        price: p.price || p.discountedPrice,
                        description: p.description || ""
                    })),
                }),
            });

            if (!response.ok) {
                const data = await response.json();
                // Server returned an error
                throw new Error(data.error || "Server error");
            }

            const data = await response.json();

            // Add AI reply to conversation
            setMessages([...newMessages, { role: "ai", text: data.reply }]);
        } catch (error) {
            console.error("Chat error:", error.message);

            // Show a friendly error message in the chat
            setMessages([
                ...newMessages,
                {
                    role: "ai",
                    text: `Connection Error: ${error.message} 😔 \n\n1. Double-click START_CHATBOT.bat\n2. Refresh this page! 💜`,
                },
            ]);
        } finally {
            // Always turn off the loading indicator
            setLoading(false);
        }
    };

    // ── Handle Enter key press ───────────────────────────────────
    const handleKeyDown = (e) => {
        if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            sendMessage();
        }
    };

    // ── Render ───────────────────────────────────────────────────
    return (
        <div className="chatbot-wrapper">

            {/* ── Chat Window ─────────────────────────────────────── */}
            {isOpen && (
                <div className="chatbot-window" role="dialog" aria-label="AI Shopping Assistant">

                    {/* Header */}
                    <div className="chatbot-header">
                        <div className="chatbot-header-info">
                            <div className="chatbot-avatar">✨</div>
                            <div>
                                <div className="chatbot-title">Shabana Styles AI</div>
                                <div className="chatbot-subtitle">Your fashion assistant 💜</div>
                            </div>
                        </div>
                        {/* Close button */}
                        <button
                            className="chatbot-close-btn"
                            onClick={toggleChat}
                            aria-label="Close chat"
                        >
                            ✕
                        </button>
                    </div>

                    {/* Messages Area */}
                    <div className="chatbot-messages" role="log" aria-live="polite">
                        {messages.map((msg, index) => (
                            <div
                                key={index}
                                className={`chatbot-message ${msg.role === "user" ? "chatbot-message--user" : "chatbot-message--ai"}`}
                            >
                                {/* Show avatar only for AI messages */}
                                {msg.role === "ai" && (
                                    <div className="chatbot-message-avatar">💜</div>
                                )}
                                <div className="chatbot-message-bubble">
                                    {msg.text}
                                </div>
                            </div>
                        ))}

                        {/* Typing / Loading Indicator */}
                        {loading && (
                            <div className="chatbot-message chatbot-message--ai">
                                <div className="chatbot-message-avatar">💜</div>
                                <div className="chatbot-typing-indicator">
                                    <span></span>
                                    <span></span>
                                    <span></span>
                                </div>
                            </div>
                        )}

                        {/* Invisible element to scroll into view */}
                        <div ref={messagesEndRef} />
                    </div>

                    {/* Input Area */}
                    <div className="chatbot-input-area">
                        <input
                            id="chatbot-input"
                            className="chatbot-input"
                            type="text"
                            placeholder="Ask about sarees, kurtis, dresses..."
                            value={userInput}
                            onChange={(e) => setUserInput(e.target.value)}
                            onKeyDown={handleKeyDown}
                            disabled={loading}
                            aria-label="Type your message"
                            maxLength={300}
                        />
                        <button
                            id="chatbot-send-btn"
                            className="chatbot-send-btn"
                            onClick={sendMessage}
                            disabled={loading || !userInput.trim()}
                            aria-label="Send message"
                        >
                            {loading ? "..." : "➤"}
                        </button>
                    </div>

                </div>
            )}

            {/* ── Floating Chat Bubble Button ──────────────────────── */}
            <button
                id="chatbot-toggle-btn"
                className={`chatbot-toggle-btn ${isOpen ? "chatbot-toggle-btn--open" : ""}`}
                onClick={toggleChat}
                aria-label={isOpen ? "Close AI assistant" : "Open AI shopping assistant"}
                title="Chat with Shabana Styles AI"
            >
                {isOpen ? (
                    <span className="chatbot-toggle-icon">✕</span>
                ) : (
                    <span className="chatbot-toggle-icon">
                        💬
                        {/* Notification dot — shows chat is available */}
                        <span className="chatbot-notification-dot" aria-hidden="true"></span>
                    </span>
                )}
            </button>

        </div>
    );
}

export default ChatBot;
