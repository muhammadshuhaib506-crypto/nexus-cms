import { useState, type FormEvent } from "react";
import { Navigate, useLocation, useNavigate } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { Lock } from "lucide-react";
import { useAuth } from "../auth";
import { Spinner } from "../ui";
import { useSettings } from "@/lib/queries";
import { supabase, supabaseConfigured } from "@/lib/supabase";

export default function Login() {
  const { session, isAdmin, signIn, loading } = useAuth();
  const { data: settings } = useSettings();
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as { from?: string } | null)?.from ?? "/admin";
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  if (!loading && session && isAdmin) return <Navigate to={from} replace />;

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setInfo(null);
    if (!email.trim() || !password) return setError("Enter your email and password.");
    setBusy(true);
    const err = await signIn(email.trim(), password);
    setBusy(false);
    if (err) setError(err);
    else navigate(from, { replace: true });
  }

  async function forgot() {
    setError(null);
    if (!email.trim()) return setError("Enter your email above first, then click “Forgot password”.");
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), { redirectTo: `${window.location.origin}/admin/reset-password` });
    if (error) setError(error.message);
    else setInfo("If this email has an admin account, a password reset link has been sent.");
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-secondary px-4">
      <Helmet>
        <title>Admin login — {settings?.site_name ?? "Website"}</title>
        <meta name="robots" content="noindex" />
      </Helmet>
      <div className="w-full max-w-sm">
        <div className="mb-8 text-center">
          {settings?.logo_url && <img src={settings.logo_url} alt={settings.site_name} className="mx-auto h-14 object-contain" />}
          <p className="eyebrow mt-4 text-earth">Website admin</p>
        </div>
        {!supabaseConfigured && (
          <p className="mb-4 rounded border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900">
            The admin dashboard is not connected to its database yet. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in the hosting settings and redeploy.
          </p>
        )}
        <form onSubmit={onSubmit} className="admin-card space-y-5 p-6 shadow-sm" noValidate>
          <div>
            <label htmlFor="email" className="admin-label">Email</label>
            <input id="email" type="email" autoComplete="username" className="admin-input" value={email} onChange={(e) => setEmail(e.target.value)} />
          </div>
          <div>
            <label htmlFor="password" className="admin-label">Password</label>
            <input id="password" type="password" autoComplete="current-password" className="admin-input" value={password} onChange={(e) => setPassword(e.target.value)} />
          </div>
          {error && <p className="text-sm text-destructive" role="alert">{error}</p>}
          {info && <p className="text-sm text-emerald-700" role="status">{info}</p>}
          <button type="submit" className="btn btn-primary w-full" disabled={busy}>
            {busy ? <Spinner /> : <Lock className="h-4 w-4" />} Sign in
          </button>
          <button type="button" onClick={forgot} className="block w-full text-center text-xs text-muted-foreground hover:text-foreground">Forgot password?</button>
        </form>
        <p className="mt-6 text-center text-xs text-muted-foreground"><a href="/" className="hover:text-foreground">← Back to website</a></p>
      </div>
    </main>
  );
}

export function ResetPassword() {
  const navigate = useNavigate();
  const [pw, setPw] = useState("");
  const [pw2, setPw2] = useState("");
  const [msg, setMsg] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (pw.length < 8) return setMsg("Use at least 8 characters.");
    if (pw !== pw2) return setMsg("Passwords do not match.");
    setBusy(true);
    const { error } = await supabase.auth.updateUser({ password: pw });
    setBusy(false);
    if (error) return setMsg(error.message);
    navigate("/admin", { replace: true });
  }
  return (
    <main className="flex min-h-screen items-center justify-center bg-secondary px-4">
      <form onSubmit={onSubmit} className="admin-card w-full max-w-sm space-y-5 p-6">
        <h1 className="font-display text-2xl">Set a new password</h1>
        <input type="password" className="admin-input" placeholder="New password" value={pw} onChange={(e) => setPw(e.target.value)} autoComplete="new-password" />
        <input type="password" className="admin-input" placeholder="Repeat password" value={pw2} onChange={(e) => setPw2(e.target.value)} autoComplete="new-password" />
        {msg && <p className="text-sm text-destructive">{msg}</p>}
        <button className="btn btn-primary w-full" disabled={busy}>{busy && <Spinner />} Save password</button>
      </form>
    </main>
  );
}
