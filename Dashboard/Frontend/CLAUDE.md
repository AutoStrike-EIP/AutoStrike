# Dashboard Frontend — conventions

Next.js (App Router) + TypeScript + Tailwind v4 + shadcn, style `base-nova`. Ces règles valent pour tout le monde, humains comme agents.

## Composants

- **Source unique : shadcn.** On ajoute un composant avec la CLI (`npx shadcn@latest add <nom>`), ou via le serveur MCP `shadcn` (déclaré dans `.mcp.json` à la racine du dépôt).
- **Registres autorisés :**
  - le registre officiel shadcn ;
  - `@bklit` pour les graphiques ;
  - `@kokonutui` au cas par cas.
  - Aucun autre sans en discuter dans une PR.
- **Primitives : Base UI uniquement** (`@base-ui/react`). Un composant récupéré qui importe `@radix-ui/*` est réécrit sur Base UI, ou n'est pas pris. Deux familles de primitives, c'est deux comportements de focus, de clavier et d'accessibilité différents.
- **Tout composant récupéré est relu et adapté avant le commit :**
  - couleurs via les variables du thème ;
  - `cn` de `@/lib/utils` ;
  - icônes `lucide-react` ;
  - textes dans les fichiers de traduction (voir « Langues »).
- `src/components/ui/` : composants shadcn génériques. `src/components/` : composants métier AutoStrike (ex. `priority-list.tsx`).

## Langues (français, anglais)

- **Aucun texte affiché en dur dans un composant** : tout passe par `next-intl` (`const t = useTranslations("section")`, puis `t("cle")`), aria-label et placeholder compris.
- Textes dans `src/i18n/messages/fr.json` (référence) et `en.json`. Une clé ajoutée en français et oubliée en anglais casse `tsc`, une clé mal tapée dans `t("...")` aussi.
- Pluriels et variables en syntaxe ICU : `"{count, plural, one {# hôte} other {# hôtes}}"`. Pas de concaténation de morceaux de phrase.
- Dates et nombres formatés avec la langue active (`useLocale()`), jamais `"fr-FR"` en dur.
- Langue par défaut : celle du navigateur ; le choix de l'utilisateur est gardé dans localStorage (`src/i18n/locale-provider.tsx`).
- Les textes renvoyés par le Back-end (nom et description des scénarios) ne sont pas traduits côté front.

## Couleurs et thème

- **Jamais de couleur en dur** (`#625aff`, `bg-violet-500`…). Seulement les variables de `src/app/globals.css` : `bg-primary`, `text-muted-foreground`, `text-brand-violet`, `bg-brand-pink`, `--chart-1` à `--chart-5`…
- **Charte tirée du logo :** violet `#625aff` (= `--primary`) et rose saumon `#ffbbbb` (= `--brand-pink`).
- **Lisibilité (WCAG AA) :** texte ≥ 4,5:1, éléments graphiques ≥ 3:1. Toutes les paires du thème actuel ont été vérifiées par calcul, en clair comme en sombre.
  - Le **rose clair ne doit jamais servir de couleur de texte sur fond clair** (1,6:1) : fonds, bordures, décor uniquement.
  - En mode sombre, il est lisible comme texte (12:1).
- **Sens des couleurs :**
  - violet = actions et élément actif ;
  - rouge plein (`destructive`) = à corriger (« Réussie et invisible ») ou échec ;
  - ambre (`warning`) = à vérifier ;
  - gris (`outline`) = rien à faire.
- Toute nouvelle couleur passe le même contrôle avant d'entrer dans le thème. Un texte coloré sur un fond de la même couleur en transparence (ex. `bg-destructive/10 text-destructive`) ne passe souvent pas en clair : préférer un fond plein.

## Animations

- **`motion` uniquement** (`import { motion } from "motion/react"`), ou les utilitaires CSS de `tw-animate-css` pour les transitions simples. Pas d'anime.js, GSAP ni autre moteur.
- **Animations courtes (≤ 300 ms) et utiles :** une apparition de ligne, un changement de statut. Pas d'animation décorative en boucle.
- **Respecter `prefers-reduced-motion`** : `useReducedMotion()` de motion, ou la variante `motion-safe:` de Tailwind.

## Responsive et accessibilité

- Mobile d'abord : classes de base pour le mobile, puis `sm:` / `md:` / `lg:`. Les tableaux larges défilent horizontalement plutôt que de casser la page.
- Une grille ou un `fieldset` qui déborde sur mobile : `grid-cols-[minmax(0,1fr)]` ou `min-w-0`.
- Tout élément cliquable est un vrai `button` ou un vrai lien, atteignable au clavier, avec un focus visible (`focus-visible:ring`).
- Images décoratives : `alt=""`. Images porteuses d'information : un `alt` descriptif.

## Données

- Types du contrat Back-end dans `src/lib/types.ts`, alignés sur les records Java (`*Response`).
- Appels réseau dans des hooks (`src/hooks/use-*.ts`), jamais directement dans les composants d'affichage.

## Avant un commit

```bash
npx eslint src && npx tsc --noEmit && npm run build
```
