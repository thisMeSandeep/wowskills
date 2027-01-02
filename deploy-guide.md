# Deploy guide

How https://wowskills.visualdsa.site is deployed. Steps 1 to 5 are done once. After that, every push to `main` that changes `website/` goes live by itself.

```
push to main → GitHub Actions: check, build → rsync to the VM → test the site
```

| | |
| --- | --- |
| Domain | `wowskills.visualdsa.site` |
| VM | `169.58.172.145`, Ubuntu 24.04, nginx 1.24 |
| Deploy user | `deploy` |
| SSH key on the Mac | `~/.ssh/personal-github-action-deploy` |
| Folder on the VM | `/var/www/wowskills` |

The site is plain files, so the VM only needs nginx, rsync and certbot, which it already has. Node.js runs on GitHub, not on the VM.

Each deploy copies the built site into `/var/www/wowskills`, which nginx serves.

## 1. Point the domain at the VM

The DNS for `visualdsa.site` is at Hostinger. In hPanel, open **Domains → visualdsa.site → DNS / Nameservers** and add:

| Type | Name | Points to | TTL |
| --- | --- | --- | --- |
| A | `wowskills` | `169.58.172.145` | 300 |

Wait until this prints the VM's address:

```sh
dig +short wowskills.visualdsa.site
```

## 2. Create the folder on the VM

Steps 2 to 4 need `sudo`, so use your own user, not `deploy`. Log in from the Mac:

```sh
ssh pvm-dev
```

Then, on the VM:

```sh
sudo install -d -o deploy -g deploy -m 755 /var/www/wowskills
```

## 3. Add the site to nginx

Still on the VM, open a new file:

```sh
sudo nano /etc/nginx/sites-available/wowskills.conf
```

Paste this and save:

```nginx
# Cache rules, picked by path.
map $uri $wowskills_cache {
    default      "no-cache";                              # pages: check for a new version every time
    ~^/_astro/   "public, max-age=31536000, immutable";   # the name changes when the content does
    ~^/samples/  "public, max-age=3600";                  # pictures and audio: fixed names, so one hour
}

server {
    listen 80;
    listen [::]:80;
    server_name wowskills.visualdsa.site;

    root /var/www/wowskills;
    index index.html;
    server_tokens off;

    gzip on;
    gzip_vary on;
    gzip_min_length 1024;
    gzip_types text/css text/javascript application/javascript application/json image/svg+xml;

    # Keep every add_header here. One inside a location would drop all of these for that location.
    add_header Cache-Control $wowskills_cache always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header X-Frame-Options "SAMEORIGIN" always;   # the site shows its own samples in frames
    add_header Referrer-Policy "strict-origin-when-cross-origin" always;

    # /skills/art-forge redirects to /skills/art-forge/, which serves its index.html.
    location / {
        try_files $uri $uri/ =404;
    }

    # A folder without a page, such as /skills/, is also "not found".
    error_page 404 /404.html;
    error_page 403 =404 /404.html;
}
```

Turn it on:

```sh
sudo ln -sf /etc/nginx/sites-available/wowskills.conf /etc/nginx/sites-enabled/wowskills.conf
sudo nginx -t && sudo systemctl reload nginx
```

Warnings that say `protocol options redefined` come from the other sites and are harmless. If `nginx -t` reports an error, nothing is reloaded and the other sites on the VM keep running. Fix the file and try again.

## 4. Get the HTTPS certificate

On the VM, once step 1 prints the right address:

```sh
sudo certbot --nginx -d wowskills.visualdsa.site --redirect
```

Certbot adds the HTTPS lines to `wowskills.conf` and redirects HTTP to HTTPS. Its timer on the VM renews the certificate. To test renewal:

```sh
sudo certbot renew --dry-run --cert-name wowskills.visualdsa.site
```

The site shows a 404 until the first deploy. That is expected.

## 5. Connect GitHub

### Add the key

1. In the [repository](https://github.com/thisMeSandeep/wowskills), open **Settings → Environments → New environment** and name it `production`.
2. Under **Deployment branches and tags**, choose **Selected branches and tags** and add `main`. Other branches then cannot use the key.
3. Copy the private key on the Mac:

   ```sh
   pbcopy < ~/.ssh/personal-github-action-deploy
   ```

4. Under **Environment secrets**, add a secret named `DEPLOY_SSH_KEY` and paste the whole key, including its `BEGIN` and `END` lines.

Use the file without `.pub`. Never commit it.

### Add the workflow

Create `.github/workflows/deploy.yml`:

```yaml
# Checks and builds the website, then ships it to the VM. See deploy-guide.md.
# Needs one secret in the `production` environment: DEPLOY_SSH_KEY, the deploy user's private key.
name: Deploy website

on:
  push:
    branches: [main]
    paths: ['website/**', '.github/workflows/deploy.yml']
  pull_request:
    paths: ['website/**', '.github/workflows/deploy.yml']
  workflow_dispatch:

permissions:
  contents: read

env:
  SITE_URL: https://wowskills.visualdsa.site

jobs:
  # Runs for pull requests too. It never sees the SSH key.
  build:
    runs-on: ubuntu-latest
    timeout-minutes: 10
    defaults:
      run:
        working-directory: website
    steps:
      - uses: actions/checkout@v7
      - uses: actions/setup-node@v7
        with:
          node-version: 26
          cache: npm
          cache-dependency-path: website/package-lock.json
      - run: npm ci
      - run: npm run check
      - run: npm run build
      - uses: actions/upload-artifact@v7
        with:
          name: dist
          path: website/dist
          if-no-files-found: error
          retention-days: 7

  deploy:
    needs: build
    if: github.event_name != 'pull_request' && github.ref == 'refs/heads/main'
    runs-on: ubuntu-latest
    timeout-minutes: 10
    environment:
      name: production
      url: https://wowskills.visualdsa.site
    # One deploy at a time. A new one waits for the running one to finish.
    concurrency:
      group: production
      cancel-in-progress: false
    env:
      DEPLOY_HOST: 169.58.172.145
      # The VM's public host key, so the runner refuses to talk to any other machine.
      DEPLOY_KNOWN_HOSTS: 169.58.172.145 ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAIOw/vZsxr7hPe8cW8W+Gn+KbZbGo1jBaMfmgJtsxhCJV
    steps:
      - uses: actions/download-artifact@v8
        with:
          name: dist
          path: dist

      - name: Set up SSH
        env:
          DEPLOY_SSH_KEY: ${{ secrets.DEPLOY_SSH_KEY }}
        run: |
          install -m 700 -d ~/.ssh
          (umask 077; printf '%s\n' "$DEPLOY_SSH_KEY" > ~/.ssh/deploy_key)
          printf '%s\n' "$DEPLOY_KNOWN_HOSTS" > ~/.ssh/known_hosts
          cat > ~/.ssh/config <<EOF
          Host vm
            HostName $DEPLOY_HOST
            User deploy
            IdentityFile ~/.ssh/deploy_key
            IdentitiesOnly yes
            StrictHostKeyChecking yes
            BatchMode yes
          EOF

      # New files are swapped in at the end, and files no longer in the site are then removed.
      - name: Upload the site
        run: |
          test -f dist/index.html
          rsync -az --delay-updates --delete-after dist/ vm:/var/www/wowskills/

      - name: Smoke test
        run: |
          for path in / /skills/art-forge/ /favicon.svg; do
            curl -fsS -o /dev/null --retry 3 --retry-delay 2 --retry-all-errors "$SITE_URL$path"
            echo "ok $path"
          done
```

`DEPLOY_KNOWN_HOSTS` is the VM's public host key. It is not a secret.

### Push it

```sh
git add .github/workflows/deploy.yml deploy-guide.md
git commit -m "Deploy the website with GitHub Actions"
git push
```

This push starts the first deploy. Watch it in the repository's **Actions** tab.

## 6. Check it

```sh
curl -I https://wowskills.visualdsa.site/                   # 200
curl -I http://wowskills.visualdsa.site/                    # 301 to https
curl -I https://wowskills.visualdsa.site/skills/art-forge/  # 200
curl -I https://wowskills.visualdsa.site/nope               # 404
```

Then open the site, play a Music Forge sample and try the dark theme.

## Everyday use

- **Deploy:** push or merge to `main`. Changes outside `website/` do not start a deploy.
- **Deploy by hand:** **Actions → Deploy website → Run workflow**, on `main`.
- **Pull requests:** the site is checked and built, but not deployed.

### Undo a bad deploy

Revert the commit and push. The site is built and deployed again without it:

```sh
git revert <commit>
git push
```

## When something goes wrong

| What you see | What to do |
| --- | --- |
| `Permission denied (publickey)` in **Upload the site** | `DEPLOY_SSH_KEY` is missing, incomplete or the `.pub` file. Paste the private key again. |
| `error in libcrypto` | The key was damaged when pasted. Copy it again with `pbcopy`. |
| `Host key verification failed` | The VM was reinstalled or its address changed. Run `ssh-keyscan -t ed25519 169.58.172.145`, compare it with `/etc/ssh/ssh_host_ed25519_key.pub` on the VM, then update the workflow. |
| rsync says `mkdir ... failed` or `Permission denied (13)` | Step 2 was skipped, or the folder does not belong to `deploy`. |
| `Permission denied` from `nginx -t`, or `install: cannot change owner` | The command was run without `sudo`. |
| Certbot cannot verify the domain | DNS is not ready. Repeat the `dig` check in step 1. |
| The browser shows a certificate warning or another site | Step 4 is not finished. Until then, HTTPS requests for this name reach visualdsa.site. |
| Every page is 404 | Nothing has been deployed yet. Check `ls -l /var/www/wowskills`. |
| The smoke test fails | The new version is already live. Open the site, and revert the commit if it is broken. |

nginx errors are in `/var/log/nginx/error.log` on the VM.
