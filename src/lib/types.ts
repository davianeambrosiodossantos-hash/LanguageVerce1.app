export type LanguageRecord = { id: string; name: string; code: string; is_active: boolean; sort_order: number };
export type Profile = { id: string; display_name: string; native_language: string; learning_language: string };
export type AdminLesson = { id: string; title: string; pdf_path: string; published: boolean; davi_ready_at: string; created_at: string; languages: { name: string }[] };

const languageLabels: Record<string, string> = { Português: 'Português', English: 'Inglês', Français: 'Francês' };
export const labelForLanguage = (name: string) => languageLabels[name] ?? name;
