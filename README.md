# FreshCart — Simple Shopping Cart

Aplikasi **shopping cart product display** sederhana yang dibangun menggunakan **SvelteKit**, **Svelte 5 (Runes)**, **Tailwind CSS v4**, dan **shadcn-svelte**.

## Fitur Utama

1. **Product List Display**
   - Katalog produk responsif dengan kategori (`Audio`, `Workspace`, `Accessories`, `Smart Home`), informasi stok tersisa, harga, dan indikator kelipatan pemesanan (`Multiples of N`).
2. **Search Box & Category Filter**
   - Pencarian real-time berdasarkan nama, kategori, atau deskripsi produk menggunakan `InputGroup`, serta filter kategori menggunakan `ToggleGroup`.
3. **Shopping Cart & Total Quantity Counter**
   - State keranjang reaktif (`CartState` dengan `$state` dan `$derived`) yang menghitung total quantity dan subtotal secara otomatis.
   - Counter total quantity tampil langsung di tombol Cart pada header, ringkasan katalog, drawer keranjang (`Sheet`), dan ringkasan checkout.
4. **Update Quantity by Multiples**
   - Penambahan item dari kartu produk mengakumulasi quantity ke item yang sudah ada di keranjang.
   - Mendukung aturan kelipatan per produk (`step`), pilihan *step multiplier* (`×1`, `×2`, `×5`) di keranjang, serta input angka langsung yang otomatis divalidasi ke kelipatan dan batas stok yang tersedia.
5. **Toast Notifications (`svelte-sonner`)**
   - Notifikasi saat item ditambahkan ke keranjang (lengkap dengan aksi **View Cart**), saat kelipatan/stok disesuaikan, saat item dihapus, dan saat checkout selesai.
6. **Dialog Konfirmasi Hapus & Simulasi Checkout**
   - **Remove Item Dialog** (`AlertDialog`) untuk konfirmasi penghapusan item dari keranjang.
   - **Checkout Simulation Dialog** (`Dialog`) dengan ringkasan pesanan, validasi form pengiriman (`Field`), simulasi pemrosesan (`Spinner`), nomor referensi pesanan, dan pengosongan keranjang otomatis.

## Tech Stack

- **Framework:** SvelteKit + Svelte 5 (`$state`, `$derived`, `$props`)
- **Styling:** Tailwind CSS v4 + `@fontsource-variable/geist`
- **UI Components:** `shadcn-svelte` (`bits-ui`, `svelte-sonner`, `@lucide/svelte`)
- **Type Checking:** TypeScript + `svelte-check`

## Struktur Project

```text
src/
├── lib/
│   ├── cart.svelte.ts                # State keranjang reaktif & validasi kelipatan
│   ├── data/
│   │   └── products.ts               # Data produk, kategori, dan formatter mata uang
│   └── components/
│       ├── ProductCard.svelte        # Kartu produk & kontrol tambah kelipatan
│       ├── CartSheet.svelte          # Drawer keranjang belanja & step multiplier
│       ├── CheckoutDialog.svelte     # Dialog simulasi checkout & ringkasan order
│       ├── RemoveItemDialog.svelte   # AlertDialog konfirmasi hapus item
│       └── ui/                       # Komponen shadcn-svelte
└── routes/
    ├── +layout.svelte                # Root layout & Toaster notifikasi global
    ├── +page.svelte                  # Halaman utama katalog & keranjang
    └── layout.css                    # Konfigurasi Tailwind CSS & token tema
```

## Menjalankan Project

Pastikan `bun` sudah terpasang, lalu jalankan perintah berikut:

```bash
# Install dependencies
bun install

# Jalankan server development
bun run dev

# Validasi TypeScript dan Svelte
bun run check

# Build untuk production
bun run build

# Preview hasil build
bun run preview
```
