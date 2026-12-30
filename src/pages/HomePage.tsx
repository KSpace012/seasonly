import { Link } from 'react-router-dom';
import { ArrowRight, Droplets, ShieldCheck, Sun, Snowflake, Truck, RotateCcw, Sparkles } from 'lucide-react';
import { SEASONS } from '../data/seasons';
import { useStore } from '../context/StoreContext';
import { SectionHeading } from '../components/ui/SectionHeading';
import { ProductGrid } from '../components/product/ProductGrid';
import { NewsletterForm } from '../components/ui/NewsletterForm';
import { SeoMeta } from '../components/ui/SeoMeta';

export function HomePage() {
  const { products } = useStore();

  const trending = products.filter((p) => p.isTrending).slice(0, 8);
  const newArrivals = products.filter((p) => p.isNewArrival).slice(0, 4);
  const bestSellers = products.filter((p) => p.isBestSeller).slice(0, 4);

  const seasonIcons = {
    summer: Sun,
    winter: Snowflake,
    rainy: Droplets,
  };

  return (
    <>
      <SeoMeta
        title="SEASONLY — One Store. Three Seasons. Endless Style."
        description="Shop curated Summer, Winter, and Rainy fashion collections crafted for modern Indian lifestyles. Breathable cottons, layered woolens, and sleek waterproof essentials."
      />

      {/* Section A: Hero Banner */}
      <section className="relative overflow-hidden bg-[#171717]">
        <div className="relative min-h-[560px] w-full sm:min-h-[620px] lg:min-h-[700px]">
          <img
            src={`${import.meta.env.BASE_URL}images/hero-campaign.jpg`}"
            alt="SEASONLY editorial campaign featuring Summer, Winter, and Rainy fashion"
            className="absolute inset-0 h-full w-full object-cover object-center opacity-85"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#171717]/82 via-[#171717]/48 to-[#171717]/15" />

          <div className="relative mx-auto flex min-h-[560px] max-w-[1400px] items-center px-4 py-16 sm:min-h-[620px] sm:px-6 lg:min-h-[700px] lg:px-10">
            <div className="animate-fade-up max-w-xl">
              <p className="mb-4 inline-flex items-center gap-2 rounded-full border border-[#D6C2A5]/45 bg-[#171717]/45 px-3.5 py-1 text-[10.5px] font-semibold uppercase tracking-[0.22em] text-[#D6C2A5] backdrop-blur-sm">
                One Store · Three Seasons · Endless Style
              </p>
              <h1 className="font-[Manrope] text-4xl font-bold leading-[1.06] tracking-[-0.03em] text-[#FAF9F6] sm:text-5xl md:text-6xl lg:text-[4.15rem]">
                DRESS FOR EVERY SEASON.
              </h1>
              <p className="mt-5 max-w-md text-base leading-relaxed text-[#E6E3DD] sm:text-[17px]">
                Discover styles designed for every weather, every mood and every moment.
              </p>
              <div className="mt-8 flex flex-wrap gap-3.5">
                <a
                  href="#seasonal-collections"
                  className="inline-flex items-center gap-2 rounded-sm bg-[#FAF9F6] px-7 py-3.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#171717] transition-colors hover:bg-[#D6C2A5]"
                >
                  Explore Collections
                  <ArrowRight className="h-4 w-4" />
                </a>
                <Link
                  to="/collections/new-arrivals"
                  className="inline-flex items-center gap-2 rounded-sm border border-[#FAF9F6]/70 bg-transparent px-7 py-3.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#FAF9F6] backdrop-blur-sm transition-colors hover:bg-[#FAF9F6] hover:text-[#171717]"
                >
                  Shop New Arrivals
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* Subtle Brand Trust Strip */}
        <div className="border-t border-white/10 bg-[#171717] text-[#E6E3DD]">
          <div className="mx-auto grid max-w-[1400px] grid-cols-2 gap-4 px-4 py-4 sm:px-6 md:grid-cols-4 lg:px-10">
            {[
              { icon: Truck, label: 'Free Shipping above ₹1,999' },
              { icon: RotateCcw, label: '15-Day Easy Exchange' },
              { icon: ShieldCheck, label: 'Razorpay-Ready Secure Demo' },
              { icon: Sparkles, label: '36 Curated Seasonal Styles' },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.label} className="flex items-center gap-2.5 text-xs text-[#C7C4BC]">
                  <Icon className="h-4 w-4 shrink-0 text-[#D6C2A5]" />
                  <span>{item.label}</span>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Section B: Three Main Seasonal Collections */}
      <section
        id="seasonal-collections"
        className="mx-auto max-w-[1400px] px-4 py-16 sm:px-6 md:py-24 lg:px-10"
      >
        <SectionHeading
          eyebrow="Shop by Climate"
          title="Three Main Seasonal Collections"
          description="Unlike conventional stores organized only by garment type, SEASONLY starts with the weather you live in — then refines every silhouette around comfort and style."
          align="center"
        />

        <div className="grid gap-6 md:grid-cols-3 lg:gap-7">
          {SEASONS.map((season, idx) => {
            const Icon = seasonIcons[season.slug];
            return (
              <Link
                key={season.slug}
                to={`/season/${season.slug}`}
                className="group relative flex flex-col overflow-hidden rounded-sm bg-[#EEEEEC] transition-transform duration-500 hover:-translate-y-1"
              >
                <div className="relative aspect-[3/4] overflow-hidden">
                  <img
                    src={season.cardImage}
                    alt={season.name}
                    className="h-full w-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#171717]/82 via-[#171717]/25 to-transparent" />

                  <div className="absolute left-5 top-5 inline-flex items-center gap-1.5 rounded-full border border-white/30 bg-[#171717]/40 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#FAF9F6] backdrop-blur-sm">
                    <Icon className="h-3 w-3 text-[#D6C2A5]" />
                    <span>0{idx + 1} · {season.themeLabel}</span>
                  </div>

                  <div className="absolute inset-x-0 bottom-0 p-6 sm:p-7">
                    <h3 className="font-[Manrope] text-2xl font-semibold tracking-tight text-[#FAF9F6] sm:text-[1.65rem]">
                      {season.name}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#E6E3DD]">
                      {season.tagline}
                    </p>
                    <p className="mt-2 text-[11px] uppercase tracking-[0.14em] text-[#D6C2A5]">
                      {season.fabricFocus}
                    </p>
                    <span className="mt-5 inline-flex items-center gap-2 border-b border-[#FAF9F6] pb-1 text-xs font-semibold uppercase tracking-[0.16em] text-[#FAF9F6] transition-all group-hover:gap-3 group-hover:border-[#D6C2A5] group-hover:text-[#D6C2A5]">
                      Explore Collection
                      <ArrowRight className="h-3.5 w-3.5" />
                    </span>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Section C: Trending Products */}
      <section className="border-y border-[#EAE7E1] bg-[#F4F2ED]/60">
        <div className="mx-auto max-w-[1400px] px-4 py-16 sm:px-6 md:py-20 lg:px-10">
          <SectionHeading
            eyebrow="Across All Three Seasons"
            title="Trending Products"
            description="Most-loved essentials right now from Summer linens, Winter fleece, and Rainy technical shells."
            actionLabel="View All Products"
            actionTo="/collections/all"
          />
          <ProductGrid products={trending} columns={4} />
        </div>
      </section>

      {/* Section D: New Arrivals */}
      <section className="mx-auto max-w-[1400px] px-4 py-16 sm:px-6 md:py-20 lg:px-10">
        <SectionHeading
          eyebrow="Just Landed"
          title="New Arrivals"
          description="Fresh seasonal drops added to the SEASONLY wardrobe edit."
          actionLabel="Shop New Arrivals"
          actionTo="/collections/new-arrivals"
        />
        <ProductGrid products={newArrivals} columns={4} />
      </section>

      {/* Section E: Best Sellers */}
      <section className="border-t border-[#EAE7E1] bg-white">
        <div className="mx-auto max-w-[1400px] px-4 py-16 sm:px-6 md:py-20 lg:px-10">
          <SectionHeading
            eyebrow="Customer Favourites"
            title="Best Sellers"
            description="Tried, tested, and re-ordered pieces across India's varied climates."
            actionLabel="Shop Best Sellers"
            actionTo="/collections/best-sellers"
          />
          <ProductGrid products={bestSellers} columns={4} />
        </div>
      </section>

      {/* Section F: Promotional Banner */}
      <section className="mx-auto max-w-[1400px] px-4 py-12 sm:px-6 md:py-20 lg:px-10">
        <div className="relative overflow-hidden rounded-sm bg-[#171717]">
          <img
            src={`${import.meta.env.BASE_URL}images/promo-banner.jpg`}"
            alt="Minimalist SEASONLY garments curated on a matte black steel rail"
            className="h-[380px] w-full object-cover object-center sm:h-[420px] md:h-[460px]"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#171717]/82 via-[#171717]/50 to-transparent" />
          <div className="absolute inset-0 flex items-center px-6 sm:px-12 md:px-16">
            <div className="max-w-lg">
              <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#D6C2A5]">
                Seasonal Capsule · Use Code SEASON15
              </p>
              <h2 className="mt-3 font-[Manrope] text-3xl font-bold leading-[1.1] text-[#FAF9F6] sm:text-4xl md:text-[2.65rem]">
                YOUR NEXT FAVOURITE LOOK IS WAITING.
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[#E6E3DD] sm:text-[15px]">
                Save 15% when you curate two or more seasonal staples above ₹3,999. Mix breathable summer cottons with warm winter layers or monsoon outerwear.
              </p>
              <Link
                to="/collections/all"
                className="mt-7 inline-flex items-center gap-2 rounded-sm bg-[#D6C2A5] px-7 py-3.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#171717] transition-colors hover:bg-[#e5d6c0]"
              >
                Shop Now
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Section G: Newsletter */}
      <section className="border-t border-[#EAE7E1] bg-[#F3EFE8]">
        <div className="mx-auto max-w-[1400px] px-4 py-16 text-center sm:px-6 md:py-20 lg:px-10">
          <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#6E6C67]">
            The Seasonal Dispatch
          </p>
          <h2 className="mt-2 font-[Manrope] text-2xl font-semibold text-[#171717] sm:text-3xl">
            Early access to every seasonal drop.
          </h2>
          <p className="mx-auto mt-3 max-w-md text-sm text-[#6E6C67]">
            Join the SEASONLY list for fabric stories, monsoon prep guides, and 10% off your first order with code <strong className="text-[#171717]">FIRST10</strong>.
          </p>
          <div className="mt-7 flex justify-center">
            <NewsletterForm variant="light" />
          </div>
        </div>
      </section>
    </>
  );
}
