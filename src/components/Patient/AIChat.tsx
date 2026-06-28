import { useEffect, useState, useRef } from 'react';
import { useAuth } from '@/context/AuthContext';
import { supabase, type ChatMessage, type PatientDetails } from '@/lib/supabase';
import {
  Send, Sparkles, User, Bot, Loader2, Trash2, Lightbulb
} from 'lucide-react';
import { toast } from 'sonner';
import { motion, AnimatePresence } from 'framer-motion';

const suggestedPrompts = [
  'What are some tips for better sleep?',
  'How much water should I drink daily?',
  'What foods are good for heart health?',
  'How can I reduce stress?',
];

export function AIChat() {
  const { user } = useAuth();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [chatLoading, setChatLoading] = useState(true);
  const [patientDetails, setPatientDetails] = useState<PatientDetails | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!user) return;
    loadMessages();
    loadPatientDetails();
  }, [user]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  async function loadMessages() {
    const { data } = await supabase
      .from('chat_history')
      .select('*')
      .eq('patient_id', user!.id)
      .order('created_at', { ascending: true });
    setMessages(data || []);
    setChatLoading(false);
  }

  async function loadPatientDetails() {
    const { data } = await supabase.from('patient_details').select('*').eq('id', user!.id).single();
    setPatientDetails(data as PatientDetails | null);
  }

  async function handleSend(prompt?: string) {
    const text = prompt || input;
    if (!text.trim()) return;
    if (!user) return;

    setInput('');
    setLoading(true);

    const userMsg: ChatMessage = {
      id: crypto.randomUUID(),
      patient_id: user.id,
      role: 'user',
      content: text,
      created_at: new Date().toISOString(),
    };
    setMessages(prev => [...prev, userMsg]);

    await supabase.from('chat_history').insert({
      patient_id: user.id,
      role: 'user',
      content: text,
    });

    try {
      const systemPrompt = buildSystemPrompt(patientDetails);
      const chatMessages = [
        { role: 'system', content: systemPrompt },
        ...messages.map(m => ({ role: m.role, content: m.content })),
        { role: 'user', content: text },
      ];

      const response = await fetch('/api/groq-chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          messages: chatMessages,
        }),
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok || data.error) {
        throw new Error(data.error || `AI request failed with status ${response.status}`);
      }

      const aiResponse = data.message || data.choices?.[0]?.message?.content;

      if (!aiResponse) {
        throw new Error('AI response was empty. Check your Groq API key and model settings.');
      }

      const aiMsg: ChatMessage = {
        id: crypto.randomUUID(),
        patient_id: user.id,
        role: 'assistant',
        content: aiResponse,
        created_at: new Date().toISOString(),
      };

      await supabase.from('chat_history').insert({
        patient_id: user.id,
        role: 'assistant',
        content: aiResponse,
      });

      setMessages(prev => [...prev, aiMsg]);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'AI request failed');
    } finally {
      setLoading(false);
    }
  }

  async function clearChat() {
    const { error } = await supabase.from('chat_history').delete().eq('patient_id', user!.id);
    if (error) {
      toast.error('Failed to clear chat');
    } else {
      setMessages([]);
      toast.success('Chat cleared');
    }
  }

  return (
    <div className="h-[calc(100vh-120px)] flex flex-col max-w-4xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl gradient-avatar-purple flex items-center justify-center shadow-lg glow-pink">
            <Sparkles className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-white">SanjeevOne</h1>
            <p className="text-xs text-[#94A3B8]">AI Health Companion</p>
          </div>
        </div>
        <button
          onClick={clearChat}
          className="p-2.5 rounded-xl hover:bg-[#EF4444]/10 text-[#64748B] hover:text-[#F87171] transition-all"
          title="Clear chat"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>

      {/* Messages */}
      <div className="flex-1 glass-card overflow-y-auto p-4 space-y-4">
        {chatLoading ? (
          <div className="flex items-center justify-center h-full">
            <div className="w-8 h-8 border-[3px] border-[#8B5CF6] border-t-transparent rounded-full animate-spin" />
          </div>
        ) : messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-[#94A3B8] py-12">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[#8B5CF6]/20 to-[#A78BFA]/20 flex items-center justify-center mb-4">
              <Sparkles className="w-8 h-8 text-[#A78BFA]" />
            </div>
            <p className="text-sm font-medium mb-1 text-white">Welcome to SanjeevOne</p>
            <p className="text-xs text-[#64748B] mb-6 max-w-xs text-center">
              Your AI health companion. Ask me anything about wellness, nutrition, and general health.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 w-full max-w-md">
              {suggestedPrompts.map((prompt, i) => (
                <button
                  key={i}
                  onClick={() => handleSend(prompt)}
                  className="flex items-center gap-2 p-3 rounded-xl bg-[#1E293B]/60 hover:bg-[#8B5CF6]/10 border border-[#1E293B] hover:border-[#8B5CF6]/30 text-[#94A3B8] text-xs font-medium transition-all text-left"
                >
                  <Lightbulb className="w-3.5 h-3.5 text-[#A78BFA] shrink-0" />
                  {prompt}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <>
            {messages.map((msg) => (
              <motion.div
                key={msg.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className={`flex gap-3 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                {msg.role === 'assistant' && (
                  <div className="w-8 h-8 rounded-xl gradient-avatar-purple flex items-center justify-center shrink-0 mt-1">
                    <Bot className="w-4 h-4 text-white" />
                  </div>
                )}
                <div className={`max-w-[80%] px-4 py-3 text-sm leading-relaxed ${
                  msg.role === 'user'
                    ? 'chat-bubble-user'
                    : 'chat-bubble-ai text-[#E2E8F0]'
                }`}>
                  <p className="whitespace-pre-wrap">{msg.content}</p>
                </div>
                {msg.role === 'user' && (
                  <div className="w-8 h-8 rounded-xl gradient-avatar flex items-center justify-center shrink-0 mt-1">
                    <User className="w-4 h-4 text-white" />
                  </div>
                )}
              </motion.div>
            ))}
            {loading && (
              <div className="flex gap-3">
                <div className="w-8 h-8 rounded-xl gradient-avatar-purple flex items-center justify-center shrink-0">
                  <Bot className="w-4 h-4 text-white" />
                </div>
                <div className="chat-bubble-ai px-4 py-3">
                  <div className="flex gap-1">
                    <div className="w-2 h-2 rounded-full bg-[#A78BFA] animate-bounce" />
                    <div className="w-2 h-2 rounded-full bg-[#A78BFA] animate-bounce" style={{ animationDelay: '0.1s' }} />
                    <div className="w-2 h-2 rounded-full bg-[#A78BFA] animate-bounce" style={{ animationDelay: '0.2s' }} />
                  </div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </>
        )}
      </div>

      {/* Input */}
      <div className="mt-4">
        <div className="flex gap-3">
          <input
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && !e.shiftKey && handleSend()}
            placeholder="Ask SanjeevOne about health, wellness, nutrition..."
            className="flex-1 glass-input px-4 py-3.5 text-sm"
            disabled={loading}
          />
          <button
            onClick={() => handleSend()}
            disabled={loading || !input.trim()}
            className="px-5 py-3 rounded-xl bg-gradient-to-r from-[#8B5CF6] to-[#A78BFA] text-white font-medium shadow-lg shadow-[#8B5CF6]/20 hover:shadow-xl transition-all disabled:opacity-50 flex items-center gap-2"
          >
            <Send className="w-4 h-4" />
          </button>
        </div>
        <p className="text-[10px] text-[#64748B] mt-2 text-center">
          This is general health information and not a substitute for professional medical advice.
        </p>
      </div>
    </div>
  );
}

function buildSystemPrompt(details: PatientDetails | null): string {
  let prompt = `You are SanjeevOne, an AI Health Companion for the MediMind Health Hub. You provide general health information, wellness tips, and educational guidance.

CRITICAL RULES:
- You do NOT prescribe medicines.
- You do NOT diagnose diseases.
- You do NOT replace a doctor's judgment.
- Always be empathetic, clear, and concise.
- Always end with: "This is general health information and not a substitute for professional medical advice."

The user is asking a health-related question. Provide helpful, evidence-based general health guidance. Keep responses under 300 words when possible.`;

  if (details) {
    const contextParts = [];
    if (details.date_of_birth) {
      const age = Math.floor((new Date().getTime() - new Date(details.date_of_birth).getTime()) / (365.25 * 24 * 60 * 60 * 1000));
      contextParts.push(`Age: ${age} years`);
    }
    if (details.gender) contextParts.push(`Gender: ${details.gender}`);
    if (details.blood_group) contextParts.push(`Blood group: ${details.blood_group}`);
    if (details.allergies) contextParts.push(`Allergies: ${details.allergies}`);
    if (details.medical_conditions) contextParts.push(`Medical conditions: ${details.medical_conditions}`);
    if (details.height_cm && details.weight_kg) {
      const bmi = (details.weight_kg / ((details.height_cm / 100) ** 2)).toFixed(1);
      contextParts.push(`BMI: ${bmi}`);
    }

    if (contextParts.length > 0) {
      prompt += `\n\nPatient context (use this to personalize advice, but never make diagnoses or prescriptions):\n${contextParts.join('\n')}`;
    }
  }

  return prompt;
}
