"use client";

import type { FormEvent } from "react";
import { AppIcons, ICON_STROKE_WIDTH } from "@/lib/icon-map";
import { DEMO_VAULT_PASSPHRASE, DEMO_VAULT_PIN } from "@/lib/mock-data";

interface StealthSearchBarProps {
  query: string;
  onQueryChange: (value: string) => void;
  onSecretTrigger: (prefilledPin?: string) => void;
}

function isSecretInput(rawValue: string): boolean {
  const trimmed = rawValue.trim();
  if (!trimmed) return false;
  if (trimmed === DEMO_VAULT_PIN) return true;
  if (trimmed.toLowerCase() === DEMO_VAULT_PASSPHRASE) return true;
  // Mendukung pemicu PIN 6 digit numerik apa pun sesuai FR-01.3
  return /^\d{6}$/.test(trimmed);
}

export function StealthSearchBar({
  query,
  onQueryChange,
  onSecretTrigger,
}: StealthSearchBarProps) {
  const SearchIcon = AppIcons.search;

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isSecretInput(query)) {
      const candidate = query.trim();
      onQueryChange("");
      onSecretTrigger(candidate);
    }
  };

  const handleChange = (value: string) => {
    if (value.trim() === DEMO_VAULT_PIN) {
      onQueryChange("");
      onSecretTrigger(DEMO_VAULT_PIN);
      return;
    }
    onQueryChange(value);
  };

  return (
    <form
      onSubmit={handleSubmit}
      role="search"
      aria-label="Pencarian resep masakan"
      className="mx-auto mt-6 max-w-2xl"
    >
      <div className="flex items-center gap-2 rounded-[var(--radius-md)] border border-[var(--stealth-border)] bg-[var(--stealth-surface)] p-1.5 shadow-[var(--shadow-subtle)] focus-within:border-[var(--stealth-accent)]">
        <label htmlFor="recipe-search" className="sr-only">
          Cari resep, bahan, atau bumbu
        </label>
        <SearchIcon
          className="ml-3 h-5 w-5 shrink-0 text-[var(--stealth-muted)]"
          strokeWidth={ICON_STROKE_WIDTH}
          aria-hidden="true"
        />
        <input
          id="recipe-search"
          type="search"
          autoComplete="off"
          value={query}
          onChange={(event) => handleChange(event.target.value)}
          placeholder="Cari resep, bahan, atau bumbu..."
          className="w-full bg-transparent px-2 py-2.5 text-sm text-[var(--stealth-ink)] placeholder:text-[var(--stealth-muted)] focus:outline-none sm:text-base"
        />
        <button
          type="submit"
          className="min-h-[44px] shrink-0 rounded-[var(--radius-sm)] bg-[var(--stealth-accent)] px-5 text-sm font-medium text-white transition-colors hover:bg-[var(--stealth-accent-hover)] cursor-pointer"
        >
          Cari
        </button>
      </div>
    </form>
  );
}
