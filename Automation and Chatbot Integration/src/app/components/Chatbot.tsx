import { useState, useRef, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { X, Send, MessageSquare } from 'lucide-react';
import { CHATBOT_RESPONSES } from '../data/mockData';

interface Message {
  id: string;
  type: 'user' | 'bot';
  content: string;
  timestamp: Date;
}

export default function Chatbot() {
  const { chatbotOpen, setChatbotOpen } = useApp();
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      type: 'bot',
      content: `**Welcome!**

I'm the TryGC Campaign Assistant. I can help you with:

• **18 stages** - View the complete campaign workflow
• **SLAs** - Check service level agreements and deadlines
• **Roles** - Understand team responsibilities
• **QA** - Learn about quality assurance requirements
• **Templates** - Access message templates
• **Closure** - Review closure requirements

Just type what you need, or click a button below.`,
      timestamp: new Date(),
    },
  ]);
  const [input, setInput] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleQuickAction = (query: string) => {
    handleSend(query);
  };

  const handleSend = (text?: string) => {
    const message = text || input.trim();
    if (!message) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      type: 'user',
      content: message,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput('');

    setTimeout(() => {
      const botResponse = generateResponse(message.toLowerCase());
      const botMessage: Message = {
        id: (Date.now() + 1).toString(),
        type: 'bot',
        content: botResponse,
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, botMessage]);
    }, 300);
  };

  const generateResponse = (query: string): string => {
    if (query.includes('stage') || query.includes('workflow') || query === '18 stages') {
      return CHATBOT_RESPONSES.stages;
    }
    if (query.includes('sla') || query.includes('deadline') || query.includes('timeline')) {
      return CHATBOT_RESPONSES.slas;
    }
    if (query.includes('role') || query.includes('owner') || query.includes('responsibility')) {
      return CHATBOT_RESPONSES.roles;
    }
    if (query.includes('qa') || query.includes('quality')) {
      return CHATBOT_RESPONSES.qa;
    }
    if (query.includes('template') || query.includes('message')) {
      return CHATBOT_RESPONSES.templates;
    }
    if (query.includes('closure') || query.includes('close') || query.includes('complete')) {
      return CHATBOT_RESPONSES.closure;
    }

    return `I can help you with:

• **18 stages** - Complete workflow stages
• **SLAs** - Service level agreements
• **Roles** - Team responsibilities
• **QA** - Quality requirements
• **Templates** - Message templates
• **Closure** - Closure requirements

What would you like to know?`;
  };

  if (!chatbotOpen) {
    return (
      <button
        onClick={() => setChatbotOpen(true)}
        className="fixed bottom-6 right-6 bg-blue-600 text-white p-4 rounded-full shadow-lg hover:bg-blue-700 transition-colors"
      >
        <MessageSquare className="w-6 h-6" />
      </button>
    );
  }

  return (
    <div className="fixed bottom-6 right-6 w-96 h-[600px] bg-white rounded-lg shadow-2xl flex flex-col border border-zinc-200">
      <div className="bg-blue-600 text-white p-4 rounded-t-lg flex items-center justify-between">
        <div>
          <h3 className="font-semibold">Campaign Assistant</h3>
          <p className="text-xs text-blue-100">Ask about workflow, SLAs, roles</p>
        </div>
        <button
          onClick={() => setChatbotOpen(false)}
          className="hover:bg-blue-700 p-1 rounded"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-zinc-50">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex ${msg.type === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div
              className={`max-w-[80%] p-3 rounded-lg ${
                msg.type === 'user'
                  ? 'bg-blue-600 text-white'
                  : 'bg-white border border-zinc-200'
              }`}
            >
              <div className="text-sm whitespace-pre-wrap">{msg.content}</div>
              <div
                className={`text-xs mt-1 ${
                  msg.type === 'user' ? 'text-blue-100' : 'text-zinc-400'
                }`}
              >
                {msg.timestamp.toLocaleTimeString([], {
                  hour: '2-digit',
                  minute: '2-digit',
                })}
              </div>
            </div>
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>

      <div className="p-3 border-t border-zinc-200 bg-white">
        <div className="flex flex-wrap gap-2 mb-3">
          {['18 stages', 'SLAs', 'Roles', 'QA', 'Templates', 'Closure'].map((action) => (
            <button
              key={action}
              onClick={() => handleQuickAction(action)}
              className="text-xs px-3 py-1.5 bg-zinc-100 hover:bg-zinc-200 rounded-full transition-colors"
            >
              {action}
            </button>
          ))}
        </div>
        <div className="flex gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleSend()}
            placeholder="Ask a question..."
            className="flex-1 px-4 py-2 border border-zinc-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <button
            onClick={() => handleSend()}
            className="bg-blue-600 text-white p-2 rounded-lg hover:bg-blue-700 transition-colors"
          >
            <Send className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
}
