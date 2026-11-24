import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { RecipeCard } from "@/components/stealth/RecipeCard";
import { StealthFooter } from "@/components/stealth/StealthFooter";
import { StealthHeader } from "@/components/stealth/StealthHeader";
import { Badge } from "@/components/ui/Badge";
import { AppIcons, ICON_STROKE_WIDTH } from "@/lib/icon-map";
import { getRecipeBySlug, MOCK_RECIPES } from "@/lib/mock-data";

interface RecipeDetailPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  return MOCK_RECIPES.map((recipe) => ({ slug: recipe.slug }));
}

export async function generateMetadata({
  params,
}: RecipeDetailPageProps): Promise<Metadata> {
  const { slug } = await params;
  const recipe = getRecipeBySlug(slug);

  if (!recipe) {
    return { title: "Resep Tidak Ditemukan" };
  }

  return {
    title: recipe.title,
    description: recipe.summary,
  };
}

export default async function RecipeDetailPage({
  params,
}: RecipeDetailPageProps) {
  const { slug } = await params;
  const recipe = getRecipeBySlug(slug);

  if (!recipe) {
    notFound();
  }

  const relatedRecipes = MOCK_RECIPES.filter(
    (item) => item.slug !== recipe.slug,
  ).slice(0, 3);

  const BackIcon = AppIcons.back;
  const ClockIcon = AppIcons.cookTime;
  const ServingsIcon = AppIcons.servings;
  const ChefIcon = AppIcons.chef;
  const TipIcon = AppIcons.tip;

  return (
    <div className="min-h-screen bg-[var(--stealth-bg)] text-[var(--stealth-ink)]">
      <StealthHeader />

      <main className="mx-auto max-w-4xl px-4 pt-8 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="inline-flex min-h-[40px] items-center gap-2 text-sm font-medium text-[var(--stealth-muted)] hover:text-[var(--stealth-accent)] transition-colors"
        >
          <BackIcon className="h-4 w-4" strokeWidth={ICON_STROKE_WIDTH} />
          Kembali ke Semua Resep
        </Link>

        <article className="mt-6">
          <div className="flex flex-wrap items-center gap-2.5">
            <Badge tone="stealth">{recipe.category}</Badge>
            <span className="text-sm text-[var(--stealth-muted)]">
              Asal: {recipe.region}
            </span>
          </div>

          <h1 className="mt-3 font-serif text-3xl font-semibold leading-tight text-[var(--stealth-ink)] sm:text-4xl">
            {recipe.title}
          </h1>

          <p className="mt-3 text-base leading-relaxed text-[var(--stealth-muted)]">
            {recipe.summary}
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-6 border-y border-[var(--stealth-border)] py-4 text-sm text-[var(--stealth-muted)]">
            <span className="inline-flex items-center gap-2">
              <ClockIcon
                className="h-4 w-4 text-[var(--stealth-accent)]"
                strokeWidth={ICON_STROKE_WIDTH}
              />
              Waktu masak:{" "}
              <strong className="font-semibold text-[var(--stealth-ink)]">
                {recipe.cookTimeMinutes} menit
              </strong>
            </span>
            <span className="inline-flex items-center gap-2">
              <ServingsIcon
                className="h-4 w-4 text-[var(--stealth-accent)]"
                strokeWidth={ICON_STROKE_WIDTH}
              />
              Porsi:{" "}
              <strong className="font-semibold text-[var(--stealth-ink)]">
                {recipe.servings} orang
              </strong>
            </span>
            <span className="inline-flex items-center gap-2">
              <ChefIcon
                className="h-4 w-4 text-[var(--stealth-accent)]"
                strokeWidth={ICON_STROKE_WIDTH}
              />
              Tingkat:{" "}
              <strong className="font-semibold text-[var(--stealth-ink)]">
                {recipe.difficulty}
              </strong>
            </span>
          </div>

          <div className="relative mt-8 aspect-[16/10] w-full overflow-hidden rounded-[var(--radius-lg)] border border-[var(--stealth-border)] bg-[var(--stealth-tag-bg)]">
            <Image
              src={recipe.imageUrl}
              alt={recipe.imageAlt}
              fill
              priority
              sizes="(max-width: 896px) 100vw, 896px"
              className="object-cover"
            />
          </div>

          <div className="mt-10 grid grid-cols-1 gap-8 md:grid-cols-12">
            {/* Kolom Bahan */}
            <aside className="space-y-6 md:col-span-5">
              <div className="rounded-[var(--radius-md)] border border-[var(--stealth-border)] bg-[var(--stealth-surface)] p-6">
                <h2 className="font-serif text-xl font-semibold text-[var(--stealth-ink)]">
                  Bahan Utama
                </h2>
                <ul className="mt-4 space-y-2.5 text-sm leading-relaxed text-[var(--stealth-ink)]">
                  {recipe.ingredients.map((item) => (
                    <li key={item} className="flex items-start gap-2.5">
                      <span
                        className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--stealth-accent)]"
                        aria-hidden="true"
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>

                <h3 className="mt-6 border-t border-[var(--stealth-border)] pt-5 font-serif text-lg font-semibold text-[var(--stealth-ink)]">
                  Bumbu &amp; Pelengkap
                </h3>
                <ul className="mt-3 space-y-2 text-sm leading-relaxed text-[var(--stealth-muted)]">
                  {recipe.seasonings.map((item) => (
                    <li key={item} className="flex items-start gap-2.5">
                      <span
                        className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--stealth-muted)]"
                        aria-hidden="true"
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </aside>

            {/* Kolom Langkah Memasak */}
            <section className="md:col-span-7">
              <h2 className="font-serif text-2xl font-semibold text-[var(--stealth-ink)]">
                Cara Membuat
              </h2>
              <ol className="mt-5 space-y-5">
                {recipe.steps.map((step, index) => (
                  <li
                    key={step}
                    className="flex gap-4 rounded-[var(--radius-md)] border border-[var(--stealth-border)] bg-[var(--stealth-surface)] p-5"
                  >
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[var(--stealth-tag-bg)] font-mono text-xs font-semibold text-[var(--stealth-accent)]">
                      {index + 1}
                    </span>
                    <p className="text-sm leading-relaxed text-[var(--stealth-ink)]">
                      {step}
                    </p>
                  </li>
                ))}
              </ol>

              <div className="mt-6 rounded-[var(--radius-md)] border border-[var(--stealth-border)] bg-[var(--stealth-tag-bg)] p-5">
                <div className="flex items-center gap-2 text-sm font-semibold text-[var(--stealth-accent)]">
                  <TipIcon className="h-4 w-4" strokeWidth={ICON_STROKE_WIDTH} />
                  <span>Catatan Dapur</span>
                </div>
                <p className="mt-2 text-sm leading-relaxed text-[var(--stealth-ink)]">
                  {recipe.kitchenTip}
                </p>
              </div>
            </section>
          </div>
        </article>

        {/* Resep Lainnya */}
        <section className="mt-16 border-t border-[var(--stealth-border)] pt-12">
          <h2 className="font-serif text-2xl font-semibold text-[var(--stealth-ink)]">
            Resep Rumahan Lainnya
          </h2>
          <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-3">
            {relatedRecipes.map((item) => (
              <RecipeCard key={item.slug} recipe={item} />
            ))}
          </div>
        </section>
      </main>

      <StealthFooter />
    </div>
  );
}
