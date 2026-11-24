"use client";

import { useMemo, useState } from "react";
import { RecipeCard } from "@/components/stealth/RecipeCard";
import { SecretUnlockModal } from "@/components/stealth/SecretUnlockModal";
import { StealthFooter } from "@/components/stealth/StealthFooter";
import { StealthHeader } from "@/components/stealth/StealthHeader";
import { StealthSearchBar } from "@/components/stealth/StealthSearchBar";
import { AppIcons, ICON_STROKE_WIDTH } from "@/lib/icon-map";
import { MOCK_RECIPES, RECIPE_CATEGORIES } from "@/lib/mock-data";
import type { RecipeCategory } from "@/types/vault";

const LOCAL_INGREDIENTS = [
  {
    name: "Lengkuas & Serai",
    usage: "Membuat kuah soto, sayur asem, dan ayam ungkep lebih harum tanpa penyedap berlebih.",
  },
  {
    name: "Terasi Udang Bakar",
    usage: "Cukup setengah sendok teh untuk memperdalam rasa sambal dan tumis sayur hijau.",
  },
  {
    name: "Daun Jeruk & Daun Salam",
    usage: "Buang tulang daun jeruk sebelum diiris agar aroma segarnya keluar tanpa rasa pahit.",
  },
];

const COOKING_TIPS = [
  {
    title: "Menumis Bumbu Hingga Benar-Benar Matang",
    detail:
      "Gunakan api sedang-kecil saat menumis bumbu halus sampai minyak sedikit terpisah agar kuah tidak berbau langu.",
  },
  {
    title: "Menjaga Sayuran Tetap Hijau Cerah",
    detail:
      "Masukkan sayuran berdaun seperti kangkung atau daun melinjo di tahap paling akhir selama 1 hingga 3 menit saja.",
  },
  {
    title: "Stok Lauk Ungkep untuk 3 Hari",
    detail:
      "Simpan ayam ungkep lengkuas dan tempe orek dalam wadah tertutup rapat di kulkas agar persiapan makan lebih cepat.",
  },
];

export default function StealthHomePage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<
    "Semua" | RecipeCategory
  >("Semua");
  const [isUnlockModalOpen, setIsUnlockModalOpen] = useState(false);
  const [prefilledPin, setPrefilledPin] = useState("");

  const BookIcon = AppIcons.recipeBook;
  const TipIcon = AppIcons.tip;

  const filteredRecipes = useMemo(() => {
    const normalizedQuery = searchQuery.trim().toLowerCase();

    return MOCK_RECIPES.filter((recipe) => {
      const matchesCategory =
        selectedCategory === "Semua" || recipe.category === selectedCategory;

      if (!matchesCategory) return false;
      if (!normalizedQuery) return true;

      const haystack = [
        recipe.title,
        recipe.summary,
        recipe.region,
        recipe.category,
        ...recipe.ingredients,
        ...recipe.seasonings,
      ]
        .join(" ")
        .toLowerCase();

      return haystack.includes(normalizedQuery);
    });
  }, [searchQuery, selectedCategory]);

  const handleOpenSecretModal = (candidatePin?: string) => {
    setPrefilledPin(candidatePin ?? "");
    setIsUnlockModalOpen(true);
  };

  return (
    <div className="min-h-screen bg-[var(--stealth-bg)] text-[var(--stealth-ink)]">
      <StealthHeader />

      <main>
        {/* Hero Editorial Section */}
        <section className="border-b border-[var(--stealth-border)] bg-[var(--stealth-surface)]">
          <div className="mx-auto max-w-4xl px-4 py-12 text-center sm:px-6 sm:py-16 lg:px-8">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--stealth-accent)]">
              Katalog Resep Nusantara
            </p>
            <h1 className="mt-3 font-serif text-3xl font-semibold leading-tight tracking-tight text-[var(--stealth-ink)] sm:text-5xl">
              Masakan Rumahan Sederhana untuk Setiap Hari
            </h1>
            <p className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-[var(--stealth-muted)] sm:text-base">
              Temukan ide menu harian berbahan pasar lokal yang mudah diikuti,
              lengkap dengan takaran bumbu yang jelas dan waktu memasak realistis.
            </p>

            <StealthSearchBar
              query={searchQuery}
              onQueryChange={setSearchQuery}
              onSecretTrigger={handleOpenSecretModal}
            />
          </div>
        </section>

        {/* Filter Kategori & Grid Resep */}
        <section
          id="koleksi-resep"
          className="mx-auto max-w-6xl px-4 pt-10 sm:px-6 lg:px-8"
        >
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div
              role="group"
              aria-label="Filter kategori resep"
              className="flex flex-wrap items-center gap-2"
            >
              {RECIPE_CATEGORIES.map((category) => {
                const isActive = selectedCategory === category;
                return (
                  <button
                    key={category}
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => setSelectedCategory(category)}
                    className={`min-h-[40px] rounded-full px-4 py-1.5 text-sm font-medium transition-colors cursor-pointer ${
                      isActive
                        ? "bg-[var(--stealth-accent)] text-white"
                        : "border border-[var(--stealth-border)] bg-[var(--stealth-surface)] text-[var(--stealth-muted)] hover:bg-[var(--stealth-tag-bg)] hover:text-[var(--stealth-ink)]"
                    }`}
                  >
                    {category}
                  </button>
                );
              })}
            </div>

            <p className="text-sm text-[var(--stealth-muted)]" aria-live="polite">
              Menampilkan{" "}
              <span className="font-semibold text-[var(--stealth-ink)]">
                {filteredRecipes.length}
              </span>{" "}
              resep
            </p>
          </div>

          {filteredRecipes.length > 0 ? (
            <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {filteredRecipes.map((recipe, index) => (
                <RecipeCard
                  key={recipe.slug}
                  recipe={recipe}
                  priority={index < 3}
                />
              ))}
            </div>
          ) : (
            <div className="mt-10 rounded-[var(--radius-md)] border border-[var(--stealth-border)] bg-[var(--stealth-surface)] px-6 py-12 text-center">
              <p className="font-serif text-xl font-medium text-[var(--stealth-ink)]">
                Resep tidak ditemukan
              </p>
              <p className="mt-2 text-sm text-[var(--stealth-muted)]">
                Coba gunakan kata kunci bahan lain seperti &ldquo;tempe&rdquo;,
                &ldquo;soto&rdquo;, atau &ldquo;sambal&rdquo;.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery("");
                  setSelectedCategory("Semua");
                }}
                className="mt-5 min-h-[44px] rounded-[var(--radius-sm)] border border-[var(--stealth-border)] bg-[var(--stealth-bg)] px-4 py-2 text-sm font-medium text-[var(--stealth-ink)] hover:bg-[var(--stealth-tag-bg)] cursor-pointer"
              >
                Tampilkan Semua Resep
              </button>
            </div>
          )}
        </section>

        {/* Bahan Lokal & Tips Masak Editorial Sections */}
        <section
          id="bahan-lokal"
          className="mx-auto mt-16 max-w-6xl px-4 sm:px-6 lg:px-8"
        >
          <div className="border-t border-[var(--stealth-border)] pt-12">
            <div className="flex items-center gap-2 text-[var(--stealth-accent)]">
              <BookIcon className="h-4 w-4" strokeWidth={ICON_STROKE_WIDTH} />
              <span className="text-xs font-semibold uppercase tracking-[0.12em]">
                Panduan Dapur
              </span>
            </div>
            <h2 className="mt-2 font-serif text-2xl font-semibold text-[var(--stealth-ink)] sm:text-3xl">
              Bahan Lokal Andalan Dapur Rumahan
            </h2>

            <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-3">
              {LOCAL_INGREDIENTS.map((item) => (
                <div
                  key={item.name}
                  className="rounded-[var(--radius-md)] border border-[var(--stealth-border)] bg-[var(--stealth-surface)] p-5"
                >
                  <h3 className="font-serif text-lg font-semibold text-[var(--stealth-ink)]">
                    {item.name}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[var(--stealth-muted)]">
                    {item.usage}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section
          id="tips-masak"
          className="mx-auto mt-14 max-w-6xl px-4 sm:px-6 lg:px-8"
        >
          <div className="rounded-[var(--radius-lg)] border border-[var(--stealth-border)] bg-[var(--stealth-surface)] p-6 sm:p-8">
            <div className="flex items-center gap-2 text-[var(--stealth-accent)]">
              <TipIcon className="h-4 w-4" strokeWidth={ICON_STROKE_WIDTH} />
              <span className="text-xs font-semibold uppercase tracking-[0.12em]">
                Tips Masak Harian
              </span>
            </div>
            <h2 className="mt-2 font-serif text-2xl font-semibold text-[var(--stealth-ink)]">
              Kebiasaan Kecil Agar Masakan Lebih Konsisten
            </h2>

            <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-3">
              {COOKING_TIPS.map((tip, idx) => (
                <div key={tip.title}>
                  <span className="font-mono text-xs font-medium text-[var(--stealth-accent)]">
                    0{idx + 1}
                  </span>
                  <h3 className="mt-1.5 text-base font-semibold text-[var(--stealth-ink)]">
                    {tip.title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-[var(--stealth-muted)]">
                    {tip.detail}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>

      <StealthFooter onSecretTrigger={() => handleOpenSecretModal()} />

      <SecretUnlockModal
        isOpen={isUnlockModalOpen}
        onClose={() => setIsUnlockModalOpen(false)}
        prefilledPin={prefilledPin}
      />
    </div>
  );
}
