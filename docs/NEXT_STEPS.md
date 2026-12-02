# Next steps (things only you can do)

## 1. Turn on the website (2 minutes)

1. Open https://github.com/martina-danieli/Traveling/settings/pages
2. Under **Build and deployment → Source**, choose **GitHub Actions**.
3. Go to the **Actions** tab, click the latest "Deploy website" run, then **Re-run all jobs**.
4. After about 2 minutes the site is live at https://martina-danieli.github.io/Traveling/

If the deploy step says the branch "is not allowed to deploy to github-pages", the site needs to
publish from `main`: tell Claude "you can push to main" and it will set that up.

## 2. Create the Supabase project (when you're ready for real accounts)

1. Sign up at https://supabase.com (free plan is fine) → **New project**. Name it `wandr`,
   pick a region close to most users, and save the database password somewhere safe.
2. In the project, open **SQL Editor → New query**, paste everything from `supabase/schema.sql`, click **Run**.
3. Open **Project Settings → API** and give Claude the **Project URL** and the **anon public key**
   (these two are safe to share; never share the `service_role` key).
4. Claude will then connect the app to it, replacing the demo data.

## 3. Decisions needed (open questions from the spec)

- **Adding friends:** username search, phone contacts, or invite links? (Invite links are the easiest to start.)
- **Visibility:** should each trip be visible to all friends, or pickable per trip?
- **Notifications:** e.g. "James is also thinking about Japan in July"?
- **Places data:** the app currently uses a built-in list of ~80 countries and ~200 cities.
  A places API (like Google Places) covers everything but needs an account and may cost money.
