import { useState } from 'react'
import { Link, useNavigate, useSearchParams, Navigate } from 'react-router-dom'
import { Home, Briefcase, Building2 } from 'lucide-react'
import { signIn, signUp, resetPassword } from '../../lib/api'
import { useAuth } from '../../lib/auth'
import { Field, Alert } from '../../components/ui'
import { Logo } from '../../components/Layout'

const nice = (e) => {
  const m = e?.code || e?.message || ''
  if (m.includes('invalid-credential') || m.includes('wrong-password') || m.includes('user-not-found')) return 'Wrong email or password'
  if (m.includes('email-already-in-use')) return 'This email is already registered — please sign in'
  if (m.includes('weak-password')) return 'Password must be at least 6 characters'
  if (m.includes('too-many-requests')) return 'Too many attempts. Please wait a few minutes.'
  return e?.message || 'Something went wrong'
}

function Shell({ title, sub, children }) {
  return (
    <div className="flex min-h-[80vh] items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
        <div className="mb-6 flex justify-center"><Logo /></div>
        <div className="card p-8">
          <h1 className="text-3xl font-semibold text-forest-900">{title}</h1>
          {sub && <p className="mt-1 text-sm text-ink/60">{sub}</p>}
          <div className="mt-6">{children}</div>
        </div>
      </div>
    </div>
  )
}

export function Login() {
  const [params] = useSearchParams()
  const next = params.get('next')
  const { user } = useAuth()
  const nav = useNavigate()
  const [email, setEmail] = useState('')
  const [pw, setPw] = useState('')
  const [err, setErr] = useState('')
  const [msg, setMsg] = useState('')
  const [busy, setBusy] = useState(false)

  if (user) return <Navigate to={next || (user.role === 'admin' ? '/admin' : '/dashboard')} replace />

  const submit = async (e) => {
    e.preventDefault(); setErr(''); setBusy(true)
    try { await signIn(email.trim(), pw); nav(next || '/dashboard') }
    catch (e2) { setErr(nice(e2)) }
    finally { setBusy(false) }
  }
  const forgot = async () => {
    setErr(''); setMsg('')
    if (!email) return setErr('Enter your email first')
    try { await resetPassword(email.trim()); setMsg('Password reset link sent to your email.') } catch (e2) { setErr(nice(e2)) }
  }

  return (
    <Shell title="Welcome back" sub="Sign in to manage your listings.">
      <form onSubmit={submit} className="space-y-4">
        <Field label="Email"><input className="input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required autoComplete="email" /></Field>
        <Field label="Password"><input className="input" type="password" value={pw} onChange={(e) => setPw(e.target.value)} required autoComplete="current-password" /></Field>
        {err && <Alert kind="error">{err}</Alert>}
        {msg && <Alert>{msg}</Alert>}
        <button className="btn-primary w-full" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</button>
        <div className="flex justify-between text-sm">
          <button type="button" onClick={forgot} className="font-semibold text-forest-700 hover:underline">Forgot password?</button>
          <Link to={`/signup${next ? `?next=${encodeURIComponent(next)}` : ''}`} className="font-semibold text-forest-700 hover:underline">Create account</Link>
        </div>
      </form>
    </Shell>
  )
}

const ROLES = [
  { value: 'owner', label: 'Owner / Seller', desc: 'List your own property', icon: Home },
  { value: 'dealer', label: 'Dealer / Broker', desc: 'List authorised properties', icon: Briefcase },
  { value: 'builder', label: 'Builder / Developer', desc: 'Submit new projects', icon: Building2 },
]

export function Signup() {
  const [params] = useSearchParams()
  const next = params.get('next')
  const { user } = useAuth()
  const nav = useNavigate()
  const [f, setF] = useState({ role: params.get('role') || 'owner', name: '', phone: '', email: '', password: '', agree: false })
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState(false)

  if (user) return <Navigate to={next || '/dashboard'} replace />

  const submit = async (e) => {
    e.preventDefault(); setErr('')
    if (!/^[6-9]\d{9}$/.test(f.phone)) return setErr('Enter a valid 10-digit mobile number')
    if (f.password.length < 6) return setErr('Password must be at least 6 characters')
    if (!f.agree) return setErr('Please accept the listing rules')
    setBusy(true)
    try {
      await signUp({ email: f.email.trim(), password: f.password, name: f.name.trim(), phone: f.phone, role: f.role })
      nav(next || (f.role === 'builder' ? '/post-project' : '/post-property'))
    } catch (e2) { setErr(nice(e2)) }
    finally { setBusy(false) }
  }

  return (
    <Shell title="Create your account" sub="Free for owners. Your phone number stays private.">
      <form onSubmit={submit} className="space-y-4">
        <div>
          <span className="label">I am a</span>
          <div className="grid gap-2">
            {ROLES.map(({ value, label, desc, icon: Icon }) => (
              <button type="button" key={value} onClick={() => setF({ ...f, role: value })}
                className={`flex items-center gap-3 rounded-xl border p-3 text-left transition ${f.role === value ? 'border-forest-700 bg-forest-50' : 'border-sand-200 hover:border-forest-200'}`}>
                <Icon size={20} className="text-forest-700" />
                <span><span className="block text-sm font-bold">{label}</span><span className="text-xs text-ink/60">{desc}</span></span>
              </button>
            ))}
          </div>
        </div>
        <Field label={f.role === 'builder' ? 'Company / developer name' : 'Full name'}><input className="input" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} required maxLength={80} /></Field>
        <Field label="Mobile number" hint="Used only by our team and for private calling — never shown publicly.">
          <input className="input" inputMode="numeric" value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value.replace(/\D/g, '').slice(0, 10) })} required />
        </Field>
        <Field label="Email"><input className="input" type="email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} required autoComplete="email" /></Field>
        <Field label="Password"><input className="input" type="password" value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} required autoComplete="new-password" /></Field>
        <label className="flex items-start gap-2 text-xs text-ink/60">
          <input type="checkbox" className="mt-0.5" checked={f.agree} onChange={(e) => setF({ ...f, agree: e.target.checked })} />
          <span>I agree to the <Link to="/policies#terms" target="_blank" className="underline">listing rules</Link> and <Link to="/policies#privacy" target="_blank" className="underline">privacy policy</Link>.</span>
        </label>
        {err && <Alert kind="error">{err}</Alert>}
        <button className="btn-primary w-full" disabled={busy}>{busy ? 'Creating…' : 'Create account'}</button>
        <p className="text-center text-sm">Already registered? <Link to="/login" className="font-semibold text-forest-700 hover:underline">Sign in</Link></p>
      </form>
    </Shell>
  )
}
