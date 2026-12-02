# OAuth bridge for Decap CMS

The portfolio site itself is hosted on GitHub Pages (static, no server).
Decap CMS still needs two tiny server endpoints to complete the GitHub
login. Those live here and are deployed as their own small Vercel project.

Contents:
- `api/auth.js` - starts the GitHub OAuth login
- `api/callback.js` - exchanges the code for a token and hands it to Decap

Setup (full details in ../CMS-SETUP.md):
1. On vercel.com, import the SAME portfolio repo as a new project, but set
   "Root Directory" to `oauth-bridge`. Framework preset: Other. Deploy.
2. In Vercel > Project > Settings > Environment Variables, add:
   - `GITHUB_CLIENT_ID`
   - `GITHUB_CLIENT_SECRET` (enter it only here, never in chat or the repo)
   - `SITE_ORIGIN` = `https://youssef-mohamed-sayed.github.io` (the origin of the /admin page that receives the login token via postMessage - the github.io site, NOT this Vercel URL)
3. Point `public/admin/config.yml` `base_url` at this Vercel project's URL.
