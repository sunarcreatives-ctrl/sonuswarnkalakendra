"use client";
import { useMemo, useState } from "react";
import { MessageCircle, Phone, Gem } from "lucide-react";
import type { Category, Product } from "@/lib/types";
import { formatPrice, telHref, waHref } from "@/lib/contact";

type Props = {
  categories: Category[];
  products: Product[];
  shopName: string;
  phone: string | null;
  whatsapp: string | null;
};

export default function Catalogue({ categories, products, shopName, phone, whatsapp }: Props) {
  const [active, setActive] = useState<string>("all");

  const visible = useMemo(
    () => (active === "all" ? products : products.filter((p) => p.category_id === active)),
    [active, products]
  );

  const tel = telHref(phone);

  return (
    <section id="collection" className="mx-auto max-w-6xl scroll-mt-24 px-4 pb-20 sm:px-6">
      <h2 className="gold-text text-center font-serif text-3xl font-semibold sm:text-5xl">Our Collection</h2>
      <p className="mx-auto mt-3 max-w-xl text-center text-ivory/65">
        Pick a category, then call us or message on WhatsApp about any piece you like.
      </p>

      <div
        role="tablist"
        aria-label="Jewellery categories"
        className="no-scrollbar -mx-4 mt-8 flex gap-3 overflow-x-auto px-4 py-3 sm:mx-0 sm:flex-wrap sm:justify-center sm:overflow-visible sm:px-0"
      >
        <CategoryButton label="All Jewellery" active={active === "all"} onClick={() => setActive("all")} />
        {categories.map((c) => (
          <CategoryButton
            key={c.id}
            label={c.name}
            thumb={c.thumbnail_url}
            active={active === c.id}
            onClick={() => setActive(c.id)}
          />
        ))}
      </div>

      {visible.length === 0 ? (
        <div className="glass-soft mx-auto mt-10 max-w-md p-10 text-center">
          <Gem className="mx-auto mb-3 text-champagne" />
          <p className="text-ivory/80">
            {products.length === 0
              ? "Collection jald hi aa raha hai."
              : "Is category me abhi koi gahna nahi hai."}
          </p>
        </div>
      ) : (
        <ul className="mt-8 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3 xl:grid-cols-4">
          {visible.map((p) => {
            const msg = `Namaste! Mujhe ${shopName} ki website par ${p.name} jewellery pasand aayi hai. Kripya mujhe iske baare mein aur jaankari dein.`;
            const wa = waHref(whatsapp, msg);
            return (
              <li
                key={p.id}
                className="glass-soft group flex flex-col overflow-hidden p-2.5 transition duration-300 hover:-translate-y-1 hover:border-champagne/60 sm:p-3"
              >
                <div className="relative aspect-square w-full overflow-hidden rounded-2xl border border-champagne/25 bg-black/40">
                  {p.image_url ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={p.image_url}
                      alt={`${p.name} - ${shopName}`}
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full object-contain transition duration-500 group-hover:scale-105"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center text-champagne/40">
                      <Gem size={40} />
                    </div>
                  )}
                </div>
                <div className="flex flex-1 flex-col px-1 pb-1 pt-3">
                  <h3 className="font-serif text-lg font-semibold leading-snug text-ivory sm:text-xl">{p.name}</h3>
                  {p.description && <p className="mt-1 line-clamp-2 text-xs text-ivory/60 sm:text-sm">{p.description}</p>}
                  {p.show_price && p.price != null && (
                    <p className="mt-2 font-medium text-champagne">{formatPrice(p.price)}</p>
                  )}
                  <div className="mt-auto flex flex-col gap-2 pt-3 sm:flex-row">
                    {tel && (
                      <a href={tel} className="btn-gold flex-1 !px-3" aria-label={`Call about ${p.name}`}>
                        <Phone size={15} /> Call Now
                      </a>
                    )}
                    {wa && (
                      <a
                        href={wa}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn-ghost flex-1 !px-3"
                        aria-label={`WhatsApp about ${p.name}`}
                      >
                        <MessageCircle size={15} /> Message Now
                      </a>
                    )}
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

function CategoryButton({
  label,
  thumb,
  active,
  onClick,
}: {
  label: string;
  thumb?: string | null;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      role="tab"
      aria-selected={active}
      onClick={onClick}
      className={`flex shrink-0 items-center gap-2 rounded-full border px-4 py-2.5 text-sm transition duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-champagne ${
        active
          ? "border-champagne bg-champagne/20 text-champagne shadow-[0_0_22px_rgba(214,184,121,0.35)]"
          : "border-champagne/30 bg-[rgba(20,20,35,0.5)] text-ivory/80 hover:-translate-y-0.5 hover:border-champagne/70"
      }`}
    >
      {thumb && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={thumb} alt="" className="h-6 w-6 rounded-full object-cover" />
      )}
      {label}
    </button>
  );
}
