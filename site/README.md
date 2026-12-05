# Sonu Swarnkala Kendra: Jewellery website + admin

Next.js + Supabase. Public catalogue at `/`, owner dashboard at `/admin`.

## Setup (ek baar)

### 1. Supabase project (free)
1. https://supabase.com par account banao, **New project** dabao.
2. **SQL Editor > New query** me `supabase/schema.sql` ka poora text paste karke **Run** karo.
3. **Authentication > Sign In / Providers** me **"Allow new users to sign up"** ko **OFF** karo (taaki koi aur account na bana sake).
4. **Authentication > Users > Add user > Create new user**: apna email aur strong password daalo, "Auto Confirm User" on rakho.
5. **SQL Editor** me ye chalao (email apna likho):
   ```sql
   insert into public.admins (user_id)
   select id from auth.users where email = 'YOUR-EMAIL@example.com';
   ```
6. **Project Settings > API** se ye do cheezein copy karo: **Project URL** aur **anon public key**.
   (service_role key kabhi kisi ko mat dena, is project me uski zaroorat nahi.)

### 2. GitHub + Vercel
1. Is folder ko GitHub repo me upload karo.
2. Vercel me **Add New > Project** se repo import karo.
3. **Environment Variables** me ye 3 daalo:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `NEXT_PUBLIC_SITE_URL` (jaise `https://aapki-site.vercel.app`, baad me apna domain)
4. **Deploy** dabao.

### 3. Supabase me login redirect
**Authentication > URL Configuration** me **Site URL** me apni website ka link daalo, aur **Redirect URLs** me `https://aapki-site.vercel.app/admin` jodo (password reset ke liye).

## Roz ka kaam
`aapki-site/admin` kholo, login karo. Products, categories, photos, phone, WhatsApp, address sab wahin se badalte hain. Badlav website par 20-30 second me dikhta hai.

## Local chalana (optional)
```
cp .env.example .env.local   # values bharo
npm install
npm run dev
```
