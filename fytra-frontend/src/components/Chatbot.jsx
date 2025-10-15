import React, { useState } from "react";
import "../assets/styles/stressbot.css";

const ChatApp = () => {
  const [messages, setMessages] = useState([
    { role: "assistant", content: "Hi! I'm DeepSeek AI. Ask me anything." }
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);

  const sendMessage = async () => {
    if (!input.trim()) return;

    const newMessages = [...messages, { role: "user", content: input }];
    setMessages(newMessages);
    setInput("");
    setLoading(true);

    try {
     const response = await fetch("http://localhost:5000/api/stressbot/stress", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ messages: newMessages })
});


      const data = await response.json();
      const reply = data?.choices?.[0]?.message?.content || "No response";

      setMessages([...newMessages, { role: "assistant", content: reply }]);
    } catch (error) {
      console.error("Error fetching:", error);
      setMessages([...newMessages, { role: "assistant", content: "⚠️ Error fetching response" }]);
    } finally {
      setLoading(false);
    }
  };




  return (
    <div className="chat-container">
      <div className="chat-header">Let's Ask any question </div>

      <div className="chat-messages">
        {messages.map((msg, i) => (
          <div
            key={i}
            className={`message ${msg.role === "user" ? "user" : "assistant"}`}
          >
            {msg.content}
          </div>
        ))}
        {loading && <div className="thinking">DeepSeek is thinking...</div>}
      </div>

      <div className="chat-input">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && sendMessage()}
          placeholder="Type a message..."
        />
        <button onClick={sendMessage}>Send</button>
      </div>
    </div>
  );
};

export default ChatApp;


