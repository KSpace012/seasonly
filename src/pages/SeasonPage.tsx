import { Link, useParams } from 'react-router-dom';
import { ArrowRight, Check } from 'lucide-react';
import { getCategoriesBySeason, getSeasonBySlug, SEASONS } from '../data/seasons';
import { useStore } from '../context/StoreContext';
import { Breadcrumbs } from '../components/ui/Breadcrumbs';
import { ProductGrid } from '../components/product/ProductGrid';
import { SectionHeading } from '../components/ui/SectionHeading';
import { SeoMeta } from '../components/ui/SeoMeta';

export function SeasonPage() {
  const { seasonSlug } = useParams<{ seasonSlug: string }>();
  const { products, categories } = useStore();

  const season = getSeasonBySlug(seasonSlug);

  if (!season) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-24 text-center">
        <h1 className="text-2xl font-semibold text-[#171717]">Season not found</h1>
        <p className="mt-2 text-sm text-[#6E6C67]">
          Please choose from our three core seasonal collections.
        </p>
        <div className="mt-6 flex justify-center gap-3">
          {SEASONS.map((s) => (
            <Link
              key={s.slug}
              to={`/season/${s.slug}`}
              className="rounded-sm bg-[#171717] px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#FAF9F6]"
            >
              {s.shortName}
            </Link>
          ))}
        </div>
      </div>
    );
  }

  const seasonCategories = getCategoriesBySeason(categories, season.slug);
  const seasonProducts = products.filter((p) => p.seasonSlug === season.slug);

  return (
    <div style={{ backgroundColor: season.bgTintHex }} className="min-h-screen pb-16">
      <SeoMeta title={season.name} description={season.description} />

      {/* Hero Editorial Banner */}
      <section className="relative overflow-hidden bg-[#171717]">
        <div className="relative min-h-[420px] sm:min-h-[480px] lg:min-h-[540px]">
          <img
            src={season.heroImage}
            alt={season.name}
            className="absolute inset-0 h-full w-full object-cover object-center opacity-80"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#171717]/82 via-[#171717]/48 to-transparent" />

          <div className="relative mx-auto flex min-h-[420px] max-w-[1400px] flex-col justify-between px-4 py-8 sm:min-h-[480px] sm:px-6 lg:min-h-[540px] lg:px-10">
            <div className="text-[#E6E3DD]">
              <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs text-[#D6D3CD]">
                <Link to="/" className="hover:text-white">Home</Link>
                <span>/</span>
                <span className="font-medium text-white">{season.name}</span>
              </nav>
            </div>

            <div className="max-w-xl pb-6">
              <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#D6C2A5]">
                {season.themeLabel}
              </p>
              <h1 className="mt-2 font-[Manrope] text-4xl font-bold tracking-tight text-[#FAF9F6] sm:text-5xl md:text-[3.5rem]">
                {season.name}
              </h1>
              <p className="mt-3 text-base leading-relaxed text-[#E6E3DD]">
                {season.description}
              </p>

              <div className="mt-6 flex flex-wrap gap-2.5">
                {season.highlights.map((h) => (
                  <span
                    key={h}
                    className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-black/30 px-3 py-1 text-[11px] font-medium text-[#FAF9F6] backdrop-blur-sm"
                  >
                    <Check className="h-3 w-3 text-[#D6C2A5]" />
                    {h}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Switch Season Strip */}
      <div className="border-b border-[#DEDAD2] bg-[#FAF9F6]">
        <div className="mx-auto flex max-w-[1400px] items-center justify-between gap-4 overflow-x-auto px-4 py-3 sm:px-6 lg:px-10 no-scrollbar">
          <Breadcrumbs
            items={[
              { label: 'Home', to: '/' },
              { label: season.name },
            ]}
          />
          <div className="flex shrink-0 items-center gap-2">
            {SEASONS.map((s) => (
              <Link
                key={s.slug}
                to={`/season/${s.slug}`}
                className={`rounded-full px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] transition-colors ${
                  s.slug === season.slug
                    ? 'bg-[#171717] text-[#FAF9F6]'
                    : 'bg-[#EEEEEC] text-[#303030] hover:bg-[#D6C2A5]'
                }`}
              >
                {s.shortName}
              </Link>
            ))}
          </div>
        </div>
      </div>

      {/* Five Categories Navigation */}
      <section className="mx-auto max-w-[1400px] px-4 py-14 sm:px-6 lg:px-10">
        <SectionHeading
          eyebrow={`${season.shortName} Categories`}
          title={`Explore ${season.shortName} by Category`}
          description={`Five dedicated ${season.shortName.toLowerCase()} categories engineered around ${season.fabricFocus.toLowerCase()}.`}
        />

        <div className="grid grid-cols-2 gap-4 sm:gap-5 md:grid-cols-3 lg:grid-cols-5">
          {seasonCategories.map((cat) => {
            const count = seasonProducts.filter((p) => p.categorySlug === cat.slug).length;
            return (
              <Link
                key={cat.id}
                to={`/season/${season.slug}/${cat.slug}`}
                className="group flex flex-col overflow-hidden rounded-sm border border-[#E2DFD9] bg-[#FAF9F6] transition-all duration-300 hover:-translate-y-0.5 hover:border-[#171717]"
              >
                <div className="aspect-[3/4] overflow-hidden bg-[#EEEEEC]">
                  <img
                    src={cat.image}
                    alt={`${season.shortName} ${cat.name}`}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </div>
                <div className="flex flex-1 flex-col p-3.5">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-sm font-semibold text-[#171717]">{cat.name}</h3>
                    <ArrowRight className="h-3.5 w-3.5 shrink-0 text-[#6E6C67] transition-transform group-hover:translate-x-0.5 group-hover:text-[#171717]" />
                  </div>
                  <p className="mt-1 text-[11px] text-[#6E6C67]">
                    {count} {count === 1 ? 'style' : 'styles'}
                  </p>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Full Season Product Grid */}
      <section className="mx-auto max-w-[1400px] px-4 py-8 sm:px-6 lg:px-10">
        <SectionHeading
          eyebrow={`All ${season.shortName} Pieces`}
          title={`${season.name} (${seasonProducts.length})`}
          description={season.tagline}
        />
        <ProductGrid products={seasonProducts} columns={4} />
      </section>
    </div>
  );
}
