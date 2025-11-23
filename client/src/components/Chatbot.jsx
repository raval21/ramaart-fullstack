import React, { useState } from 'react';
import { MessageCircle, X, Send, Loader2 } from 'lucide-react';
import { GoogleGenerativeAI } from "@google/generative-ai";

// Initialize Gemini
// Ensure you have VITE_GEMINI_API_KEY in your client/.env file
const genAI = new GoogleGenerativeAI(import.meta.env.VITE_GEMINI_API_KEY || "YOUR_API_KEY_HERE");

export default function Chatbot() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    { text: "Namaste! I am the RamaArt AI Assistant. Ask me about our fashion, decor, or order policies!", sender: "bot" }
  ]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleSend = async () => {
    if (!input.trim()) return;

    // 1. Add User Message
    const userMsg = { text: input, sender: "user" };
    setMessages(prev => [...prev, userMsg]);
    setInput("");
    setIsLoading(true);

    try {
      // 2. Define the AI Persona (Context)
      const systemPrompt = `
        You are a helpful and polite customer support assistant for "RamaArt", an Indian e-commerce store.
        We sell Traditional Women's Wear (Sarees, Kurtis), Men's Wear, and Handcrafted Art (Ganesh Idols, Paintings).
        
        Key Information:
        - Return Policy: 7 days for damaged items.
        - Shipping: 3-5 business days across India.
        - Custom Orders: Available via the 'Client Work' section.
        - Contact: support@ramaart.com.
        
        Answer the following customer question concisely and politely:
        "${userMsg.text}"
      `;

      // 3. Call Gemini API
      const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
      const result = await model.generateContent(systemPrompt);
      const response = await result.response;
      const botText = response.text();

      // 4. Add Bot Message
      setMessages(prev => [...prev, { text: botText, sender: "bot" }]);

    } catch (error) {
      console.error("Gemini Error:", error);
      setMessages(prev => [...prev, { text: "I'm having trouble connecting to the server right now. Please try again later.", sender: "bot" }]);
    }

    setIsLoading(false);
  };

  return (
    <div className="fixed bottom-6 right-6 z-50">
      {/* Toggle Button */}
      {!isOpen && (
        <button onClick={() => setIsOpen(true)} className="bg-indigo-600 text-white p-4 rounded-full shadow-lg hover:bg-indigo-700 transition-transform hover:scale-110">
          <MessageCircle size={28} />
        </button>
      )}

      {/* Chat Window */}
      {isOpen && (
        <div className="bg-white w-80 h-96 rounded-2xl shadow-2xl flex flex-col border border-gray-200 overflow-hidden animate-fade-in-up">
          {/* Header */}
          <div className="bg-indigo-600 p-4 text-white flex justify-between items-center">
            <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                <span className="font-bold">RamaArt Assistant</span>
            </div>
            <button onClick={() => setIsOpen(false)} className="hover:bg-indigo-700 p-1 rounded"><X size={20}/></button>
          </div>

          {/* Messages Area */}
          <div className="flex-1 p-4 overflow-y-auto bg-gray-50 space-y-3">
            {messages.map((msg, i) => (
                <div key={i} className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                    <div className={`max-w-[85%] p-3 rounded-xl text-sm shadow-sm ${
                        msg.sender === 'user' 
                        ? 'bg-indigo-600 text-white rounded-tr-none' 
                        : 'bg-white border border-gray-200 text-gray-800 rounded-tl-none'
                    }`}>
                        {msg.text}
                    </div>
                </div>
            ))}
            {/* Loading Indicator */}
            {isLoading && (
                <div className="flex justify-start">
                    <div className="bg-white border border-gray-200 p-3 rounded-xl rounded-tl-none shadow-sm flex gap-2 items-center text-gray-500 text-xs">
                        <Loader2 size={14} className="animate-spin"/> Typing...
                    </div>
                </div>
            )}
          </div>

          {/* Input Area */}
          <div className="p-3 border-t flex gap-2 bg-white">
            <input 
                className="flex-1 border rounded-full px-4 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                placeholder="Ask me anything..."
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleSend()}
                disabled={isLoading}
            />
            <button 
                onClick={handleSend} 
                disabled={isLoading}
                className="bg-indigo-600 text-white p-2 rounded-full hover:bg-indigo-700 transition-colors disabled:opacity-50"
            >
                <Send size={18} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}