# Write-ups CMS setup (Decap CMS + GitHub Pages + tiny Vercel OAuth bridge)

Goal: open `https://youssef-mohamed-sayed.github.io/admin/`, log in with GitHub, add a write-up, publish. Each save is a commit to the repo.

The site is static and hosted on **GitHub Pages**. The Decap login needs two small server endpoints, which live in `oauth-bridge/` and run as their own tiny **Vercel** project (free). Vercel is used for those two functions only, not for the site.

## A. Publish the site on GitHub Pages

1. Create the GitHub repo named exactly `Youssef-mohamed-sayed.github.io`, and push this folder to branch `main` (the `oauth-bridge` folder goes up too, it is part of the repo).
2. Repo > Settings > Pages > Build and deployment > Source: choose **GitHub Actions**.
3. The included workflow `.github/workflows/deploy.yml` builds and deploys on every push to `main`. After the first run finishes (Actions tab), the site is live at `https://youssef-mohamed-sayed.github.io/`.

## B. Deploy the OAuth bridge on Vercel

4. Go to vercel.com, sign in with GitHub, "Add New Project", import the SAME repo. Before deploying, set **Root Directory** to `oauth-bridge` (Framework preset: Other). Deploy. Note the URL, e.g. `https://youssef-oauth-bridge.vercel.app`.
5. GitHub: Settings > Developer settings > OAuth Apps > New OAuth App.
   - Homepage URL: your Vercel bridge URL
   - Authorization callback URL: your Vercel bridge URL + `/api/callback`
   Create it, then generate a client secret.
6. In Vercel: Project > Settings > Environment Variables, add `GITHUB_CLIENT_ID`, `GITHUB_CLIENT_SECRET`, and `SITE_ORIGIN` = `https://youssef-mohamed-sayed.github.io` (the CMS page origin, no trailing slash - the bridge postMessages the login token to this origin, so it must be the github.io site, NOT the Vercel URL). Enter the secret only there, never in chat or in the repo. Redeploy.

## C. Wire the CMS to the bridge

7. Edit `public/admin/config.yml`: set `base_url` to your Vercel bridge URL. (`repo` is already `Youssef-mohamed-sayed/Youssef-mohamed-sayed.github.io`.) Commit and push. GitHub Actions redeploys the site automatically.
8. Open `/admin/`, "Login with GitHub", authorize. Only accounts with write access to the repo can publish.
