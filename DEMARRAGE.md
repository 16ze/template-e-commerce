# 🚀 Guide de Démarrage — Template E-Commerce

> **Template Next.js 15 — E-Commerce Full-Stack**
> Stack : Next.js · TypeScript · Supabase · Stripe · Resend · Tailwind CSS · GSAP · Lenis

---

## 📋 Vue d'ensemble

Ce projet est une template e-commerce complète et prête à l'emploi. Pour déployer un nouveau site avec une nouvelle marque, tu n'as besoin de modifier que **2 fichiers** + les variables d'environnement.

### Ce qui est inclus
- ✅ Catalogue produits avec variantes et gestion de stock
- ✅ Panier et checkout Stripe (paiement one-shot)
- ✅ Authentification utilisateur (email/password + Google OAuth)
- ✅ Espace client (commandes, adresses, points de fidélité)
- ✅ Back-office admin (produits, commandes, analytics)
- ✅ Emails transactionnels (React Email + Resend)
- ✅ Rate limiting (Upstash Redis) — optionnel
- ✅ Monitoring d'erreurs (Sentry) — optionnel
- ✅ SEO complet (metadata, JSON-LD, sitemap, robots.txt)
- ✅ Pages légales (CGV, Mentions légales, Politique de confidentialité)
- ✅ Système de thème (couleurs, typographie, borderRadius)

---

## 🛠 Prérequis

### Logiciels à installer
- **Node.js** ≥ 20.x — [nodejs.org](https://nodejs.org)
- **pnpm** (recommandé) ou npm/yarn — `npm install -g pnpm`
- **Stripe CLI** (pour les webhooks en local) — [stripe.com/docs/stripe-cli](https://stripe.com/docs/stripe-cli)
- **Git**

### Comptes à créer (tous ont un tier gratuit suffisant pour démarrer)

| Service | Rôle | Gratuit |
|---|---|---|
| [Supabase](https://supabase.com) | Base de données, Auth, Storage | ✅ 500 MB |
| [Stripe](https://stripe.com) | Paiements | ✅ mode test illimité |
| [Resend](https://resend.com) | Emails transactionnels | ✅ 100 emails/jour |
| [Vercel](https://vercel.com) | Hébergement | ✅ Hobby plan |
| [Upstash](https://console.upstash.com) | Rate limiting Redis | ✅ optionnel |
| [Sentry](https://sentry.io) | Monitoring d'erreurs | ✅ optionnel |

---

## ⚙️ Étape 1 — Cloner et installer

```bash
# Cloner le repo
git clone <url-de-ton-repo> mon-projet
cd mon-projet

# Installer les dépendances
pnpm install
# ou : npm install

# Copier le fichier d'environnement
cp .env.example .env.local
```

---

## 🗄 Étape 2 — Supabase

### 2.1 Créer le projet
1. Aller sur [supabase.com](https://supabase.com) → **New Project**
2. Choisir un nom, un mot de passe DB fort, et une région (EU West pour la France)
3. Attendre ~2 minutes que le projet soit prêt

### 2.2 Récupérer les clés API
Aller dans **Settings → API** et copier :
- `Project URL` → `NEXT_PUBLIC_SUPABASE_URL`
- `anon public` → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `service_role` → `SUPABASE_SERVICE_ROLE_KEY` ⚠️ *Ne jamais exposer côté client*

### 2.3 Exécuter le schéma SQL
Aller dans **SQL Editor** et exécuter dans l'ordre :

```
supabase/migrations/01_init.sql
supabase/migrations/02_fix_rls.sql
supabase/migrations/03_auth_admin.sql
supabase/migrations/03_fix_names.sql
supabase/migrations/04_add_storage_bucket.sql
supabase/migrations/05_add_user_addresses.sql
supabase/migrations/06_add_site_settings.sql
supabase/migrations/07_fix_schema_for_admin.sql
supabase/migrations/08_create_decrement_stock_function.sql
supabase/migrations/09_advanced_features.sql
supabase/migrations/09_cleanup.sql
supabase/migrations/10_fix_address_rls.sql
supabase/migrations/11_fix_profiles_rls.sql
supabase/migrations/11_remove_updated_at_trigger.sql
supabase/migrations/15_fix_orders.sql
supabase/migrations/16_product_variants.sql
supabase/migrations/17_fix_orders_rls.sql
supabase/migrations/18_fix_orders_duplicates_and_email.sql
supabase/migrations/20260114_add_performance_indexes.sql
supabase/migrations/20260115_add_seo_fields.sql
supabase/migrations/20260115_add_seo_fields_fixed.sql
supabase/migrations/20260115_add_product_status.sql
supabase/migrations/20260115_stock_alerts_index.sql
```

> 💡 Tu peux aussi utiliser `supabase/production_schema.sql` pour tout exécuter en une seule fois (snapshot complet).

### 2.4 Configurer l'authentification

#### Email/Password
Dans **Authentication → Providers** :
- ✅ Email activé (par défaut)
- Désactiver "Confirm email" si tu veux tester sans confirmation

#### Google OAuth (optionnel mais recommandé)
1. Aller sur [console.cloud.google.com](https://console.cloud.google.com)
2. Créer un projet → **APIs & Services → Credentials → OAuth 2.0 Client IDs**
3. Type : **Web application**
4. Authorized redirect URIs :
   ```
   https://<ton-projet>.supabase.co/auth/v1/callback
   ```
5. Copier **Client ID** et **Client Secret**
6. Dans Supabase → **Authentication → Providers → Google** → coller les clés

#### URLs de redirection
Dans **Authentication → URL Configuration** :
```
Site URL: https://ton-domaine.com
Redirect URLs: https://ton-domaine.com/auth/callback
               http://localhost:3000/auth/callback  (pour le dev)
```

### 2.5 Configurer le Storage
Le bucket `product-images` est créé par la migration `04_add_storage_bucket.sql`.
Vérifier dans **Storage** qu'il est bien présent et marqué comme **Public**.

### 2.6 Créer le premier admin
Après avoir créé un compte utilisateur via le site :
1. Aller dans **Table Editor → profiles**
2. Trouver ton utilisateur
3. Passer `is_admin` à `true`

---

## 💳 Étape 3 — Stripe

### 3.1 Récupérer les clés
Dans [dashboard.stripe.com/apikeys](https://dashboard.stripe.com/apikeys) :
- `Publishable key` → `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`
- `Secret key` → `STRIPE_SECRET_KEY`

> ⚠️ Utilise les clés **test** (`pk_test_...` / `sk_test_...`) pendant le développement.

### 3.2 Configurer le webhook

#### En développement (Stripe CLI)
```bash
# Terminal 1 : lancer le serveur dev
pnpm dev

# Terminal 2 : écouter les événements Stripe
pnpm stripe:listen
```
Le CLI affiche un `whsec_...` — copie-le dans `STRIPE_WEBHOOK_SECRET`.

#### En production (Vercel)
1. [Dashboard Stripe → Webhooks](https://dashboard.stripe.com/webhooks) → **Add endpoint**
2. URL : `https://ton-domaine.com/api/webhooks/stripe`
3. Événements à écouter :
   - `checkout.session.completed`
   - `payment_intent.payment_failed`
4. Copier le **Signing secret** (`whsec_...`) → `STRIPE_WEBHOOK_SECRET`

### 3.3 Activer les méthodes de paiement
Dans Stripe → **Settings → Payment methods** :
- ✅ Carte bancaire (par défaut)
- ✅ Apple Pay / Google Pay (activer si souhaité)

---

## 📧 Étape 4 — Resend (Emails)

### 4.1 Créer une clé API
1. [resend.com](https://resend.com) → **API Keys → Create API Key**
2. Copier la clé → `RESEND_API_KEY`

### 4.2 Vérifier ton domaine (obligatoire en production)
1. **Domains → Add Domain** → entrer `ton-domaine.com`
2. Ajouter les enregistrements DNS indiqués chez ton registrar (OVH, Namecheap, etc.)
3. Attendre la validation (5 min à 24h selon le registrar)

### 4.3 Configurer les variables email
```env
RESEND_FROM_EMAIL=MA MARQUE <noreply@ton-domaine.com>
CONTACT_EMAIL=contact@ton-domaine.com
ADMIN_EMAIL=admin@ton-domaine.com
```

> 💡 En développement, Resend autorise l'envoi vers ton propre email sans vérifier le domaine.

---

## ⚡ Étape 5 — Upstash Redis (Rate Limiting) — Optionnel

Sans ces variables, le rate limiting est simplement désactivé. Le site fonctionne normalement.

1. [console.upstash.com](https://console.upstash.com) → **Create Database**
2. Choisir **Redis**, région EU West (Paris)
3. Dans les détails du DB → copier :
   - `UPSTASH_REDIS_REST_URL`
   - `UPSTASH_REDIS_REST_TOKEN`

---

## 🔭 Étape 6 — Sentry (Monitoring) — Optionnel

Sans ces variables, Sentry est désactivé. Le site fonctionne normalement.

1. [sentry.io](https://sentry.io) → Créer un projet **Next.js**
2. Récupérer le **DSN** → `NEXT_PUBLIC_SENTRY_DSN`
3. Dans **Settings → Auth Tokens** → créer un token → `SENTRY_AUTH_TOKEN`
4. Renseigner `SENTRY_ORG` (slug de ton org) et `SENTRY_PROJECT` (nom du projet)

---

## 🎨 Étape 7 — Personnalisation de la Marque

### 7.1 Configurer le nom et les infos de la marque

Modifier **`lib/site.config.ts`** :

```typescript
export const SITE_CONFIG = {
  name: "MA MARQUE",                    // ← Affiché dans header, footer, emails, SEO
  tagline: "Ma tagline courte",
  description: "Description SEO du site.",

  contact: {
    email: process.env.CONTACT_EMAIL || "contact@ma-marque.com",
    adminEmail: process.env.ADMIN_EMAIL || "admin@ma-marque.com",
    phone: "+33 1 23 45 67 89",
  },

  social: {
    instagram: "@mamarque",
    instagramUrl: "https://instagram.com/mamarque",
    facebookUrl: "https://facebook.com/mamarque",
  },

  company: {
    name: "MA MARQUE",
    legalName: "MA MARQUE SAS",
    type: "SAS",
    siret: "123 456 789 00012",
    rcs: "Paris B 123 456 789",
    vat: "FR12 123456789",
    address: {
      street: "1 rue de la Paix",
      city: "Paris",
      postalCode: "75001",
      country: "France",
    },
  },
  // ...
}
```

> ✅ Ce fichier se propage **automatiquement** vers : Header, Footer, tous les emails, SEO (metadata, JSON-LD), pages légales (CGV, Mentions légales).

### 7.2 Changer le thème visuel

Modifier **`theme.active.ts`** (à la racine du projet) :

```typescript
// Thème 1 — Noir/Blanc brutaliste (style parfums de niche)
export { byredoTheme as activeTheme } from "./themes/byredo"

// Thème 2 — Crème/Or chaleureux (bijoux, vin, hôtellerie)
// export { luxeDoreTheme as activeTheme } from "./themes/luxe-dore"
```

#### Thèmes disponibles

| Thème | Fichier | Style | Idéal pour |
|---|---|---|---|
| `byredoTheme` | `themes/byredo.ts` | Noir pur / Blanc — minimalisme brutaliste | Parfums, mode, cosmétiques niche |
| `luxeDoreTheme` | `themes/luxe-dore.ts` | Crème / Or chaleureux | Bijoux, vin, hôtellerie |

#### Créer un thème custom
```typescript
// themes/mon-theme.ts
import type { Theme } from "./types"

export const monTheme: Theme = {
  name: "mon-theme",
  colors: {
    primary: "#1a1a2e",
    primaryForeground: "#ffffff",
    secondary: "#16213e",
    secondaryForeground: "#ffffff",
    accent: "#e94560",
    background: "#0f3460",
    foreground: "#ffffff",
    muted: "#1a1a2e",
    mutedForeground: "#a0aec0",
    border: "#2d3748",
    surface: "#1a1a2e",
  },
  typography: {
    fontFamily: "Inter, sans-serif",
    letterSpacing: "0.12em",
  },
  borderRadius: "4px",
  shadows: "none",
}
```
Puis dans `theme.active.ts` :
```typescript
export { monTheme as activeTheme } from "./themes/mon-theme"
```

---

## 🏃 Étape 8 — Lancer en local

### Vérifier le fichier `.env.local`
```env
NEXT_PUBLIC_SITE_URL=http://localhost:3000
NEXT_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...
SUPABASE_SERVICE_ROLE_KEY=eyJ...
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_...
STRIPE_SECRET_KEY=sk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...
RESEND_API_KEY=re_...
RESEND_FROM_EMAIL=MA MARQUE <noreply@ma-marque.com>
CONTACT_EMAIL=contact@ma-marque.com
ADMIN_EMAIL=admin@ma-marque.com
```

### Démarrer le serveur
```bash
# Terminal 1 — serveur Next.js
pnpm dev
# → http://localhost:3000

# Terminal 2 — webhooks Stripe (obligatoire pour tester le paiement)
pnpm stripe:listen
```

### Ajouter des produits
- Via le back-office admin : `http://localhost:3000/admin`
- Via Supabase Table Editor → table `products`
- Via le script de seed (données de démo) : `pnpm seed`

---

## 🧪 Étape 9 — Tester le paiement

Utiliser les cartes de test Stripe :

| Cas | Numéro | Date | CVC |
|---|---|---|---|
| Paiement réussi | `4242 4242 4242 4242` | N'importe quelle date future | N'importe |
| Paiement refusé | `4000 0000 0000 0002` | N'importe | N'importe |
| 3D Secure requis | `4000 0025 0000 3155` | N'importe | N'importe |

---

## 🚢 Étape 10 — Déploiement sur Vercel

### 10.1 Pousser sur GitHub
```bash
git remote add origin https://github.com/ton-user/ton-repo.git
git push -u origin main
```

### 10.2 Importer sur Vercel
1. [vercel.com](https://vercel.com) → **Add New Project**
2. Importer ton repo GitHub
3. Framework : **Next.js** (détecté automatiquement)
4. Ajouter toutes les variables d'environnement (copier depuis `.env.local`)
5. Changer `NEXT_PUBLIC_SITE_URL` → `https://ton-domaine.com`
6. **Deploy**

### 10.3 Configurer le domaine custom
1. Vercel → **Settings → Domains** → ajouter ton domaine
2. Ajouter les records DNS chez ton registrar (CNAME ou A record)
3. Vercel gère le certificat SSL automatiquement

### 10.4 Passer Stripe en mode production
1. Dans le dashboard Stripe → activer le compte (renseigner les infos bancaires)
2. Récupérer les clés **live** (`pk_live_...` / `sk_live_...`)
3. Mettre à jour les variables Vercel
4. Créer un nouveau webhook en production avec l'URL Vercel

### 10.5 Mettre à jour les URLs Supabase
Dans Supabase → **Authentication → URL Configuration** :
```
Site URL: https://ton-domaine.com
Redirect URLs: https://ton-domaine.com/auth/callback
```

---

## ✅ Checklist Avant Mise en Production

### Légal (obligatoire en France)
- [ ] Renseigner SIRET, RCS, TVA dans `lib/site.config.ts`
- [ ] Vérifier les CGV (`app/legal/cgv/page.tsx`)
- [ ] Vérifier les Mentions Légales (`app/legal/mentions-legales/page.tsx`)
- [ ] Vérifier la Politique de Confidentialité

### Technique
- [ ] Variables d'environnement production renseignées sur Vercel
- [ ] Domaine email vérifié dans Resend
- [ ] Webhook Stripe créé en production
- [ ] Clés Stripe passées en **live** (pas test)
- [ ] Google OAuth : ajouter l'URL de prod dans les Authorized redirect URIs
- [ ] `npm run build` passe sans erreur en local

### Business
- [ ] Produits ajoutés en base de données
- [ ] Photos produits uploadées (Storage Supabase)
- [ ] Prix et stock corrects
- [ ] Email de test reçu après une commande test

---

## 📁 Structure des Fichiers Clés

```
📦 template-e-commerce
├── 🎨 theme.active.ts          ← Changer de thème ici (byredo / luxe-dore / custom)
├── 📝 lib/site.config.ts       ← Nom de marque, contact, réseaux sociaux, légal
├── 🌍 .env.local               ← Variables d'environnement (ne pas committer)
│
├── themes/
│   ├── types.ts                ← Interface TypeScript du thème
│   ├── byredo.ts               ← Thème Noir/Blanc brutaliste
│   ├── luxe-dore.ts            ← Thème Crème/Or chaleureux
│   └── index.ts                ← Helper generateCSSVarsObject()
│
├── app/
│   ├── (shop)/                 ← Pages publiques (home, produits, panier, checkout)
│   ├── (auth)/                 ← Login, inscription, callback OAuth
│   ├── account/                ← Espace client (commandes, adresses, fidélité)
│   ├── admin/                  ← Back-office (produits, commandes, analytics)
│   └── legal/                  ← CGV, Mentions légales, Politique confidentialité
│
├── components/
│   ├── layout/                 ← Header, Footer, SearchOverlay
│   ├── ui/                     ← Composants atomiques (Button, Badge, Input...)
│   └── admin/                  ← Composants back-office
│
├── lib/
│   ├── metadata.ts             ← Config SEO (dérivée de site.config)
│   └── email.ts                ← Fonctions d'envoi d'email (Resend)
│
├── emails/
│   ├── OrderConfirmation.tsx   ← Template email confirmation commande
│   └── LowStockAlert.tsx       ← Template email alerte stock faible
│
└── supabase/
    ├── migrations/             ← Fichiers SQL à exécuter dans l'ordre
    └── production_schema.sql   ← Schéma complet (snapshot tout-en-un)
```

---

## 🆘 Problèmes Fréquents

### `NEXT_PUBLIC_SUPABASE_URL` manquant au build
→ Vérifier que `.env.local` existe et contient les bonnes valeurs.
→ Sur Vercel, vérifier que les variables sont bien renseignées dans **Settings → Environment Variables**.

### "Invalid webhook signature" avec Stripe
→ Le `STRIPE_WEBHOOK_SECRET` doit correspondre à celui du webhook actif.
→ En dev : relancer `pnpm stripe:listen` et recopier le `whsec_...` affiché.
→ En prod : le secret vient du dashboard Stripe → Webhooks → endpoint → Signing secret.

### Google OAuth redirige vers une erreur
→ Vérifier que l'URL de callback est bien dans les Authorized redirect URIs Google :
`https://ton-projet.supabase.co/auth/v1/callback`

### Les emails n'arrivent pas
→ En dev : Resend autorise uniquement l'envoi vers ton propre email sans vérification de domaine.
→ En prod : le domaine doit être vérifié dans Resend → **Domains**.

### "Cannot find module './themes'"
→ Utiliser l'import explicite : `import { generateCSSVarsObject } from "./themes/index"`

---

## 📞 Stack de Support

| Outil | Documentation | Support |
|---|---|---|
| Next.js | [nextjs.org/docs](https://nextjs.org/docs) | GitHub Discussions |
| Supabase | [supabase.com/docs](https://supabase.com/docs) | Discord Supabase |
| Stripe | [stripe.com/docs](https://stripe.com/docs) | Dashboard Stripe |
| Resend | [resend.com/docs](https://resend.com/docs) | Discord Resend |
| Tailwind CSS | [tailwindcss.com/docs](https://tailwindcss.com/docs) | — |
| GSAP | [gsap.com/docs](https://gsap.com/docs) | Forum GreenSock |

---

*Template E-Commerce — Dernière mise à jour : Mars 2026*
