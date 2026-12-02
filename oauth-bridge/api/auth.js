// Starts the GitHub OAuth login for Decap CMS. Deploy on Vercel.
// Env vars on Vercel: GITHUB_CLIENT_ID, GITHUB_CLIENT_SECRET.
export default function handler(req, res) {
  const client_id = process.env.GITHUB_CLIENT_ID;
  if (!client_id) return res.status(500).send("GITHUB_CLIENT_ID is not set.");
  const host = req.headers["x-forwarded-host"] || req.headers.host;
  const redirect_uri = `https://${host}/api/callback`;
  const url = `https://github.com/login/oauth/authorize?client_id=${client_id}&scope=repo&redirect_uri=${encodeURIComponent(redirect_uri)}`;
  res.redirect(url);
}
