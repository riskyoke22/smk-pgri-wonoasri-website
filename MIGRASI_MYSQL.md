# Panduan Migrasi ke MySQL/MariaDB - v2.3.3

## 📋 Perubahan Database v2.3.3

Project ini sekarang menggunakan **MySQL/MariaDB** sebagai database (sebelumnya SQLite).

### 📊 Model Database Baru:

1. **User** - Data user admin
2. **Setting** - Pengaturan website
3. **ProgramContent** - Konten program keahlian
4. **VisitorLog** - Log pengunjung
5. **UserLog** - Log aktivitas user
6. **Berita** - Data berita
7. **Galeri** - Data galeri
8. **ContentClick** - Tracking klik konten
9. **DokumenKegiatan** - Dokumen kegiatan (Juklak/Juknis Ramadhan) ⬅️ **NEW**

---

## 🚀 Cara Setup MySQL/MariaDB

### Opsi 1: Menggunakan XAMPP/WAMP (Local Development)

#### 1. Install XAMPP/WAMP

**XAMPP (Windows/Linux/Mac):**
1. Download dari: https://www.apachefriends.org/
2. Install XAMPP
3. Buka XAMPP Control Panel
4. Start **MySQL** service

**WAMP (Windows):**
1. Download dari: https://www.wampserver.com/
2. Install WAMP
3. Start MySQL service

#### 2. Buat Database Melalui phpMyAdmin

1. Buka browser: `http://localhost/phpmyadmin`
2. Login (default: root, tanpa password)
3. Klik **New**
4. Nama database: `smkbimari`
5. Collation: `utf8mb4_unicode_ci`
6. Klik **Create**

#### 3. Update File .env

Edit file `.env` di root project:

```env
# Untuk XAMPP/WAMP
DATABASE_URL="mysql://root:@localhost:3306/smkbimari"
```

Jika MySQL menggunakan password:
```env
DATABASE_URL="mysql://root:YOUR_PASSWORD@localhost:3306/smkbimari"
```

#### 4. Push Schema ke MySQL

```bash
cd /home/z/my-project

# Install Prisma Client (if not already installed)
npm install prisma @prisma/client

# Push schema to MySQL
bun run db:push
```

#### 5. Selesai!

Database MySQL sudah terkoneksi dan semua tabel sudah dibuat.

---

### Opsi 2: Menggunakan MySQL Server Langsung

#### 1. Install MySQL Server

**Ubuntu/Debian:**
```bash
sudo apt update
sudo apt install mysql-server
sudo mysql_secure_installation
```

**Fedora/CentOS:**
```bash
sudo dnf install mysql-server
sudo systemctl start mysqld
sudo systemctl enable mysqld
sudo mysql_secure_installation
```

**MacOS (Homebrew):**
```bash
brew install mysql
brew services start mysql
```

#### 2. Buat Database dan User

```bash
# Login ke MySQL
mysql -u root -p

# Di MySQL prompt:
CREATE DATABASE smkbimari CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER 'smkbimari_user'@'localhost' IDENTIFIED BY 'your_password';
GRANT ALL PRIVILEGES ON smkbimari.* TO 'smkbimari_user'@'localhost';
FLUSH PRIVILEGES;
EXIT;
```

#### 3. Update File .env

```env
DATABASE_URL="mysql://smkbimari_user:your_password@localhost:3306/smkbimari"
```

#### 4. Push Schema ke MySQL

```bash
cd /home/z/my-project
bun run db:push
```

---

### Opsi 3: Menggunakan Cloud MySQL (Untuk Production)

#### A. Neon (Free, Recommended)

1. Buka: https://console.neon.tech/
2. Sign up atau login
3. Klik **"New Project"**
4. Beri nama: `smkbimari-database`
5. Pilih region (terdekat dengan lokasi Anda)
6. Klik **"Create Project"**
7. Copy connection string (PostgreSQL format)
8. Tapi karena kita pakai MySQL, gunakan opsi B di bawah ini:

#### B. PlanetScale (Free, MySQL Cloud)

1. Buka: https://planetscale.com/
2. Sign up atau login
3. Klik **"New Database"**
4. Pilih MySQL
5. Beri nama: `smkbimari`
6. Klik **"Create database"**
7. Copy connection string

#### C. Railway (Free Tier Available)

1. Buka: https://railway.app/
2. Klik **"+ New Project"** → **"Database"**
3. Pilih **MySQL**
4. Beri nama: `smkbimari`
5. Klik **"Create"**
6. Copy connection string

#### Update .env dengan Cloud Connection String:

```env
DATABASE_URL="mysql://username:password@host:3306/smkbimari"
```

Lalu jalankan:
```bash
bun run db:push
```

---

## 🔄 Perintah Database yang Tersedia

### Push Schema ke Database

```bash
bun run db:push
```

Ini akan membuat/menyesuaikan tabel di database sesuai schema.

### Reset Database (HATI-HATI - Menghapus semua data!)

```bash
bun run db:push --force-reset
```

### Generate Prisma Client

```bash
bunx prisma generate
```

### Buka Prisma Studio (GUI untuk Database)

```bash
bunx prisma studio
```

Browser akan terbuka di: `http://localhost:5555`

---

## 📝 Struktur Tabel Database

### 1. User
```sql
- id (string, primary key)
- username (string, unique)
- password (string)
- role (string, default: 'admin')
- created_at (datetime)
- updated_at (datetime)
```

### 2. Setting
```sql
- id (string, primary key)
- key (string, unique)
- value (text)
- created_at (datetime)
- updated_at (datetime)
```

### 3. ProgramContent
```sql
- id (string, primary key)
- programCode (string, unique)
- title (string)
- description (text)
- vision (text)
- goals (text)
- competencies (text)
- subjects (text)
- jobs (text)
- majors (text)
- partners (text)
- facilities (text)
- achievements (text)
- certifications (text)
- gallery (text)
- testimonials (text)
- gallery_1 (string, nullable)
- gallery_2 (string, nullable)
- gallery_3 (string, nullable)
- gallery_4 (string, nullable)
- gallery_5 (string, nullable)
- gallery_6 (string, nullable)
- gallery_7 (string, nullable)
- gallery_8 (string, nullable)
- created_at (datetime)
- updated_at (datetime)
```

### 4. VisitorLog
```sql
- id (string, primary key)
- ip (text, nullable)
- userAgent (text, nullable)
- visitedAt (datetime)
```

### 5. UserLog
```sql
- id (string, primary key)
- userId (string)
- action (text)
- details (text, nullable)
- createdAt (datetime)
```

### 6. Berita
```sql
- id (string, primary key)
- judul (string)
- isi (text)
- gambar (string, nullable)
- createdAt (datetime)
- updatedAt (datetime)
```

### 7. Galeri
```sql
- id (string, primary key)
- judul (string)
- gambar (string)
- createdAt (datetime)
- updatedAt (datetime)
```

### 8. ContentClick
```sql
- id (string, primary key)
- contentType (string)
- contentId (string, nullable)
- contentName (text, nullable)
- ip (string, nullable)
- userAgent (text, nullable)
- clickedAt (datetime)
```

### 9. DokumenKegiatan (NEW - v2.3.3)
```sql
- id (string, primary key)
- judul (string)
- jenis (string) - 'juklak' atau 'juknis'
- file (string) - path ke file PDF
- createdAt (datetime)
- updatedAt (datetime)
```

---

## 🔒 Keamanan Database (Prepared Statements)

Project ini menggunakan **Prisma ORM** yang secara otomatis menggunakan **prepared statements** untuk semua query database. Ini memberikan keamanan terhadap:

1. **SQL Injection** - Prisma menggunakan parameterized queries
2. **XSS (Cross-Site Scripting)** - Escape otomatis
3. **Data Sanitization** - Type-safe dengan TypeScript

### Contoh Penggunaan:

```typescript
// Prisma secara otomatis menggunakan prepared statements
await db.user.create({
  data: {
    username: 'admin',
    password: hashedPassword,
    role: 'admin'
  }
})

// Query ini aman dari SQL injection
await db.user.findMany({
  where: {
    username: userInput // Otomatis di-escape
  }
})
```

---

## 📂 Struktur File Upload

### Dokumen Kegiatan
- Lokasi: `/public/uploads/dokumen/`
- Format: PDF saja
- Ukuran maksimal: 5MB
- Dikelola melalui: Admin Dashboard → Dokumen Kegiatan

### Galeri Program
- Lokasi: `/public/uploads/programs/`
- Format: JPG, JPEG, PNG, WEBP
- Ukuran maksimal: 5MB
- Dikelola melalui: Admin Settings → Program Content

---

## 🧪 Testing Koneksi Database

### Test Connection

Buat file test: `test-db.js`

```javascript
import { db } from './src/lib/db'

async function testConnection() {
  try {
    await db.$connect()
    console.log('✅ Database connected successfully!')
    const userCount = await db.user.count()
    console.log(`📊 Total users: ${userCount}`)
  } catch (error) {
    console.error('❌ Database connection failed:', error)
  } finally {
    await db.$disconnect()
  }
}

testConnection()
```

Jalankan:
```bash
bun test-db.js
```

---

## 🐛 Troubleshooting

### Error: "Can't reach database server"

**Solusi:**
1. Pastikan MySQL service berjalan (XAMPP Control Panel atau systemctl)
2. Cek koneksi di file `.env`
3. Pastikan database sudah dibuat

### Error: "Access denied for user"

**Solusi:**
1. Pastikan username dan password di `.env` benar
2. Pastikan user sudah diberi privilege pada database

### Error: "Unknown database 'smkbimari'"

**Solusi:**
1. Buat database dulu di phpMyAdmin atau MySQL CLI
2. Jalankan `bun run db:push` untuk membuat tabel

### Error: "Table doesn't exist"

**Solusi:**
```bash
bun run db:push
```

---

## 📦 Backup & Restore Database

### Backup (MySQL)

```bash
# Backup semua database
mysqldump -u root -p smkbimari > backup_$(date +%Y%m%d).sql

# Backup struktur saja (tanpa data)
mysqldump -u root -p --no-data smkbimari > schema_$(date +%Y%m%d).sql

# Backup data saja (tanpa struktur)
mysqldump -u root -p --no-create-info smkbimari > data_$(date +%Y%m%d).sql
```

### Restore (MySQL)

```bash
mysql -u root -p smkbimari < backup_20250220.sql
```

---

## 🚀 Setelah Setup Selesai

Jalankan development server:

```bash
bun run dev
```

Akses aplikasi di: `http://localhost:3000`

---

## 💡 Tips Penting

1. **Jangan commit .env file ke GitHub** - sudah ada di .gitignore
2. **Buat file .env.example** sebagai template untuk tim
3. **Gunakan Prisma Studio** untuk melihat dan edit data secara visual
4. **Selalu backup database sebelum melakukan perubahan besar**
5. **Gunakan environment yang berbeda** untuk development, staging, dan production

---

## 📚 Referensi

- Prisma Documentation: https://www.prisma.io/docs
- MySQL Documentation: https://dev.mysql.com/doc/
- XAMPP: https://www.apachefriends.org/
- WAMP: https://www.wampserver.com/

---

**Selamat menggunakan MySQL/MariaDB!** 🎉
