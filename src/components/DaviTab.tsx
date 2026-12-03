import { useEffect, useRef, useState, type FormEvent } from 'react';
import { ArrowRight, Send, Sparkles } from 'lucide-react';
import daviImage from '@/assets/davi-neutra.jpg';
import { supabase } from '@/lib/supabase';
import { labelForLanguage, type Profile } from '@/lib/types';
import { detectTopic, getTopics, type Difficulty, type LanguageName, type TopicId } from '@/lib/daviKnowledge';
import {
  advanceQuiz, answerQuiz, buildDaviGreeting, buildDaviReply, decrementDueCounters, loadChatHistory,
  loadTopicProgress, pickQuizTopic, saveChatMessage, saveQuizResultAndProgress, startQuiz, toChatMessages,
  type ChatMessage, type QuizCard, type TopicProgressRow,
} from '@/lib/daviEngine';

type PendingQuiz = { topicId: TopicId; language: LanguageName } | null;

export default function DaviTab({ profile }: { profile: Profile }) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [chatInput, setChatInput] = useState('');
  const [isDaviTyping, setIsDaviTyping] = useState(false);
  const [quiz, setQuiz] = useState<QuizCard | null>(null);
  const [hasGreeted, setHasGreeted] = useState(false);
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const lastQuizAtRef = useRef<number | null>(null);
  const messagesSinceQuizRef = useRef(0);

  const language = labelForLanguage(profile.learning_language) as LanguageName | null;
  const hasContent = language ? getTopics(language).length > 0 : false;

  useEffect(() => {
    if (!supabase) return;
    let isMounted = true;
    void (async () => {
      const history = await loadChatHistory(profile.id);
      if (!isMounted) return;
      if (history.length > 0) {
        setMessages(toChatMessages(history));
        setHasGreeted(true);
      } else {
        const greeting = buildDaviGreeting(profile.display_name, profile.learning_language);
        setMessages([{ id: 'greeting', sender: 'davi', text: greeting }]);
        setHasGreeted(true);
        void saveChatMessage('davi', greeting, profile.id);
      }
    })();
    return () => { isMounted = false; };
  }, [profile.id, profile.display_name, profile.learning_language]);

  useEffect(() => {
    const node = scrollRef.current;
    if (node) node.scrollTop = node.scrollHeight;
  }, [messages, quiz, isDaviTyping]);

  const openQuiz = (topicId: TopicId, quizLanguage: LanguageName) => {
    setQuiz(startQuiz(topicId, quizLanguage));
    lastQuizAtRef.current = Date.now();
    messagesSinceQuizRef.current = 0;
  };

  const handleSend = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const text = chatInput.trim();
    if (!text || isDaviTyping) return;
    setChatInput('');
    setMessages((current) => [...current, { id: 'user-' + Date.now(), sender: 'user', text }]);
    messagesSinceQuizRef.current += 1;
    void saveChatMessage('user', text, profile.id);
    setIsDaviTyping(true);

    const detected = language ? detectTopic(text, language) : null;
    const progress = await loadTopicProgress(profile.id);
    const quizTopic = hasContent
      ? pickQuizTopic(detected, progress, getTopics(language!).map((topic) => topic.id), lastQuizAtRef.current, messagesSinceQuizRef.current)
      : null;
    const reply = buildDaviReply({ userText: text, displayName: profile.display_name, language, quizTopic });
    if (language && quizTopic) messagesSinceQuizRef.current = 0;
    await new Promise((resolve) => setTimeout(resolve, 900));
    if (!supabase) { setIsDaviTyping(false); return; }
    setMessages((current) => [...current, { id: 'davi-' + Date.now(), sender: 'davi', text: reply }]);
    void saveChatMessage('davi', reply, profile.id);
    setIsDaviTyping(false);
    if (quizTopic && language) openQuiz(quizTopic, language);
  };

  const finishQuiz = async (rating: Difficulty) => {
    if (!quiz || !language) return;
    await saveQuizResultAndProgress({ userId: profile.id, quiz, rating });
    setQuiz(null);
    const feedback: Record<Difficulty, string> = {
      hard: 'Vou trazer mais perguntas desse tema em breve, até você dominar. É assim que se aprende!',
      ok: 'Agora sim, no ponto! Vou revisar esse tema de vez em quando para você não esquecer.',
      easy: 'Que ótimo! Vou deixar esse tema descansar e trazer novidades. Bora para o próximo desafio?',
    };
    const note = `Quiz concluído: ${quiz.correctCount} de ${quiz.questions.length} certas. ${feedback[rating]}`;
    setMessages((current) => [...current, { id: 'davi-quiz-' + Date.now(), sender: 'davi', text: note }]);
    void saveChatMessage('davi', note, profile.id);
    void decrementDueCounters(profile.id);
  };

  return (
    <div className="davi-page">
      <section className="davi-page-heading">
        <div>
          <div className="eyebrow"><span className="online-dot" /> Davi está online</div>
          <h1>Vamos conversar, <em>{profile.display_name}?</em></h1>
          <p>Sem pressa. Cada frase é um passo em direção ao seu novo idioma.</p>
        </div>
        <div className="language-chip"><Sparkles size={15} /> Aprendendo {labelForLanguage(profile.learning_language)}</div>
      </section>
      <section className="chat-card">
        <div className="chat-header">
          <div className="chat-davi-avatar"><img src={daviImage} alt="Davi" /></div>
          <div><strong>Davi</strong><span>Seu espaço de prática</span></div>
          <div className="chat-header-status"><span className="online-dot" /> online</div>
        </div>
        <div className="messages" aria-live="polite" ref={scrollRef}>
          {messages.map((message) => (
            <div className={message.sender === 'davi' ? 'message-row' : 'message-row user-row'} key={message.id}>
              {message.sender === 'davi' && <img src={daviImage} alt="Davi" />}
              <div className={message.sender === 'davi' ? 'message-bubble' : 'message-bubble user-bubble'}>
                {message.text.split('\n').map((line, index) => <span key={index}>{line}<br /></span>)}
              </div>
            </div>
          ))}
          {isDaviTyping && (
            <div className="message-row">
              <img src={daviImage} alt="Davi" />
              <div className="message-bubble">Davi está digitando<span className="reading-dots"><span /><span /><span /></span></div>
            </div>
          )}
          {quiz && !quiz.finished && (
            <div className="quiz-card">
              <div className="quiz-header">
                <span className="quiz-badge"><Sparkles size={12} /> Quiz da Davi</span>
                <span className="quiz-counter">{quiz.currentIndex + (quiz.answered ? 0 : 1)}/{quiz.questions.length}</span>
              </div>
              <p className="quiz-question">{quiz.questions[quiz.currentIndex].prompt}</p>
              <div className="quiz-options">
                {quiz.questions[quiz.currentIndex].options.map((option, index) => (
                  <button
                    key={option}
                    className={'quiz-option' + (quiz.answered ? (index === quiz.questions[quiz.currentIndex].answerIndex ? ' correct' : index === quiz.selected ? ' wrong' : '') : '')}
                    disabled={quiz.answered}
                    onClick={() => setQuiz((current) => (current ? answerQuiz(current, index) : current))}
                  >
                    {option}
                  </button>
                ))}
              </div>
              {quiz.answered && (
                <div className="quiz-next-row">
                  <small>{quiz.questions[quiz.currentIndex].hint}</small>
                  {!quiz.finished && (
                    <button className="quiz-next" onClick={() => setQuiz((current) => (current ? advanceQuiz(current) : current))}>Próxima <ArrowRight size={14} /></button>
                  )}
                </div>
              )}
            </div>
          )}
          {quiz?.finished && (
            <div className="quiz-card done">
              <div className="quiz-header">
                <span className="quiz-badge"><Sparkles size={12} /> Quiz concluído</span>
                <span className="quiz-counter">{quiz.correctCount}/{quiz.questions.length}</span>
              </div>
              <p className="quiz-question">Como você achou o tema <strong>{quiz.topicTitle}</strong>?</p>
              <div className="quiz-rating">
                <button onClick={() => void finishQuiz('hard')}>Difícil</button>
                <button onClick={() => void finishQuiz('ok')}>No ponto</button>
                <button onClick={() => void finishQuiz('easy')}>Fácil</button>
              </div>
            </div>
          )}
        </div>
        <form className="chat-composer" onSubmit={handleSend}>
          <input
            value={chatInput}
            onChange={(event) => setChatInput(event.target.value)}
            placeholder="Pergunte à Davi sobre o seu idioma..."
            aria-label="Mensagem para a Davi"
          />
          <button type="submit" aria-label="Enviar mensagem"><Send size={18} /></button>
        </form>
      </section>
    </div>
  );
}
