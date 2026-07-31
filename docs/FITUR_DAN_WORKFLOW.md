# Dokumentasi Fitur & Workflow Aplikasi Panenku

## 🎯 Gambaran Umum Aplikasi

**Panenku** adalah marketplace pertanian Indonesia yang menghubungkan petani dengan pembeli secara langsung, transparan, dan adil. Aplikasi ini bertujuan menjadi platform No.1 di Indonesia untuk jual beli hasil pertanian.

### Target Pengguna
| Persona | Deskripsi | Kebutuhan |
|---------|-----------|-----------|
| **Pembeli (Buyer)** | Ibu rumah tangga, pekerja, pengusaha kuliner | Beli sayur/buah segar langsung dari petani tanpa tengkulak |
| **Petani (Farmer)** | Petani kecil-menengah di Jawa | Jual hasil panen langsung, dapatkan review dan reputasi |
| **Admin** | Pengelola platform | Verifikasi petani, atur biaya, pantau transaksi |

---

## 📋 DAFTAR FITUR & DETAIL

### 1. 🔐 Autentikasi & Pengguna

#### 1.1 Register/Login dengan PIN 6 Digit
- **Input**: Nomor HP + PIN 6 digit
- **Role**: Buyer, Farmer, Admin
- **Session**: Disimpan di localStorage
- **Verifikasi**: Petani memiliki status `pending` → `approved` → `rejected`

#### 1.2 Role-Based Access
| Role | Hak Akses |
|------|-----------|
| Buyer | Browse produk, beli, chat dengan petani, tulis review |
| Farmer | Kelola produk, terima pesanan, kirim paket, lihat statistik |
| Admin | Verifikasi petani, atur biaya, lihat semua transaksi, kelola keamanan |

---

### 2. 🛍️ Marketplace

#### 2.1 Browse Produk
- **Filter kategori**: sayur, buah, cabai, beras, bawang, organik, kentang, stroberi, dll
- **Detail produk**: Foto, deskripsi, sertifikat, tanggal panen, masa simpan
- **Stok real-time**: Update otomatis saat ada pembelian

#### 2.2 Produk Unggulan
- Gambar utama + galeri foto
- Info petani (nama, lokasi, sertifikasi)
- Rating rata-rata 1-5 bintang
- Jumlah terjual (sold count)
- Pre-order option untuk hasil yang belum panen

---

### 3. 🛒 Keranjang & Checkout (Multi-vendor)

#### 3.1 Keranjang Belanja
```
Flow:
1. Pembeli menambah produk ke keranjang (src/lib/store.ts::addToCart)
2. Keranjang menyimpan productId + qty + optional priceOverride
3. Dukungan multi-vendor: beli dari banyak petani sekaligus
```

#### 3.2 Checkout Process
**Langkah-langkah di halaman /checkout:**
1. Pilih kota pembeli (untuk menghitung ongkir)
2. Isi alamat pengiriman
3. Pilih metode pengiriman:
   - **Diantar Petani** (Fee Rp2.500/5kg - rugi petani)
   - **Pihak Ketiga** (Fee Rp1.500/5kg - rugi admin)
4. Pilih metode pembayaran:
   - QRIS (scan QR code)
   - Transfer Bank
   - COD (Bayar di tempat)
5. Review total: subtotal + ongkir + biaya admin
6. Voice Over untuk pembeli lansia (baca total & alamat)
7. Konfirmasi pembayaran

---

### 4. 💰 Pembayaran

#### 4.1 Metode Pembayaran
| Metode | Keterangan |
|--------|------------|
| QRIS | Integrasi Xendit, scan QR dengan e-wallet apapun |
| Transfer Bank | Nomor rekening Panenku |
| COD | Bayar saat barang diterima |

#### 4.2 Invoice & QR Tracking
- Setiap order otomatis dapat nomor tracking `PNK-XXXXXX`
- QR code untuk verifikasi penerimaan
- Status pembayaran: pending / paid / failed / expired

---

### 5. 🚚 Pengiriman

#### 5.1 Metode Pengiriman
**Diantar Petani:**
- Petani yang mengirim barang sendiri
- Fee Rp2.500/5kg (ditanggung petani)
- Wajib foto barang saat dikirim

**Pihak Ketiga:**
- Kurir Gojek/Lalamove/BiteShip
- Fee Rp1.500/5kg (ditanggung admin)
- Tracking otomatis via API ekspedisi

#### 5.2 Status Pengiriman
- `pending_pickup` - Menunggu petani mengirim
- `picked_up` - Kurir sudah mengambil paket
- `in_transit` - Dalam perjalanan
- `delivered` - Sudah diterima pembeli
- `failed` - Gagal dikirim

#### 5.3 Konfirmasi Penerimaan
```
Flow:
1. Pada status 'delivered', sistem otomatis update orders.status = 'selesai'
2. pending_balance petani berkurang, balance petani bertambah
3. Notifikasi ke petani: pesanan selesai
```

---

### 6. 💬 Chat & Negosiasi Harga (Real-time)

#### 6.1 Fitur Chat
- WebSocket real-time (ws://)
- Jenis pesan: text, image, offer (tawar harga)
- Room chat per pembeli-petani-produk

#### 6.2 Sistem Tawar Harga (Offer System)
```
Flow:
1. Pembeli buka chat dengan petani
2. Ketik jumlah & harga tawaran
3. Petani menerima / menolak / menambah ke keranjang
4. Jika diterima, otomatis masuk keranjang dengan harga teroverride
```

#### 6.3 Fitur Tambahan di Chat
- Upload foto di chat
- Tombol telepon langsung
- Notifikasi unread count

---

### 7. 🏷️ Diskon

#### 7.1 Diskon Petani
- Petani bisa atur diskon per produk sendiri
- Rugi ditanggung petani (dari harga jual)
- Bisa setting persentase (%) atau potongan langsung (Rp)

#### 7.2 Diskon Admin
- Admin bisa buat diskon global
- Rugi ditanggung admin (dari biaya admin)
- Manajemen via /admin-panenku/diskon

---

### 8. 💸 Biaya Admin

#### 8.1 Skema Biaya (3 Mode)
| Mode | Keterangan |
|------|------------|
| **Hybrid (default)** | Rp1.500 base + Rp250/kg, min Rp1.500, max Rp10.000 |
| **Percentage** | 5% dari subtotal |
| **Flat per 5kg** | Rp2.500 per 5kg, pro-rata |

---

### 9. ⭐ Review & Rating

#### 9.1 Fitur Review
- Rating 1-5 bintang per produk
- Komentar review
- Lihat review per petani + per produk
- Average rating otomatis dihitung

#### 9.2 Lokasi Review
- /pesanan/$id - setelah pesanan selesai
- Semua review bisa dilihat di halaman produk

---

### 10. 🎮 Gamification (Petani)

#### 10.1 Level System (10 Level)
| Level | Poin Diperlukan | Judul |
|-------|-----------------|-------|
| 1 | 0 | Petani Pemula |
| 2 | 1.000 | Petani Aktif |
| 3 | 3.000 | Petani Berbakat |
| 4 | 6.000 | Petani Andal |
| 5 | 10.000 | Petani Ahli |
| 6 | 15.000 | Petani Master |
| 7 | 25.000 | Petani Legenda |
| 8 | 40.000 | Petani Sejati |
| 9 | 60.000 | Petani Agung |
| 10 | 100.000 | Petani Panenku |

#### 10.2 Badge System (9 Badge)
| Badge | Poin | Deskripsi |
|-------|------|-----------|
| 🌱 Pertama Terjual | 100 | Berhasil menjual produk pertama |
| 🏃 Pelari Cepat | 500 | Berhasil 10 penjualan |
| 🌾 Petani Handal | 2.000 | Berhasil 50 penjualan |
| 🎉 Panen Raya | 5.000 | Berhasil 100 penjualan |
| 🏆 Produk Unggulan | 1.000 | Salah satu produk masuk 10 terlaris |
| ⚡ Super Cepat | 300 | Rata-rata pengiriman < 1 jam |
| ⭐ Terpercaya | 1.500 | Rating rata-rata ≥ 4.5 |
| ⏳ Veteran | 2.000 | Aktif lebih dari 6 bulan |
| 📦 Kolektor | 1.000 | Punya 5+ kategori produk berbeda |

---

### 11. 🎓 Edukasi Pertanian

#### 11.1 Topik Edukasi (8 Topik)
1. 🌶️ Panduan Menanam Cabai
2. 🥕 Panduan Menanam Wortel
3. 🍓 Budidaya Stroberi Dataran Tinggi
4. 🥒 Budidaya Suraung (Pare)
5. 🍅 Budidaya Tomat Premium
6. 🧅 Budidasi Bawang Merah
7. 🥔 Budidaya Kentang Dataran Tinggi
8. 🥬 Sayur Daun Cepat Panen

#### 11.2 Isi Edukasi
- Tahapan menanam dari semai hingga panen
- Tips & trik khusus
- Highlight poin penting
- Video tutorial (link YouTube)
- Estimasi waktu baca

---

### 12. 🎁 Promo Code

#### 12.1 Fitur
- Diskon Rp atau %
- Bisa setting minimal pembelian
- Expiry date
- Usage limit

---

### 13. 📊 Analytics Dashboard

#### 13.1 Grafik untuk Petani
- Penjualan harian/bulanan
- Produk terlaris
- Pendapatan bersih
- Statistik pengiriman

---

### 14. 📱 PWA (Progressive Web App)

#### 14.1 Fitur
- Bisa diinstal di HP
- Bekerja offline (service worker)
- Notifikasi push
- Icon app di home screen

---

### 15. 🔔 Notifikasi

#### 15.1 Push Notification (FCM)
- Notifikasi pesanan baru
- Notifikasi chat masuk
- Notifikasi status pengiriman

#### 15.2 SMS Gateway (Twilio)
- Backup notifikasi via SMS
- Konfirmasi penting

---

### 16. 📸 Barcode Scanner

#### 16.1 Jenis Barcode
- QR Code (untuk tracking paket)
- 1D Barcode (kode produk)

---

### 17. 🗺️ Map Integration

#### 17.1 Fitur
- 20+ kota Indonesia terdaftar
- Hitung jarak antara pembeli-petani
- Estimasi ongkir otomatis

---

## 🔄 WORKFLOW LENGKAP

### Workflow 1: Registrasi & Verifikasi Petani

```mermaid
graph TD
    A[Pembeli/Petani/daftar] --> B[Isi: No HP + PIN + Nama]
    B --> C{Role yang dipilih}
    C -->|Buyer| D[Langsung aktif]
    C -->|Farmer| E[Status: Pending]
    E --> F[Admin cek data petani]
    F --> G[Approve/Reject]
    G -->|Approve| H[Produk bisa dijual]
    G -->|Reject| I[Tidak bisa jual produk]
```

---

### Workflow 2: Belanja & Checkout

```mermaid
graph TD
    A[Browse Produk] --> B[Tambah ke Keranjang]
    B --> C[Lihat Keranjang]
    C --> D[Checkout]
    D --> E[Pilih Kota & Alamat]
    E --> F[Pilih Pengiriman]
    F --> G[Pilih Pembayaran]
    G --> H{Metode Bayar}
    H -->|QRIS| I[Scan QR Code]
    H -->|Transfer| J[Transfer Manual]
    H -->|COD| K[Bayar di Tempat]
    I --> L[Buat Order]
    J --> L
    K --> L
    L --> M[Status: Menunggu Bayar/Dibayar]
```

---

### Workflow 3: Proses Pesanan oleh Petani

```mermaid
graph TD
    A[Petani lihat Pesanan Baru] --> B[Status: Dibayar]
    B --> C[Petani Siapkan Barang]
    C --> D[Update status: Disiapkan]
    D --> E[Wajib foto barang saat dikirim]
    E --> F[Update status: Dikirim]
    F --> G[Pembeli terima barang]
    G --> H[Update status: Selesai]
    H --> I[Saldo otomatis masuk ke petani]
```

---

### Workflow 4: Chat & Negosiasi Harga

```mermaid
graph TD
    A[Pembeli buka chat] --> B[Ketik pesan harga tawaran]
    B --> C[Petani terima notifikasi]
    C --> D{Petani respon}
    D -->|Terima| E[Harga auto masuk keranjang]
    D -->|Tolak| F[Beri alasan penolakan]
    D -->|Tawar lagi| G[Kirim counter offer]
    E --> H[Checkout dengan harga tawar]
```

---

### Workflow 5: Penarikan Saldo Petani

```mermaid
graph TD
    A[Petani cek Saldo] --> B[Klik 'Tarik Dana']
    B --> C[Isi rekening bank]
    C --> D[Tambahkan keterangan]
    D --> E[Admin verifikasi]
    E --> F{Disetujui?}
    F -->|Ya| G[Transfer ke rekening]
    F -->|Tidak| H[Tolak + beri alasan]
```

---

### Workflow 6: Diskon & Promo

```mermaid
graph TD
    A[Admin/Petani buat diskon] --> B[Set produk + persentase/harga]
    B --> C[Diskon muncul di produk]
    C --> D[Pembeli lihat harga promo]
    D --> E[Checkout dengan harga promo]
    A --> F[Buat promo code]
    F --> G[Pembeli masukkan kode promo]
    G --> H[Harga otomatis terpotong]
```

---

## 🗂️ Struktur Halaman (Routes)

### Halaman Umum (Semua Role)
| Route | Halaman |
|-------|---------|
| `/` | Beranda |
| `/masuk` | Login |
| `/daftar` | Register |
| `/cari` | Cari produk |
| `/bantuan` | Bantuan |
| `/syarat` | Syarat & Ketentuan |
| `/privasi` | Kebijakan Privasi |

### Halaman Pembeli
| Route | Halaman |
|-------|---------|
| `/keranjang` | Keranjang belanja |
| `/checkout` | Checkout |
| `/pesanan` | Pesanan saya |
| `/pesanan/$id` | Detail pesanan |
| `/toko/$farmerId` | Toko petani |
| `/chat/$roomId` | Chat room |
| `/bandingkan` | Bandingkan produk |

### Halaman Petani
| Route | Halaman |
|-------|---------|
| `/petani` | Dashboard petani |
| `/petani/produk` | Kelola produk |
| `/petani/produk/$id` | Edit produk |
| `/petani/tambah-produk` | Tambah produk |
| `/petani/diskon` | Atur diskon |
| `/petani/edukasi` | Edukasi pertanian |
| `/petani/beli` | Beli dari toko lain |
| `/petani/tarik-dana` | Tarik saldo |
| `/petani/sertifikat` | Sertifikat |

### Halaman Admin
| Route | Halaman |
|-------|---------|
| `/admin-panenku` | Dashboard admin |
| `/admin-panenku/verifikasi` | Verifikasi petani |
| `/admin-panenku/diskon` | Diskon admin |
| `/admin-panenku/biaya` | Pengaturan biaya admin |
| `/admin-panenku/log` | Log aktivitas |
| `/admin-panenku/statistik` | Statistik platform |
| `/admin-panenku/withdrawals` | Penarikan saldo |
| `/admin-panenku/security` | Pengaturan keamanan |
| `/admin-panenku/returns` | Pengembalian |

---

## 🛠️ Tech Stack

| Layer | Teknologi |
|-------|-----------|
| Frontend | React 19 + TanStack Router + Vite 7 |
| Backend | Node.js + Express (port 4000) |
| Database | PostgreSQL 18 + pg |
| Local State | localStorage |
| Payment Gateway | Xendit (QRIS + Transfer) |
| Shipment | BiteShip (opsional) |
| Notification | FCM + Twilio |
| Chat | WebSocket (ws://) |
| Map | Google Maps / OpenStreetMap |
| PWA | manifest.json + sw.js |

---

## 📊 Metrik Kesuksesan (MVP)

| Metrik | Target |
|--------|--------|
| Jumlah petani terverifikasi | 50+ dalam 3 bulan |
| Produk aktif | 500+ |
| Transaksi per hari | 20+ |
| Response time server | <500ms |
| Error rate (client) | <1% |

---

*Dokumen ini dihasilkan dari analisis kode sumber aplikasi Panenku - Juni 2026*