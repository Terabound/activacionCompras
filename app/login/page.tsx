'use client';
import { useState } from 'react';

export default function Login() {
  const [user, setUser] = useState('');
  const [pass, setPass] = useState('');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault(); setErr(''); setBusy(true);
    try {
      const r = await fetch('/api/login', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ user, pass }) });
      if (r.ok) { location.href = '/'; return; }
      const j = await r.json().catch(() => ({}));
      setErr(j.error || 'No se pudo ingresar');
    } catch { setErr('Sin conexión con el servidor'); }
    setBusy(false);
  }

  return (
    <main className="lg-wrap">
      <video className="lg-video" src="/login.mp4" autoPlay muted loop playsInline onError={e => ((e.target as HTMLVideoElement).style.display = 'none')} />
      <div className="lg-shade" />
      <form className="lg-card" onSubmit={submit}>
        <div className="lg-brand">Terabound</div>
        <h1>Activación de Compras</h1>
        <p>Agentes que coordinan con proveedores, Compras y solicitantes cada línea de OC hasta el retiro.</p>
        <label>Usuario<input value={user} onChange={e => setUser(e.target.value)} autoComplete="username" required autoFocus /></label>
        <label>Clave<input type="password" value={pass} onChange={e => setPass(e.target.value)} autoComplete="current-password" required /></label>
        {err && <div className="lg-err" role="alert">{err}</div>}
        <button disabled={busy}>{busy ? 'Ingresando…' : 'Ingresar'}</button>
      </form>
    </main>
  );
}
