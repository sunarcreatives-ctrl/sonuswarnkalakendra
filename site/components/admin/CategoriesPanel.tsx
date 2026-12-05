"use client";
import { useState } from "react";
import type { SupabaseClient } from "@supabase/supabase-js";
import { ArrowDown, ArrowUp, Check, Pencil, Plus, Trash2, Upload } from "lucide-react";
import type { Category, Product } from "@/lib/types";
import { errText, removeImage, uploadImage } from "./helpers";
import type { Notify } from "./AdminApp";

type Props = {
  sb: SupabaseClient;
  cats: Category[];
  products: Product[];
  reload: () => Promise<void>;
  notify: Notify;
};

export default function CategoriesPanel({ sb, cats, products, reload, notify }: Props) {
  const [newName, setNewName] = useState("");
  const [editId, setEditId] = useState<string | null>(null);
  const [editName, setEditName] = useState("");
  const [deleting, setDeleting] = useState<Category | null>(null);
  const [moveTo, setMoveTo] = useState("");
  const [busy, setBusy] = useState(false);

  const count = (id: string) => products.filter((p) => p.category_id === id).length;

  async function add() {
    const name = newName.trim();
    if (!name) return notify("err", "Category ka naam likho.");
    const { error } = await sb.from("categories").insert({ name, sort_order: (cats.length + 1) * 10 });
    if (error) return notify("err", errText(error));
    setNewName("");
    notify("ok", "Category add ho gayi.");
    reload();
  }

  async function rename(c: Category) {
    const name = editName.trim();
    if (!name) return notify("err", "Naam khali nahi ho sakta.");
    const { error } = await sb.from("categories").update({ name, updated_at: new Date().toISOString() }).eq("id", c.id);
    if (error) return notify("err", errText(error));
    setEditId(null);
    notify("ok", "Naam badal gaya.");
    reload();
  }

  async function move(index: number, dir: -1 | 1) {
    const j = index + dir;
    if (j < 0 || j >= cats.length) return;
    const order = [...cats];
    [order[index], order[j]] = [order[j], order[index]];
    const results = await Promise.all(order.map((c, i) => sb.from("categories").update({ sort_order: (i + 1) * 10 }).eq("id", c.id)));
    const failed = results.find((r) => r.error);
    if (failed?.error) notify("err", errText(failed.error));
    reload();
  }

  async function thumb(c: Category, f: File | undefined) {
    if (!f) return;
    setBusy(true);
    try {
      const url = await uploadImage(sb, f, "categories");
      const { error } = await sb.from("categories").update({ thumbnail_url: url, updated_at: new Date().toISOString() }).eq("id", c.id);
      if (error) throw error;
      await removeImage(sb, c.thumbnail_url);
      notify("ok", "Thumbnail update ho gaya.");
      reload();
    } catch (e) {
      notify("err", errText(e));
    }
    setBusy(false);
  }

  function startDelete(c: Category) {
    setMoveTo("");
    if (count(c.id) === 0) {
      if (window.confirm(`"${c.name}" category delete karni hai?`)) doDelete(c, false);
    } else {
      setDeleting(c);
    }
  }

  async function doDelete(c: Category, reassign: boolean) {
    setBusy(true);
    try {
      if (reassign) {
        const { error } = await sb.from("products").update({ category_id: moveTo || null }).eq("category_id", c.id);
        if (error) throw error;
      }
      const { error } = await sb.from("categories").delete().eq("id", c.id);
      if (error) throw error;
      await removeImage(sb, c.thumbnail_url);
      setDeleting(null);
      notify("ok", "Category delete ho gayi. Products safe hain.");
      reload();
    } catch (e) {
      notify("err", errText(e));
    }
    setBusy(false);
  }

  return (
    <div className="space-y-6">
      <h1 className="font-serif text-3xl font-semibold text-champagne">Categories</h1>

      <div className="glass-soft flex flex-wrap gap-3 p-4">
        <input className="input !w-auto min-w-0 flex-1" placeholder="Nayi category ka naam" value={newName} onChange={(e) => setNewName(e.target.value)} onKeyDown={(e) => e.key === "Enter" && add()} />
        <button className="btn-gold" onClick={add}><Plus size={16} /> Add</button>
      </div>

      {deleting && (
        <div className="glass space-y-4 p-5">
          <p>
            <b>"{deleting.name}"</b> me {count(deleting.id)} product hain. Delete karne se pehle unhe kahan bhejna hai?
          </p>
          <select className="input" value={moveTo} onChange={(e) => setMoveTo(e.target.value)}>
            <option value="">Bina category (uncategorised)</option>
            {cats.filter((c) => c.id !== deleting.id).map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
          <div className="flex gap-3">
            <button className="btn-danger" disabled={busy} onClick={() => doDelete(deleting, true)}>Products move karke delete karo</button>
            <button className="btn-ghost" onClick={() => setDeleting(null)}>Cancel</button>
          </div>
        </div>
      )}

      {cats.length === 0 ? (
        <div className="glass-soft p-8 text-center text-ivory/65">Abhi koi category nahi hai.</div>
      ) : (
        <ul className="space-y-3">
          {cats.map((c, i) => (
            <li key={c.id} className="glass-soft flex flex-wrap items-center gap-3 p-3">
              <div className="h-12 w-12 shrink-0 overflow-hidden rounded-full border border-champagne/25 bg-black/40">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                {c.thumbnail_url && <img src={c.thumbnail_url} alt="" className="h-full w-full object-cover" />}
              </div>
              <div className="min-w-0 flex-1">
                {editId === c.id ? (
                  <div className="flex gap-2">
                    <input className="input" value={editName} onChange={(e) => setEditName(e.target.value)} onKeyDown={(e) => e.key === "Enter" && rename(c)} />
                    <button aria-label="Save name" className="btn-gold !px-3" onClick={() => rename(c)}><Check size={16} /></button>
                  </div>
                ) : (
                  <>
                    <p className="truncate font-medium">{c.name}</p>
                    <p className="text-xs text-ivory/50">{count(c.id)} products</p>
                  </>
                )}
              </div>
              <div className="flex shrink-0 items-center gap-1">
                <button aria-label="Move up" disabled={i === 0} className="rounded-full p-2 text-ivory/70 hover:bg-white/10 disabled:opacity-30" onClick={() => move(i, -1)}><ArrowUp size={16} /></button>
                <button aria-label="Move down" disabled={i === cats.length - 1} className="rounded-full p-2 text-ivory/70 hover:bg-white/10 disabled:opacity-30" onClick={() => move(i, 1)}><ArrowDown size={16} /></button>
                <button aria-label="Rename" className="rounded-full p-2 text-champagne hover:bg-white/10" onClick={() => { setEditId(c.id); setEditName(c.name); }}><Pencil size={16} /></button>
                <label aria-label="Upload thumbnail" className="cursor-pointer rounded-full p-2 text-champagne hover:bg-white/10">
                  <Upload size={16} />
                  <input type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={(e) => thumb(c, e.target.files?.[0])} />
                </label>
                <button aria-label="Delete" className="rounded-full p-2 text-red-300 hover:bg-white/10" onClick={() => startDelete(c)}><Trash2 size={16} /></button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
