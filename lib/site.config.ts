import { activeTheme } from "@/theme.active"

/**
 * ============================================================
 * FICHIER DE CONFIGURATION CENTRALE — À MODIFIER POUR CHAQUE MARQUE
 * ============================================================
 *
 * Ce fichier est le SEUL point de configuration à changer pour déployer
 * cette template sur un nouveau produit/marque.
 *
 * Workflow pour une nouvelle marque :
 * 1. Modifier les valeurs ci-dessous (name, tagline, contact, company)
 * 2. Changer le thème : modifier theme.active.ts (ex: luxeDoreTheme)
 * 3. Mettre à jour les variables d'environnement (.env.local / Vercel)
 * 4. Ajouter les produits en DB (Supabase Table Editor ou seed SQL)
 *
 * Les champs marqués [ENV] doivent aussi avoir leur correspondant en .env.local
 * ============================================================
 */

export const SITE_CONFIG = {
  // ─── Identité de marque ───────────────────────────────────────────────
  /** Nom de la marque — affiché dans le header, footer, emails, SEO */
  name: "MON SITE",

  /** Tagline courte — utilisée dans les sous-titres et descriptions */
  tagline: "Ma tagline ici",

  /** Description longue — utilisée pour les meta description et JSON-LD */
  description:
    "Description de mon site e-commerce. Modifiez cette phrase pour votre marque.",

  // ─── URLs [ENV] ───────────────────────────────────────────────────────
  /** URL publique du site — doit correspondre à NEXT_PUBLIC_SITE_URL */
  url: process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000",

  // ─── Contact [ENV] ────────────────────────────────────────────────────
  contact: {
    /** Email public affiché dans le footer, emails transactionnels */
    email: process.env.CONTACT_EMAIL || "contact@monsite.com",
    /** Email admin pour les notifications internes [ENV: ADMIN_EMAIL] */
    adminEmail: process.env.ADMIN_EMAIL || "admin@monsite.com",
    phone: "À COMPLÉTER",
  },

  // ─── Réseaux sociaux ─────────────────────────────────────────────────
  social: {
    instagram: "@monsite",
    twitter: "@monsite",
    instagramUrl: "https://instagram.com/monsite",
    facebookUrl: "https://facebook.com/monsite",
  },

  // ─── Entreprise (légal) ───────────────────────────────────────────────
  company: {
    /** Raison sociale officielle */
    name: "MON SITE",
    /** Nom légal complet — utilisé dans les schémas JSON-LD Organization */
    legalName: "MON SITE",
    /** Type de structure — À compléter avant mise en production */
    type: "À COMPLÉTER — ex : SAS / Auto-entrepreneur",
    /** Numéro SIRET — À compléter une fois obtenu */
    siret: "À COMPLÉTER",
    /** Numéro RCS — À compléter */
    rcs: "À COMPLÉTER",
    /** Numéro TVA intracommunautaire — À compléter */
    vat: "À COMPLÉTER",
    /** Adresse du siège social */
    address: {
      street: "À COMPLÉTER",
      city: "À COMPLÉTER",
      postalCode: "À COMPLÉTER",
      country: "France",
    },
  },

  // ─── Hébergement (légal) ─────────────────────────────────────────────
  hosting: {
    name: "Vercel Inc.",
    address: "340 Pine Street, Suite 701, San Francisco, CA 94104, USA",
    website: "https://vercel.com",
  },

  // ─── Thème visuel ─────────────────────────────────────────────────────
  /**
   * Thème actif — changer l'export dans theme.active.ts pour switcher.
   * Thèmes disponibles :
   *   - byredoTheme     → Noir/Blanc brutaliste (parfums, mode, cosmétiques niche)
   *   - luxeDoreTheme   → Crème/Or chaleureux (bijoux, vin, hôtellerie)
   *
   * Pour créer un nouveau thème :
   *   1. Créer themes/mon-theme.ts en implémentant l'interface Theme
   *   2. Modifier theme.active.ts pour l'exporter comme activeTheme
   */
  theme: activeTheme,

  // ─── Paramètres e-commerce ────────────────────────────────────────────
  ecommerce: {
    /** Devise — utilisée pour le formatage des prix */
    currency: "EUR",
    /** Locale — utilisée pour Intl.NumberFormat */
    locale: "fr-FR",
    /** Nombre de points de fidélité par euro dépensé */
    loyaltyPointsPerEuro: 1,
    /** Seuil de stock bas déclenchant l'alerte admin */
    lowStockThreshold: 3,
    /** Livraison gratuite au-dessus de ce montant (en centimes) */
    freeShippingThreshold: 5000, // 50€
  },
} as const

/** Type inféré de SITE_CONFIG pour usage dans les composants */
export type SiteConfig = typeof SITE_CONFIG
