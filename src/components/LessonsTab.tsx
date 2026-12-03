import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, BookOpen, Download, FileText, Sparkles } from 'lucide-react';
import daviImage from '@/assets/davi-neutra.jpg';
import { supabase } from '@/lib/supabase';
import { labelForLanguage, type Profile } from '@/lib/types';

type LessonRow = { id: string; title: string; pdf_path: string; created_at: string; languages: { name: string } | null };
type ViewerState = { lesson: LessonRow; stage: 'reading' | 'ready'; pdfUrl: string | null };

const READING_MS = 3200;

export default function LessonsTab({ profile }: { profile: Profile }) {
  const [lessons, setLessons] = useState<LessonRow[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [viewer, setViewer] = useState<ViewerState | null>(null);
  const timerRef = useRef<number | null>(null);

  const loadLessons = useCallback(async () => {
    if (!supabase) { setIsLoading(false); return; }
    const { data, error } = await supabase
      .from('lessons')
      .select('id, title, pdf_path, created_at, languages!inner(name)')
      .eq('published', true)
      .eq('languages.name', profile.learning_language)
      .order('created_at', { ascending: false });
    if (error) setLoadError(true);
    else setLessons((data ?? []) as LessonRow[]);
    setIsLoading(false);
  }, [profile.learning_language]);

  useEffect(() => {
    void loadLessons();
    return () => { if (timerRef.current) window.clearTimeout(timerRef.current); };
  }, [loadLessons]);

  const openLesson = async (lesson: LessonRow) => {
    if (timerRef.current) window.clearTimeout(timerRef.current);
    setViewer({ lesson, stage: 'reading', pdfUrl: null });
    if (supabase) {
      const { data } = await supabase.storage.from('lesson-pdfs').createSignedUrl(lesson.pdf_path, 3600);
      if (data?.signedUrl) {
        setViewer((current) => (current && current.lesson.id === lesson.id ? { ...current, pdfUrl: data.signedUrl } : current));
      }
    }
    timerRef.current = window.setTimeout(() => {
      setViewer((current) => (current && current.lesson.id === lesson.id ? { ...current, stage: 'ready' } : current));
    }, READING_MS);
  };

  const closeLesson = () => {
    if (timerRef.current) window.clearTimeout(timerRef.current);
    setViewer(null);
  };

  return (
    <div className="lessons-page">
      <section className="lessons-heading">
        <div>
          <div className="eyebrow"><span className="online-dot" /> Biblioteca da Davi</div>
          <h1>Aulas de <em>{labelForLanguage(profile.learning_language)}.</em></h1>
          <p>Antes de cada aula, a Davi lê o conteúdo para te preparar. Depois é só estudar.</p>
        </div>
        <div className="language-chip"><BookOpen size={15} /> {lessons.length} {lessons.length === 1 ? 'aula disponível' : 'aulas disponíveis'}</div>
      </section>

      {viewer ? (
        <section className="lesson-viewer">
          <div className="viewer-header">
            <button className="viewer-back" onClick={closeLesson} aria-label="Voltar para a lista de aulas"><ArrowLeft size={17} /></button>
            <div className="viewer-title">
              <strong>{viewer.lesson.title}</strong>
              <span>{labelForLanguage(viewer.lesson.languages?.name ?? profile.learning_language)} · aula preparada pela Davi</span>
            </div>
            <span className="davi-ready"><Sparkles size={13} /> Lida pela Davi</span>
          </div>
          <div className="viewer-body">
            {viewer.stage === 'reading' ? (
              <div className="davi-row">
                <div className="davi-reading-avatar"><img src={daviImage} alt="Davi lendo a aula" /></div>
                <div className="reading-bubble">
                  Um instante... estou lendo <strong>“{viewer.lesson.title}”</strong> para preparar sua aula
                  <span className="reading-dots"><span /><span /><span /></span>
                </div>
              </div>
            ) : (
              <>
                <div className="davi-row">
                  <div className="davi-ready-avatar"><img src={daviImage} alt="Davi" /></div>
                  <div className="reading-bubble">
                    Terminei de ler <strong>“{viewer.lesson.title}”</strong> e separei os pontos principais para você. Vamos estudar juntos!
                  </div>
                </div>
                {viewer.pdfUrl ? (
                  <>
                    <iframe className="pdf-frame" src={viewer.pdfUrl} title={viewer.lesson.title} />
                    <div className="viewer-actions">
                      <a className="download-button" href={viewer.pdfUrl} target="_blank" rel="noreferrer"><Download size={16} /> Abrir ou baixar o PDF</a>
                    </div>
                  </>
                ) : (
                  <div className="form-error" role="alert">Não conseguimos abrir o PDF desta aula agora. Tente novamente em instantes.</div>
                )}
              </>
            )}
          </div>
        </section>
      ) : (
        <section className="lesson-grid">
          {isLoading && <div className="lessons-note">Carregando suas aulas...</div>}
          {!isLoading && loadError && <div className="lessons-note error">Não foi possível carregar as aulas agora. Tente novamente.</div>}
          {!isLoading && !loadError && lessons.length === 0 && (
            <div className="lesson-empty">
              <FileText size={23} />
              <p>Nenhuma aula publicada ainda para este idioma.</p>
              <small>Assim que uma aula nova for preparada, ela aparece aqui.</small>
            </div>
          )}
          {!isLoading && !loadError && lessons.map((lesson) => (
            <article className="lesson-card" key={lesson.id}>
              <div className="lesson-card-icon"><FileText size={19} /></div>
              <h3>{lesson.title}</h3>
              <small>Adicionada em {new Date(lesson.created_at).toLocaleDateString('pt-BR')}</small>
              <button className="study-button" onClick={() => void openLesson(lesson)}>Estudar com a Davi <ArrowRight size={15} /></button>
            </article>
          ))}
        </section>
      )}
    </div>
  );
}
