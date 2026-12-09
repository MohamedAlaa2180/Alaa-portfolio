import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Bot, Mic, MicOff, Send, X } from 'lucide-react';
import { personalInfo } from '../data';
import { useLang } from '../i18n';
import { btnSoundProps, playCloseCard, playOpenCard } from '../uiSounds';
import WhatsappIcon from './ui/WhatsappIcon';

const CHAT_API_URL = (
  import.meta.env.VITE_CHAT_API_URL || 'https://portfolio-assistant-4024.onrender.com'
).replace(/\/$/, '');

const SUGGESTIONS = {
  en: ['What is Kortifo?', 'Which projects are on Meta Quest?', 'What is his current role?'],
  ar: ['ما هي لعبة كورتيفو؟', 'ما المشاريع المتاحة على Meta Quest؟', 'ما هو دوره الحالي؟'],
};

const SpeechRecognition =
  typeof window !== 'undefined' ? window.SpeechRecognition || window.webkitSpeechRecognition : null;

const ChatWidget = () => {
  const { t, lang } = useLang();
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState([]);
  const [sending, setSending] = useState(false);
  const [slow, setSlow] = useState(false);
  const [error, setError] = useState('');
  const [listening, setListening] = useState(false);
  const bottomRef = useRef(null);
  const inputRef = useRef(null);
  const recognitionRef = useRef(null);

  useEffect(() => {
    if (open) inputRef.current?.focus();
  }, [open]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, sending, error]);

  useEffect(() => {
    if (!sending) {
      setSlow(false);
      return undefined;
    }
    const timer = setTimeout(() => setSlow(true), 4000);
    return () => clearTimeout(timer);
  }, [sending]);

  useEffect(() => () => recognitionRef.current?.abort(), []);

  const toggle = () => {
    if (open) playCloseCard();
    else playOpenCard();
    setOpen((value) => !value);
  };

  const ask = async (text) => {
    const message = text.trim();
    if (!message || sending) return;

    const history = messages.map(({ role, content }) => ({ role, content }));
    setMessages((current) => [...current, { role: 'user', content: message }]);
    setInput('');
    setError('');
    setSending(true);

    try {
      const response = await fetch(`${CHAT_API_URL}/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message, history }),
      });
      const data = await response.json().catch(() => null);
      if (!response.ok) {
        const detail = data?.detail;
        throw new Error(typeof detail === 'string' ? detail : t('chatError'));
      }
      setMessages((current) => [
        ...current,
        { role: 'assistant', content: data?.answer || 'I could not find an answer.' },
      ]);
    } catch (err) {
      setError(err.message || t('chatError'));
    } finally {
      setSending(false);
    }
  };

  const toggleVoice = () => {
    if (!SpeechRecognition) return;
    if (listening) {
      recognitionRef.current?.stop();
      return;
    }
    const recognition = new SpeechRecognition();
    recognition.lang = lang === 'ar' ? 'ar-EG' : 'en-US';
    recognition.interimResults = true;
    recognition.maxAlternatives = 1;
    let finalText = '';
    recognition.onresult = (event) => {
      const transcript = Array.from(event.results)
        .map((r) => r[0].transcript)
        .join('');
      setInput(transcript);
      if (event.results[event.results.length - 1].isFinal) finalText = transcript;
    };
    recognition.onend = () => {
      setListening(false);
      if (finalText) ask(finalText);
    };
    recognition.onerror = () => setListening(false);
    recognitionRef.current = recognition;
    setListening(true);
    recognition.start();
  };

  return (
    <div className="fixed bottom-5 end-5 z-[70] flex flex-col items-end gap-3">
      <AnimatePresence>
        {open && (
          <motion.section
            initial={{ opacity: 0, y: 20, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.96 }}
            transition={{ type: 'spring', stiffness: 300, damping: 26 }}
            className="flex w-[min(100vw-2.5rem,24rem)] flex-col overflow-hidden rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-dark-light shadow-2xl"
            style={{ height: 'min(34rem, calc(100vh - 7rem))' }}
            aria-label={t('chatTitle')}
          >
            <header className="flex items-center gap-3 bg-gradient-to-r from-primary to-secondary px-4 py-3 text-slate-950">
              <span className="relative flex h-10 w-10 items-center justify-center rounded-full bg-slate-950/15">
                <Bot size={20} />
                <span className="absolute bottom-0 end-0 h-2.5 w-2.5 rounded-full border-2 border-white bg-emerald-500" />
              </span>
              <div className="min-w-0 flex-1">
                <h2 className="text-sm font-bold">{t('chatTitle')}</h2>
                <p className="text-xs opacity-75">{t('chatSubtitle')}</p>
              </div>
              <a
                href={`https://wa.me/${personalInfo.whatsapp}`}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-lg p-1.5 hover:bg-slate-950/10"
                aria-label={t('chatWhatsapp')}
                title={t('chatWhatsapp')}
              >
                <WhatsappIcon size={18} />
              </a>
              <button type="button" onClick={toggle} className="rounded-lg p-1.5 hover:bg-slate-950/10" aria-label={t('chatClose')}>
                <X size={18} />
              </button>
            </header>

            <div className="flex-1 space-y-3 overflow-y-auto px-4 py-4">
              {messages.length === 0 && (
                <div className="space-y-3">
                  <p className="text-sm text-slate-600 dark:text-slate-300">{t('chatIntro')}</p>
                  <div className="flex flex-col gap-2">
                    {SUGGESTIONS[lang].map((suggestion) => (
                      <button
                        key={suggestion}
                        type="button"
                        onClick={() => ask(suggestion)}
                        className="rounded-xl border border-slate-200 dark:border-white/10 px-3 py-2 text-start text-sm text-slate-700 dark:text-slate-200 transition-colors hover:border-primary hover:text-primary"
                        {...btnSoundProps()}
                      >
                        {suggestion}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {messages.map((message, index) => (
                <div
                  key={`${message.role}-${index}`}
                  dir="auto"
                  className={`max-w-[85%] whitespace-pre-wrap rounded-2xl px-3 py-2 text-sm ${
                    message.role === 'user'
                      ? 'ms-auto bg-primary text-slate-950'
                      : 'bg-slate-100 text-slate-800 dark:bg-dark-card dark:text-slate-100'
                  }`}
                >
                  {message.content}
                </div>
              ))}

              {sending && <p className="text-sm text-slate-500 dark:text-slate-400">{slow ? t('chatWaking') : t('chatThinking')}</p>}
              {error && <p className="text-sm text-red-500">{error}</p>}
              <div ref={bottomRef} />
            </div>

            <form
              className="flex gap-2 border-t border-slate-200 dark:border-white/10 p-3"
              onSubmit={(event) => {
                event.preventDefault();
                ask(input);
              }}
            >
              {SpeechRecognition && (
                <button
                  type="button"
                  onClick={toggleVoice}
                  disabled={sending}
                  className={`rounded-xl p-2 transition-colors disabled:opacity-50 ${
                    listening ? 'bg-red-500 text-white animate-pulse' : 'bg-slate-100 dark:bg-white/5 text-slate-600 dark:text-slate-300 hover:text-primary'
                  }`}
                  aria-label={listening ? t('chatListening') : t('chatVoice')}
                  aria-pressed={listening}
                  {...btnSoundProps()}
                >
                  {listening ? <MicOff size={18} /> : <Mic size={18} />}
                </button>
              )}
              <input
                ref={inputRef}
                value={input}
                onChange={(event) => setInput(event.target.value)}
                placeholder={listening ? t('chatListening') : t('chatPlaceholder')}
                disabled={sending}
                dir="auto"
                className="min-w-0 flex-1 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-dark px-3 py-2 text-sm outline-none focus:border-primary"
                aria-label={t('chatPlaceholder')}
              />
              <button
                type="submit"
                disabled={sending || !input.trim()}
                className="rounded-xl bg-primary p-2 text-slate-950 transition-colors hover:bg-primary/90 disabled:opacity-50"
                aria-label={t('chatSend')}
                {...btnSoundProps()}
              >
                <Send size={18} className="rtl:-scale-x-100" />
              </button>
            </form>
          </motion.section>
        )}
      </AnimatePresence>

      <motion.button
        type="button"
        onClick={toggle}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        className="flex items-center gap-2 rounded-full bg-gradient-to-r from-primary to-secondary py-2 pe-5 ps-2 text-sm font-semibold text-slate-950 shadow-xl shadow-primary/30"
        aria-expanded={open}
        aria-label={open ? t('chatClose') : t('chatTitle')}
        {...btnSoundProps()}
      >
        <span className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-950/15">
          {open ? <X size={18} /> : <Bot size={20} />}
        </span>
        {open ? t('chatClose') : t('chatOpen')}
      </motion.button>
    </div>
  );
};

export default ChatWidget;
