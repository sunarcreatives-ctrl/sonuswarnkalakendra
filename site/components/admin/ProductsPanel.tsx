"use client";
import { useEffect, useMemo, useState } from "react";
import type { SupabaseClient } from "@supabase/supabase-js";
import { Eye, EyeOff, Pencil, Plus, Trash2, Upload } from "lucide-react";
import type { Category, Product } from "@/lib/types";
import { formatPrice } from "@/lib/contact";
import { errText, removeImage, uploadImage } from "./helpers";
import type { Notify } from "./AdminApp";

type Draft = {
  id?: string;
  name: string;
  description: string;
  category_id: string;
  price: string;
  show_price: boolean;
  is_published: boolean;
  image_url: string | null;
};

const blank: Draft = {
  name: "",
  description: "",
  category_id: "",
  price: "",
  show_price: false,
  is_published: true,
  image_url: null,
};

type Props = {
  sb: SupabaseClient;
  cats: Category[];
  products: Product[];
  reload: () => Promise<void>;
  notify: Notify;
  newSignal: number;
  onHandled: () => void;
};

export default function ProductsPanel({ sb, cats, products, reload, notify, newSignal, onHandled }: Props) {
  const [draft, setDraft] = useState<Draft | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [filter, setFilter] = useState("all");

  useEffect(() => {
    if (newSignal > 0) {
      setDraft({ ...blank, category_id: cats[0]?.id || "" });
      setFile(null);
      onHandled();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [newSignal]);

  const previewUrl = useMemo(() => (file ? URL.createObjectURL(file) : draft?.image_url || null), [file, draft?.image_url]);
  useEffect(() => () => { if (file && previewUrl) URL.revokeObjectURL(previewUrl); }, [file, previewUrl]);

  const catName = (id: string | null) => cats.find((c) => c.id === id)?.name || "No category";
  const list = filter === "all" ? products : products.filter((p) => p.category_id === filter);

  function edit(p: Product) {
    setFile(null);
    setDraft({
      id: p.id,
      name: p.name,
      description: p.description || "",
      category_id: p.category_id || "",
      price: p.price != null ? String(p.price) : "",
      show_price: p.show_price,
      is_published: p.is_published,
      image_url: p.image_url,
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function save() {
    if (!draft) return;
    if (!draft.name.trim()) return notify("err", "Product ka naam likho.");
    if (!draft.image_url && !file) return notify("err", "Product ki photo chuno.");
    if (draft.price !== "" && (isNaN(Number(draft.price)) || Number(draft.price) < 0)) return notify("err", "Price sahi number me likho.");
    setBusy(true);
    try {
      let image_url = draft.image_url;
      if (file) {
        const newUrl = await uploadImage(sb, file, "products");
        if (draft.image_url) await removeImage(sb, draft.image_url);
        image_url = newUrl;
      }
      const row = {
        name: draft.name.trim(),
        description: draft.description.trim() || null,
        category_id: draft.category_id || null,
        price: draft.price === "" ? null : Number(draft.price),
        show_price: draft.show_price,
        is_published: draft.is_published,
        image_url,
        updated_at: new Date().toISOString(),
      };
      const { error } = draft.id
        ? await sb.from("products").update(row).eq("id", draft.id)
        : await sb.from("products").insert(row);
      if (error) throw error;
      notify("ok", draft.id ? "Product update ho gaya." : "Product add ho gaya.");
      setDraft(null);
      setFile(null);
      await reload();
    } catch (e) {
      notify("err", errText(e));
    }
    setBusy(false);
  }

  async function togglePublish(p: Product) {
    const { error } = await sb.from("products").update({ is_published: !p.is_published, updated_at: new Date().toISOString() }).eq("id", p.id);
    if (error) return notify("err", errText(error));
    notify("ok", p.is_published ? "Product hide ho gaya." : "Product publish ho gaya.");
    reload();
  }

  async function remove(p: Product) {
    if (!window.confirm(`"${p.name}" hamesha ke liye delete karna hai?`)) return;
    const { error } = await sb.from("products").delete().eq("id", p.id);
    if (error) return notify("err", errText(error));
    await removeImage(sb, p.image_url);
    notify("ok", "Product delete ho gaya.");
    reload();
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-serif text-3xl font-semibold text-champagne">Products</h1>
        <button className="btn-gold" onClick={() => { setDraft({ ...blank, category_id: cats[0]?.id || "" }); setFile(null); }}>
          <Plus size={16} /> Add Product
        </button>
      </div>

      {draft && (
        <div className="glass grid gap-6 p-5 sm:p-7 lg:grid-cols-[1fr_260px]">
          <div className="space-y-4">
            <h2 className="font-serif text-2xl text-champagne">{draft.id ? "Edit product" : "New product"}</h2>
            <div>
              <label className="label" htmlFor="pname">Name</label>
              <input id="pname" className="input" value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} />
            </div>
            <div>
              <label className="label" htmlFor="pdesc">Short description (optional)</label>
              <textarea id="pdesc" rows={2} className="input" value={draft.description} onChange={(e) => setDraft({ ...draft, description: e.target.value })} />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="label" htmlFor="pcat">Category</label>
                <select id="pcat" className="input" value={draft.category_id} onChange={(e) => setDraft({ ...draft, category_id: e.target.value })}>
                  <option value="">No category</option>
                  {cats.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </div>
              <div>
                <label className="label" htmlFor="pprice">Price in ₹ (optional)</label>
                <input id="pprice" inputMode="decimal" className="input" value={draft.price} onChange={(e) => setDraft({ ...draft, price: e.target.value })} />
              </div>
            </div>
            <label className="flex items-center gap-3 text-sm">
              <input type="checkbox" className="h-4 w-4 accent-[#D6B879]" checked={draft.show_price} onChange={(e) => setDraft({ ...draft, show_price: e.target.checked })} />
              Website par price dikhao
            </label>
            <label className="flex items-center gap-3 text-sm">
              <input type="checkbox" className="h-4 w-4 accent-[#D6B879]" checked={draft.is_published} onChange={(e) => setDraft({ ...draft, is_published: e.target.checked })} />
              Publish karo (band karoge to product hide rahega)
            </label>
            <div>
              <label className="label">Photo (JPG, PNG, WebP)</label>
              <label className="btn-ghost cursor-pointer">
                <Upload size={16} /> {draft.image_url || file ? "Photo badlo" : "Photo chuno"}
                <input type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={(e) => setFile(e.target.files?.[0] || null)} />
              </label>
            </div>
            <div className="flex flex-wrap gap-3 pt-2">
              <button className="btn-gold" disabled={busy} onClick={save}>{busy ? "Saving..." : "Save"}</button>
              <button className="btn-ghost" disabled={busy} onClick={() => { setDraft(null); setFile(null); }}>Cancel</button>
            </div>
          </div>

          <div>
            <p className="label">Preview</p>
            <div className="glass-soft p-2.5">
              <div className="aspect-square overflow-hidden rounded-2xl border border-champagne/25 bg-black/40">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                {previewUrl ? <img src={previewUrl} alt="" className="h-full w-full object-contain" /> : <div className="flex h-full items-center justify-center text-xs text-ivory/40">Photo yahan dikhegi</div>}
              </div>
              <p className="mt-3 font-serif text-lg font-semibold">{draft.name || "Product name"}</p>
              {draft.description && <p className="text-xs text-ivory/60">{draft.description}</p>}
              {draft.show_price && draft.price !== "" && !isNaN(Number(draft.price)) && <p className="mt-1 text-champagne">{formatPrice(draft.price)}</p>}
              <p className="mt-2 text-xs text-ivory/45">{draft.is_published ? "Public website par dikhega" : "Hidden rahega"}</p>
            </div>
          </div>
        </div>
      )}

      <div className="flex items-center gap-3">
        <label className="text-sm text-ivory/60" htmlFor="pf">Category</label>
        <select id="pf" className="input !w-auto" value={filter} onChange={(e) => setFilter(e.target.value)}>
          <option value="all">All</option>
          {cats.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
      </div>

      {list.length === 0 ? (
        <div className="glass-soft p-8 text-center text-ivory/65">Yahan abhi koi product nahi hai.</div>
      ) : (
        <ul className="space-y-3">
          {list.map((p) => (
            <li key={p.id} className="glass-soft flex items-center gap-3 p-3">
              <div className="h-16 w-16 shrink-0 overflow-hidden rounded-xl border border-champagne/20 bg-black/40">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                {p.image_url && <img src={p.image_url} alt="" className="h-full w-full object-contain" />}
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate font-medium">{p.name}</p>
                <p className="truncate text-xs text-ivory/55">
                  {catName(p.category_id)}
                  {p.price != null ? ` · ${formatPrice(p.price)}${p.show_price ? "" : " (hidden)"}` : ""}
                </p>
                <span className={`mt-1 inline-block rounded-full px-2 py-0.5 text-[11px] ${p.is_published ? "bg-emerald-400/15 text-emerald-300" : "bg-white/10 text-ivory/60"}`}>
                  {p.is_published ? "Published" : "Hidden"}
                </span>
              </div>
              <div className="flex shrink-0 gap-1">
                <button aria-label="Edit" className="rounded-full p-2 text-champagne hover:bg-white/10" onClick={() => edit(p)}><Pencil size={17} /></button>
                <button aria-label={p.is_published ? "Hide" : "Publish"} className="rounded-full p-2 text-ivory/70 hover:bg-white/10" onClick={() => togglePublish(p)}>
                  {p.is_published ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
                <button aria-label="Delete" className="rounded-full p-2 text-red-300 hover:bg-white/10" onClick={() => remove(p)}><Trash2 size={17} /></button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
