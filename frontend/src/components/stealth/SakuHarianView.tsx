"use client";

import { useMemo, useRef, useState, type FormEvent } from "react";
import { SecretUnlockModal } from "@/components/stealth/SecretUnlockModal";
import { Badge } from "@/components/ui/Badge";
import { Modal } from "@/components/ui/Modal";
import { AppIcons, ICON_STROKE_WIDTH } from "@/lib/icon-map";
import { DEMO_VAULT_PASSPHRASE, DEMO_VAULT_PIN } from "@/lib/mock-data";

type ExpenseCategory =
  | "Makan & Minum"
  | "Transportasi"
  | "Belanja Harian"
  | "Tagihan"
  | "Lainnya";

interface ExpenseEntry {
  id: string;
  date: string;
  title: string;
  category: ExpenseCategory;
  amount: number;
  note: string;
}

const EXPENSE_CATEGORIES: ReadonlyArray<"Semua" | ExpenseCategory> = [
  "Semua",
  "Makan & Minum",
  "Transportasi",
  "Belanja Harian",
  "Tagihan",
  "Lainnya",
];

const INITIAL_EXPENSES: ExpenseEntry[] = [
  {
    id: "exp-1",
    date: "2026-11-24",
    title: "Belanja sayur & buah pasar pagi",
    category: "Belanja Harian",
    amount: 78000,
    note: "Bayam, tempe, telur 1 kg, jeruk",
  },
  {
    id: "exp-2",
    date: "2026-11-24",
    title: "Isi saldo kartu transportasi umum",
    category: "Transportasi",
    amount: 50000,
    note: "Perjalanan kerja minggu ini",
  },
  {
    id: "exp-3",
    date: "2026-11-23",
    title: "Makan siang nasi rames & teh hangat",
    category: "Makan & Minum",
    amount: 26000,
    note: "Warteg dekat stasiun",
  },
  {
    id: "exp-4",
    date: "2026-11-22",
    title: "Token listrik prabayar bulanan",
    category: "Tagihan",
    amount: 202500,
    note: "Biaya admin termasuk",
  },
  {
    id: "exp-5",
    date: "2026-11-21",
    title: "Sabun cuci, detergen, dan tisu dapur",
    category: "Belanja Harian",
    amount: 64500,
    note: "Stok rumah 2 minggu",
  },
  {
    id: "exp-6",
    date: "2026-11-20",
    title: "Kopi susu & roti gandum",
    category: "Makan & Minum",
    amount: 34000,
    note: "Sarapan pagi",
  },
];

const MONTHLY_BUDGET = 2500000;
const TRIPLE_CLICK_WINDOW_MS = 1200;

function formatRupiah(amount: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(amount);
}

function isSecretTrigger(raw: string): boolean {
  const trimmed = raw.trim();
  if (!trimmed) return false;
  if (trimmed === DEMO_VAULT_PIN) return true;
  if (trimmed.toLowerCase() === DEMO_VAULT_PASSPHRASE) return true;
  return /^\d{6}$/.test(trimmed);
}

interface SakuHarianViewProps {
  onExitCamouflage?: () => void;
}

export function SakuHarianView({ onExitCamouflage }: SakuHarianViewProps) {
  const [expenses, setExpenses] = useState<ExpenseEntry[]>(INITIAL_EXPENSES);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<
    "Semua" | ExpenseCategory
  >("Semua");

  const [newTitle, setNewTitle] = useState("");
  const [newAmount, setNewAmount] = useState("");
  const [newCategory, setNewCategory] =
    useState<ExpenseCategory>("Makan & Minum");
  const [newNote, setNewNote] = useState("");

  const [isUnlockOpen, setIsUnlockOpen] = useState(false);
  const [prefilledPin, setPrefilledPin] = useState("");
  const [isAboutOpen, setIsAboutOpen] = useState(false);

  const walletClickRef = useRef<number[]>([]);
  const periodClickRef = useRef<number[]>([]);

  const WalletIcon = AppIcons.wallet;
  const SearchIcon = AppIcons.search;
  const PlusIcon = AppIcons.add;
  const DeleteIcon = AppIcons.delete;

  const totalSpent = useMemo(
    () => expenses.reduce((acc, item) => acc + item.amount, 0),
    [expenses],
  );
  const remainingBudget = Math.max(0, MONTHLY_BUDGET - totalSpent);

  const filteredExpenses = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return expenses.filter((item) => {
      const matchesCat =
        selectedCategory === "Semua" || item.category === selectedCategory;
      if (!matchesCat) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.note.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q)
      );
    });
  }, [expenses, searchQuery, selectedCategory]);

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

  const handleAddExpense = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const numericAmount = Number(newAmount.replace(/[^\d]/g, ""));
    if (!newTitle.trim() || !numericAmount || numericAmount <= 0) return;

    const entry: ExpenseEntry = {
      id: `exp-${Date.now().toString(36)}`,
      date: new Date().toISOString().slice(0, 10),
      title: newTitle.trim(),
      category: newCategory,
      amount: numericAmount,
      note: newNote.trim() || "Catatan pengeluaran harian",
    };

    setExpenses((prev) => [entry, ...prev]);
    setNewTitle("");
    setNewAmount("");
    setNewNote("");
  };

  // Secret trigger 1: klik 3x ikon dompet di footer -> buka gerbang brankas
  const handleFooterWalletClick = () => {
    const now = Date.now();
    const recent = walletClickRef.current.filter(
      (ts) => now - ts <= TRIPLE_CLICK_WINDOW_MS,
    );
    recent.push(now);
    walletClickRef.current = recent;

    if (recent.length >= 3) {
      walletClickRef.current = [];
      setPrefilledPin("");
      setIsUnlockOpen(true);
    }
  };

  // Secret trigger 2: klik 3x logo "SakuHarian" di kiri atas header -> kembali ke landing page awal
  const handleBrandTripleClick = () => {
    if (!onExitCamouflage) return;
    const now = Date.now();
    const recent = periodClickRef.current.filter(
      (ts) => now - ts <= TRIPLE_CLICK_WINDOW_MS,
    );
    recent.push(now);
    periodClickRef.current = recent;

    if (recent.length >= 3) {
      periodClickRef.current = [];
      onExitCamouflage();
    }
  };

  return (
    <div className="min-h-screen bg-[var(--stealth-bg)] text-[var(--stealth-ink)]">
      {/* Header 100% Netral: SakuHarian */}
      <header className="sticky top-0 z-30 border-b border-[var(--stealth-border)] bg-[var(--stealth-surface)]">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-4 sm:px-6">
          <button
            type="button"
            onClick={handleBrandTripleClick}
            aria-label="SakuHarian"
            className="flex items-center gap-2.5 text-left cursor-default select-none focus-visible:outline-none"
          >
            <span className="flex h-9 w-9 items-center justify-center bg-[var(--stealth-accent)] text-white">
              <WalletIcon className="h-5 w-5" strokeWidth={ICON_STROKE_WIDTH} />
            </span>
            <div>
              <p className="font-serif text-lg font-semibold leading-tight text-[var(--stealth-ink)]">
                SakuHarian
              </p>
              <p className="text-[11px] text-[var(--stealth-muted)]">
                Catatan Pengeluaran &amp; Anggaran
              </p>
            </div>
          </button>

          <span className="font-mono text-xs text-[var(--stealth-muted)] select-none">
            November 2026
          </span>
        </div>
      </header>

      <main className="mx-auto max-w-5xl space-y-6 px-4 py-8 sm:px-6">
        {/* Ringkasan Anggaran */}
        <section
          aria-label="Ringkasan anggaran bulanan"
          className="grid grid-cols-1 gap-4 sm:grid-cols-3"
        >
          <div className="border border-[var(--stealth-border)] bg-[var(--stealth-surface)] p-5">
            <p className="text-xs font-medium text-[var(--stealth-muted)]">
              Anggaran Bulan Ini
            </p>
            <p className="mt-2 font-mono text-xl font-semibold text-[var(--stealth-ink)]">
              {formatRupiah(MONTHLY_BUDGET)}
            </p>
          </div>
          <div className="border border-[var(--stealth-border)] bg-[var(--stealth-surface)] p-5">
            <p className="text-xs font-medium text-[var(--stealth-muted)]">
              Total Pengeluaran
            </p>
            <p className="mt-2 font-mono text-xl font-semibold text-[var(--stealth-accent)]">
              {formatRupiah(totalSpent)}
            </p>
          </div>
          <div className="border border-[var(--stealth-border)] bg-[var(--stealth-surface)] p-5">
            <p className="text-xs font-medium text-[var(--stealth-muted)]">
              Sisa Anggaran
            </p>
            <p className="mt-2 font-mono text-xl font-semibold text-[var(--stealth-ink)]">
              {formatRupiah(remainingBudget)}
            </p>
          </div>
        </section>

        {/* Form Tambah Pengeluaran */}
        <form
          onSubmit={handleAddExpense}
          className="border border-[var(--stealth-border)] bg-[var(--stealth-surface)] p-5"
        >
          <h1 className="font-serif text-lg font-semibold text-[var(--stealth-ink)]">
            Catat Pengeluaran Baru
          </h1>
          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-12">
            <input
              type="text"
              required
              value={newTitle}
              onChange={(event) => setNewTitle(event.target.value)}
              placeholder="Keperluan (misal: Makan siang, Bensin)"
              className="min-h-[42px] border border-[var(--stealth-border)] bg-[var(--stealth-bg)] px-3 text-sm sm:col-span-4"
            />
            <input
              type="number"
              required
              min={500}
              value={newAmount}
              onChange={(event) => setNewAmount(event.target.value)}
              placeholder="Nominal (Rp)"
              className="min-h-[42px] border border-[var(--stealth-border)] bg-[var(--stealth-bg)] px-3 font-mono text-sm sm:col-span-2"
            />
            <select
              aria-label="Kategori pengeluaran"
              value={newCategory}
              onChange={(event) =>
                setNewCategory(event.target.value as ExpenseCategory)
              }
              className="min-h-[42px] border border-[var(--stealth-border)] bg-[var(--stealth-bg)] px-3 text-sm sm:col-span-3"
            >
              {EXPENSE_CATEGORIES.filter((c) => c !== "Semua").map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
            <button
              type="submit"
              className="inline-flex min-h-[42px] items-center justify-center gap-1.5 bg-[var(--stealth-accent)] px-4 text-sm font-medium text-white hover:bg-[var(--stealth-accent-hover)] cursor-pointer sm:col-span-3"
            >
              <PlusIcon className="h-4 w-4" strokeWidth={ICON_STROKE_WIDTH} />
              Simpan Catatan
            </button>
            <input
              type="text"
              value={newNote}
              onChange={(event) => setNewNote(event.target.value)}
              placeholder="Catatan tambahan (opsional)"
              className="min-h-[40px] border border-[var(--stealth-border)] bg-[var(--stealth-bg)] px-3 text-xs sm:col-span-12"
            />
          </div>
        </form>

        {/* Pencarian & Filter (Dengan Secret Trigger Tersembunyi) */}
        <section className="space-y-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <form
              onSubmit={handleSearchSubmit}
              role="search"
              className="flex flex-1 items-center gap-2 border border-[var(--stealth-border)] bg-[var(--stealth-surface)] px-3 py-1.5"
            >
              <SearchIcon
                className="h-4 w-4 shrink-0 text-[var(--stealth-muted)]"
                strokeWidth={ICON_STROKE_WIDTH}
              />
              <input
                type="search"
                autoComplete="off"
                value={searchQuery}
                onChange={(event) => handleSearchChange(event.target.value)}
                placeholder="Cari catatan pengeluaran atau kategori..."
                className="min-h-[36px] w-full bg-transparent text-sm text-[var(--stealth-ink)] placeholder:text-[var(--stealth-muted)] focus:outline-none"
              />
            </form>

            <div className="flex flex-wrap gap-1.5">
              {EXPENSE_CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  aria-pressed={selectedCategory === cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`min-h-[36px] px-3 text-xs font-medium transition-colors cursor-pointer ${
                    selectedCategory === cat
                      ? "bg-[var(--stealth-accent)] text-white"
                      : "border border-[var(--stealth-border)] bg-[var(--stealth-surface)] text-[var(--stealth-muted)] hover:bg-[var(--stealth-tag-bg)]"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div className="divide-y divide-[var(--stealth-border)] border border-[var(--stealth-border)] bg-[var(--stealth-surface)]">
            {filteredExpenses.length > 0 ? (
              filteredExpenses.map((item) => (
                <div
                  key={item.id}
                  className="flex flex-wrap items-center justify-between gap-3 px-5 py-4"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs text-[var(--stealth-muted)]">
                        {item.date}
                      </span>
                      <Badge tone="stealth">{item.category}</Badge>
                    </div>
                    <p className="mt-1 text-sm font-semibold text-[var(--stealth-ink)]">
                      {item.title}
                    </p>
                    <p className="text-xs text-[var(--stealth-muted)]">
                      {item.note}
                    </p>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className="font-mono text-sm font-semibold text-[var(--stealth-ink)]">
                      {formatRupiah(item.amount)}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setExpenses((prev) =>
                          prev.filter((exp) => exp.id !== item.id),
                        )
                      }
                      aria-label={`Hapus catatan ${item.title}`}
                      className="p-1.5 text-[var(--stealth-muted)] hover:bg-[var(--stealth-tag-bg)] hover:text-[var(--stealth-ink)] cursor-pointer"
                    >
                      <DeleteIcon
                        className="h-4 w-4"
                        strokeWidth={ICON_STROKE_WIDTH}
                      />
                    </button>
                  </div>
                </div>
              ))
            ) : (
              <div className="px-6 py-10 text-center text-sm text-[var(--stealth-muted)]">
                Tidak ada catatan pengeluaran yang cocok dengan pencarian Anda.
              </div>
            )}
          </div>
        </section>
      </main>

      {/* Footer 100% Netral dengan Secret Trigger Klik 3x pada Ikon Dompet */}
      <footer className="mt-16 border-t border-[var(--stealth-border)] bg-[var(--stealth-surface)]">
        <div className="mx-auto flex max-w-5xl flex-col gap-4 px-4 py-8 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={handleFooterWalletClick}
              aria-label="SakuHarian"
              className="flex h-8 w-8 items-center justify-center bg-[var(--stealth-tag-bg)] text-[var(--stealth-accent)] cursor-default"
            >
              <WalletIcon className="h-4 w-4" strokeWidth={ICON_STROKE_WIDTH} />
            </button>
            <div>
              <p className="font-serif text-sm font-semibold text-[var(--stealth-ink)]">
                SakuHarian
              </p>
              <p className="text-xs text-[var(--stealth-muted)]">
                Alat pencatatan anggaran rumah tangga ringan tanpa pendaftaran.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4 text-xs text-[var(--stealth-muted)]">
            <button
              type="button"
              onClick={() => setIsAboutOpen(true)}
              className="hover:text-[var(--stealth-accent)] cursor-pointer"
            >
              Tentang &amp; Privasi
            </button>
            <span>&copy; {new Date().getFullYear()} SakuHarian</span>
          </div>
        </div>
      </footer>

      <Modal
        isOpen={isAboutOpen}
        onClose={() => setIsAboutOpen(false)}
        title="Tentang & Privasi SakuHarian"
        description="Informasi ringkas aplikasi pencatatan pengeluaran harian."
      >
        <div className="space-y-3 text-sm leading-relaxed text-[var(--stealth-muted)]">
          <p>
            <strong className="text-[var(--stealth-ink)]">SakuHarian</strong>{" "}
            membantu mencatat pengeluaran harian dan memantau sisa anggaran
            bulanan secara sederhana langsung dari browser.
          </p>
          <p>
            Aplikasi ini tidak memerlukan pendaftaran akun dan tidak mengirim
            catatan belanja Anda ke pihak ketiga.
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
