import { Clock, Instagram, MapPin, MessageCircle, Phone } from "lucide-react";
import type { Settings } from "@/lib/types";
import { telHref, waHref } from "@/lib/contact";

export default function Footer({ s, name, logo }: { s: Settings | null; name: string; logo: string }) {
  const tel = telHref(s?.phone_number);
  const wa = waHref(s?.whatsapp_number, `Namaste! Mujhe ${name} se jaankari chahiye.`);
  const rows = [
    tel && { icon: Phone, text: s?.phone_number, href: tel },
    wa && { icon: MessageCircle, text: "Chat on WhatsApp", href: wa },
    s?.address && { icon: MapPin, text: s.address, href: s.maps_url || null },
    s?.instagram_url && { icon: Instagram, text: "Instagram", href: s.instagram_url },
    s?.opening_hours && { icon: Clock, text: s.opening_hours, href: null },
  ].filter(Boolean) as { icon: any; text: string; href: string | null }[];

  return (
    <footer id="contact" className="scroll-mt-24 px-4 pb-8 sm:px-6">
      <div className="glass mx-auto max-w-6xl p-6 sm:p-10">
        <div className="flex flex-col gap-8 md:flex-row md:items-start md:justify-between">
          <div className="flex items-center gap-4">
            <span className="h-20 w-20 shrink-0 overflow-hidden rounded-full bg-white">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={logo} alt={`${name} logo`} className="h-full w-full scale-110 object-cover object-[55%_50%]" />
            </span>
            <div>
              <p className="gold-text font-serif text-2xl font-semibold sm:text-3xl">{name}</p>
              {s?.footer_text && <p className="mt-1 max-w-sm text-sm text-ivory/65">{s.footer_text}</p>}
            </div>
          </div>
          {rows.length > 0 && (
            <ul className="space-y-3 md:max-w-sm">
              {rows.map((r, i) => {
                const Icon = r.icon;
                const inner = (
                  <>
                    <Icon size={18} className="mt-0.5 shrink-0 text-champagne" />
                    <span className="whitespace-pre-line text-sm text-ivory/85">{r.text}</span>
                  </>
                );
                return (
                  <li key={i}>
                    {r.href ? (
                      <a
                        href={r.href}
                        target={r.href.startsWith("http") ? "_blank" : undefined}
                        rel="noopener noreferrer"
                        className="flex items-start gap-3 transition hover:text-champagne"
                      >
                        {inner}
                      </a>
                    ) : (
                      <div className="flex items-start gap-3">{inner}</div>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </div>
        <p className="mt-8 border-t border-champagne/15 pt-5 text-center text-xs text-ivory/45">
          © {new Date().getFullYear()} {name}. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
