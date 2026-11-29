"use client";

import Image from "next/image";
import { useMemo, useRef, useState, type FormEvent } from "react";
import { SecretUnlockModal } from "@/components/stealth/SecretUnlockModal";
import { Modal } from "@/components/ui/Modal";
import { AppIcons, ICON_STROKE_WIDTH } from "@/lib/icon-map";
import {
  DEMO_VAULT_PASSPHRASE,
  DEMO_VAULT_PIN,
  MOCK_RECIPES,
  RECIPE_CATEGORIES,
} from "@/lib/mock-data";
import type { Recipe, RecipeCategory } from "@/types/vault";

const TRIPLE_CLICK_WINDOW_MS = 1200;

const KITCHEN_TIPS = [
  {
    number: "01",
    title: "Stok Bumbu Dasar di Kulkas",
    body: "Haluskan bawang merah, bawang putih, dan kemiri di akhir pekan lalu tumis hingga tanak. Masak harian jadi 15 menit lebih cepat.",
  },
  {
    number: "02",
    title: "Api Kecil untuk Kuah Bening",
    body: "Saat merebus kaldu ayam atau sayur asem, gunakan api kecil setelah mendidih agar sari bahan keluar maksimal dan kuah tetap jernih.",
  },
  {
    number: "03",
    title: "Sayuran Hijau di Menit Akhir",
    body: "Masukkan kangkung, daun melinjo, atau kacang panjang 2–3 menit sebelum kompor dimatikan agar warnanya cerah dan teksturnya renyah.",
  },
] as const;

function isSecretTrigger(raw: string): boolean {
  const trimmed = raw.trim();
  if (!trimmed) return false;
  if (trimmed === DEMO_VAULT_PIN) return true;
  if (trimmed.toLowerCase() === DEMO_VAULT_PASSPHRASE) return true;
  return /^\d{6}$/.test(trimmed);
}

interface DapurHarianViewProps {
  onExitCamouflage?: () => void;
}

export function DapurHarianView({ onExitCamouflage }: DapurHarianViewProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<
    "Semua" | "Tersimpan" | RecipeCategory
  >("Semua");
  const [savedSlugs, setSavedSlugs] = useState<string[]>([
    "sayur-asem-betawi",
    "soto-ayam-lamongan",
  ]);
  const [activeRecipe, setActiveRecipe] = useState<Recipe | null>(null);
  const [checkedIngredients, setCheckedIngredients] = useState<
    Record<string, boolean>
  >({});

  const [isUnlockOpen, setIsUnlockOpen] = useState(false);
  const [prefilledPin, setPrefilledPin] = useState("");
  const [isAboutOpen, setIsAboutOpen] = useState(false);

  const footerClickRef = useRef<number[]>([]);
  const brandClickRef = useRef<number[]>([]);

  const BrandIcon = AppIcons.stealthBrand;
  const SearchIcon = AppIcons.search;
  const ClockIcon = AppIcons.cookTime;
  const ServingsIcon = AppIcons.servings;
  const ChefIcon = AppIcons.chef;
  const TipIcon = AppIcons.tip;
  const ArrowRightIcon = AppIcons.arrowRight;
  const CloseIcon = AppIcons.close;
  const BookmarkIcon = AppIcons.evidence;
  const CheckIcon = AppIcons.verified;

  const featuredRecipe = MOCK_RECIPES[1] ?? MOCK_RECIPES[0];

  const filteredRecipes = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return MOCK_RECIPES.filter((recipe) => {
      if (selectedCategory === "Tersimpan") {
        if (!savedSlugs.includes(recipe.slug)) return false;
      } else if (
        selectedCategory !== "Semua" &&
        recipe.category !== selectedCategory
      ) {
        return false;
      }

      if (!q) return true;
      return (
        recipe.title.toLowerCase().includes(q) ||
        recipe.summary.toLowerCase().includes(q) ||
        recipe.region.toLowerCase().includes(q) ||
        recipe.category.toLowerCase().includes(q) ||
        recipe.ingredients.some((item) => item.toLowerCase().includes(q)) ||
        recipe.seasonings.some((item) => item.toLowerCase().includes(q))
      );
    });
  }, [searchQuery, selectedCategory, savedSlugs]);

  const toggleSaved = (slug: string) => {
    setSavedSlugs((prev) =>
      prev.includes(slug) ? prev.filter((s) => s !== slug) : [...prev, slug],
    );
  };

  const toggleIngredientCheck = (key: string) => {
    setCheckedIngredients((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleSearchChange = (value: string) => {
    if (value.trim() === DEMO_VAULT_PIN) {
      setSearchQuery("");
      setPrefilledPin(DEMO_VAULT_PIN);
      setIsUnlockOpen(true);
      return;
    }
    setSearchQuery(value);
  };

  const handleSearchSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isSecretTrigger(searchQuery)) {
      const candidate = searchQuery.trim();
      setSearchQuery("");
      setPrefilledPin(candidate);
      setIsUnlockOpen(true);
    }
  };

  // Secret trigger 1: klik 3x ikon DapurHarian di footer -> buka gerbang brankas
  const handleFooterIconTripleClick = () => {
    const now = Date.now();
    const recent = footerClickRef.current.filter(
      (ts) => now - ts <= TRIPLE_CLICK_WINDOW_MS,
    );
    recent.push(now);
    footerClickRef.current = recent;

    if (recent.length >= 3) {
      footerClickRef.current = [];
      setPrefilledPin("");
      setIsUnlockOpen(true);
    }
  };

  // Secret trigger 2: klik 3x logo DapurHarian di pojok kiri atas -> keluar dari mode penyamaran
  const handleBrandTripleClick = () => {
    if (!onExitCamouflage) return;
    const now = Date.now();
    const recent = brandClickRef.current.filter(
      (ts) => now - ts <= TRIPLE_CLICK_WINDOW_MS,
    );
    recent.push(now);
    brandClickRef.current = recent;

    if (recent.length >= 3) {
      brandClickRef.current = [];
      onExitCamouflage();
    }
  };

  return (
    <div className="min-h-screen bg-[var(--stealth-bg)] text-[var(--stealth-ink)]">
      {/* Header 100% Netral: DapurHarian Modern Culinary Editorial */}
      <header className="sticky top-0 z-30 border-b border-[var(--stealth-border)] bg-[var(--stealth-surface)]/95 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <button
            type="button"
            onClick={handleBrandTripleClick}
            aria-label="DapurHarian"
            className="flex items-center gap-3 text-left cursor-default select-none focus-visible:outline-none"
          >
            <span className="flex h-9 w-9 items-center justify-center bg-[var(--stealth-accent)] text-white">
              <BrandIcon className="h-5 w-5" strokeWidth={ICON_STROKE_WIDTH} />
            </span>
            <div>
              <p className="font-serif text-xl font-semibold leading-none tracking-tight text-[var(--stealth-ink)]">
                DapurHarian
              </p>
              <p className="mt-0.5 text-[11px] font-medium text-[var(--stealth-muted)]">
                Resep Rumahan Nusantara
              </p>
            </div>
          </button>

          <nav
            aria-label="Navigasi resep"
            className="hidden items-center gap-7 md:flex"
          >
            <a
              href="#resep-pilihan"
              className="text-sm font-medium text-[var(--stealth-ink)] hover:text-[var(--stealth-accent)] transition-colors"
            >
              Pilihan Hari Ini
            </a>
            <a
              href="#koleksi-resep"
              className="text-sm font-medium text-[var(--stealth-muted)] hover:text-[var(--stealth-accent)] transition-colors"
            >
              Koleksi Resep
            </a>
            <a
              href="#tips-dapur"
              className="text-sm font-medium text-[var(--stealth-muted)] hover:text-[var(--stealth-accent)] transition-colors"
            >
              Tips Dapur
            </a>
          </nav>

          <button
            type="button"
            onClick={() => {
              setSelectedCategory((prev) =>
                prev === "Tersimpan" ? "Semua" : "Tersimpan",
              );
              const el = document.getElementById("koleksi-resep");
              el?.scrollIntoView({ behavior: "smooth" });
            }}
            className={`inline-flex min-h-[38px] items-center gap-2 border px-3.5 text-xs font-semibold transition-colors cursor-pointer ${
              selectedCategory === "Tersimpan"
                ? "border-[var(--stealth-accent)] bg-[var(--stealth-accent)] text-white"
                : "border-[var(--stealth-border)] bg-[var(--stealth-surface)] text-[var(--stealth-ink)] hover:border-[var(--stealth-accent)] hover:text-[var(--stealth-accent)]"
            }`}
          >
            <BookmarkIcon
              className="h-3.5 w-3.5"
              strokeWidth={ICON_STROKE_WIDTH}
            />
            <span>Tersimpan</span>
            <span className="font-mono">({savedSlugs.length})</span>
          </button>
        </div>
      </header>

      <main>
        {/* Hero Editorial Modern + Kolom Pencarian (Secret Trigger) */}
        <section
          id="resep-pilihan"
          className="border-b border-[var(--stealth-border)] bg-[var(--stealth-surface)]"
        >
          <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
            <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
              <div className="lg:col-span-6">
                <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--stealth-accent)]">
                  Edisi Rumahan · Mudah &amp; Hemat Waktu
                </p>
                <h1 className="mt-3 font-serif text-3xl font-semibold leading-[1.14] tracking-[-0.02em] text-[var(--stealth-ink)] sm:text-5xl">
                  Masakan rumahan hangat untuk meja makan setiap hari.
                </h1>
                <p className="mt-4 max-w-xl text-sm leading-relaxed text-[var(--stealth-muted)] sm:text-base">
                  Kumpulan resep masakan Nusantara dengan takaran sederhana,
                  bahan mudah ditemukan di pasar pagi, dan langkah memasak yang
                  ringkas.
                </p>

                {/* Search Bar dengan Secret Trigger Tersembunyi */}
                <form
                  onSubmit={handleSearchSubmit}
                  role="search"
                  aria-label="Cari resep masakan"
                  className="mt-7"
                >
                  <div className="flex items-center gap-2 border border-[var(--stealth-border)] bg-[var(--stealth-bg)] p-1.5 transition-colors focus-within:border-[var(--stealth-accent)] focus-within:bg-[var(--stealth-surface)]">
                    <SearchIcon
                      className="ml-2.5 h-4 w-4 shrink-0 text-[var(--stealth-muted)]"
                      strokeWidth={ICON_STROKE_WIDTH}
                      aria-hidden="true"
                    />
                    <input
                      id="dapur-search"
                      type="search"
                      autoComplete="off"
                      value={searchQuery}
                      onChange={(event) =>
                        handleSearchChange(event.target.value)
                      }
                      placeholder="Cari resep, bahan, atau bumbu (misal: ayam, tempe, sambal)..."
                      className="min-h-[42px] w-full bg-transparent px-2 text-sm text-[var(--stealth-ink)] placeholder:text-[var(--stealth-muted)] focus:outline-none"
                    />
                    <button
                      type="submit"
                      className="min-h-[42px] shrink-0 bg-[var(--stealth-accent)] px-5 text-sm font-semibold text-white transition-colors hover:bg-[var(--stealth-accent-hover)] cursor-pointer"
                    >
                      Cari
                    </button>
                  </div>
                </form>

                <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-[var(--stealth-muted)]">
                  <span className="font-mono uppercase tracking-wider">
                    Populer:
                  </span>
                  {["Soto Ayam", "Tempe Orek", "Sambal Matah", "Sayur Asem"].map(
                    (tag) => (
                      <button
                        key={tag}
                        type="button"
                        onClick={() => {
                          setSearchQuery(tag);
                          const el = document.getElementById("koleksi-resep");
                          el?.scrollIntoView({ behavior: "smooth" });
                        }}
                        className="border-b border-transparent pb-0.5 font-medium text-[var(--stealth-ink)] hover:border-[var(--stealth-accent)] hover:text-[var(--stealth-accent)] transition-colors cursor-pointer"
                      >
                        {tag}
                      </button>
                    ),
                  )}
                </div>
              </div>

              {/* Kartu Sorotan Resep Pilihan */}
              {featuredRecipe && (
                <div className="lg:col-span-6">
                  <article className="group border border-[var(--stealth-border)] bg-[var(--stealth-bg)]">
                    <div className="relative aspect-[16/10] w-full overflow-hidden bg-[var(--stealth-tag-bg)]">
                      <Image
                        src={featuredRecipe.imageUrl}
                        alt={featuredRecipe.imageAlt}
                        fill
                        priority
                        sizes="(max-width: 1024px) 100vw, 50vw"
                        className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                      />
                      <span className="absolute left-4 top-4 bg-[var(--stealth-surface)]/95 px-3 py-1 font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--stealth-accent)]">
                        Resep Pilihan · {featuredRecipe.region}
                      </span>
                    </div>

                    <div className="p-6">
                      <div className="flex flex-wrap items-center gap-4 font-mono text-xs text-[var(--stealth-muted)]">
                        <span className="inline-flex items-center gap-1.5">
                          <ClockIcon
                            className="h-3.5 w-3.5 text-[var(--stealth-accent)]"
                            strokeWidth={ICON_STROKE_WIDTH}
                          />
                          {featuredRecipe.cookTimeMinutes} menit
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          <ServingsIcon
                            className="h-3.5 w-3.5 text-[var(--stealth-accent)]"
                            strokeWidth={ICON_STROKE_WIDTH}
                          />
                          {featuredRecipe.servings} porsi
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          <ChefIcon
                            className="h-3.5 w-3.5 text-[var(--stealth-accent)]"
                            strokeWidth={ICON_STROKE_WIDTH}
                          />
                          {featuredRecipe.difficulty}
                        </span>
                      </div>

                      <h2 className="mt-3 font-serif text-2xl font-semibold leading-snug text-[var(--stealth-ink)]">
                        {featuredRecipe.title}
                      </h2>
                      <p className="mt-2 text-sm leading-relaxed text-[var(--stealth-muted)]">
                        {featuredRecipe.summary}
                      </p>

                      <div className="mt-5 flex flex-wrap items-center gap-3">
                        <button
                          type="button"
                          onClick={() => setActiveRecipe(featuredRecipe)}
                          className="inline-flex min-h-[42px] items-center gap-2 bg-[var(--stealth-ink)] px-5 text-sm font-semibold text-white transition-colors hover:bg-[var(--stealth-accent)] cursor-pointer"
                        >
                          Lihat Resep Lengkap
                          <ArrowRightIcon
                            className="h-4 w-4"
                            strokeWidth={ICON_STROKE_WIDTH}
                          />
                        </button>
                        <button
                          type="button"
                          onClick={() => toggleSaved(featuredRecipe.slug)}
                          className={`inline-flex min-h-[42px] items-center gap-2 border px-4 text-sm font-medium transition-colors cursor-pointer ${
                            savedSlugs.includes(featuredRecipe.slug)
                              ? "border-[var(--stealth-accent)] bg-[var(--stealth-tag-bg)] text-[var(--stealth-accent)]"
                              : "border-[var(--stealth-border)] bg-[var(--stealth-surface)] text-[var(--stealth-ink)] hover:border-[var(--stealth-accent)]"
                          }`}
                        >
                          <BookmarkIcon
                            className="h-4 w-4"
                            strokeWidth={ICON_STROKE_WIDTH}
                          />
                          {savedSlugs.includes(featuredRecipe.slug)
                            ? "Tersimpan"
                            : "Simpan"}
                        </button>
                      </div>
                    </div>
                  </article>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Koleksi Resep + Filter Kategori */}
        <section
          id="koleksi-resep"
          className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8"
        >
          <div className="flex flex-col gap-5 border-b border-[var(--stealth-border)] pb-6 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--stealth-accent)]">
                Katalog Masakan
              </p>
              <h2 className="mt-1.5 font-serif text-2xl font-semibold text-[var(--stealth-ink)] sm:text-3xl">
                Koleksi Resep Rumahan
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {[...RECIPE_CATEGORIES, "Tersimpan" as const].map((category) => {
                const isActive = selectedCategory === category;
                return (
                  <button
                    key={category}
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => setSelectedCategory(category)}
                    className={`min-h-[38px] px-3.5 text-xs font-semibold transition-colors cursor-pointer ${
                      isActive
                        ? "bg-[var(--stealth-accent)] text-white"
                        : "border border-[var(--stealth-border)] bg-[var(--stealth-surface)] text-[var(--stealth-muted)] hover:border-[var(--stealth-accent)] hover:text-[var(--stealth-ink)]"
                    }`}
                  >
                    {category}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-4 flex items-center justify-between text-xs text-[var(--stealth-muted)]">
            <span>
              Menampilkan{" "}
              <strong className="font-mono text-[var(--stealth-ink)]">
                {filteredRecipes.length}
              </strong>{" "}
              resep
              {searchQuery.trim() ? ` untuk "${searchQuery.trim()}"` : ""}
            </span>
            {(searchQuery.trim() || selectedCategory !== "Semua") && (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery("");
                  setSelectedCategory("Semua");
                }}
                className="font-semibold text-[var(--stealth-accent)] hover:underline cursor-pointer"
              >
                Reset Filter
              </button>
            )}
          </div>

          {filteredRecipes.length > 0 ? (
            <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {filteredRecipes.map((recipe) => {
                const isSaved = savedSlugs.includes(recipe.slug);
                return (
                  <article
                    key={recipe.slug}
                    className="group flex flex-col border border-[var(--stealth-border)] bg-[var(--stealth-surface)] transition-colors hover:border-[var(--stealth-accent)]"
                  >
                    <div className="relative aspect-[4/3] w-full overflow-hidden bg-[var(--stealth-tag-bg)]">
                      <button
                        type="button"
                        onClick={() => setActiveRecipe(recipe)}
                        aria-label={`Buka resep ${recipe.title}`}
                        className="block h-full w-full cursor-pointer"
                      >
                        <Image
                          src={recipe.imageUrl}
                          alt={recipe.imageAlt}
                          fill
                          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                          className="object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                        />
                      </button>
                      <span className="pointer-events-none absolute left-3 top-3 bg-[var(--stealth-surface)]/95 px-2.5 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.1em] text-[var(--stealth-ink)]">
                        {recipe.category}
                      </span>
                      <button
                        type="button"
                        onClick={() => toggleSaved(recipe.slug)}
                        aria-label={
                          isSaved
                            ? `Hapus ${recipe.title} dari tersimpan`
                            : `Simpan ${recipe.title}`
                        }
                        className={`absolute right-3 top-3 flex h-8 w-8 items-center justify-center border transition-colors cursor-pointer ${
                          isSaved
                            ? "border-[var(--stealth-accent)] bg-[var(--stealth-accent)] text-white"
                            : "border-[var(--stealth-border)] bg-[var(--stealth-surface)]/95 text-[var(--stealth-ink)] hover:border-[var(--stealth-accent)] hover:text-[var(--stealth-accent)]"
                        }`}
                      >
                        <BookmarkIcon
                          className="h-3.5 w-3.5"
                          strokeWidth={ICON_STROKE_WIDTH}
                        />
                      </button>
                    </div>

                    <div className="flex flex-1 flex-col p-5">
                      <span className="font-mono text-[11px] text-[var(--stealth-muted)]">
                        {recipe.region}
                      </span>
                      <button
                        type="button"
                        onClick={() => setActiveRecipe(recipe)}
                        className="mt-1.5 text-left cursor-pointer"
                      >
                        <h3 className="font-serif text-xl font-semibold leading-snug text-[var(--stealth-ink)] group-hover:text-[var(--stealth-accent)] transition-colors">
                          {recipe.title}
                        </h3>
                      </button>
                      <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-[var(--stealth-muted)]">
                        {recipe.summary}
                      </p>

                      <div className="mt-auto flex items-center gap-4 border-t border-[var(--stealth-border)] pt-4 mt-5 font-mono text-xs text-[var(--stealth-muted)]">
                        <span className="inline-flex items-center gap-1.5">
                          <ClockIcon
                            className="h-3.5 w-3.5 text-[var(--stealth-accent)]"
                            strokeWidth={ICON_STROKE_WIDTH}
                          />
                          {recipe.cookTimeMinutes} mnt
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          <ServingsIcon
                            className="h-3.5 w-3.5 text-[var(--stealth-accent)]"
                            strokeWidth={ICON_STROKE_WIDTH}
                          />
                          {recipe.servings} porsi
                        </span>
                        <span className="ml-auto font-sans font-medium text-[var(--stealth-ink)]">
                          {recipe.difficulty}
                        </span>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          ) : (
            <div className="mt-8 border border-[var(--stealth-border)] bg-[var(--stealth-surface)] px-6 py-12 text-center">
              <p className="font-serif text-lg font-semibold text-[var(--stealth-ink)]">
                Resep tidak ditemukan
              </p>
              <p className="mt-1.5 text-sm text-[var(--stealth-muted)]">
                Coba kata kunci bahan lain seperti ayam, tempe, kangkung, atau
                pilih kategori Semua.
              </p>
            </div>
          )}
        </section>

        {/* Tips Dapur Singkat */}
        <section
          id="tips-dapur"
          className="border-t border-[var(--stealth-border)] bg-[var(--stealth-surface)]"
        >
          <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
            <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--stealth-accent)]">
              Catatan Dapur
            </p>
            <h2 className="mt-1.5 font-serif text-2xl font-semibold text-[var(--stealth-ink)] sm:text-3xl">
              Trik Masak Lebih Praktis Setiap Hari
            </h2>

            <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
              {KITCHEN_TIPS.map((tip) => (
                <div
                  key={tip.number}
                  className="border border-[var(--stealth-border)] bg-[var(--stealth-bg)] p-6"
                >
                  <span className="font-mono text-xs font-semibold text-[var(--stealth-accent)]">
                    TIPS {tip.number}
                  </span>
                  <h3 className="mt-2 font-serif text-lg font-semibold text-[var(--stealth-ink)]">
                    {tip.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[var(--stealth-muted)]">
                    {tip.body}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>

      {/* Footer 100% Netral dengan Secret Trigger Klik 3x pada Ikon DapurHarian */}
      <footer className="border-t border-[var(--stealth-border)] bg-[var(--stealth-bg)]">
        <div className="mx-auto flex max-w-6xl flex-col gap-5 px-4 py-8 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={handleFooterIconTripleClick}
              aria-label="DapurHarian"
              className="flex h-9 w-9 items-center justify-center bg-[var(--stealth-tag-bg)] text-[var(--stealth-accent)] cursor-default"
            >
              <BrandIcon className="h-4 w-4" strokeWidth={ICON_STROKE_WIDTH} />
            </button>
            <div>
              <p className="font-serif text-base font-semibold text-[var(--stealth-ink)]">
                DapurHarian
              </p>
              <p className="text-xs text-[var(--stealth-muted)]">
                Katalog resep masakan rumahan Nusantara yang praktis dan hemat
                waktu.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-5 text-xs text-[var(--stealth-muted)]">
            <button
              type="button"
              onClick={() => setIsAboutOpen(true)}
              className="hover:text-[var(--stealth-accent)] transition-colors cursor-pointer"
            >
              Tentang &amp; Privasi
            </button>
            <span>&copy; {new Date().getFullYear()} DapurHarian</span>
          </div>
        </div>
      </footer>

      {/* Modal Detail Resep (Tetap di URL / tanpa berpindah halaman) */}
      {activeRecipe && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="active-recipe-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-[2px]"
          onClick={() => setActiveRecipe(null)}
        >
          <div
            className="max-h-[90vh] w-full max-w-4xl overflow-y-auto border border-[var(--stealth-border)] bg-[var(--stealth-surface)]"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="sticky top-0 z-10 flex items-center justify-between gap-4 border-b border-[var(--stealth-border)] bg-[var(--stealth-surface)]/95 px-6 py-4 backdrop-blur-md">
              <div className="min-w-0">
                <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--stealth-accent)]">
                  {activeRecipe.category} · {activeRecipe.region}
                </p>
                <h2
                  id="active-recipe-title"
                  className="truncate font-serif text-xl font-semibold text-[var(--stealth-ink)] sm:text-2xl"
                >
                  {activeRecipe.title}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setActiveRecipe(null)}
                aria-label="Tutup resep"
                className="flex h-9 w-9 shrink-0 items-center justify-center border border-[var(--stealth-border)] text-[var(--stealth-ink)] hover:border-[var(--stealth-accent)] hover:text-[var(--stealth-accent)] cursor-pointer"
              >
                <CloseIcon className="h-4 w-4" strokeWidth={ICON_STROKE_WIDTH} />
              </button>
            </div>

            <div className="p-6">
              <div className="relative aspect-[16/9] w-full overflow-hidden bg-[var(--stealth-tag-bg)]">
                <Image
                  src={activeRecipe.imageUrl}
                  alt={activeRecipe.imageAlt}
                  fill
                  sizes="(max-width: 896px) 100vw, 896px"
                  className="object-cover"
                />
              </div>

              <div className="mt-5 flex flex-wrap items-center gap-6 border-y border-[var(--stealth-border)] py-3.5 font-mono text-xs text-[var(--stealth-muted)]">
                <span className="inline-flex items-center gap-1.5">
                  <ClockIcon
                    className="h-4 w-4 text-[var(--stealth-accent)]"
                    strokeWidth={ICON_STROKE_WIDTH}
                  />
                  Waktu: {activeRecipe.cookTimeMinutes} menit
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <ServingsIcon
                    className="h-4 w-4 text-[var(--stealth-accent)]"
                    strokeWidth={ICON_STROKE_WIDTH}
                  />
                  Porsi: {activeRecipe.servings} orang
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <ChefIcon
                    className="h-4 w-4 text-[var(--stealth-accent)]"
                    strokeWidth={ICON_STROKE_WIDTH}
                  />
                  Tingkat: {activeRecipe.difficulty}
                </span>
              </div>

              <div className="mt-6 grid grid-cols-1 gap-8 md:grid-cols-12">
                <div className="space-y-5 md:col-span-5">
                  <div className="border border-[var(--stealth-border)] bg-[var(--stealth-bg)] p-5">
                    <h3 className="font-serif text-lg font-semibold text-[var(--stealth-ink)]">
                      Bahan Utama
                    </h3>
                    <ul className="mt-3 space-y-2 text-sm text-[var(--stealth-ink)]">
                      {activeRecipe.ingredients.map((item) => {
                        const key = `${activeRecipe.slug}-ing-${item}`;
                        const checked = Boolean(checkedIngredients[key]);
                        return (
                          <li key={item}>
                            <button
                              type="button"
                              onClick={() => toggleIngredientCheck(key)}
                              className="flex w-full items-start gap-2.5 text-left cursor-pointer"
                            >
                              <span
                                className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center border ${
                                  checked
                                    ? "border-[var(--stealth-accent)] bg-[var(--stealth-accent)] text-white"
                                    : "border-[var(--stealth-border)] bg-[var(--stealth-surface)]"
                                }`}
                              >
                                {checked && (
                                  <CheckIcon
                                    className="h-3 w-3"
                                    strokeWidth={2}
                                  />
                                )}
                              </span>
                              <span
                                className={
                                  checked
                                    ? "line-through text-[var(--stealth-muted)]"
                                    : ""
                                }
                              >
                                {item}
                              </span>
                            </button>
                          </li>
                        );
                      })}
                    </ul>

                    <h4 className="mt-5 border-t border-[var(--stealth-border)] pt-4 font-serif text-base font-semibold text-[var(--stealth-ink)]">
                      Bumbu &amp; Pelengkap
                    </h4>
                    <ul className="mt-2.5 space-y-1.5 text-sm text-[var(--stealth-muted)]">
                      {activeRecipe.seasonings.map((item) => (
                        <li key={item} className="flex items-start gap-2">
                          <span className="mt-2 h-1.5 w-1.5 shrink-0 bg-[var(--stealth-accent)]" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="md:col-span-7">
                  <h3 className="font-serif text-xl font-semibold text-[var(--stealth-ink)]">
                    Cara Membuat
                  </h3>
                  <ol className="mt-4 space-y-3.5">
                    {activeRecipe.steps.map((step, index) => (
                      <li
                        key={step}
                        className="flex gap-3.5 border border-[var(--stealth-border)] bg-[var(--stealth-bg)] p-4"
                      >
                        <span className="flex h-6 w-6 shrink-0 items-center justify-center bg-[var(--stealth-accent)] font-mono text-xs font-semibold text-white">
                          {index + 1}
                        </span>
                        <p className="text-sm leading-relaxed text-[var(--stealth-ink)]">
                          {step}
                        </p>
                      </li>
                    ))}
                  </ol>

                  <div className="mt-5 border border-[var(--stealth-border)] bg-[var(--stealth-tag-bg)] p-4">
                    <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[var(--stealth-accent)]">
                      <TipIcon
                        className="h-4 w-4"
                        strokeWidth={ICON_STROKE_WIDTH}
                      />
                      <span>Catatan Dapur</span>
                    </div>
                    <p className="mt-1.5 text-sm leading-relaxed text-[var(--stealth-ink)]">
                      {activeRecipe.kitchenTip}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      <Modal
        isOpen={isAboutOpen}
        onClose={() => setIsAboutOpen(false)}
        title="Tentang & Privasi DapurHarian"
        description="Informasi ringkas katalog resep masakan rumahan Nusantara."
      >
        <div className="space-y-3 text-sm leading-relaxed text-[var(--stealth-muted)]">
          <p>
            <strong className="text-[var(--stealth-ink)]">DapurHarian</strong>{" "}
            adalah katalog resep masakan rumahan Nusantara dengan takaran
            sederhana agar mudah diikuti siapa saja setiap hari.
          </p>
          <p>
            Situs ini tidak mewajibkan pendaftaran akun, tidak memasang iklan
            pop-up, dan tidak mengirim riwayat pencarian resep Anda ke pihak
            ketiga.
          </p>
        </div>
      </Modal>

      <SecretUnlockModal
        isOpen={isUnlockOpen}
        onClose={() => setIsUnlockOpen(false)}
        prefilledPin={prefilledPin}
      />
    </div>
  );
}
