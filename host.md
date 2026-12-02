# Hosting on Ubuntu with Nginx

This project runs as a Rust HTTP server on `127.0.0.1:8000`. Nginx terminates public HTTP/HTTPS and proxies requests to the app. The app serves its Vite build and uploaded product images, so proxy all app paths to it.

The examples below use `/var/www/learning/lara-rust` as the project directory and `example.com` as a placeholder domain. Replace the domain and database settings with the values for your server.

## 1. Install build tools

Install Rust compatible with the `rust-version` in `Cargo.toml`, Node.js compatible with `package.json`, npm, Git, and Nginx. PostgreSQL must be reachable by the app. Then get the project onto the server at `/var/www/learning/lara-rust`.

From the project directory, build the frontend and Rust server:

```bash
cd /var/www/learning/lara-rust
npm ci
npm run build
cargo build --release
```

The executable is `target/release/lara-rust`. The app also needs `public/`, `resources/views/`, and `storage/` beside it at runtime, so keep the project directory in place rather than copying only the binary.

## 2. Configure production environment

Create a private `.env` file in the project directory. Do not commit it or copy development secrets into production. Set at least:

```dotenv
APP_NAME="Lara Rust"
APP_ENV=production
APP_DEBUG=false
APP_KEY=base64:REPLACE_WITH_A_UNIQUE_PRODUCTION_KEY
APP_URL=https://example.com

SERVER_HOST=127.0.0.1
SERVER_PORT=8000

DB_CONNECTION=postgres
DATABASE_URL=postgres://USER:PASSWORD@DATABASE_HOST:5432/DATABASE_NAME

FILESYSTEM_DISK=local
```

Generate an app key with:

```bash
./target/release/lara-rust key:generate --show
```

Put the printed value in `APP_KEY`. Restrict access to `.env`, for example with `chmod 600 .env`, and ensure the service account can read it. Configure the database with a production account and a database host reachable from this machine.

The product upload handler stores images on Laravel's `public` disk and saves their paths in the database. Keep `storage/app/public` persistent and writable by the app service account. Back it up. If this directory is replaced on deploy or the app will run on multiple servers, configure shared/object storage instead.

## 3. Run database migrations

Run migrations once for each release, before restarting the app:

```bash
./target/release/lara-rust migrate --force
```

## 4. Run the app with systemd

Create a dedicated service account if needed, and grant it read access to the project plus write access to `storage/`. Then create `/etc/systemd/system/lara-rust.service`:

```ini
[Unit]
Description=Lara Rust application
After=network.target

[Service]
Type=simple
User=lara-rust
Group=lara-rust
WorkingDirectory=/var/www/learning/lara-rust
EnvironmentFile=/var/www/learning/lara-rust/.env
ExecStart=/var/www/learning/lara-rust/target/release/lara-rust
Restart=always
RestartSec=3
KillSignal=SIGTERM
TimeoutStopSec=25

[Install]
WantedBy=multi-user.target
```

Enable and start it:

```bash
sudo systemctl daemon-reload
sudo systemctl enable --now lara-rust
sudo systemctl status lara-rust
```

View application logs with:

```bash
sudo journalctl -u lara-rust -f
```

The app has a health route at `/up`, which can be checked locally with `curl http://127.0.0.1:8000/up`.

## 5. Configure Nginx

Create `/etc/nginx/sites-available/lara-rust`:

```nginx
server {
    listen 80;
    server_name example.com www.example.com;

    client_max_body_size 16m;

    location / {
        proxy_pass http://127.0.0.1:8000;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

Enable the site and reload Nginx:

```bash
sudo ln -s /etc/nginx/sites-available/lara-rust /etc/nginx/sites-enabled/lara-rust
sudo nginx -t
sudo systemctl reload nginx
```

Point the domain's DNS records to the server and configure HTTPS for the domain. After TLS is enabled, set `APP_URL=https://example.com`. Keep the app bound to `127.0.0.1` so clients reach it through Nginx.

## 6. Deploy later changes

From the project directory, update the code and rebuild both frontend and backend. Then migrate and restart the systemd service:

```bash
cd /var/www/learning/lara-rust
git pull
npm ci
npm run build
cargo build --release
./target/release/lara-rust migrate --force
sudo systemctl restart lara-rust
```

Keep `.env` and persistent uploaded files when updating the code. Check `sudo journalctl -u lara-rust -n 100` if the service does not start.
