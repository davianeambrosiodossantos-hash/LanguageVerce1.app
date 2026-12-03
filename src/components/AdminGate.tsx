import { useEffect, useState, type FormEvent, type ReactNode } from 'react';
import { ArrowRight, Eye, EyeOff, LockKeyhole, Sparkles } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { sha256Hex } from '@/lib/admin';

const UNLOCK_KEY = 'lv-admin-unlocked';
type GateStage = 'checking' | 'define' | 'enter' | 'unlocked';

export default function AdminGate({ email, children }: { email: string; children: ReactNode }) {
  const [stage, setStage] = useState<GateStage>(() => (sessionStorage.getItem(UNLOCK_KEY) === '1' ? 'unlocked' : 'checking'));
  const [gateError, setGateError] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (stage !== 'checking') return;
    if (!supabase) { setStage('enter'); return; }
    let isMounted = true;
    void (async () => {
      const { data, error } = await supabase.rpc('admin_password_is_set');
      if (!isMounted) return;
      if (error) { setGateError('Não foi possível verificar o acesso agora. Tente novamente.'); setStage('enter'); return; }
      setStage(data ? 'enter' : 'define');
    })();
    return () => { isMounted = false; };
  }, [stage]);

  const unlock = () => { sessionStorage.setItem(UNLOCK_KEY, '1'); setStage('unlocked'); };

  const handleDefinePassword = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault(); setGateError('');
    if (password.length < 6) { setGateError('A senha precisa ter pelo menos 6 caracteres.'); return; }
    if (password !== confirmPassword) { setGateError('As duas senhas precisam ser iguais.'); return; }
    if (!supabase) { setGateError('O espaço de dados ainda não está conectado neste preview.'); return; }
    setIsSubmitting(true);
    const hash = await sha256Hex(password);
    const { error } = await supabase.rpc('set_admin_password', { new_hash: hash });
    setIsSubmitting(false);
    if (error) { setGateError('Não foi possível salvar a senha agora. Tente novamente.'); return; }
    setPassword(''); setConfirmPassword(''); unlock();
  };

  const handleEnterPassword = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault(); setGateError('');
    if (!supabase) { setGateError('O espaço de dados ainda não está conectado neste preview.'); return; }
    setIsSubmitting(true);
    const hash = await sha256Hex(password);
    const { data, error } = await supabase.rpc('verify_admin_password', { candidate_hash: hash });
    setIsSubmitting(false);
    if (error || !data) { setGateError('Senha incorreta. Tente novamente.'); return; }
    setPassword(''); unlock();
  };

  if (stage === 'unlocked') return <>{children}</>;

  if (stage === 'checking') {
    return <div className="admin-gate-loading"><Sparkles size={20} /> Verificando seu acesso...</div>;
  }

  const isDefine = stage === 'define';
  return (
    <div className="admin-gate">
      <div className="admin-gate-icon"><LockKeyhole size={21} /></div>
      <h2>{isDefine ? 'Crie a senha do painel' : 'Painel protegido por senha'}</h2>
      <p>{isDefine
        ? 'Esta é a primeira vez por aqui. Defina uma senha para proteger o painel — você vai usá-la em todos os próximos acessos.'
        : 'Digite a senha que você definiu para abrir o painel.'}</p>
      <form onSubmit={isDefine ? handleDefinePassword : handleEnterPassword}>
        <label className="field-label" htmlFor="admin-password">{isDefine ? 'Sua nova senha' : 'Senha do painel'}</label>
        <div className="input-wrap">
          <LockKeyhole size={18} />
          <input
            id="admin-password"
            type={showPassword ? 'text' : 'password'}
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            placeholder={isDefine ? 'Mínimo de 6 caracteres' : 'Senha do painel'}
            minLength={isDefine ? 6 : undefined}
            autoComplete={isDefine ? 'new-password' : 'current-password'}
            required
          />
          <button type="button" className="input-action" onClick={() => setShowPassword(!showPassword)} aria-label={showPassword ? 'Ocultar senha' : 'Mostrar senha'}>
            {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        </div>
        {isDefine && (
          <>
            <label className="field-label" htmlFor="admin-confirm">Confirme a senha</label>
            <div className="input-wrap">
              <LockKeyhole size={18} />
              <input
                id="admin-confirm"
                type={showPassword ? 'text' : 'password'}
                value={confirmPassword}
                onChange={(event) => setConfirmPassword(event.target.value)}
                placeholder="Repita a senha"
                minLength={6}
                autoComplete="new-password"
                required
              />
            </div>
          </>
        )}
        {gateError && <div className="form-error" role="alert">{gateError}</div>}
        <button className="primary-button gate-button" type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'Verificando...' : isDefine ? 'Salvar senha e abrir painel' : 'Abrir painel'} <ArrowRight size={17} />
        </button>
      </form>
    </div>
  );
}
