import React, { useEffect, useRef, useState } from 'react';
import { FileText, MessageSquare, RotateCcw, Send, Upload, X } from 'lucide-react';
import { useBandData } from '../context/BandDataContext';

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
}

const STARTER_ENQUIRIES = [
  'What are your booking rates for a club show?',
  'What does your stage & sound rider require?',
  'How long does merch shipping take?',
];

export function EnquiryChatbot() {
  const { knowledgeDoc } = useBandData();
  const [open, setOpen] = useState(false);
  const [showDocPanel, setShowDocPanel] = useState(false);

  const [customDocTitle, setCustomDocTitle] = useState<string | null>(null);
  const [customDocText, setCustomDocText] = useState<string | null>(null);

  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const scrollEndRef = useRef<HTMLDivElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const activeTitle = customDocTitle ?? knowledgeDoc.title;
  const activeText = customDocText ?? knowledgeDoc.content;

  useEffect(() => {
    scrollEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading, open]);

  const sendEnquiry = async (questionText: string) => {
    const trimmed = questionText.trim();
    if (!trimmed || loading) return;

    setError(null);
    const userMessage: ChatMessage = {
      id: `usr-${Date.now()}`,
      role: 'user',
      content: trimmed,
    };

    const nextHistory = messages.map((m) => ({ role: m.role, content: m.content }));
    setMessages((prev) => [...prev, userMessage]);
    setInput('');
    setLoading(true);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: trimmed,
          documentTitle: activeTitle,
          documentText: activeText,
          history: nextHistory,
        }),
      });

      const data = (await response.json()) as { reply?: string; error?: string };
      if (!response.ok || !data.reply) {
        throw new Error(data.error || 'Unable to get a response right now.');
      }

      const assistantMessage: ChatMessage = {
        id: `ast-${Date.now()}`,
        role: 'assistant',
        content: data.reply,
      };
      setMessages((prev) => [...prev, assistantMessage]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to send enquiry.');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void sendEnquiry(input);
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 100 * 1024) {
      setError('Please choose a short text or markdown document under 100 KB.');
      return;
    }
    try {
      const text = await file.text();
      if (!text.trim()) {
        setError('The selected document is empty.');
        return;
      }
      setCustomDocTitle(file.name.slice(0, 120));
      setCustomDocText(text.slice(0, 20000));
      setMessages([]);
      setError(null);
    } catch {
      setError('Could not read the selected file.');
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  return (
    <>
      {/* Floating Launcher */}
      {!open && (
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Open band enquiry assistant"
          className="fixed bottom-5 right-5 z-40 inline-flex items-center gap-2.5 px-4 py-2.5 text-xs font-semibold bg-[#121216] border border-zinc-700 text-[#F4F4F5] hover:border-[#E11D48] hover:text-white shadow-lg transition-colors cursor-pointer"
        >
          <MessageSquare className="w-4 h-4 text-[#E11D48]" aria-hidden="true" />
          <span>Enquiry Assistant</span>
        </button>
      )}

      {/* Chat Drawer Panel */}
      {open && (
        <div
          className="fixed bottom-4 right-4 z-50 w-[calc(100vw-2rem)] max-w-md h-[540px] max-h-[82vh] bg-[#111115] border border-zinc-800 shadow-2xl flex flex-col justify-between"
          role="dialog"
          aria-modal="false"
          aria-label="Enquiry assistant"
        >
          {/* Header */}
          <div className="px-4 py-3.5 border-b border-zinc-800 flex items-center justify-between gap-3 bg-[#15151A]">
            <div className="min-w-0">
              <p className="text-sm font-semibold text-white truncate">Enquiry Assistant</p>
              <p className="text-[11px] text-zinc-400 truncate">Reading: {activeTitle}</p>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => setShowDocPanel((prev) => !prev)}
                className={`inline-flex items-center gap-1 px-2.5 py-1.5 text-xs border transition-colors cursor-pointer ${
                  showDocPanel
                    ? 'border-[#E11D48] bg-[#1D1217] text-white'
                    : 'border-zinc-700 text-zinc-300 hover:text-white'
                }`}
              >
                <FileText className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Document</span>
              </button>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close enquiry assistant"
                className="p-1.5 text-zinc-400 hover:text-white border border-zinc-800 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Collapsible Short Document Viewer / Uploader */}
          {showDocPanel ? (
            <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-[#0E0E12]">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-medium text-zinc-300">
                  Short Reference Document
                </span>
                <div className="flex items-center gap-2">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".txt,.md,.csv"
                    onChange={handleFileUpload}
                    className="hidden"
                    id="chatbot-doc-upload"
                  />
                  <label
                    htmlFor="chatbot-doc-upload"
                    className="inline-flex items-center gap-1 px-2.5 py-1 text-xs border border-zinc-700 text-zinc-200 hover:text-white cursor-pointer"
                  >
                    <Upload className="w-3 h-3" aria-hidden="true" />
                    <span>Load .txt / .md</span>
                  </label>
                  {customDocText !== null && (
                    <button
                      type="button"
                      onClick={() => {
                        setCustomDocTitle(null);
                        setCustomDocText(null);
                      }}
                      className="inline-flex items-center gap-1 px-2.5 py-1 text-xs border border-zinc-700 text-zinc-300 hover:text-white cursor-pointer"
                    >
                      <RotateCcw className="w-3 h-3" aria-hidden="true" />
                      <span>Reset</span>
                    </button>
                  )}
                </div>
              </div>

              <textarea
                rows={11}
                maxLength={20000}
                value={activeText}
                onChange={(e) => {
                  setCustomDocTitle(customDocTitle || 'Custom Reference Document');
                  setCustomDocText(e.target.value);
                }}
                aria-label="Reference document text"
                className="w-full p-3 text-xs font-mono leading-relaxed bg-[#16161B] border border-zinc-800 text-zinc-200 focus:outline-none focus:border-[#E11D48]"
              />
              <button
                type="button"
                onClick={() => setShowDocPanel(false)}
                className="w-full py-2 text-xs font-semibold bg-[#E11D48] text-white hover:bg-[#BE123C] cursor-pointer"
              >
                Back to Chat
              </button>
            </div>
          ) : (
            /* Chat Messages */
            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {messages.length === 0 ? (
                <div className="space-y-4 py-2">
                  <p className="text-xs text-zinc-400 leading-relaxed">
                    Ask anything about booking rates, technical rider specs, merch shipping, or load
                    your own short text document to query.
                  </p>
                  <div className="space-y-2">
                    <p className="text-[11px] font-medium uppercase tracking-wider text-zinc-500">
                      Sample Enquiries
                    </p>
                    {STARTER_ENQUIRIES.map((prompt) => (
                      <button
                        key={prompt}
                        type="button"
                        onClick={() => void sendEnquiry(prompt)}
                        className="w-full text-left px-3 py-2 text-xs border border-zinc-800 bg-[#16161B] text-zinc-200 hover:border-[#E11D48] hover:text-white transition-colors cursor-pointer"
                      >
                        {prompt}
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                messages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                  >
                    <div
                      className={`max-w-[85%] px-3.5 py-2.5 text-xs leading-relaxed whitespace-pre-wrap ${
                        msg.role === 'user'
                          ? 'bg-[#E11D48] text-white'
                          : 'bg-[#18181D] border border-zinc-800 text-zinc-200'
                      }`}
                    >
                      {msg.content}
                    </div>
                  </div>
                ))
              )}

              {loading && (
                <div className="flex justify-start">
                  <div className="px-3.5 py-2.5 text-xs bg-[#18181D] border border-zinc-800 text-zinc-400">
                    Reading document and replying...
                  </div>
                </div>
              )}

              {error && (
                <p className="text-xs text-red-400 border border-red-900/60 bg-red-950/20 p-2.5" role="alert">
                  {error}
                </p>
              )}

              <div ref={scrollEndRef} />
            </div>
          )}

          {/* Input Form */}
          {!showDocPanel && (
            <form onSubmit={handleSubmit} className="p-3 border-t border-zinc-800 bg-[#141419] flex items-center gap-2">
              <input
                type="text"
                maxLength={2000}
                placeholder="Ask an enquiry..."
                value={input}
                onChange={(e) => setInput(e.target.value)}
                className="flex-1 px-3 py-2 text-xs bg-[#1A1A20] border border-zinc-800 text-white placeholder:text-zinc-500 focus:outline-none focus:border-[#E11D48]"
              />
              <button
                type="submit"
                disabled={loading || !input.trim()}
                aria-label="Send enquiry"
                className="p-2 bg-[#E11D48] text-white hover:bg-[#BE123C] disabled:opacity-50 transition-colors cursor-pointer shrink-0"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          )}
        </div>
      )}
    </>
  );
}
