# Cresco

**Grow into your future.** Cresco is an interactive financial multiverse. Choose Freedom, Home or Explorer, make a few everyday decisions, and see three possible futures and a money archetype.

## Run Cresco on your computer

1. Install **Node.js 24 LTS** from [nodejs.org](https://nodejs.org/).
2. Open a terminal in the Cresco folder. Run `npm ci`, then `npm run dev`.
3. Open [localhost:3000](http://localhost:3000). All stories and PNG downloads work immediately. Connect Supabase to turn on saving and public archetype links.
4. Run `npm test` to check the maths and archetypes. Run `npm run build` to check the production build, then `npm start` to run it locally.

## Set up Supabase

1. Sign in at [supabase.com/dashboard](https://supabase.com/dashboard). Open your project or choose **New project**.
2. In the project sidebar, choose **SQL Editor → New query**. Open [the migration](supabase/migrations/202612100001_create_adventures.sql) in this repository and copy its entire contents into the query. Click **Run** once. The query creates the adventures table and blocks direct access by the anonymous and authenticated roles.
3. Open **Project Settings → API Keys**. Under **Secret keys**, select a secret key or create one. Keep it private. A legacy `service_role` key works too. Find your Project URL in **Connect** or **Project Settings → Data API**.
4. To enable saving locally, copy `.env.example` to a new file called `.env.local` in the Cresco folder. Paste the Project URL after `SUPABASE_URL=` and the secret key after `SUPABASE_SECRET_KEY=`. Restart the local server. Keep both values out of source control.

## Publish on Vercel

1. Go to [vercel.com/new](https://vercel.com/new). Sign in, choose **Import Git Repository**, and click **Import** beside **sarahdossdesign/cresco**. If the repository is missing, choose **Configure GitHub App** and grant access to the Cresco repository.
2. In **Configure Project**, select the **Next.js** framework preset. Keep the root directory at the repository root.
3. Expand **Environment Variables**. Add `SUPABASE_URL` with the Project URL and `SUPABASE_SECRET_KEY` with the Supabase secret key. Click **Deploy**. If you deployed first, add them in **Project → Settings → Environment Variables**, then open **Deployments**, choose the latest deployment’s menu, and click **Redeploy**.
4. Open the production URL. Complete a path and click **Save my future**. A successful save displays an adventure ID. Click **Share my archetype** and open the copied link in a private window. If it asks for your Vercel login, check the project’s **Settings → Deployment Protection** and use the public production domain for judging.

## What Cresco calculates

- The original plan uses the starting monthly amount. The chosen plan adds the amount the user confirmed and applies the $600 surprise at the start. Contributions go in at the end of each month. A pause first covers the bill and puts any leftover money towards the goal in the same month.
- The Builder uses the full confirmed monthly amount. The Free Spirit uses the starting monthly amount or explores half of it when the user chose no extra savings. The Balancer uses the midpoint between the two, rounded down to the cent. All use the same bill decision. A future with no money to redirect shows that the bill is uncovered.
- Freedom converts a hypothetical annual return into an equivalent monthly rate. Home and Explorer use savings alone. Results are in Canadian dollars and exclude taxes, fees and inflation.
- Choices earn points for related archetypes. Path, time frame, monthly move and how the user handles the bill all count. Ties follow the fixed order in [the scoring code](lib/multiverse.ts). The result is a playful reflection.

## Saving and sharing

The API validates choices and calculates the ending on the server. Supabase stores the growth path, archetype, broad decision and ending summaries, and creation time. Exact balances, contributions and targets stay out of saved records. Clicking **Share my archetype** creates a random link that displays only the archetype and growth path. Anyone with that link can view it. The download places the same public details on a 1080 × 1920 PNG.
