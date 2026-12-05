"use client";
import { useCallback, useEffect, useState } from "react";
import type { Session, SupabaseClient } from "@supabase/supabase-js";
import { LayoutDashboard, LogOut, Package, Settings as Cog, Tags } from "lucide-react";
import { getBrowserClient } from "@/lib/supabase";
import type { Category, Product, Settings } from "@/lib/types";
import { errText } from "./helpers";
import Overview from "./Overview";
import ProductsPanel from "./ProductsPanel";
import CategoriesPanel from "./CategoriesPanel";
import SettingsPanel from "./SettingsPanel";

export type Notify = (type: "ok" | "err", text: string) => void;
type Tab = "overview" | "products" | "categories" | "settings";

export default function AdminApp() {
  const sb = getBrowserClient();
  const [session, setSession] = useState<Session | null>(null);
  const [ready, setReady] = useState(false);
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);
  const [recovery, setRecovery] = useState(false);

  useEffect(() => {
    if (!sb) return;
    sb.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setReady(true);
    });
    const { data: sub } = sb.auth.onAuthStateChange((event, s) => {
      setSession(s);
      if (event === "PASSWORD_RECOVERY") setRecovery(true);
    });
    return () => sub.subscription.unsubscribe();
  }, [sb]);

  useEffect(() => {
    if (!sb || !session) {
      setIsAdmin(null);
      return;
    }
    sb.from("admins")
      .select("user_id")
      .eq("user_id", session.user.id)
      .maybeSingle()
      .then(({ data }) => setIsAdmin(Boolean(data)));
  }, [sb, session]);

  if (!sb) {
    return (
      <Shell>
        <p className="text-center text-ivory/80">
          Supabase abhi connect nahi hai. Vercel me <b>NEXT_PUBLIC_SUPABASE_URL</b> aur{" "}
          <b>NEXT_PUBLIC_SUPABASE_ANON_KEY</b> daalo, phir dobara deploy karo.
        </p>
      </Shell>
    );
  }
  if (!ready) return <Shell><p className="text-center text-ivory/70">Loading...</p></Shell>;
  if (!session) return <Shell><LoginForm sb={sb} /></Shell>;
  if (recovery) return <Shell><NewPassword sb={sb} done={() => setRecovery(false)} /></Shell>;
  if (isAdmin === null) return <Shell><p className="text-center text-ivory/70">Checking access...</p></Shell>;
  if (!isAdmin) {
    return (
      <Shell>
        <p className="text-center text-ivory/80">
          Ye account admin nahi hai. Admin list me apna email jodne ke liye README ka step 4 dekho.
        </p>
        <button className="btn-ghost mx-auto mt-5" onClick={() => sb.auth.signOut()}>
          Log out
        </button>
      </Shell>
    );
  }
  return <Dashboard sb={sb} email={session.user.email || ""} />;
}

function Shell({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-ink px-4 py-10">
      <div className="glass w-full max-w-md p-7 sm:p-9">
        <h1 className="gold-text mb-1 text-center font-serif text-3xl font-semibold">Admin</h1>
        <p className="mb-6 text-center text-sm text-ivory/55">Sonu Swarnkala Kendra</p>
        {children}
      </div>
    </div>
  );
}

function LoginForm({ sb }: { sb: SupabaseClient }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  async function login(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setMsg(null);
    const { error } = await sb.auth.signInWithPassword({ email: email.trim(), password });
    if (error) setMsg({ ok: false, text: "Email ya password galat hai." });
    setBusy(false);
  }
  async function reset() {
    if (!email.trim()) return setMsg({ ok: false, text: "Pehle apna email upar likho." });
    const { error } = await sb.auth.resetPasswordForEmail(email.trim(), {
      redirectTo: `${window.location.origin}/admin`,
    });
    setMsg(
      error
        ? { ok: false, text: errText(error) }
        : { ok: true, text: "Password reset ka link email par bhej diya gaya hai." }
    );
  }
  return (
    <form onSubmit={login} className="space-y-4">
      <div>
        <label className="label" htmlFor="email">Email</label>
        <input id="email" type="email" required autoComplete="email" className="input" value={email} onChange={(e) => setEmail(e.target.value)} />
      </div>
      <div>
        <label className="label" htmlFor="password">Password</label>
        <input id="password" type="password" required autoComplete="current-password" className="input" value={password} onChange={(e) => setPassword(e.target.value)} />
      </div>
      {msg && <p className={`text-sm ${msg.ok ? "text-emerald-300" : "text-red-300"}`}>{msg.text}</p>}
      <button className="btn-gold w-full" disabled={busy}>{busy ? "Logging in..." : "Log in"}</button>
      <button type="button" onClick={reset} className="block w-full text-center text-sm text-champagne/80 hover:text-champagne">
        Password bhool gaye?
      </button>
    </form>
  );
}

function NewPassword({ sb, done }: { sb: SupabaseClient; done: () => void }) {
  const [pw, setPw] = useState("");
  const [msg, setMsg] = useState("");
  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (pw.length < 8) return setMsg("Password kam se kam 8 akshar ka rakho.");
    const { error } = await sb.auth.updateUser({ password: pw });
    if (error) setMsg(errText(error));
    else done();
  }
  return (
    <form onSubmit={save} className="space-y-4">
      <p className="text-sm text-ivory/70">Naya password set karo.</p>
      <input type="password" className="input" value={pw} onChange={(e) => setPw(e.target.value)} autoComplete="new-password" />
      {msg && <p className="text-sm text-red-300">{msg}</p>}
      <button className="btn-gold w-full">Save password</button>
    </form>
  );
}

function Dashboard({ sb, email }: { sb: SupabaseClient; email: string }) {
  const [tab, setTab] = useState<Tab>("overview");
  const [cats, setCats] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [settings, setSettings] = useState<Settings | null>(null);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [newSignal, setNewSignal] = useState(0);

  const notify: Notify = useCallback((type, text) => {
    setToast({ type, text });
    setTimeout(() => setToast(null), 4000);
  }, []);

  const reload = useCallback(async () => {
    const [c, p, s] = await Promise.all([
      sb.from("categories").select("*").order("sort_order").order("created_at"),
      sb.from("products").select("*").order("created_at", { ascending: false }),
      sb.from("settings").select("*").eq("id", 1).maybeSingle(),
    ]);
    if (c.error || p.error || s.error) notify("err", errText(c.error || p.error || s.error));
    setCats((c.data || []) as Category[]);
    setProducts((p.data || []) as Product[]);
    setSettings((s.data || null) as Settings | null);
    setLoading(false);
  }, [sb, notify]);

  useEffect(() => {
    reload();
  }, [reload]);

  const tabs: { id: Tab; label: string; icon: any }[] = [
    { id: "overview", label: "Overview", icon: LayoutDashboard },
    { id: "products", label: "Products", icon: Package },
    { id: "categories", label: "Categories", icon: Tags },
    { id: "settings", label: "Settings", icon: Cog },
  ];

  function go(t: Tab, startNew = false) {
    setTab(t);
    if (startNew) setNewSignal(1);
  }

  return (
    <div className="min-h-screen bg-ink pb-24 text-ivory md:pb-0">
      <div className="mx-auto flex max-w-6xl flex-col md:flex-row md:gap-6 md:p-6">
        <aside className="glass-soft hidden w-56 shrink-0 flex-col p-4 md:flex md:self-start">
          <p className="gold-text mb-1 font-serif text-xl font-semibold">Admin</p>
          <p className="mb-5 truncate text-xs text-ivory/50">{email}</p>
          <nav className="flex flex-col gap-1">
            {tabs.map((t) => (
              <button key={t.id} onClick={() => go(t.id)} className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm ${tab === t.id ? "bg-champagne/15 text-champagne" : "text-ivory/75 hover:bg-white/5"}`}>
                <t.icon size={17} /> {t.label}
              </button>
            ))}
          </nav>
          <a href="/" target="_blank" className="mt-5 text-sm text-champagne/80 hover:text-champagne">Website dekho</a>
          <button onClick={() => sb.auth.signOut()} className="btn-ghost mt-4 w-full"><LogOut size={15} /> Log out</button>
        </aside>

        <main className="min-w-0 flex-1 p-4 md:p-0">
          <div className="mb-4 flex items-center justify-between md:hidden">
            <p className="gold-text font-serif text-xl font-semibold">Admin</p>
            <div className="flex items-center gap-3">
              <a href="/" target="_blank" className="text-sm text-champagne/80">Website</a>
              <button onClick={() => sb.auth.signOut()} className="text-sm text-ivory/70">Log out</button>
            </div>
          </div>
          {loading ? (
            <p className="text-ivory/60">Loading...</p>
          ) : tab === "overview" ? (
            <Overview cats={cats} products={products} go={go} />
          ) : tab === "products" ? (
            <ProductsPanel sb={sb} cats={cats} products={products} reload={reload} notify={notify} newSignal={newSignal} onHandled={() => setNewSignal(0)} />
          ) : tab === "categories" ? (
            <CategoriesPanel sb={sb} cats={cats} products={products} reload={reload} notify={notify} />
          ) : (
            <SettingsPanel sb={sb} settings={settings} reload={reload} notify={notify} />
          )}
        </main>
      </div>

      <nav className="glass fixed inset-x-3 bottom-3 z-40 flex justify-around rounded-2xl p-1.5 md:hidden" aria-label="Admin">
        {tabs.map((t) => (
          <button key={t.id} onClick={() => go(t.id)} className={`flex flex-1 flex-col items-center gap-0.5 rounded-xl py-2 text-[11px] ${tab === t.id ? "bg-champagne/15 text-champagne" : "text-ivory/70"}`}>
            <t.icon size={18} /> {t.label}
          </button>
        ))}
      </nav>

      {toast && (
        <div role="status" className={`fixed left-1/2 top-4 z-50 w-[92%] max-w-md -translate-x-1/2 rounded-xl border px-4 py-3 text-sm shadow-xl ${toast.type === "ok" ? "border-emerald-400/40 bg-emerald-950/90 text-emerald-100" : "border-red-400/40 bg-red-950/90 text-red-100"}`}>
          {toast.text}
        </div>
      )}
    </div>
  );
}
