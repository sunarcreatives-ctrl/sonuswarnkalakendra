"use client";
import { useState } from "react";
import type { SupabaseClient } from "@supabase/supabase-js";
import { Upload } from "lucide-react";
import type { Settings } from "@/lib/types";
import { errText, removeImage, uploadImage } from "./helpers";
import type { Notify } from "./AdminApp";

type Form = Omit<Settings, "id">;

const EMPTY: Form = {
  shop_name: "SONU SWARNKALA KENDRA",
  logo_url: null,
  phone_number: "",
  whatsapp_number: "",
  address: "",
  maps_url: "",
  instagram_url: "",
  opening_hours: "",
  homepage_tagline: "",
  homepage_description: "",
  footer_text: "",
};

const FIELDS: { key: keyof Form; label: string; hint?: string; area?: boolean; type?: string }[] = [
  { key: "shop_name", label: "Shop name" },
  { key: "phone_number", label: "Phone number", hint: "Jaise 9876543210. Call Now button isi se chalega.", type: "tel" },
  { key: "whatsapp_number", label: "WhatsApp number", hint: "Message Now button isi se chalega.", type: "tel" },
  { key: "address", label: "Shop address", area: true },
  { key: "maps_url", label: "Google Maps link", hint: "Google Maps me dukaan kholo, Share dabao, link copy karke yahan paste karo.", type: "url" },
  { key: "instagram_url", label: "Instagram link", type: "url" },
  { key: "opening_hours", label: "Opening hours", hint: "Jaise: Mon-Sat 10:00 AM - 8:00 PM", area: true },
  { key: "homepage_tagline", label: "Homepage tagline" },
  { key: "homepage_description", label: "Homepage description", area: true },
  { key: "footer_text", label: "Footer text", area: true },
];

type Props = { sb: SupabaseClient; settings: Settings | null; reload: () => Promise<void>; notify: Notify };

export default function SettingsPanel({ sb, settings, reload, notify }: Props) {
  const [form, setForm] = useState<Form>(() => {
    const merged: any = { ...EMPTY };
    if (settings) for (const k of Object.keys(EMPTY)) merged[k] = (settings as any)[k] ?? (EMPTY as any)[k];
    return merged as Form;
  });
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);

  async function save() {
    setBusy(true);
    try {
      let logo_url = form.logo_url;
      if (logoFile) {
        const url = await uploadImage(sb, logoFile, "logo");
        if (form.logo_url) await removeImage(sb, form.logo_url);
        logo_url = url;
      }
      const clean: any = { id: 1, logo_url, updated_at: new Date().toISOString() };
      for (const k of Object.keys(EMPTY) as (keyof Form)[]) {
        if (k === "logo_url") continue;
        const v = (form[k] as string | null) ?? "";
        clean[k] = v.trim() === "" ? null : v.trim();
      }
      const { error } = await sb.from("settings").upsert(clean);
      if (error) throw error;
      setForm({ ...form, logo_url });
      setLogoFile(null);
      notify("ok", "Settings save ho gayi. Website par 20-30 second me dikhengi.");
      reload();
    } catch (e) {
      notify("err", errText(e));
    }
    setBusy(false);
  }

  const logoPreview = logoFile ? URL.createObjectURL(logoFile) : form.logo_url || "/logo.jpeg";

  return (
    <div className="space-y-6">
      <h1 className="font-serif text-3xl font-semibold text-champagne">Website settings</h1>
      <div className="glass space-y-5 p-5 sm:p-7">
        <div className="flex items-center gap-4">
          <span className="h-20 w-20 shrink-0 overflow-hidden rounded-full bg-white">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={logoPreview} alt="Logo" className="h-full w-full scale-110 object-cover object-[55%_50%]" />
          </span>
          <div>
            <p className="label !mb-2">Logo</p>
            <label className="btn-ghost cursor-pointer">
              <Upload size={16} /> Logo badlo
              <input type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={(e) => setLogoFile(e.target.files?.[0] || null)} />
            </label>
          </div>
        </div>

        {FIELDS.map((f) => (
          <div key={f.key}>
            <label className="label" htmlFor={f.key}>{f.label}</label>
            {f.area ? (
              <textarea id={f.key} rows={3} className="input" value={(form[f.key] as string) || ""} onChange={(e) => setForm({ ...form, [f.key]: e.target.value })} />
            ) : (
              <input id={f.key} type={f.type || "text"} className="input" value={(form[f.key] as string) || ""} onChange={(e) => setForm({ ...form, [f.key]: e.target.value })} />
            )}
            {f.hint && <p className="mt-1 text-xs text-ivory/45">{f.hint}</p>}
          </div>
        ))}

        <button className="btn-gold" disabled={busy} onClick={save}>{busy ? "Saving..." : "Save settings"}</button>
      </div>
    </div>
  );
}
