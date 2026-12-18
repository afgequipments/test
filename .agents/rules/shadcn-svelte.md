---
trigger: always_on
description: Wajib menggunakan komponen shadcn-svelte untuk membangun setiap halaman dan UI di proyek ini.
---

# Aturan UI & Halaman: Wajib Menggunakan `shadcn-svelte`

Setiap halaman, layout, form, atau komponen UI baru maupun yang diperbarui di proyek ini **wajib** dibangun menggunakan komponen dari `shadcn-svelte` sesuai konfigurasi di `components.json`.

## Prinsip Utama

1. **Gunakan komponen `shadcn-svelte` terlebih dahulu**
   - Selalu cek komponen yang sudah terpasang di `src/lib/components/ui/` sebelum membuat markup baru.
   - Jika komponen yang dibutuhkan belum terpasang (misalnya `dialog`, `table`, `select`, `tabs`, `badge`, `sonner`, dll.), pasang terlebih dahulu menggunakan package runner proyek:
     ```bash
     bunx --bun shadcn-svelte@latest add -y <nama-komponen>
     ```
   - Jangan membuat elemen HTML/Tailwind mentah untuk elemen UI standar (seperti tombol, input, kartu, alert, checkbox, modal, tabel, atau dropdown) jika tersedia di `shadcn-svelte`.

2. **Gunakan alias proyek dari `components.json`**
   - Impor komponen UI menggunakan `#lib/components/ui/<komponen>/index.js` dan utilitas dari `#lib/utils.js` (bukan `$lib/...`).
   - Impor ikon dari `@lucide/svelte/icons/<nama-ikon>` sesuai `iconLibrary: "lucide"`.

3. **Ikuti aturan komposisi dan styling `shadcn-svelte`**
   - Baca dan ikuti panduan di `.agents/skills/shadcn-svelte/SKILL.md` sebelum menulis atau mengubah halaman/komponen:
     - **Form:** Gunakan `Field.FieldGroup` + `Field.Field` + `Field.FieldLabel` + `Field.FieldError` (dengan `data-invalid={...}` pada `Field.Field` dan `aria-invalid={...}` pada kontrol).
     - **Input dengan tombol/ikon di dalam:** Gunakan `InputGroup.Root`, `InputGroup.Input`, `InputGroup.Addon`, dan `InputGroup.Button`.
     - **Card:** Gunakan komposisi lengkap `Card.Root`, `Card.Header`, `Card.Title`, `Card.Description`, `Card.Content`, dan `Card.Footer`.
     - **Loading pada Button:** Komposisikan `<Spinner data-icon="inline-start" />` di dalam `<Button disabled={...}>`.
     - **Status / Callout:** Gunakan `Alert.Root`, `Badge`, `Skeleton`, `Separator`, dan `Empty` sesuai kebutuhannya.
     - **Styling & Token:** Gunakan token warna semantik (`bg-background`, `text-foreground`, `bg-muted`, `text-muted-foreground`, `text-destructive`, dll.), `flex flex-col gap-*` (hindari `space-y-*` / `space-x-*`), `size-*` untuk ukuran sama, `cn()` untuk class kondisional, dan hindari override warna `dark:` manual.

4. **Validasi Svelte 5 & TypeScript**
   - Gunakan Svelte 5 runes (`$state`, `$derived`, `$props`) sesuai `.agents/skills/svelte-core-bestpractices/SKILL.md`.
   - Sebelum menyelesaikan perubahan pada file `.svelte`, jalankan:
     - `npx @sveltejs/mcp svelte-autofixer <path> --svelte-version 5.57.3`
     - `bun run check`
