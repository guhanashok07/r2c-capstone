# Deploying R2C Studio to Fly.io

One machine runs Studio, the pipeline engine, and the pipeline. Runs, papers,
conversations, keys and the database live on a 10 GB volume mounted at `/data`.
The machine stays on, because pipeline runs take an hour or more.

`deploy.sh` copies only the code the app needs into a temporary folder and
deploys that. Your `.env`, `r2c_runs/`, `input_papers/`, `.studio/` and `.pm/`
never leave this computer.

## First time

1. Sign in to Fly: `fly auth login` (or `fly auth signup`).
2. Create the app and its volume. The app name must be unique on Fly; change it
   with `R2C_FLY_APP=your-name` if `r2c-studio` is taken.
   ```
   frontend/deploy/deploy.sh
   ```
3. Create a Google sign-in client: Google Cloud Console, APIs and Services,
   Credentials, Create credentials, OAuth client ID, Web application.
   Authorized redirect URI: `https://<app>.fly.dev/auth/callback/google`.
4. Set sign-in and admins. Type the secret into your own terminal, not into chat.
   ```
   fly secrets set --stage --app <app> R2C_OIDC_PROVIDERS=google \
     R2C_OIDC_GOOGLE_CLIENT_ID=... R2C_OIDC_GOOGLE_CLIENT_SECRET=... \
     R2C_STUDIO_ADMIN_EMAILS=you@example.com
   ```
   Optional: `R2C_STUDIO_ALLOWED_DOMAINS=andrew.cmu.edu,honda.com` limits who can sign in.
   For Microsoft, add `microsoft` to `R2C_OIDC_PROVIDERS` and set
   `R2C_OIDC_MICROSOFT_CLIENT_ID`, `_CLIENT_SECRET` and `_TENANT`.
5. Deploy: `frontend/deploy/deploy.sh`
6. Sign in at `https://<app>.fly.dev` with an admin email, then add model keys
   in Settings, under Models and keys. They are saved on the volume.

## Later

- Deploy changes: `frontend/deploy/deploy.sh`
- Logs: `fly logs --app <app>`
- Build and test the image locally: `frontend/deploy/deploy.sh --local`, then
  `docker run -p 8090:8080 -e ... r2c-studio`
