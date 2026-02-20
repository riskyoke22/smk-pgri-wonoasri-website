# Panduan Upload ke GitHub

## Langkah-langkah Upload ke GitHub

### 1. Buat Repository di GitHub
- Buka https://github.com
- Login ke akun Anda
- Klik tombol **+** di pojok kanan atas
- Pilih **"New repository"**
- Isi nama repository (misal: `smk-pgri-wonoasri-website`)
- Pilih Public atau Private
- JANGGAN centang "Add a README", "Add .gitignore", atau "Choose a license"
- Klik **"Create repository"**

### 2. Setelah Repository Dibuat

Anda akan melihat URL repository seperti:
```
https://github.com/USERNAME-ANDA/NAMA-REPO.git
```

Copy URL tersebut.

### 3. Hubungkan Local Repository ke GitHub

Jalankan perintah berikut di terminal (ganti URL dengan repository Anda):

```bash
cd /home/z/my-project

# Tambahkan remote repository
git remote add origin https://github.com/USERNAME-ANDA/NAMA-REPO.git

# Rename branch master ke main (opsional tapi direkomendasikan)
git branch -M main

# Push ke GitHub
git push -u origin main
```

### 4. Masukkan GitHub Credentials

Jika diminta:
- **Username**: Username GitHub Anda
- **Password**: Gunakan **Personal Access Token** (bukan password akun)

### Cara Membuat Personal Access Token:

1. Di GitHub, klik avatar → **Settings**
2. Scroll ke bawah, klik **Developer settings**
3. Klik **Personal access tokens** → **Tokens (classic)**
4. Klik **"Generate new token"** → **"Generate new token (classic)"**
5. Beri nama (misal: "Deployment Token")
6. Pilih scope: centang **repo** (full control)
7. Klik **"Generate token"**
8. **Copy token** (hanya muncul sekali, simpan dengan aman!)

### 5. Deploy ke Vercel (Opsional - untuk hosting)

Jika ingin deploy ke Vercel:

1. Buka [vercel.com](https://vercel.com) dan login dengan GitHub
2. Klik **"Add New Project"**
3. Pilih repository `smk-pgri-wonoasri-website`
4. Klik **"Import"**
5. Konfigurasi:
   - Framework Preset: Next.js
   - Root Directory: `./` (biarkan kosong)
   - Build Command: `bun run build` (biarkan default)
   - Output Directory: `.next` (biarkan default)
6. Klik **"Deploy"**

### Struktur Project yang Akan Di-upload:

```
my-project/
├── prisma/
│   ├── schema.prisma
│   └── seed-settings.ts
├── public/
│   ├── uploads/programs/
│   └── ...
├── src/
│   ├── app/
│   │   ├── admin/
│   │   │   ├── dashboard/
│   │   │   ├── settings/
│   │   │   ├── berita/
│   │   │   ├── galeri/
│   │   │   └── users/
│   │   ├── api/
│   │   │   ├── analytics/
│   │   │   ├── auth/
│   │   │   ├── berita/
│   │   │   ├── galeri/
│   │   │   ├── program-content/
│   │   │   ├── settings/
│   │   │   ├── track-click/
│   │   │   ├── upload/
│   │   │   ├── user-logs/
│   │   │   ├── users/
│   │   │   └── visitor/
│   │   ├── program/
│   │   │   ├── dkv/
│   │   │   ├── tkj/
│   │   │   ├── kc/
│   │   │   ├── bdp/
│   │   │   ├── ak/
│   │   │   └── mplb/
│   │   ├── page.tsx
│   │   ├── layout.tsx
│   │   └── globals.css
│   ├── components/
│   │   └── ui/
│   ├── lib/
│   │   └── db.ts
│   └── hooks/
├── db/
│   └── custom.db
├── package.json
├── tsconfig.json
├── next.config.ts
├── tailwind.config.ts
└── .gitignore
```

### File yang TIDAK akan di-upload (sesuai .gitignore):

- `node_modules/` (dependencies)
- `.next/` (build cache)
- `.env*` (environment variables)
- `dev.log` (development log)
- `test/`, `prompt/` (temporary files)
- `skills/` (skills directory)

### Tips Penting:

1. **Backup Database**: Database SQLite (`db/custom.db`) TIDAK akan di-upload karena ada di `.gitignore`. Sebaiknya backup database secara terpisah.

2. **Environment Variables**: File `.env` juga TIDAK di-upload. Setelah clone dari GitHub, Anda perlu membuat file `.env` baru dan mengisi ulang:
   ```
   DATABASE_URL="file:./db/custom.db"
   ```

3. **Jika Clone dari GitHub di Komputer Lain**:
   ```bash
   git clone https://github.com/USERNAME-ANDA/NAMA-REPO.git
   cd NAMA-REPO
   bun install
   bun run db:push
   cp .env.example .env  # jika ada
   # Edit .env dan isi DATABASE_URL
   bun run dev
   ```

4. **Update Code ke GitHub**:
   ```bash
   git add .
   git commit -m "pesan commit"
   git push
   ```

### Bantuan Tambahan:

Jika Anda ingin saya langsung menghubungkan dan push ke GitHub, berikan saya:
- Username GitHub Anda
- Nama repository yang ingin dibuat

Saya akan bantu menjalankan perintah-perintah yang diperlukan!
