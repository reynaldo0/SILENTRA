# Panduan Deploy Backend SILENTRA ke VPS (Docker — Port 8011)

Panduan ini menyiapkan backend **SILENTRA (FastAPI + MySQL 8.4 + Encrypted Storage)** di VPS Linux menggunakan Docker Compose pada port **8011**.

---

## 1. Prasyarat di VPS
- Ubuntu/Debian VPS dengan **Docker Engine** dan **Docker Compose v2** (`docker compose version`).
- Port `8011` dibuka di firewall **hanya jika** diakses langsung tanpa reverse proxy. Jika memakai Nginx/Caddy HTTPS, cukup set `API_BIND_HOST=127.0.0.1` di `.env` agar port `8011` hanya bisa diakses lokal oleh reverse proxy.

---

## 2. Siapkan Konfigurasi `.env`

Masuk ke folder `backend/`:

```bash
cd backend
cp .env.docker.example .env
```

Generate kunci produksi yang aman:

```bash
# 1. VAULT_MASTER_KEY (Fernet 32-byte url-safe base64)
python3 -c "from cryptography.fernet import Fernet; print(Fernet.generate_key().decode())"

# 2. JWT_SECRET_KEY (minimal 32 karakter acak)
python3 -c "import secrets; print(secrets.token_urlsafe(48))"

# 3. Password MySQL
python3 -c "import secrets; print(secrets.token_urlsafe(24))"
```

Edit `backend/.env` dan pastikan nilai berikut sudah diisi dengan benar:
- `APP_ENV=production`
- `API_PORT=8011`
- `MYSQL_PASSWORD`, `MYSQL_ROOT_PASSWORD`, dan `DATABASE_URL` (password di `DATABASE_URL` harus sama dengan `MYSQL_PASSWORD`)
- `VAULT_MASTER_KEY` dan `JWT_SECRET_KEY` (wajib valid; server otomatis menolak start jika masih placeholder di mode `production`)
- `CORS_ORIGINS` diisi domain frontend Anda (mis. `https://silentra.id`)

> **PENTING:** Cadangkan `VAULT_MASTER_KEY` di tempat aman. Jika kunci ini hilang atau berubah, berkas bukti terenkripsi (`.enc`) yang sudah tersimpan tidak dapat didekripsi lagi.

---

## 3. Build & Jalankan Container

```bash
docker compose up -d --build
```

Cek status & kesehatan layanan:

```bash
docker compose ps
docker compose logs -f api
curl -i http://127.0.0.1:8011/health
```

Respons sehat:
```json
{"status":"ok","service":"silentra-api","env":"production","database":"ok"}
```

---

## 4. (Direkomendasikan) Reverse Proxy HTTPS dengan Nginx

Untuk domain API `silentra.sibiru.my.id`, set `API_BIND_HOST=127.0.0.1` di `backend/.env` (opsional, agar port 8011 tidak terekspos langsung), lalu gunakan konfigurasi Nginx berikut (`/etc/nginx/sites-available/silentra.sibiru.my.id`):

```nginx
server {
    listen 80;
    server_name silentra.sibiru.my.id;

    # Izinkan unggah bukti hingga 25 MB
    client_max_body_size 25M;

    location / {
        proxy_pass http://127.0.0.1:8011;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_read_timeout 120s;
    }
}
```

Lalu aktifkan site & HTTPS dengan Certbot:
```bash
sudo ln -s /etc/nginx/sites-available/silentra.sibiru.my.id /etc/nginx/sites-enabled/
sudo nginx -t && sudo systemctl reload nginx
sudo certbot --nginx -d silentra.sibiru.my.id
```

---

## 5. Update, Backup & Maintenance

### Update kode backend
```bash
git pull
cd backend
docker compose up -d --build api
```

### Backup Database MySQL
```bash
docker compose exec -T db sh -c 'mysqldump -u"$MYSQL_USER" -p"$MYSQL_PASSWORD" "$MYSQL_DATABASE"' > backup_silentra_$(date +%F).sql
```

### Backup Volume Berkas Terenkripsi (`encrypted_storage`)
```bash
docker run --rm \
  -v silentra_encrypted_storage:/data:ro \
  -v "$(pwd)":/backup \
  alpine tar czf /backup/backup_encrypted_storage_$(date +%F).tar.gz -C /data .
```
