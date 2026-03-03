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
- ✅ Back-office admin (produits, commandes, analytics, paramètres)
- ✅ Emails transactionnels (React Email + Resend)
- ✅ Rate limiting (Upstash Redis) — optionnel
- ✅ Monitoring d'erreurs (Sentry) — optionnel
- ✅ SEO complet (metadata, JSON-LD, sitemap, robots.txt)
- ✅ Pages légales (CGV, Mentions légales, Politique de confidentialité)
- ✅ Système de thème (couleurs, typographie, borderRadius)

---

## 🛠 Prérequis

### Logiciels à installer
- **Node.js 20.x** minimum — [nodejs.org](https://nodejs.org)
- **pnpm** (recommandé) — `npm install -g pnpm`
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

# Copier le fichier d'environnement
cp .env.example .env.local
```

---

## 🗄 Étape 2 — Supabase

### 2.1 Créer le projet
1. Aller sur [supabase.com](https://supabase.com) → **New Project**
2. Choisir un nom, un mot de passe DB fort, région **EU West** (Frankfurt ou Paris)
3. Attendre ~2 minutes que le projet soit prêt

### 2.2 Récupérer les clés API
Aller dans **Settings → API** et copier :
- `Project URL` → `NEXT_PUBLIC_SUPABASE_URL`
- `anon public` → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `service_role` → `SUPABASE_SERVICE_ROLE_KEY` ⚠️ *Jamais exposée côté client — serveur uniquement*

### 2.3 Exécuter le schéma SQL

> **Option A — Recommandée en dev (schéma tout-en-un)**
> Aller dans **SQL Editor** et coller le contenu de `supabase/production_schema.sql`.
> Ce fichier est un snapshot complet et à jour de toute la DB. C'est la méthode la plus simple.

> **Option B — Migrations dans l'ordre (si tu veux tracer l'historique)**
> Exécuter chaque fichier dans **SQL Editor** dans cet ordre exact :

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

> ⚠️ Ne jamais mélanger les deux options sur le même projet. Choisis l'une ou l'autre.

### 2.4 Configurer l'authentification

#### Email/Password
Dans **Authentication → Providers** :
- ✅ Email activé par défaut
- En développement : désactiver "Confirm email" pour tester sans confirmation d'email

#### Google OAuth (optionnel mais recommandé)
1. Aller sur [console.cloud.google.com](https://console.cloud.google.com)
2. Créer un projet → **APIs & Services → Credentials → OAuth 2.0 Client IDs**
3. Type : **Web application**
4. Ajouter dans **Authorized redirect URIs** :
   ```
   https://<ref-du-projet>.supabase.co/auth/v1/callback
   ```
   *(Le `<ref-du-projet>` est visible dans Supabase → Settings → General)*
5. Copier **Client ID** et **Client Secret**
6. Dans Supabase → **Authentication → Providers → Google** → coller les deux clés

#### URLs de redirection (obligatoire)
Dans **Authentication → URL Configuration** :
```
Site URL:      https://ton-domaine.com
Redirect URLs: https://ton-domaine.com/auth/callback
               http://localhost:3000/auth/callback
```

### 2.5 Vérifier le Storage
Le bucket `product-images` est créé automatiquement par le schéma SQL.
Dans **Storage**, vérifier qu'il est bien présent et marqué **Public**.

### 2.6 Créer le premier compte admin

**Méthode 1 — Via Supabase Table Editor (recommandé)**
1. Créer un compte sur le site (via l'UI de connexion)
2. Aller dans Supabase → **Table Editor → profiles**
3. Trouver ton utilisateur → passer `is_admin` à `true`

**Méthode 2 — Via SQL Editor**
```sql
UPDATE profiles SET is_admin = true WHERE email = 'ton@email.com';
```

Le back-office est ensuite accessible à `/admin`. Si tu n'es pas admin, tu seras redirigé automatiquement.

> ⚠️ Si tu perds l'accès admin, utilise la méthode SQL ci-dessus directement dans Supabase.

---

## 💳 Étape 3 — Stripe

### 3.1 Récupérer les clés
Dans [dashboard.stripe.com/apikeys](https://dashboard.stripe.com/apikeys) :
- `Publishable key` → `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`
- `Secret key` → `STRIPE_SECRET_KEY`

> ⚠️ Utilise les clés **test** (`pk_test_...` / `sk_test_...`) pendant le développement.
> Les clés **live** (`pk_live_...` / `sk_live_...`) sont uniquement pour la production.

### 3.2 Configurer le webhook

#### En développement (Stripe CLI)
```bash
# Terminal 1 — serveur Next.js
pnpm dev

# Terminal 2 — écouter les événements Stripe
pnpm stripe:listen
```
Le CLI affiche une ligne `Ready! Your webhook signing secret is whsec_...`
→ Copier ce `whsec_...` dans `STRIPE_WEBHOOK_SECRET`

#### En production (Vercel)
1. [Dashboard Stripe → Webhooks](https://dashboard.stripe.com/webhooks) → **Add endpoint**
2. URL : `https://ton-domaine.com/api/webhooks/stripe`
3. Événements à sélectionner :
   - `checkout.session.completed`
   - `payment_intent.payment_failed`
4. Copier le **Signing secret** → `STRIPE_WEBHOOK_SECRET`

> 💡 Les produits et prix sont gérés entièrement depuis le back-office admin (`/admin/products`).
> Pas besoin de créer des produits dans le dashboard Stripe — tout passe par l'API Stripe dynamiquement.

### 3.3 Tester le paiement
Utiliser les cartes de test Stripe :

| Cas | Numéro | Date | CVC |
|---|---|---|---|
| Paiement réussi | `4242 4242 4242 4242` | Toute date future | N'importe |
| Paiement refusé | `4000 0000 0000 0002` | Toute date future | N'importe |
| 3D Secure requis | `4000 0025 0000 3155` | Toute date future | N'importe |

---

## 📧 Étape 4 — Resend (Emails)

### 4.1 Créer une clé API
1. [resend.com](https://resend.com) → **API Keys → Create API Key**
2. Copier la clé → `RESEND_API_KEY`

### 4.2 Vérifier ton domaine (obligatoire en production)
1. **Domains → Add Domain** → entrer `ton-domaine.com`
2. Ajouter les enregistrements DNS indiqués chez ton registrar (OVH, Namecheap, Cloudflare…)
3. Attendre la validation : 5 min à 24h selon le registrar
4. Une fois vérifié, tu peux envoyer depuis `@ton-domaine.com`

> 💡 En développement sans domaine vérifié : Resend autorise l'envoi **uniquement vers l'adresse email de ton compte Resend**. Les autres destinataires seront bloqués.

### 4.3 Configurer les variables email
```env
RESEND_FROM_EMAIL=MA MARQUE <noreply@ton-domaine.com>
CONTACT_EMAIL=contact@ton-domaine.com
ADMIN_EMAIL=admin@ton-domaine.com
```

---

## ⚡ Étape 5 — Upstash Redis (Rate Limiting) — Optionnel

Sans ces variables, le rate limiting est **automatiquement désactivé**. Le site fonctionne normalement.

1. [console.upstash.com](https://console.upstash.com) → **Create Database**
2. Type : **Redis**, région EU West
3. Dans les détails du DB → copier :
   - `REST URL` → `UPSTASH_REDIS_REST_URL`
   - `REST Token` → `UPSTASH_REDIS_REST_TOKEN`

---

## 🔭 Étape 6 — Sentry (Monitoring) — Optionnel

Sans ces variables, Sentry est **automatiquement désactivé**. Le site fonctionne normalement.

1. [sentry.io](https://sentry.io) → Créer un projet de type **Next.js**
2. Dans le projet → **Settings → Client Keys** → copier le DSN → `NEXT_PUBLIC_SENTRY_DSN`
3. Dans **Settings → Auth Tokens** → créer un token → `SENTRY_AUTH_TOKEN`
4. `SENTRY_ORG` = le slug de ton organisation (visible dans l'URL : `sentry.io/organizations/MON-SLUG/`)
5. `SENTRY_PROJECT` = le nom du projet Sentry (ex: `template-e-commerce`)

> 💡 Les fichiers `sentry.client.config.ts`, `sentry.server.config.ts` et `instrumentation.ts` sont déjà configurés dans le projet. Tu n'as pas besoin de relancer le wizard Sentry.

---

## 🌍 Étape 7 — Google Search Console (SEO) — Optionnel

Sans cette variable, le site est indexable normalement — c'est uniquement pour la vérification de propriété dans la Search Console.

1. Aller sur [search.google.com/search-console](https://search.google.com/search-console)
2. **Add Property** → entrer ton domaine
3. Choisir la méthode **HTML tag** → copier le contenu de l'attribut `content`
   (ex: si Google affiche `<meta name="google-site-verification" content="XXXX" />`, copier `XXXX`)
4. Coller dans `.env.local` → `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION=XXXX`

---

## 🎨 Étape 8 — Personnalisation de la Marque

### 8.1 Configurer le nom et les infos (fichier central)

Modifier **`lib/site.config.ts`** — ce fichier se propage automatiquement vers le Header, Footer, tous les emails, le SEO (metadata, JSON-LD) et les pages légales :

```typescript
export const SITE_CONFIG = {
  name: "MA MARQUE",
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

### 8.2 Changer le thème visuel

Modifier **`theme.active.ts`** (à la racine du projet) :

```typescript
// Thème 1 — Noir/Blanc brutaliste (parfums de niche, mode)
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

## 🏃 Étape 9 — Lancer en local

### Vérifier le `.env.local` complet
```env
# Site
NEXT_PUBLIC_SITE_URL=http://localhost:3000

# Supabase
NEXT_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...
SUPABASE_SERVICE_ROLE_KEY=eyJ...

# Stripe
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_...
STRIPE_SECRET_KEY=sk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...

# Resend
RESEND_API_KEY=re_...
RESEND_FROM_EMAIL=MA MARQUE <noreply@ma-marque.com>
CONTACT_EMAIL=contact@ma-marque.com
ADMIN_EMAIL=admin@ma-marque.com

# Upstash (optionnel)
UPSTASH_REDIS_REST_URL=https://xxxx.upstash.io
UPSTASH_REDIS_REST_TOKEN=AXxx...

# Sentry (optionnel)
NEXT_PUBLIC_SENTRY_DSN=https://xxxx@sentry.io/xxxx
SENTRY_AUTH_TOKEN=sntrys_...
SENTRY_ORG=mon-org
SENTRY_PROJECT=template-e-commerce

# SEO (optionnel)
NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION=xxxx
```

### Démarrer
```bash
# Terminal 1 — serveur Next.js
pnpm dev
# → http://localhost:3000

# Terminal 2 — webhooks Stripe (obligatoire pour tester le checkout)
pnpm stripe:listen
```

### Ajouter des produits de test

**Option A — Via le back-office admin (recommandé)**
→ Accéder à `http://localhost:3000/admin` après t'être connecté avec un compte admin

**Option B — Via Supabase Table Editor**
→ Insérer directement dans la table `products`

**Option C — Script de seed (données de démonstration)**
```bash
pnpm seed
```
> ⚠️ **Ne jamais exécuter `pnpm seed` en production.** Ce script insère ~50 produits de démonstration dans la DB. L'exécuter deux fois crée des doublons. C'est uniquement pour le développement local.

---

## 🚢 Étape 10 — Déploiement sur Vercel

### 10.1 Pousser sur GitHub
```bash
git remote add origin https://github.com/ton-user/ton-repo.git
git push -u origin main
```

### 10.2 Importer sur Vercel
1. [vercel.com](https://vercel.com) → **Add New Project** → importer ton repo GitHub
2. Framework : **Next.js** (détecté automatiquement)
3. Dans **Settings → Environment Variables** → ajouter toutes les variables du `.env.local`
   - Changer `NEXT_PUBLIC_SITE_URL` → `https://ton-domaine.com`
   - Utiliser les clés Stripe **live** (`pk_live_...` / `sk_live_...`)
4. Dans **Settings → General → Node.js Version** → sélectionner **20.x**
5. **Deploy**

### 10.3 Configurer le domaine custom
1. Vercel → **Settings → Domains** → ajouter ton domaine
2. Ajouter les records DNS chez ton registrar selon les instructions Vercel (CNAME ou A record)
3. Vercel gère le certificat SSL automatiquement (HTTPS activé sous 5 min)

### 10.4 Passer Stripe en mode production
1. Dans le dashboard Stripe → compléter l'activation du compte (infos bancaires)
2. Récupérer les clés **live** dans [dashboard.stripe.com/apikeys](https://dashboard.stripe.com/apikeys)
3. Mettre à jour les variables Vercel (`NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` + `STRIPE_SECRET_KEY`)
4. Créer un nouveau webhook Stripe avec l'URL de production :
   `https://ton-domaine.com/api/webhooks/stripe`
5. Mettre à jour `STRIPE_WEBHOOK_SECRET` sur Vercel avec le nouveau signing secret

### 10.5 Mettre à jour les URLs Supabase
Dans Supabase → **Authentication → URL Configuration** :
```
Site URL:      https://ton-domaine.com
Redirect URLs: https://ton-domaine.com/auth/callback
```
Si Google OAuth est activé → mettre à jour l'URL de callback dans la Google Cloud Console :
```
https://<ref-projet>.supabase.co/auth/v1/callback
```
*(Pas besoin de changer — c'est une URL Supabase, pas Vercel)*

---

## ✅ Checklist Avant Mise en Production

### Légal (obligatoire en France)
- [ ] SIRET, RCS, TVA renseignés dans `lib/site.config.ts`
- [ ] CGV relues et adaptées à ton produit (`app/legal/cgv/`)
- [ ] Mentions Légales à jour (`app/legal/mentions-legales/`)
- [ ] Politique de Confidentialité adaptée (`app/legal/politique-confidentialite/`)

### Configuration technique
- [ ] Variables d'environnement **production** toutes renseignées sur Vercel
- [ ] `NEXT_PUBLIC_SITE_URL` = URL réelle (pas `localhost`)
- [ ] Clés Stripe passées en **live** (pas test)
- [ ] Webhook Stripe créé avec l'URL de production et le bon signing secret
- [ ] Domaine email vérifié dans Resend
- [ ] URLs Supabase Auth mises à jour avec le domaine de production
- [ ] Node.js version **20.x** sélectionnée sur Vercel
- [ ] `pnpm build` passe sans erreur TypeScript en local avant de déployer

### Fonctionnel
- [ ] Compte admin créé (`is_admin = true` en DB)
- [ ] Au moins un produit visible en catalogue
- [ ] Photos produits uploadées dans le Storage Supabase
- [ ] Test de commande complète effectué (carte Stripe test → webhook reçu → email de confirmation reçu)
- [ ] Email de notification admin reçu après commande test

---

## 📁 Structure des Fichiers Clés

```
📦 template-e-commerce
│
├── 🎨 theme.active.ts          ← Changer de thème ici
├── 📝 lib/site.config.ts       ← Nom marque, contact, légal, réseaux
├── 🌍 .env.local               ← Variables d'environnement (jamais committer)
│
├── themes/
│   ├── types.ts                ← Interface TypeScript Theme
│   ├── byredo.ts               ← Thème Noir/Blanc brutaliste
│   ├── luxe-dore.ts            ← Thème Crème/Or chaleureux
│   └── index.ts                ← Helper generateCSSVarsObject()
│
├── app/
│   ├── (shop)/                 ← Pages publiques (home, catalogue, produit)
│   ├── (auth)/                 ← Login, inscription
│   ├── auth/callback/          ← Route OAuth (Google)
│   ├── account/                ← Espace client (commandes, adresses, fidélité)
│   ├── checkout/               ← Tunnel de paiement Stripe
│   ├── admin/                  ← Back-office (protégé is_admin = true)
│   │   ├── dashboard/          ← Analytics et KPIs
│   │   ├── products/           ← Gestion produits et variantes
│   │   ├── orders/             ← Gestion commandes
│   │   └── settings/           ← Paramètres du site
│   ├── api/
│   │   ├── webhooks/stripe/    ← Réception des événements Stripe
│   │   └── payment-intent/     ← Création des intents de paiement
│   ├── legal/                  ← CGV, Mentions légales, Politique confidentialité
│   └── sitemap.ts              ← Sitemap dynamique (SEO)
│
├── components/
│   ├── layout/                 ← Header, Footer, SearchOverlay
│   ├── ui/                     ← Composants atomiques (Button, Badge, Input…)
│   └── admin/                  ← Composants back-office
│
├── lib/
│   ├── site.config.ts          ← ⭐ Config centrale de la marque
│   ├── metadata.ts             ← Config SEO (dérivée de site.config)
│   ├── email.ts                ← Fonctions d'envoi (Resend)
│   └── rate-limit.ts           ← Rate limiting (Upstash)
│
├── emails/
│   ├── OrderConfirmation.tsx   ← Template email confirmation commande
│   └── LowStockAlert.tsx       ← Template email alerte stock faible
│
├── supabase/
│   ├── migrations/             ← Fichiers SQL numérotés
│   └── production_schema.sql   ← ⭐ Schéma complet tout-en-un
│
└── sentry.*.config.ts          ← Config Sentry (client + server + edge)
```

---

## 🆘 Problèmes Fréquents

### Build échoue avec une erreur TypeScript
→ Vérifier que toutes les variables `NEXT_PUBLIC_*` sont dans `.env.local`
→ Lancer `pnpm build` en local pour voir l'erreur exacte avant de déployer

### "Invalid webhook signature" avec Stripe
→ En dev : relancer `pnpm stripe:listen` et recopier le `whsec_...` affiché
→ En prod : le secret vient du dashboard Stripe → Webhooks → ton endpoint → Signing secret
→ Ne jamais réutiliser un secret de dev en prod (ce sont des valeurs différentes)

### Google OAuth redirige vers une erreur
→ Vérifier que l'URI de callback Google est bien :
`https://<ref-projet>.supabase.co/auth/v1/callback`
→ Vérifier que l'URL est aussi dans Supabase → Authentication → URL Configuration

### Les emails n'arrivent pas en production
→ Vérifier que le domaine est **vérifié** dans Resend → Domains (statut vert)
→ Vérifier que `RESEND_FROM_EMAIL` utilise exactement `@ton-domaine-verifie.com`

### Accès admin refusé
→ Vérifier dans Supabase → Table Editor → `profiles` que `is_admin = true` pour ton compte
→ Ou via SQL : `UPDATE profiles SET is_admin = true WHERE email = 'ton@email.com';`

### Les images produits ne s'affichent pas
→ Vérifier dans Supabase → Storage que le bucket `product-images` est **Public**
→ Vérifier que les URLs des images en DB pointent bien vers ton projet Supabase

---

## 📞 Documentation Officielle

| Outil | Documentation |
|---|---|
| Next.js | [nextjs.org/docs](https://nextjs.org/docs) |
| Supabase | [supabase.com/docs](https://supabase.com/docs) |
| Stripe | [stripe.com/docs](https://stripe.com/docs) |
| Resend | [resend.com/docs](https://resend.com/docs) |
| Tailwind CSS | [tailwindcss.com/docs](https://tailwindcss.com/docs) |
| GSAP | [gsap.com/docs](https://gsap.com/docs) |
| Upstash | [upstash.com/docs](https://upstash.com/docs) |
| Sentry Next.js | [docs.sentry.io/platforms/javascript/guides/nextjs](https://docs.sentry.io/platforms/javascript/guides/nextjs/) |

---

*Template E-Commerce — Dernière mise à jour : Mars 2026*
