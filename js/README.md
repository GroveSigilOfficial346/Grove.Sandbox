# Grove Sandbox

## Authentication setup

1. Create the folders and files shown in the project structure.
2. Add the Sandbox Supabase publishable key to js/supabase.js.
3. Open Supabase Dashboard.
4. Select Grove.Sandbox.
5. Go to Authentication > URL Configuration.
6. Add your deployed Sandbox URL to Site URL.
7. Add your deployed Sandbox URL and `/dashboard.html` to Redirect URLs.
8. Ensure email/password authentication is enabled.

## Pages

- index.html: Landing page
- login.html: Login and account creation
- dashboard.html: Protected account page

## Security

- Frontend uses only the publishable key.
- Authentication is managed by Supabase Auth.
- No service-role key is exposed.
