import { supabase } from '@/lib/supabase';
import { labelForLanguage } from '@/lib/types';
import {
  detectTopic, getTopicExamples, getTopicIntro, getTopicQuiz, getTopicTitle,
  type Difficulty, type LanguageName, type QuizQuestion, type TopicId,
} from '@/lib/daviKnowledge';

export type StoredMessage = { id: string; sender: 'davi' | 'user'; content: string; created_at: string };
export type ChatMessage = { id: string; sender: 'davi' | 'user'; text: string };
export type TopicProgressRow = { topic_id: string; difficulty: Difficulty; quizzes_until_due: number; times_studied: number };
export type QuizCard = {
  id: number;
  topicId: TopicId;
  topicTitle: string;
  questions: QuizQuestion[];
  currentIndex: number;
  selected: number | null;
  answered: boolean;
  correctCount: number;
  finished: boolean;
};

export const QUIZ_INTERVAL_MS = 15 * 60 * 1000;
export const MIN_MESSAGES_BETWEEN_QUIZZES = 4;
export const QUIZ_SIZE = 3;

export function languageNameToCode(name: string): LanguageName | null {
  const code = { Português: 'pt', English: 'en', Français: 'fr' }[name];
  if (code === 'en' || code === 'fr' || code === 'pt') return code as LanguageName;
  return null;
}

export function buildDaviGreeting(displayName: string, learningLanguage: string): string {
  const code = languageNameToCode(learningLanguage);
  if (!code) return `Oi, ${displayName}! Que bom ter você aqui. Pergunte qualquer coisa sobre o seu idioma e eu monto uma prática para você.`;
  return `Oi, ${displayName}! Que bom ter você aqui. Pergunte qualquer coisa sobre ${labelForLanguage(learningLanguage)} — saudações, números, família, comidas ou verbos do dia a dia — que eu preparo a explicação e um quiz rapidinho para você praticar.`;
}

export function toChatMessages(rows: StoredMessage[]): ChatMessage[] {
  return rows.map((row) => ({ id: row.id, sender: row.sender, text: row.content }));
}

export async function loadChatHistory(userId: string): Promise<StoredMessage[]> {
  if (!supabase) return [];
  const { data, error } = await supabase
    .from('chat_messages')
    .select('id, sender, content, created_at')
    .eq('user_id', userId)
    .order('created_at', { ascending: true })
    .limit(200);
  if (error || !data) return [];
  return data as StoredMessage[];
}

export async function saveChatMessage(sender: 'davi' | 'user', content: string, userId: string): Promise<void> {
  if (!supabase || !content.trim()) return;
  await supabase.from('chat_messages').insert({ user_id: userId, sender, content: content.trim() });
}

export async function loadTopicProgress(userId: string): Promise<Map<TopicId, TopicProgressRow>> {
  const map = new Map<TopicId, TopicProgressRow>();
  if (!supabase) return map;
  const { data, error } = await supabase
    .from('topic_progress')
    .select('topic_id, difficulty, quizzes_until_due, times_studied')
    .eq('user_id', userId);
  if (error || !data) return map;
  for (const row of data as TopicProgressRow[]) map.set(row.topic_id as TopicId, row);
  return map;
}

export function pickQuizTopic(
  detectedTopic: TopicId | null,
  progress: Map<TopicId, TopicProgressRow>,
  availableTopics: TopicId[],
  lastQuizAt: number | null,
  messagesSinceQuiz: number,
): TopicId | null {
  if (detectedTopic) return detectedTopic;
  if (lastQuizAt && Date.now() - lastQuizAt < QUIZ_INTERVAL_MS) return null;
  if (messagesSinceQuiz < MIN_MESSAGES_BETWEEN_QUIZZES) return null;
  const dueHard = availableTopics.filter((id) => progress.get(id)?.difficulty === 'hard');
  const dueOk = availableTopics.filter((id) => (progress.get(id)?.quizzes_until_due ?? 0) <= 0);
  if (dueHard.length > 0) return dueHard[Math.floor(Math.random() * dueHard.length)];
  if (dueOk.length > 0) return dueOk[Math.floor(Math.random() * dueOk.length)];
  return null;
}

export function buildDaviReply(params: {
  userText: string;
  displayName: string;
  language: LanguageName | null;
  quizTopic: TopicId | null;
}): string {
  const { userText, displayName, language, quizTopic } = params;
  if (!language) return 'Ainda não sei qual idioma você está aprendendo. Pode me contar na tela inicial? Aí consigo te ajudar de verdade!';
  if (!quizTopic) {
    const fallbacks = [
      `Boa pergunta, ${displayName}! Por enquanto eu domino estes assuntos em ${labelForLanguage(language === 'en' ? 'English' : language === 'fr' ? 'Français' : 'Português')}: saudações, números, família, comidas e verbos do dia a dia. Pergunte sobre um deles!`,
      `Adoro sua curiosidade, ${displayName}! Hoje consigo te ensinar sobre saudações, números, família, comidas e verbos do dia a dia. Qual te interessa?`,
    ];
    return fallbacks[Math.floor(Math.random() * fallbacks.length)];
  }
  const intro = getTopicIntro(quizTopic, language);
  const examples = getTopicExamples(quizTopic, language);
  const title = getTopicTitle(quizTopic, language);
  const exampleLines = examples.map((example) => `• ${example}`).join('\n');
  return `Boa escolha! ${title}:\n\n${intro}\n\nAlguns exemplos para você gravar:\n${exampleLines}\n\nPreparei um quiz rapidinho sobre ${title.toLowerCase()} logo abaixo. Responda com calma — errar faz parte!`;
}

export function startQuiz(topicId: TopicId, language: LanguageName): QuizCard {
  const questions = [...getTopicQuiz(topicId, language)].sort(() => Math.random() - 0.5).slice(0, QUIZ_SIZE);
  return {
    id: Date.now(), topicId, topicTitle: getTopicTitle(topicId, language),
    questions, currentIndex: 0, selected: null, answered: false, correctCount: 0, finished: false,
  };
}

export function answerQuiz(quiz: QuizCard, selectedIndex: number): QuizCard {
  if (quiz.answered || quiz.finished) return quiz;
  const question = quiz.questions[quiz.currentIndex];
  const isCorrect = selectedIndex === question.answerIndex;
  const correctCount = quiz.correctCount + (isCorrect ? 1 : 0);
  const isLast = quiz.currentIndex === quiz.questions.length - 1;
  return {
    ...quiz,
    selected: selectedIndex,
    answered: true,
    correctCount,
    finished: isLast,
    currentIndex: isLast ? quiz.currentIndex : quiz.currentIndex + 1,
  };
}

export function advanceQuiz(quiz: QuizCard): QuizCard {
  if (!quiz.answered) return quiz;
  return { ...quiz, selected: null, answered: false };
}

function delayForDifficulty(difficulty: Difficulty): number {
  if (difficulty === 'hard') return 1;
  if (difficulty === 'ok') return 3;
  return 6;
}

export async function saveQuizResultAndProgress(params: {
  userId: string;
  quiz: QuizCard;
  rating: Difficulty;
}): Promise<void> {
  if (!supabase) return;
  const { userId, quiz, rating } = params;
  await supabase.from('quiz_results').insert({
    user_id: userId,
    topic_id: quiz.topicId,
    correct_count: quiz.correctCount,
    total_count: quiz.questions.length,
  });
  const existing = await loadTopicProgress(userId);
  const current = existing.get(quiz.topicId);
  const timesStudied = (current?.times_studied ?? 0) + 1;
  const difficulty = rating;
  const { error } = await supabase.from('topic_progress').upsert({
    user_id: userId,
    topic_id: quiz.topicId,
    difficulty,
    quizzes_until_due: delayForDifficulty(difficulty),
    times_studied: timesStudied,
    last_studied_at: new Date().toISOString(),
  }, { onConflict: 'user_id,topic_id' });
  if (error) console.error('Falha ao salvar progresso', error);
}

export async function decrementDueCounters(userId: string): Promise<void> {
  if (!supabase) return;
  const progress = await loadTopicProgress(userId);
  const updates = [...progress.values()]
    .filter((row) => row.quizzes_until_due > 0)
    .map((row) => supabase.from('topic_progress').update({ quizzes_until_due: row.quizzes_until_due - 1 }).eq('user_id', userId).eq('topic_id', row.topic_id));
  await Promise.all(updates);
}

export async function loadRecentQuizResults(userId: string): Promise<Array<{ correct_count: number; total_count: number }>> {
  if (!supabase) return [];
  const { data, error } = await supabase
    .from('quiz_results')
    .select('correct_count, total_count')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
    .limit(20);
  if (error || !data) return [];
  return data;
}

export async function loadQuizCount(userId: string): Promise<number> {
  if (!supabase) return 0;
  const { count, error } = await supabase
    .from('quiz_results')
    .select('id', { count: 'exact', head: true })
    .eq('user_id', userId);
  if (error || count === null) return 0;
  return count;
}
