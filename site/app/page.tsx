import SpaceBackground from "@/components/SpaceBackground";
import SiteHeader from "@/components/SiteHeader";
import Catalogue from "@/components/Catalogue";
import Footer from "@/components/Footer";
import { createPublicClient } from "@/lib/supabase";
import { telHref } from "@/lib/contact";
import type { Category, Product, Settings } from "@/lib/types";

// The public page refreshes itself from the database every 20 seconds.
export const revalidate = 20;

const DEFAULT_NAME = "SONU SWARNKALA KENDRA";
const DEFAULT_TAGLINE = "Timeless gold jewellery for every celebration.";
const DEFAULT_DESC = "Earrings, necklaces, bangles, mangalsutra and bridal jewellery, chosen with care in Ballia.";

async function load() {
  const sb = createPublicClient();
  if (!sb) return { categories: [] as Category[], products: [] as Product[], settings: null as Settings | null };
  const [c, p, s] = await Promise.all([
    sb.from("categories").select("*").order("sort_order").order("created_at"),
    sb.from("products").select("*").eq("is_published", true).order("created_at", { ascending: false }),
    sb.from("settings").select("*").eq("id", 1).maybeSingle(),
  ]);
  return {
    categories: (c.data || []) as Category[],
    products: (p.data || []) as Product[],
    settings: (s.data || null) as Settings | null,
  };
}

export default async function Home() {
  const { categories, products, settings } = await load();
  const name = settings?.shop_name || DEFAULT_NAME;
  const logo = settings?.logo_url || "/logo.jpeg";
  const tagline = settings?.homepage_tagline || DEFAULT_TAGLINE;
  const desc = settings?.homepage_description || DEFAULT_DESC;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "JewelryStore",
    name,
    image: logo,
    areaServed: "Ballia, Uttar Pradesh, India",
    ...(settings?.phone_number ? { telephone: settings.phone_number } : {}),
    ...(settings?.address ? { address: settings.address } : {}),
  };

  return (
    <>
      <SpaceBackground />
      <SiteHeader name={name} logo={logo} phoneHref={telHref(settings?.phone_number)} />
      <main id="top">
        <section className="flex min-h-[92svh] items-center justify-center px-4 pb-10 pt-28">
          <div className="glass hero-rise w-full max-w-2xl px-6 py-10 text-center sm:px-12 sm:py-14">
            <span className="mx-auto mb-6 block h-28 w-28 overflow-hidden rounded-full bg-white shadow-[0_0_40px_rgba(214,184,121,0.3)] sm:h-36 sm:w-36">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={logo} alt={`${name} logo`} className="h-full w-full scale-110 object-cover object-[55%_50%]" />
            </span>
            <div className="mx-auto mb-5 h-px w-16 bg-champagne/60" />
            <h1 className="gold-text font-serif text-4xl font-semibold leading-tight tracking-wide sm:text-6xl">
              {name}
            </h1>
            <p className="mt-4 font-serif text-xl italic text-ivory/90 sm:text-2xl">{tagline}</p>
            <p className="mx-auto mt-3 max-w-md text-sm text-ivory/60 sm:text-base">{desc}</p>
            <a href="#collection" className="btn-gold mt-8 px-7 py-3 text-base">
              Explore Collection
            </a>
          </div>
        </section>
        <Catalogue
          categories={categories}
          products={products}
          shopName={name}
          phone={settings?.phone_number || null}
          whatsapp={settings?.whatsapp_number || null}
        />
      </main>
      <Footer s={settings} name={name} logo={logo} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
    </>
  );
}
