# TIMEFORM — wristwatch storefront

A responsive React + Vite + Tailwind storefront for a local watch shop. Customers browse and compare watches, keep a local shopping bag, and send an order request directly through WhatsApp. There is no online payment or database checkout.

## 1. Run locally

```bash
npm install
npm run dev
```

Open the local URL printed by Vite (normally `http://localhost:5173`). Create a local `.env` file from `.env.example` when configuring Supabase or WhatsApp.

## 2. Demo catalogue

- Nine sample watches are included in `src/config/site.js`.
- Demo products are preview content only and are never inserted into Supabase.
- If Supabase is not configured, or the live `products` table is empty, the storefront displays the demo collection.
- As soon as the database contains real products, the storefront displays only those database products (it does not mix them with demo products).
- Replace sample prices, descriptions and images with verified shop information before publishing. Do not treat demo prices or descriptions as real stock details.

### Demo photography

The sample collection uses direct Unsplash and Pexels image URLs and therefore requires an internet connection. The image URLs are defined in `src/config/site.js`; replace them with the shop's own product photography or locally hosted images before launch. Source pages:

- [MVMT gold and black chronograph](https://unsplash.com/photos/round-gold-colored-and-black-mvmth-chronograph-watch-with-link-bracelet-83DnGfaWV24)
- [Gold watch on a white table](https://unsplash.com/photos/a-watch-sitting-on-top-of-a-white-table-bIjOxfYtGKQ)
- [Brown leather analog watch](https://unsplash.com/photos/brown-and-white-analog-watch-at-10-10-_7HYdxiS-XI)
- [Black and gold analog watch](https://unsplash.com/photos/black-and-gold-analog-watch-nKAJyiYfXuM)
- [Elegant rose-gold watch on wrist (Pexels)](https://www.pexels.com/photo/elegant-rose-gold-watch-on-wrist-close-up-30639797/)
- [Blue dial silver watch](https://unsplash.com/photos/silver-and-black-analog-watch-fgCnYUwK_E8)
- [Blue automatic watch](https://unsplash.com/photos/a-watch-sitting-on-top-of-a-table-next-to-a-plant-ACWcYmdHMtc)
- [Casio digital watch](https://unsplash.com/photos/black-and-silver-colored-casio-digital-watch-with-link-bracelet-B_XX7wOiiuc)
- [Blue diver-style watch](https://unsplash.com/photos/blue-and-silver-round-analog-watch-meG7dxH2XpI)

## 3. WhatsApp configuration

Set `VITE_WHATSAPP_NUMBER` to the shop's real WhatsApp number in international format, digits only, without `+`, spaces or the leading local zero. For a Pakistani number, use country code `92` followed by the mobile number without its first `0`. Do not publish until the real number has been configured and tested.

The number is read from one central setting and used by product inquiries, the cart order request, contact links and the footer. If it is blank, the interface displays a setup message instead of opening an invalid WhatsApp link.

Optional business settings: `VITE_SHOP_NAME`, `VITE_SHOP_ADDRESS`, `VITE_SHOP_PHONE_DISPLAY`, `VITE_SHOP_EMAIL`, `VITE_SHOP_MAPS_QUERY`, `VITE_INSTAGRAM_URL`, and `VITE_FACEBOOK_URL`.

## 4. Supabase setup

1. Create a Supabase project.
2. Open **SQL Editor** and run `supabase/schema.sql`. This creates the base `profiles`, `products`, and legacy `orders` tables, the admin helper and signup trigger, the Row Level Security policies, and the public `product-images` storage bucket.
3. If the project already has the schema, run `supabase/migrations/20261112_add_featured.sql`. It safely adds the `is_featured` flag used by the Hot-selling section. The main schema also includes this safe `add column if not exists` statement.
4. Copy the project URL and **anon/publishable public key** from Supabase project settings into `.env` as `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`. Never put a Supabase `service_role` key in a frontend environment variable.
5. In Supabase → Authentication → Providers, enable Google and configure the OAuth client credentials. Add the Supabase callback URL shown on that provider page to the Google OAuth client's authorised redirect URIs.
6. In Supabase → Authentication → URL Configuration, set the local site URL to `http://localhost:5173` while developing, and add your deployed Netlify domain to the allowed redirect URLs.
7. Start the app and sign in at `/admin` with the Google account that should own the store.
8. In Supabase SQL Editor, promote only that owner account (replace the email):

```sql
update public.profiles
set is_admin = true
where email = 'owner@gmail.com';
```

9. Refresh `/admin`. The dashboard uses the authenticated user's profile to show admin controls. Database writes and image uploads are still enforced by Supabase RLS policies; hiding the dashboard in React is not the security boundary.

### Product images

The admin uploads JPG, PNG, WEBP or AVIF files up to 5 MB each (maximum 8 images per product) to the `product-images` bucket. The bucket is public for image viewing; uploads are restricted by the `is_admin()` storage policy.

### Database notes

- `products` is the live catalogue source.
- `profiles.is_admin` controls admin access.
- `products.is_featured` controls the Hot-selling section.
- `created_at` is used for New Arrivals.
- The existing `orders` table is retained for compatibility but is not used by the storefront. Cart orders are formatted and handed to WhatsApp; the customer must press Send, and the shop must confirm the request.
- The current schema does not store technical specifications, so the compare page compares only saved fields such as price, category, availability, featured status and description. It does not invent watch specifications.

## 5. Netlify deployment

1. Push the project to a Git provider and import the repository into Netlify, or upload a production build.
2. Build command: `npm run build`.
3. Publish directory: `dist`. These are also set in `netlify.toml`.
4. Add the required environment variables in Netlify → Site configuration → Environment variables:
   - `VITE_WHATSAPP_NUMBER` (required for order and inquiry links)
   - `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` (required for live catalogue and admin)
   - `VITE_SHOP_NAME` and any optional shop contact/social values
5. Trigger a new deploy after changing environment variables.
6. Add the deployed Netlify URL to Supabase Authentication → URL Configuration and update the Google OAuth authorised redirect configuration as required.
7. Test `/`, `/shop`, `/compare`, `/cart`, `/product/<id>` and `/admin` on the deployed domain.

`public/_redirects` and `netlify.toml` both configure the React single-page app fallback.

## 6. Quality checks

```bash
npm run build
```

Test the storefront at 320, 375, 768, 1024 and 1440 pixels. Confirm that the shop's WhatsApp number, live product images, Google OAuth, Supabase policies and admin account are configured before accepting real customer orders.

## 7. Important launch checklist

- [ ] Replace the demo brand with the real shop name.
- [ ] Set the real WhatsApp number and test a product inquiry and a cart message.
- [ ] Replace demo product prices, descriptions and photography with verified shop inventory.
- [ ] Configure Supabase and Google OAuth.
- [ ] Promote only the owner's Google account to admin.
- [ ] Run the featured-column migration.
- [ ] Test admin product creation, editing, deletion and image uploads.
- [ ] Add production environment variables in Netlify and redeploy.
- [ ] Verify all image URLs and navigation on the deployed site.

The app has not been deployed by this project setup. Netlify deployment and external account configuration require the shop owner's access.
