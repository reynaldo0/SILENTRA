import Image from "next/image";
import Link from "next/link";
import { Badge } from "@/components/ui/Badge";
import { AppIcons, ICON_STROKE_WIDTH } from "@/lib/icon-map";
import type { Recipe } from "@/types/vault";

interface RecipeCardProps {
  recipe: Recipe;
  priority?: boolean;
}

export function RecipeCard({ recipe, priority = false }: RecipeCardProps) {
  const ClockIcon = AppIcons.cookTime;
  const ServingsIcon = AppIcons.servings;

  return (
    <article className="group flex flex-col overflow-hidden rounded-[var(--radius-md)] border border-[var(--stealth-border)] bg-[var(--stealth-surface)] shadow-[var(--shadow-subtle)] transition-shadow duration-200 hover:shadow-[var(--shadow-card)]">
      <Link
        href={`/resep/${recipe.slug}`}
        className="flex h-full flex-col focus-visible:outline-offset-[-2px]"
      >
        <div className="relative aspect-[4/3] w-full overflow-hidden bg-[var(--stealth-tag-bg)]">
          <Image
            src={recipe.imageUrl}
            alt={recipe.imageAlt}
            fill
            priority={priority}
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            className="object-cover transition-transform duration-300 group-hover:scale-[1.02]"
          />
        </div>

        <div className="flex flex-1 flex-col p-5">
          <div className="flex items-center justify-between gap-2">
            <Badge tone="stealth">{recipe.category}</Badge>
            <span className="text-xs text-[var(--stealth-muted)]">
              {recipe.region}
            </span>
          </div>

          <h3 className="mt-3 font-serif text-xl font-semibold leading-snug text-[var(--stealth-ink)] group-hover:text-[var(--stealth-accent)] transition-colors">
            {recipe.title}
          </h3>

          <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-[var(--stealth-muted)]">
            {recipe.summary}
          </p>

          <div className="mt-auto flex items-center gap-4 border-t border-[var(--stealth-border)] pt-4 mt-5 text-xs font-medium text-[var(--stealth-muted)]">
            <span className="inline-flex items-center gap-1.5">
              <ClockIcon className="h-3.5 w-3.5" strokeWidth={ICON_STROKE_WIDTH} />
              {recipe.cookTimeMinutes} mnt
            </span>
            <span className="inline-flex items-center gap-1.5">
              <ServingsIcon className="h-3.5 w-3.5" strokeWidth={ICON_STROKE_WIDTH} />
              {recipe.servings} porsi
            </span>
            <span className="ml-auto text-[var(--stealth-ink)]">
              {recipe.difficulty}
            </span>
          </div>
        </div>
      </Link>
    </article>
  );
}
