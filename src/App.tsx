import { useEffect, useState, type FormEvent } from 'react';
import { ArrowRight, BookOpen, Check, ChevronRight, Eye, EyeOff, FileText, Flame, Headphones, LockKeyhole, LogOut, Mail, Menu, MessageCircle, Mic2, Plus, Send, Sparkles, Target, Trash2, Upload, UserRound, X } from 'lucide-react';
import daviImage from '@/assets/davi-neutra.jpg';
import { supabase } from '@/lib/supabase';

type Language = string;
type AppView = 'welcome' | 'auth' | 'dashboard';
type AuthMode = 'signup' | 'login';
type DashboardTab = 'home' | 'davi' | 'admin';
type Onboarding = { name: string; nativeLanguage: Language; learningLanguage: Language };
type LanguageRecord = { id: string; name: string; code: string; is_active: boolean; sort_order: number };
type Profile = { id: string; display_name: string; native_language: Language; learning_language: Language };
type ChatMessage = { id: number; sender: 'davi' | 'user'; text: string };
type AdminLesson = { id: string; title: string; pdf_path: string; published: boolean; davi_ready_at: string; created_at: string; languages: { name: string }[] };

const ADMIN_EMAIL = 'davianeambrosiodossantos1@gmail.com';
const defaultLanguages: LanguageRecord[] = [
  { id: 'preview-pt', name: 'Português', code: 'pt', is_active: true, sort_order: 1 },
  { id: 'preview-en', name: 'English', code: 'en', is_active: true, sort_order: 2 },
  { id: 'preview-fr', name: 'Français', code: 'fr', is_active: true, sort_order: 3 },
];
const languageLabels: Record<string, string> = { Português: 'Português', English: 'Inglês', Français: 'Francês' };
const emptyOnboarding: Onboarding = { name: '', nativeLanguage: '', learningLanguage: '' };
const labelForLanguage = (name: string) => languageLabels[name] ?? name;
const isAdminEmail = (email: string | null | undefined) => email?.trim().toLowerCase() === ADMIN_EMAIL;

function App() {
  const [view, setView] = useState<AppView>('welcome');
  const [authMode, setAuthMode] = useState<AuthMode>('signup');
  const [onboarding, setOnboarding] = useState<Onboarding>(emptyOnboarding);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [sessionEmail, setSessionEmail] = useState('');
  const [languages, setLanguages] = useState<LanguageRecord[]>(defaultLanguages);
  const [isLoading, setIsLoading] = useState(true);

  const loadLanguages = async () => {
    if (!supabase) return;
    const { data, error } = await supabase.from('languages').select('id, name, code, is_active, sort_order').order('sort_order', { ascending: true });
    if (!error && data && data.length > 0) setLanguages(data as LanguageRecord[]);
  };

  useEffect(() => {
    void loadLanguages();
    const client = supabase;
    if (!client) { setIsLoading(false); return; }
    let isMounted = true;
    const restoreSession = async () => {
      const { data } = await client.auth.getSession();
      if (!isMounted) return;
      if (data.session) {
        setSessionEmail(data.session.user.email ?? '');
        const { data: savedProfile } = await client.from('profiles').select('id, display_name, native_language, learning_language').eq('id', data.session.user.id).maybeSingle();
        if (savedProfile) { setProfile(savedProfile as Profile); setView('dashboard'); void loadLanguages(); }
        else { setAuthMode('signup'); setView('auth'); }
      }
      setIsLoading(false);
    };
    void restoreSession();
    const { data: authListener } = client.auth.onAuthStateChange((event) => {
      if (event === 'SIGNED_OUT') { setProfile(null); setSessionEmail(''); setView('welcome'); setOnboarding(emptyOnboarding); setLanguages(defaultLanguages); }
    });
    return () => { isMounted = false; authListener.subscription.unsubscribe(); };
  }, []);

  const finishAuthentication = (savedProfile: Profile, email: string) => {
    setProfile(savedProfile); setSessionEmail(email); setView('dashboard'); void loadLanguages();
  };
  const handleOnboardingSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!onboarding.name.trim() || !onboarding.nativeLanguage || !onboarding.learningLanguage) return;
    setAuthMode('signup'); setView('auth');
  };
  const handleSignOut = async () => { if (supabase) await supabase.auth.signOut(); else { setProfile(null); setView('welcome'); } };
  if (isLoading) return <LoadingScreen />;
  if (view === 'welcome') return <WelcomeScreen languages={languages.filter((language) => language.is_active)} onboarding={onboarding} onChange={setOnboarding} onSubmit={handleOnboardingSubmit} />;
  if (view === 'auth') return <AuthScreen mode={authMode} onboarding={onboarding} onModeChange={setAuthMode} onBack={() => setView('welcome')} onAuthenticated={finishAuthentication} />;
  if (!profile) return null;
  return <Dashboard profile={profile} email={sessionEmail} languages={languages} isAdmin={isAdminEmail(sessionEmail)} onLanguagesChanged={loadLanguages} onSignOut={handleSignOut} />;
}

function LoadingScreen() { return <main className="loading-screen"><div className="loading-mark">LV</div><span>Preparando seu próximo passo</span></main>; }
function BrandMark({ compact = false }: { compact?: boolean }) { return <div className={compact ? 'brand compact' : 'brand'}><span className="brand-mark">LV</span><span className="brand-name">Language Verce</span></div>; }

function WelcomeScreen({ languages, onboarding, onChange, onSubmit }: { languages: LanguageRecord[]; onboarding: Onboarding; onChange: (value: Onboarding) => void; onSubmit: (event: FormEvent<HTMLFormElement>) => void }) {
  return <main className="onboarding-page"><div className="onboarding-glow glow-one" /><div className="onboarding-glow glow-two" /><header className="topbar onboarding-topbar"><BrandMark /><div className="topbar-note"><span className="status-dot" /> Seu idioma, seu ritmo</div></header><section className="welcome-layout"><div className="welcome-copy"><div className="eyebrow"><Sparkles size={15} /> Um começo feito para você</div><h1>Viva o idioma,<br /><em>não apenas estude.</em></h1><p className="welcome-description">A Davi vai acompanhar cada pequena descoberta e transformar sua prática em momentos que fazem sentido para a sua vida.</p><div className="welcome-points"><div><span className="point-icon"><Target size={17} /></span><span><strong>Um caminho só seu</strong><small>Aprenda com objetivos que combinam com você.</small></span></div><div><span className="point-icon"><Headphones size={17} /></span><span><strong>Prática que cabe no dia</strong><small>Conversas curtas, leves e de verdade.</small></span></div></div></div><div className="onboarding-card-wrap"><div className="davi-badge">Sua guia de estudos</div><div className="davi-portrait-card"><img src={daviImage} alt="Davi, sua guia de estudos" /><div className="portrait-caption"><span className="online-dot" /><span><strong>Davi</strong><small>Pronta para te acompanhar</small></span></div></div><div className="speech-bubble"><span className="bubble-tail" /><p>Oi, eu sou a Davi.<br /><strong>Vamos descobrir seu próximo idioma?</strong></p></div></div></section><section className="setup-section" id="setup"><div className="section-heading"><span className="step-label">01 <i /> 03</span><h2>Antes de começar, quero<br />conhecer você.</h2><p>Leva menos de um minuto. Seu caminho começa com uma escolha.</p></div><form className="setup-form" onSubmit={onSubmit}><label className="field-label" htmlFor="name">Como você se chama?</label><div className="input-wrap"><UserRound size={18} /><input id="name" value={onboarding.name} onChange={(event) => onChange({ ...onboarding, name: event.target.value })} placeholder="Seu primeiro nome" autoComplete="given-name" required /></div><div className="field-grid"><div><label className="field-label" htmlFor="native-language">Qual idioma você fala?</label><LanguageSelect id="native-language" value={onboarding.nativeLanguage} languages={languages} icon={<BookOpen size={18} />} onChange={(value) => onChange({ ...onboarding, nativeLanguage: value })} /></div><div><label className="field-label" htmlFor="learning-language">Qual quer aprender?</label><LanguageSelect id="learning-language" value={onboarding.learningLanguage} languages={languages} icon={<Sparkles size={18} />} onChange={(value) => onChange({ ...onboarding, learningLanguage: value })} accent /></div></div><button className="primary-button setup-button" type="submit">Montar meu caminho <ArrowRight size={18} /></button><p className="privacy-note"><LockKeyhole size={13} /> Seus dados ficam seguros com a gente.</p></form></section></main>;
}

function LanguageSelect({ id, value, languages, icon, onChange, accent = false }: { id: string; value: string; languages: LanguageRecord[]; icon: React.ReactNode; onChange: (value: string) => void; accent?: boolean }) {
  return <div className={accent ? 'select-wrap accent-select' : 'select-wrap'}>{icon}<select id={id} value={value} onChange={(event) => onChange(event.target.value)} required><option value="" disabled>Escolha uma opção</option>{languages.map((language) => <option key={language.id} value={language.name}>{labelForLanguage(language.name)}</option>)}</select><ChevronRight size={17} /></div>;
}

function AuthScreen({ mode, onboarding, onModeChange, onBack, onAuthenticated }: { mode: AuthMode; onboarding: Onboarding; onModeChange: (mode: AuthMode) => void; onBack: () => void; onAuthenticated: (profile: Profile, email: string) => void }) {
  const [email, setEmail] = useState(''); const [password, setPassword] = useState(''); const [showPassword, setShowPassword] = useState(false); const [error, setError] = useState(''); const [isSubmitting, setIsSubmitting] = useState(false);
  const submitAuth = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault(); setError('');
    if (!supabase) { setError('O espaço de dados ainda não está conectado neste preview.'); return; }
    setIsSubmitting(true);
    if (mode === 'signup') {
      const { data, error: signUpError } = await supabase.auth.signUp({ email: email.trim(), password });
      if (signUpError || !data.user || !data.session) { setError('Não foi possível concluir seu cadastro agora. Confira os dados e tente novamente.'); setIsSubmitting(false); return; }
      const { data: savedProfile, error: profileError } = await supabase.from('profiles').upsert({ id: data.user.id, display_name: onboarding.name.trim(), native_language: onboarding.nativeLanguage, learning_language: onboarding.learningLanguage }, { onConflict: 'id' }).select('id, display_name, native_language, learning_language').maybeSingle();
      if (profileError || !savedProfile) { setError('Seu cadastro foi criado, mas não conseguimos salvar suas preferências. Tente novamente.'); setIsSubmitting(false); return; }
      onAuthenticated(savedProfile as Profile, data.user.email ?? email.trim());
    } else {
      const { data, error: signInError } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
      if (signInError || !data.user) { setError('E-mail ou senha incorretos. Confira os dados e tente novamente.'); setIsSubmitting(false); return; }
      const { data: savedProfile, error: profileError } = await supabase.from('profiles').select('id, display_name, native_language, learning_language').eq('id', data.user.id).maybeSingle();
      if (profileError || !savedProfile) { setError('Não encontramos seu caminho de estudos. Volte ao início para criar seu perfil.'); setIsSubmitting(false); return; }
      onAuthenticated(savedProfile as Profile, data.user.email ?? email.trim());
    }
    setIsSubmitting(false);
  };
  return <main className="auth-page"><div className="auth-decoration auth-decoration-left" /><div className="auth-decoration auth-decoration-right" /><header className="topbar auth-topbar"><BrandMark /><button className="text-button" onClick={onBack}><ArrowRight size={16} className="back-arrow" /> Voltar ao começo</button></header><section className="auth-layout"><div className="auth-intro"><div className="davi-auth-image"><img src={daviImage} alt="Davi sorrindo" /><span className="image-sparkle"><Sparkles size={16} /></span></div><div className="eyebrow"><MessageCircle size={15} /> Seu espaço de aprendizagem</div><h1>Seu caminho<br /><em>começa aqui.</em></h1><p>Crie sua conta para guardar seu progresso e conversar com a Davi sempre que quiser.</p>{onboarding.name && onboarding.learningLanguage && <div className="path-preview"><span className="path-preview-icon"><Check size={16} /></span><span>Seu caminho está pronto, {onboarding.name}.<strong>{labelForLanguage(onboarding.nativeLanguage)} <ArrowRight size={13} /> {labelForLanguage(onboarding.learningLanguage)}</strong></span></div>}</div><div className="auth-card"><div className="auth-tabs"><button className={mode === 'signup' ? 'active' : ''} onClick={() => { onModeChange('signup'); setError(''); }} type="button">Criar conta</button><button className={mode === 'login' ? 'active' : ''} onClick={() => { onModeChange('login'); setError(''); }} type="button">Já tenho conta</button></div><div className="auth-card-heading"><span className="auth-icon"><LockKeyhole size={20} /></span><div><h2>{mode === 'signup' ? 'Vamos guardar seu começo' : 'Que bom ter você de volta'}</h2><p>{mode === 'signup' ? 'Use seu e-mail para criar seu acesso.' : 'Entre para continuar sua jornada.'}</p></div></div><form onSubmit={submitAuth} className="auth-form"><label className="field-label" htmlFor="email">Seu melhor e-mail</label><div className="input-wrap"><Mail size={18} /><input id="email" type="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="voce@email.com" autoComplete="email" required /></div><label className="field-label" htmlFor="password">Crie uma senha</label><div className="input-wrap"><LockKeyhole size={18} /><input id="password" type={showPassword ? 'text' : 'password'} value={password} onChange={(event) => setPassword(event.target.value)} placeholder="Mínimo de 6 caracteres" minLength={6} autoComplete={mode === 'signup' ? 'new-password' : 'current-password'} required /><button type="button" className="input-action" onClick={() => setShowPassword(!showPassword)} aria-label={showPassword ? 'Ocultar senha' : 'Mostrar senha'}>{showPassword ? <EyeOff size={18} /> : <Eye size={18} />}</button></div>{error && <div className="form-error" role="alert">{error}</div>}<button className="primary-button auth-button" type="submit" disabled={isSubmitting}>{isSubmitting ? 'Abrindo seu espaço...' : mode === 'signup' ? 'Criar meu espaço' : 'Entrar no Language Verce'} <ArrowRight size={18} /></button><p className="terms-note">Ao continuar, você aceita viver o idioma no seu ritmo.</p></form></div></section></main>;
}

function Dashboard({ profile, email, languages, isAdmin, onLanguagesChanged, onSignOut }: { profile: Profile; email: string; languages: LanguageRecord[]; isAdmin: boolean; onLanguagesChanged: () => Promise<void>; onSignOut: () => Promise<void> }) {
  const [activeTab, setActiveTab] = useState<DashboardTab>('home'); const [isMobileNavOpen, setIsMobileNavOpen] = useState(false); const [chatInput, setChatInput] = useState(''); const [messages, setMessages] = useState<ChatMessage[]>([{ id: 1, sender: 'davi', text: 'Oi, ' + profile.display_name + '! Que bom ter você aqui. Vamos dar seu primeiro passo em ' + labelForLanguage(profile.learning_language) + '?' }, { id: 2, sender: 'davi', text: 'Você pode me contar o que gostaria de conseguir fazer nesse idioma.' }]);
  const openTab = (tab: DashboardTab) => { setActiveTab(tab); setIsMobileNavOpen(false); };
  const sendMessage = (event: FormEvent<HTMLFormElement>) => { event.preventDefault(); const text = chatInput.trim(); if (!text) return; setMessages((current) => [...current, { id: Date.now(), sender: 'user', text }]); setChatInput(''); };
  return <main className="dashboard-page"><aside className={isMobileNavOpen ? 'sidebar mobile-open' : 'sidebar'}><div className="sidebar-top"><BrandMark compact /><button className="mobile-close" onClick={() => setIsMobileNavOpen(false)} aria-label="Fechar menu"><X size={20} /></button></div><div className="profile-mini"><div className="profile-avatar">{profile.display_name.slice(0, 1).toUpperCase()}</div><div><strong>{profile.display_name}</strong><span>{isAdmin ? 'Administradora' : 'Aprendendo ' + labelForLanguage(profile.learning_language)}</span></div></div><nav className="side-nav" aria-label="Navegação principal"><button className={activeTab === 'home' ? 'nav-item active' : 'nav-item'} onClick={() => openTab('home')}><BookOpen size={19} /> Visão geral</button><button className={activeTab === 'davi' ? 'nav-item active' : 'nav-item'} onClick={() => openTab('davi')}><MessageCircle size={19} /> Falar com a Davi<span className="nav-notification">1</span></button>{isAdmin && <button className={activeTab === 'admin' ? 'nav-item active admin-nav-item' : 'nav-item admin-nav-item'} onClick={() => openTab('admin')}><LockKeyhole size={19} /> Painel admin</button>}</nav><div className="sidebar-bottom"><div className="sidebar-tip"><Sparkles size={16} /><p><strong>Pequenos passos.</strong><br />Grandes conversas.</p></div><button className="logout-button" onClick={() => void onSignOut()}><LogOut size={17} /> Sair da conta</button></div></aside>{isMobileNavOpen && <button className="sidebar-overlay" onClick={() => setIsMobileNavOpen(false)} aria-label="Fechar menu" />}<section className="dashboard-content"><header className="dashboard-header"><button className="mobile-menu" onClick={() => setIsMobileNavOpen(true)} aria-label="Abrir menu"><Menu size={21} /></button><div className="breadcrumb">Seu espaço <ChevronRight size={14} /> {activeTab === 'home' ? 'Visão geral' : activeTab === 'davi' ? 'Falar com a Davi' : 'Painel admin'}</div><div className="header-actions"><button className="icon-button" aria-label="Mensagens" onClick={() => openTab('davi')}><MessageCircle size={19} /><span /></button><div className="header-avatar">{profile.display_name.slice(0, 1).toUpperCase()}</div></div></header>{activeTab === 'home' && <HomeTab profile={profile} onOpenDavi={() => openTab('davi')} />}{activeTab === 'davi' && <DaviTab profile={profile} messages={messages} input={chatInput} onInputChange={setChatInput} onSend={sendMessage} />}{activeTab === 'admin' && isAdmin && <AdminTab languages={languages} onLanguagesChanged={onLanguagesChanged} email={email} />}</section></main>;
}

function HomeTab({ profile, onOpenDavi }: { profile: Profile; onOpenDavi: () => void }) {
  return <div className="dashboard-main"><section className="dashboard-welcome"><div><div className="eyebrow"><span className="online-dot" /> Sua jornada está pronta</div><h1>Bom te ver, <em>{profile.display_name}.</em></h1><p>Hoje é um ótimo dia para viver um pouco de {labelForLanguage(profile.learning_language)}.</p></div><div className="streak-pill"><Flame size={19} /><span><strong>1</strong> dia de ritmo</span></div></section><section className="hero-study-card"><div className="hero-study-copy"><span className="card-kicker">SUA PRIMEIRA EXPERIÊNCIA</span><h2>Comece conversando.<br /><em>Aprenda vivendo.</em></h2><p>A Davi preparou uma conversa leve para conhecer seus objetivos em {labelForLanguage(profile.learning_language)}.</p><button className="light-button" onClick={onOpenDavi}>Conhecer a Davi <ArrowRight size={17} /></button></div><div className="hero-study-visual"><div className="visual-ring ring-one" /><div className="visual-ring ring-two" /><img src={daviImage} alt="Davi pronta para conversar" /><span className="visual-tag"><Mic2 size={15} /> 5 min</span></div></section><section className="dashboard-section-heading"><div><span className="section-overline">SEU RITMO</span><h2>Um pouco por dia</h2></div><button className="see-all-button">Ver plano completo <ArrowRight size={15} /></button></section><div className="stats-grid"><div className="stat-card"><div className="stat-icon blue"><Target size={19} /></div><span>Meta da semana</span><strong>1 <small>/ 5 sessões</small></strong><div className="progress-line"><i style={{ width: '20%' }} /></div></div><div className="stat-card"><div className="stat-icon orange"><Flame size={19} /></div><span>Ritmo atual</span><strong>1 <small>dia seguido</small></strong><p className="stat-footnote">Continue amanhã para manter</p></div><div className="stat-card"><div className="stat-icon green"><BookOpen size={19} /></div><span>Seu idioma</span><strong>{labelForLanguage(profile.learning_language)}</strong><p className="stat-footnote">Nível iniciante · começando</p></div></div><section className="next-step"><div className="next-step-number">02</div><div className="next-step-copy"><span className="section-overline">PRÓXIMO PASSO</span><h3>Uma apresentação simples</h3><p>Aprenda a dizer quem você é e de onde vem.</p></div><button className="round-arrow" onClick={onOpenDavi} aria-label="Começar próxima atividade"><ArrowRight size={19} /></button></section></div>;
}

function DaviTab({ profile, messages, input, onInputChange, onSend }: { profile: Profile; messages: ChatMessage[]; input: string; onInputChange: (value: string) => void; onSend: (event: FormEvent<HTMLFormElement>) => void }) {
  return <div className="davi-page"><section className="davi-page-heading"><div><div className="eyebrow"><span className="online-dot" /> Davi está online</div><h1>Vamos conversar, <em>{profile.display_name}?</em></h1><p>Sem pressa. Cada frase é um passo em direção ao seu novo idioma.</p></div><div className="language-chip"><Sparkles size={15} /> Aprendendo {labelForLanguage(profile.learning_language)}</div></section><section className="chat-card"><div className="chat-header"><div className="chat-davi-avatar"><img src={daviImage} alt="Davi" /></div><div><strong>Davi</strong><span>Seu espaço de prática</span></div><div className="chat-header-status"><span className="online-dot" /> online</div></div><div className="messages" aria-live="polite">{messages.map((message) => <div className={message.sender === 'davi' ? 'message-row' : 'message-row user-row'} key={message.id}>{message.sender === 'davi' && <img src={daviImage} alt="Davi" />}<div className={message.sender === 'davi' ? 'message-bubble' : 'message-bubble user-bubble'}>{message.text}</div></div>)}</div><form className="chat-composer" onSubmit={onSend}><input value={input} onChange={(event) => onInputChange(event.target.value)} placeholder="Escreva para a Davi..." aria-label="Mensagem para a Davi" /><button type="submit" aria-label="Enviar mensagem"><Send size={18} /></button></form></section></div>;
}

function AdminTab({ languages, onLanguagesChanged, email }: { languages: LanguageRecord[]; onLanguagesChanged: () => Promise<void>; email: string }) {
  const [name, setName] = useState(''); const [code, setCode] = useState(''); const [languageId, setLanguageId] = useState(''); const [title, setTitle] = useState(''); const [file, setFile] = useState<File | null>(null); const [lessons, setLessons] = useState<AdminLesson[]>([]); const [message, setMessage] = useState(''); const [error, setError] = useState(''); const [isSavingLanguage, setIsSavingLanguage] = useState(false); const [isUploading, setIsUploading] = useState(false);
  const activeLanguages = languages.filter((language) => language.is_active);
  const loadLessons = useCallback(async () => {
    if (!supabase) return;
    const { data } = await supabase.from('lessons').select('id, title, pdf_path, published, davi_ready_at, created_at, languages(name)').order('created_at', { ascending: false });
    if (data) setLessons(data as unknown as AdminLesson[]);
  }, []);
  useEffect(() => { if (!languageId && activeLanguages[0]) setLanguageId(activeLanguages[0].id); }, [activeLanguages, languageId]);
  useEffect(() => { void loadLessons(); }, [loadLessons]);
  const addLanguage = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault(); setError(''); setMessage('');
    if (!supabase) { setError('O espaço de dados ainda não está conectado.'); return; }
    const cleanName = name.trim(); const cleanCode = code.trim().toLowerCase().replace(/[^a-z0-9-]/g, '-');
    if (cleanName.length < 2 || cleanCode.length < 2) { setError('Informe o nome e um código curto para o idioma.'); return; }
    setIsSavingLanguage(true);
    const { error: insertError } = await supabase.from('languages').insert({ name: cleanName, code: cleanCode, sort_order: languages.length + 1 });
    if (insertError) setError('Não foi possível adicionar este idioma. Verifique se o nome e o código já existem.'); else { setName(''); setCode(''); setMessage('Idioma adicionado ao catálogo.'); await onLanguagesChanged(); }
    setIsSavingLanguage(false);
  };
  const toggleLanguage = async (language: LanguageRecord) => {
    if (!supabase) return;
    setError(''); setMessage('');
    const { error: updateError } = await supabase.from('languages').update({ is_active: !language.is_active }).eq('id', language.id);
    if (updateError) setError('Não foi possível alterar este idioma.'); else { setMessage(language.is_active ? 'Idioma removido da escolha dos alunos.' : 'Idioma reativado.'); await onLanguagesChanged(); }
  };
  const uploadLesson = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault(); setError(''); setMessage('');
    if (!supabase) { setError('O espaço de dados ainda não está conectado.'); return; }
    if (!languageId || !title.trim() || !file) { setError('Escolha o idioma, informe o título e selecione um PDF.'); return; }
    if (file.type !== 'application/pdf' && !file.name.toLowerCase().endsWith('.pdf')) { setError('Escolha um arquivo PDF.'); return; }
    if (file.size > 10 * 1024 * 1024) { setError('O PDF precisa ter no máximo 10 MB.'); return; }
    setIsUploading(true);
    const safeFileName = file.name.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-zA-Z0-9._-]/g, '-').toLowerCase();
    const path = languageId + '/' + crypto.randomUUID() + '-' + safeFileName;
    const { error: uploadError } = await supabase.storage.from('lesson-pdfs').upload(path, file, { contentType: 'application/pdf', upsert: false });
    if (uploadError) { setError('Não foi possível enviar este PDF.'); setIsUploading(false); return; }
    const { error: lessonError } = await supabase.from('lessons').insert({ language_id: languageId, title: title.trim(), pdf_path: path, published: true });
    if (lessonError) { await supabase.storage.from('lesson-pdfs').remove([path]); setError('O PDF foi enviado, mas não conseguimos registrar a aula.'); setIsUploading(false); return; }
    setTitle(''); setFile(null); setMessage('Aula adicionada. A Davi já preparou o PDF para a jornada.'); await loadLessons(); setIsUploading(false);
  };
  const removeLesson = async (lesson: AdminLesson) => {
    if (!supabase) return;
    setError(''); setMessage('');
    const { error: storageError } = await supabase.storage.from('lesson-pdfs').remove([lesson.pdf_path]);
    if (storageError) { setError('Não foi possível remover o arquivo da aula.'); return; }
    const { error: lessonError } = await supabase.from('lessons').delete().eq('id', lesson.id);
    if (lessonError) setError('Não foi possível remover esta aula.'); else { setMessage('Aula removida.'); await loadLessons(); }
  };
  return <div className="admin-page"><section className="admin-heading"><div><div className="eyebrow"><LockKeyhole size={15} /> Área restrita</div><h1>Painel da <em>Language Verce.</em></h1><p>Organize os idiomas e prepare as aulas que a Davi vai apresentar.</p></div><div className="admin-email"><span className="admin-shield"><Check size={16} /></span><span><small>Administradora</small><strong>{email}</strong></span></div></section>{(error || message) && <div className={error ? 'admin-feedback error' : 'admin-feedback'}>{error || message}</div>}<div className="admin-grid"><section className="admin-card"><div className="admin-card-title"><div className="admin-card-icon blue"><BookOpen size={18} /></div><div><h2>Idiomas disponíveis</h2><p>Ative ou retire opções do caminho dos alunos.</p></div></div><div className="language-admin-list">{languages.map((language) => <div className={language.is_active ? 'language-admin-row' : 'language-admin-row inactive'} key={language.id}><span className="language-code">{language.code.toUpperCase()}</span><span className="language-admin-name"><strong>{labelForLanguage(language.name)}</strong><small>{language.is_active ? 'Disponível para novos alunos' : 'Removido da escolha'}</small></span><button className="status-toggle" onClick={() => void toggleLanguage(language)}>{language.is_active ? 'Remover' : 'Reativar'}</button></div>)}</div><form className="add-language-form" onSubmit={addLanguage}><div className="admin-form-label"><Plus size={15} /> Adicionar idioma</div><div className="admin-input-row"><input value={name} onChange={(event) => setName(event.target.value)} placeholder="Nome do idioma" aria-label="Nome do idioma" /><input value={code} onChange={(event) => setCode(event.target.value)} placeholder="Código" aria-label="Código do idioma" maxLength={8} /><button className="small-primary" type="submit" disabled={isSavingLanguage}>{isSavingLanguage ? 'Salvando' : 'Adicionar'}</button></div></form></section><section className="admin-card upload-card"><div className="admin-card-title"><div className="admin-card-icon green"><Upload size={18} /></div><div><h2>Adicionar aula em PDF</h2><p>A Davi prepara a aula assim que o envio termina.</p></div></div><form className="lesson-upload-form" onSubmit={uploadLesson}><label className="field-label" htmlFor="lesson-language">Idioma da aula</label><div className="select-wrap"><BookOpen size={17} /><select id="lesson-language" value={languageId} onChange={(event) => setLanguageId(event.target.value)}>{activeLanguages.map((language) => <option value={language.id} key={language.id}>{labelForLanguage(language.name)}</option>)}</select><ChevronRight size={17} /></div><label className="field-label" htmlFor="lesson-title">Título da aula</label><div className="input-wrap"><FileText size={17} /><input id="lesson-title" value={title} onChange={(event) => setTitle(event.target.value)} placeholder="Ex.: Saudações e apresentações" /></div><label className="pdf-drop" htmlFor="lesson-file"><FileText size={24} /><strong>{file ? file.name : 'Escolha o PDF da aula'}</strong><small>{file ? (file.size / 1024 / 1024).toFixed(1) + ' MB · pronto para enviar' : 'PDF de até 10 MB'}</small><input id="lesson-file" type="file" accept="application/pdf,.pdf" onChange={(event) => setFile(event.target.files?.[0] ?? null)} /></label><button className="primary-button upload-button" type="submit" disabled={isUploading}><Upload size={17} /> {isUploading ? 'Preparando aula...' : 'Adicionar aula'}</button></form></section></div><section className="admin-card lessons-card"><div className="admin-card-title"><div className="admin-card-icon orange"><FileText size={18} /></div><div><h2>Aulas preparadas pela Davi</h2><p>Cada PDF fica ligado a um único idioma.</p></div><span className="lesson-count">{lessons.length} {lessons.length === 1 ? 'aula' : 'aulas'}</span></div>{lessons.length === 0 ? <div className="empty-lessons"><FileText size={23} /><p>Nenhuma aula adicionada ainda.</p><small>Envie o primeiro PDF acima para começar a montar a biblioteca.</small></div> : <div className="lesson-list">{lessons.map((lesson) => <div className="lesson-row" key={lesson.id}><span className="lesson-file-icon"><FileText size={18} /></span><span className="lesson-details"><strong>{lesson.title}</strong><small>{lesson.languages?.name ?? 'Idioma'} · adicionada em {new Date(lesson.created_at).toLocaleDateString('pt-BR')}</small></span><span className="davi-ready"><Sparkles size={13} /> Davi preparou</span><button className="delete-lesson" onClick={() => void removeLesson(lesson)} aria-label={'Remover ' + lesson.title}><Trash2 size={17} /></button></div>)}</div>}</section></div>;
}

export default App;
