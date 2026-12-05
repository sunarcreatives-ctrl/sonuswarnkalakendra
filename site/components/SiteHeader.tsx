"use client";
import { useState } from "react";
import { Menu, Phone, X } from "lucide-react";

type Props = { name: string; logo: string; phoneHref: string | null };

export default function SiteHeader({ name, logo, phoneHref }: Props) {
  const [open, setOpen] = useState(false);
  const links = [
    { href: "#collection", label: "Collection" },
    { href: "#contact", label: "Contact" },
  ];
  return (
    <header className="fixed inset-x-0 top-0 z-30 px-3 pt-3 sm:px-6">
      <div className="glass-soft mx-auto flex max-w-6xl items-center justify-between px-3 py-2 sm:px-5">
        <a href="#top" className="flex items-center gap-3" aria-label={name}>
          <span className="h-10 w-10 shrink-0 overflow-hidden rounded-full bg-white">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={logo} alt="" className="h-full w-full scale-110 object-cover object-[55%_50%]" />
          </span>
          <span className="gold-text font-serif text-base font-semibold tracking-wide sm:text-lg">{name}</span>
        </a>
        <nav className="hidden items-center gap-6 md:flex" aria-label="Main">
          {links.map((l) => (
            <a key={l.href} href={l.href} className="text-sm text-ivory/80 transition hover:text-champagne">
              {l.label}
            </a>
          ))}
          {phoneHref && (
            <a href={phoneHref} className="btn-gold !py-2">
              <Phone size={15} /> Call now
            </a>
          )}
        </nav>
        <button
          type="button"
          className="rounded-full p-2 text-champagne md:hidden"
          onClick={() => setOpen((v) => !v)}
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
        >
          {open ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>
      {open && (
        <nav className="glass-soft mx-auto mt-2 flex max-w-6xl flex-col gap-1 p-3 md:hidden" aria-label="Mobile">
          {links.map((l) => (
            <a
              key={l.href}
              href={l.href}
              onClick={() => setOpen(false)}
              className="rounded-xl px-3 py-3 text-ivory/90 hover:bg-white/5"
            >
              {l.label}
            </a>
          ))}
          {phoneHref && (
            <a href={phoneHref} className="btn-gold mt-1">
              <Phone size={16} /> Call now
            </a>
          )}
        </nav>
      )}
    </header>
  );
}
