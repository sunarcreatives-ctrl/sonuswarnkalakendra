"use client";
import { FolderPlus, PackagePlus, Settings as Cog, Package } from "lucide-react";
import type { Category, Product } from "@/lib/types";

type Props = {
  cats: Category[];
  products: Product[];
  go: (t: "overview" | "products" | "categories" | "settings", startNew?: boolean) => void;
};

export default function Overview({ cats, products, go }: Props) {
  const published = products.filter((p) => p.is_published).length;
  const stats = [
    { label: "Total products", value: products.length },
    { label: "Categories", value: cats.length },
    { label: "Published", value: published },
    { label: "Hidden", value: products.length - published },
  ];
  const catName = (id: string | null) => cats.find((c) => c.id === id)?.name || "No category";
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label} className="glass-soft p-4">
            <p className="gold-text font-serif text-4xl font-semibold">{s.value}</p>
            <p className="mt-1 text-sm text-ivory/65">{s.label}</p>
          </div>
        ))}
      </div>

      <div className="flex flex-wrap gap-3">
        <button className="btn-gold" onClick={() => go("products", true)}><PackagePlus size={16} /> Add New Product</button>
        <button className="btn-ghost" onClick={() => go("categories")}><FolderPlus size={16} /> Add New Category</button>
        <button className="btn-ghost" onClick={() => go("settings")}><Cog size={16} /> Edit Website Settings</button>
        <button className="btn-ghost" onClick={() => go("products")}><Package size={16} /> Manage Products</button>
      </div>

      <div className="glass-soft p-4 sm:p-5">
        <h2 className="mb-4 font-serif text-xl font-semibold text-champagne">Recently added</h2>
        {products.length === 0 ? (
          <p className="text-sm text-ivory/60">Abhi koi product nahi hai. "Add New Product" se shuru karo.</p>
        ) : (
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
            {products.slice(0, 5).map((p) => (
              <li key={p.id}>
                <div className="aspect-square overflow-hidden rounded-xl border border-champagne/20 bg-black/40">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  {p.image_url && <img src={p.image_url} alt="" className="h-full w-full object-contain" />}
                </div>
                <p className="mt-2 truncate text-sm">{p.name}</p>
                <p className="truncate text-xs text-ivory/50">{catName(p.category_id)}</p>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
