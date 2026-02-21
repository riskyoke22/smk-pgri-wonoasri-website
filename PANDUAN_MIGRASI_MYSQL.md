# Panduan Migrasi SQLite ke MySQL/MariaDB

## 📋 Overview

Dokumen ini memberikan panduan lengkap untuk migrasi database dari SQLite ke MySQL/MariaDB untuk sistem website SMK PGRI Wonoasri.

## 🎯 Tujuan Migrasi

1. **Stabilitas Jangka Panjang**: MySQL lebih cocok untuk produksi dan skala besar
2. **Kompatibilitas Hosting**: MySQL didukung oleh hampir semua hosting provider
3. **Multi-User Support**: MySQL menangani koneksi concurrent lebih baik
4. **Backup & Restore**: Tools backup MySQL lebih mature dan reliable
5. **Kinerja**: Query optimizer MySQL lebih advanced untuk data besar

## 🔧 Persiapan Sebelum Migrasi

### 1. Install MySQL/MariaDB

#### A. Ubuntu/Debian
```bash
# Update package list
sudo apt update

# Install MySQL Server
sudo apt install mysql-server -y

# Start MySQL service
sudo systemctl start mysql
sudo systemctl enable mysql

# Secure MySQL installation
sudo mysql_secure_installation
```

#### B. Windows (XAMPP/WAMP)
1. Download dan install XAMPP dari https://www.apachefriends.org/
2. Buka XAMPP Control Panel
3. Start MySQL service
4. Default credentials:
   - Username: `root`
   - Password: (kosong) atau sesuai pengaturan

#### C. macOS (Homebrew)
```bash
# Install MySQL via Homebrew
brew install mysql

# Start MySQL service
brew services start mysql

# Secure MySQL installation
mysql_secure_installation
```

### 2. Buat Database Baru

#### Via MySQL Command Line
```bash
# Login ke MySQL
mysql -u root -p

# Buat database
CREATE DATABASE smkbimari CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

# Buat user khusus untuk aplikasi
CREATE USER 'smkbimari_user'@'localhost' IDENTIFIED BY 'password_yang_aman';

# Grant privileges
GRANT ALL PRIVILEGES ON smkbimari.* TO 'smkbimari_user'@'localhost';
FLUSH PRIVILEGES;
EXIT;
```

#### Via phpMyAdmin
1. Buka phpMyAdmin (http://localhost/phpmyadmin untuk XAMPP)
2. Klik tab "Databases"
3. Masukkan nama database: `smkbimari`
4. Klik "Create"

### 3. Backup Data SQLite

```bash
# Backup database SQLite
cp /home/z/my-project/db/custom.db /home/z/my-project/db/custom.db.backup

# Atau export ke SQL (jika ada sqlite3)
sqlite3 db/custom.db .dump > backup_sqlite.sql
```

## 🚀 Proses Migrasi

### Step 1: Update Konfigurasi Environment

Edit file `.env` di root project:

```bash
# Ganti DATABASE_URL dengan konfigurasi MySQL Anda
DATABASE_URL="mysql://smkbimari_user:password_yang_aman@localhost:3306/smkbimari"
```

Format DATABASE_URL:
```
mysql://[username]:[password]@[host]:[port]/[database_name]
```

Contoh:
```bash
# XAMPP (Windows) - default password kosong
DATABASE_URL="mysql://root:@localhost:3306/smkbimari"

# Local MySQL dengan password
DATABASE_URL="mysql://root:password123@localhost:3306/smkbimari"

# Remote MySQL
DATABASE_URL="mysql://user:password@remote-server.com:3306/smkbimari"

# Cloud MySQL (PlanetScale, Neon, dll)
DATABASE_URL="mysql://user:password@gateway.com:3306/database?sslaccept=strict"
```

### Step 2: Generate Prisma Client untuk MySQL

```bash
# Generate Prisma Client untuk MySQL
bun run db:generate
```

### Step 3: Create Tables di MySQL

```bash
# Push schema ke MySQL
bun run db:push
```

Perintah ini akan:
- Membuat semua tabel di MySQL sesuai schema Prisma
- Membuat indeks yang diperlukan
- Menyiapkan database untuk migrasi data

### Step 4: Jalankan Script Migrasi Data

```bash
# Jalankan script migrasi
bun run scripts/migrate-to-mysql.ts
```

Script ini akan:
- Membaca semua data dari SQLite
- Migrasi data ke MySQL
- Validasi jumlah record
- Menampilkan laporan hasil migrasi

Output yang diharapkan:
```
🚀 Memulai Migrasi SQLite ke MySQL

==================================================
📊 Migrasi user...
   SQLite: 1 records
   MySQL: 1 records
   ✅ Berhasil migrasi 1 records

📊 Migrasi setting...
   SQLite: 0 records
   ⚠️  Tidak ada data untuk dimigrasi

... (tabel lainnya)

==================================================
📋 RINGKASAN MIGRASI
==================================================
✅ user                  SQLite: 1 → MySQL: 1
✅ setting               SQLite: 0 → MySQL: 0
✅ programContent        SQLite: 6 → MySQL: 6
✅ visitorLog            SQLite: 25 → MySQL: 25
✅ userLog               SQLite: 0 → MySQL: 0
✅ berita                SQLite: 0 → MySQL: 0
✅ galeri                SQLite: 0 → MySQL: 0
✅ contentClick          SQLite: 0 → MySQL: 0
✅ dokumenKegiatan       SQLite: 0 → MySQL: 0
==================================================
Total: 9 berhasil, 0 gagal

🎉 Migrasi berhasil! Semua data telah dipindahkan ke MySQL.
```

### Step 5: Restart Development Server

```bash
# Stop server (jika sedang berjalan)
# Tekan Ctrl+C atau kill process

# Start server kembali
bun run dev
```

### Step 6: Verifikasi Migrasi

#### A. Cek Database MySQL
```bash
# Login ke MySQL
mysql -u smkbimari_user -p smkbimari

# Tampilkan semua tabel
SHOW TABLES;

# Cek jumlah record setiap tabel
SELECT
  'user' as table_name, COUNT(*) as count FROM user
UNION ALL
SELECT 'setting', COUNT(*) FROM setting
UNION ALL
SELECT 'programContent', COUNT(*) FROM programContent
UNION ALL
SELECT 'visitorLog', COUNT(*) FROM visitorLog
UNION ALL
SELECT 'userLog', COUNT(*) FROM userLog
UNION ALL
SELECT 'berita', COUNT(*) FROM berita
UNION ALL
SELECT 'galeri', COUNT(*) FROM galeri
UNION ALL
SELECT 'contentClick', COUNT(*) FROM contentClick
UNION ALL
SELECT 'dokumenKegiatan', COUNT(*) FROM dokumenKegiatan;
```

#### B. Test Aplikasi

1. **Test Login Admin**
   - Buka `http://localhost:3000/admin`
   - Login dengan username: `admin`, password: `admin123`
   - Pastikan login berhasil

2. **Test Dashboard**
   - Buka Admin Dashboard
   - Cek semua tab (Dashboard, Berita, Galeri, Users, Dokumen Kegiatan)
   - Pastikan data ditampilkan dengan benar

3. **Test CRUD Operations**
   - Tambah berita baru
   - Upload galeri baru
   - Tambah dokumen kegiatan baru
   - Edit dan hapus data
   - Pastikan semua operasi berhasil

4. **Test Landing Page**
   - Buka halaman utama
   - Cek semua section (Hero, Tentang, Program, Fasilitas, PPDB, Berita, Galeri, Ramadhan)
   - Pastikan konten ditampilkan dengan benar

5. **Test Analytics**
   - Cek dashboard analytics
   - Pastikan visitor tracking berfungsi
   - Cek click tracking

## 🔒 Keamanan

### Prisma Menggunakan Prepared Statements

Prisma ORM secara otomatis menggunakan **prepared statements** dan **parameterized queries** untuk semua database operations, yang berarti:

✅ **SQL Injection Protection**:
- Semua query dibuat dengan parameter binding
- Input user tidak langsung di-concatenate ke query
- Prisma menangani escaping otomatis

✅ **Type Safety**:
- TypeScript memberikan compile-time checking
- Prisma validasi tipe data
- Runtime type checking

Contoh keamanan:

```typescript
// ❌ TIDAK AMAN (Raw Query - JANGAN DIPAKAI)
const username = req.body.username
const query = `SELECT * FROM user WHERE username = '${username}'`

// ✅ AMAN (Prisma - Otomatis Prepared Statement)
const user = await db.user.findUnique({
  where: { username: req.body.username }
})

// ✅ AMAN (Dengan Prisma Raw Query)
const result = await db.$queryRaw`
  SELECT * FROM user WHERE username = ${req.body.username}
`
```

### Validasi Input

Semua input harus divalidasi:

1. **Login Validation**
   - Username dan password wajib diisi
   - Username maksimal 255 karakter
   - Password minimal 6 karakter

2. **Form Validation**
   - Judul wajib diisi dan maksimal 255 karakter
   - File upload harus sesuai format dan ukuran
   - Email harus valid format (jika ada)

3. **File Upload Validation**
   - Gambar: JPG, PNG, WEBP (max 5MB)
   - PDF: Hanya format PDF (max 5MB)
   - Filename di-generate dengan UUID untuk keamanan

## 📊 Struktur Database MySQL

### Tabel User
```sql
CREATE TABLE user (
  id VARCHAR(25) PRIMARY KEY,
  username VARCHAR(255) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  role VARCHAR(50) DEFAULT 'admin',
  createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
  updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_username (username)
);
```

### Tabel Setting
```sql
CREATE TABLE setting (
  id VARCHAR(25) PRIMARY KEY,
  key VARCHAR(255) UNIQUE NOT NULL,
  value TEXT NOT NULL,
  createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
  updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_key (key)
);
```

### Tabel ProgramContent
```sql
CREATE TABLE programContent (
  id VARCHAR(25) PRIMARY KEY,
  programCode VARCHAR(50) UNIQUE NOT NULL,
  title VARCHAR(255) NOT NULL,
  description TEXT NOT NULL,
  vision TEXT NOT NULL,
  goals TEXT NOT NULL,
  competencies TEXT NOT NULL,
  subjects TEXT NOT NULL,
  jobs TEXT NOT NULL,
  majors TEXT NOT NULL,
  partners TEXT NOT NULL,
  facilities TEXT NOT NULL,
  achievements TEXT NOT NULL,
  certifications TEXT NOT NULL,
  gallery TEXT NOT NULL,
  testimonials TEXT NOT NULL,
  gallery_1 VARCHAR(500),
  gallery_2 VARCHAR(500),
  gallery_3 VARCHAR(500),
  gallery_4 VARCHAR(500),
  gallery_5 VARCHAR(500),
  gallery_6 VARCHAR(500),
  gallery_7 VARCHAR(500),
  gallery_8 VARCHAR(500),
  createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
  updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_programCode (programCode)
);
```

### Tabel Berita
```sql
CREATE TABLE berita (
  id VARCHAR(25) PRIMARY KEY,
  judul VARCHAR(255) NOT NULL,
  isi TEXT NOT NULL,
  gambar VARCHAR(500),
  createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
  updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_createdAt (createdAt)
);
```

### Tabel Galeri
```sql
CREATE TABLE galeri (
  id VARCHAR(25) PRIMARY KEY,
  judul VARCHAR(255) NOT NULL,
  gambar VARCHAR(500) NOT NULL,
  createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
  updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_createdAt (createdAt)
);
```

### Tabel DokumenKegiatan
```sql
CREATE TABLE dokumenKegiatan (
  id VARCHAR(25) PRIMARY KEY,
  judul VARCHAR(255) NOT NULL,
  jenis VARCHAR(50) NOT NULL,
  file VARCHAR(500) NOT NULL,
  createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
  updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_jenis (jenis),
  INDEX idx_createdAt (createdAt)
);
```

### Tabel VisitorLog
```sql
CREATE TABLE visitorLog (
  id VARCHAR(25) PRIMARY KEY,
  ip VARCHAR(45),
  userAgent TEXT,
  visitedAt DATETIME DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_visitedAt (visitedAt)
);
```

### Tabel ContentClick
```sql
CREATE TABLE contentClick (
  id VARCHAR(25) PRIMARY KEY,
  contentType VARCHAR(100) NOT NULL,
  contentId VARCHAR(255),
  contentName VARCHAR(255),
  ip VARCHAR(45),
  userAgent TEXT,
  clickedAt DATETIME DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_contentType (contentType),
  INDEX idx_clickedAt (clickedAt)
);
```

### Tabel UserLog
```sql
CREATE TABLE userLog (
  id VARCHAR(25) PRIMARY KEY,
  userId VARCHAR(255) NOT NULL,
  action VARCHAR(255) NOT NULL,
  details TEXT,
  createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_userId (userId),
  INDEX idx_createdAt (createdAt)
);
```

## 🔍 Troubleshooting

### Error 1: Connection Refused
```
Error: Can't reach database server at `localhost:3306`
```

**Solusi**:
- Pastikan MySQL service berjalan: `sudo systemctl status mysql`
- Cek port 3306: `netstat -tlnp | grep 3306`
- Pastikan firewall tidak memblokir

### Error 2: Access Denied
```
Error: Access denied for user 'smkbimari_user'@'localhost'
```

**Solusi**:
- Cek username dan password di DATABASE_URL
- Pastikan user sudah dibuat dan punya privileges
- Reset password user MySQL jika perlu

### Error 3: Database Not Found
```
Error: Unknown database 'smkbimari'
```

**Solusi**:
- Buat database terlebih dahulu: `CREATE DATABASE smkbimari`
- Cek DATABASE_URL di .env

### Error 4: Table Doesn't Exist
```
Error: Table 'smkbimari.user' doesn't exist
```

**Solusi**:
- Jalankan `bun run db:push` untuk membuat tabel
- Cek Prisma schema sudah benar untuk MySQL

### Error 5: Data Type Mismatch
```
Error: Data too long for column 'username'
```

**Solusi**:
- Periksa panjang field di schema Prisma
- Sesuaikan dengan @db.VarChar panjang yang tepat

### Error 6: Unique Constraint Violation
```
Error: Unique constraint failed on the fields: (username)
```

**Solusi**:
- Cek apakah data sudah ada di MySQL
- Script migrasi akan otomatis skip duplicate

## 📝 Checklist Migrasi

Sebelum migrasi:
- [ ] Backup database SQLite
- [ ] Install MySQL/MariaDB
- [ ] Buat database baru di MySQL
- [ ] Buat user MySQL dengan privileges
- [ ] Update .env dengan DATABASE_URL MySQL

Selama migrasi:
- [ ] Generate Prisma Client untuk MySQL
- [ ] Push schema ke MySQL
- [ ] Jalankan script migrasi data
- [ ] Verifikasi jumlah record setiap tabel
- [ ] Pastikan tidak ada error

Setelah migrasi:
- [ ] Restart development server
- [ ] Test login admin
- [ ] Test semua fitur admin panel
- [ ] Test landing page
- [ ] Test CRUD operations
- [ ] Test file upload
- [ ] Test analytics
- [ ] Backup MySQL database

## 🚀 Deployment ke Produksi

### 1. MySQL di Cloud Hosting

#### PlanetScale (Recommended)
1. Sign up di https://planetscale.com/
2. Buat database baru
3. Get connection string
4. Update DATABASE_URL di production environment

#### Neon (Serverless PostgreSQL - Alternative)
1. Sign up di https://neon.tech/
2. Buat database
3. Get connection string

#### Railway
1. Sign up di https://railway.app/
2. Add MySQL database
3. Get connection string

#### Traditional VPS
```bash
# Install MySQL di VPS
sudo apt install mysql-server

# Allow remote connections
sudo nano /etc/mysql/mysql.conf.d/mysqld.cnf
# Ubah: bind-address = 0.0.0.0

# Restart MySQL
sudo systemctl restart mysql

# Create user for remote access
mysql -u root -p
CREATE USER 'smkbimari_user'@'%' IDENTIFIED BY 'password';
GRANT ALL PRIVILEGES ON smkbimari.* TO 'smkbimari_user'@'%';
FLUSH PRIVILEGES;
```

### 2. Environment Variables di Produksi

Set environment variables di hosting:
```bash
DATABASE_URL="mysql://user:password@your-host:3306/smkbimari"
```

### 3. Run Database Migrations

```bash
# Di production server
bun run db:push
```

### 4. Build dan Deploy

```bash
# Build aplikasi
bun run build

# Start production server
bun run start
```

## 📚 Referensi

- [Prisma MySQL Documentation](https://www.prisma.io/docs/concepts/database-connectors/mysql)
- [MySQL Documentation](https://dev.mysql.com/doc/)
- [PlanetScale Documentation](https://docs.planetscale.com/)
- [Next.js Deployment](https://nextjs.org/docs/deployment)

## 💡 Tips & Best Practices

1. **Selalu Backup** sebelum melakukan perubahan database
2. **Gunakan Environment Variables** untuk credentials database
3. **Jangan hardcode credentials** di kode
4. **Test di staging environment** sebelum production
5. **Monitor database performance** dan query slow logs
6. **Gunakan connection pooling** untuk production
7. **Setup automated backups** untuk production database
8. **Keep Prisma Client updated** untuk bug fixes dan features

## 🆘 Bantuan

Jika mengalami masalah:
1. Cek section Troubleshooting di atas
2. Lihat dev.log untuk error messages
3. Cek Prisma documentation
4. Hubungi tim teknis

---

**Dokumen ini dibuat untuk memudahkan proses migrasi database dari SQLite ke MySQL/MariaDB untuk sistem SMK PGRI Wonoasri.**
