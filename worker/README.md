# The judge API

`judge.js` is a small Cloudflare Worker. It uses Workers AI, so there is no secret key to store in the site.

1. `npx wrangler login`
2. From this folder: `npx wrangler deploy`
3. Copy the address it prints into `JUDGE_URL` in `js/config.js`, run `sh build.sh`, then push.

It receives the transcript and the agents' findings as text. The audio never leaves the visitor's device. If the judge is unreachable, the site falls back to the fixed rules in `js/judge.js`. Those rules also stop the model from being more certain than the evidence.
