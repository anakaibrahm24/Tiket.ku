# Admin Dashboard Design Guide (v1.1)

**Based on:** PRD F-13 — Admin Dashboard  
**Design system:** Tailwind CSS 4 + shadcn/ui (Radix-based)  
**Pattern:** Consistent with main app UI (events listing, navbar, buttons, inputs)

---

## 1. Layout Overview

### 1.1 Admin Layout Structure

```
┌─────────────────────────────────────────────────────────────┐
│                    Admin Navbar (sticky top)                │
├─────────────────────────────────────────────────────────────┤
│  ┌─────────────────────┐  ┌─────────────────────────────┐  │
│  │   Sidebar Navigation│  │   Main Content Area         │  │
│  │  (events | cats)    │  │                           │  │
│  └─────────────────────┘  └─────────────────────────────┘  │
│                                                             │
│  ┌─────────────────────┐  ┌─────────────────────────────┐  │
│  │   Page Header       │  │   CRUD Content Area         │  │
│  │  (title + actions)  │  │   (table + modals)          │  │
│  └─────────────────────┘  └─────────────────────────────┘  │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

- **Sidebar:** Vertical nav links for "Events" and "Ticket Categories"
- **Main Content:** Two-column layout on lg+
  - Left: Page header + table/list
  - Right: Forms/modals for create/edit
- **Sticky header** on admin pages for quick navigation

---

## 2. Color Tokens (extend existing DESIGN.md)

Use existing brand tokens from `DESIGN.md`. Add these admin-specific extensions:

| Token | Value | Usage |
|-------|-------|-------|
| `admin-brand` | `#DC2626` (red-600) | Primary action, delete buttons |
| `admin-brand-tint` | `#FEF2F2` | Modals/overlays background |
| `admin-surface` | `#F3F4F6` (gray-100) | Card backgrounds |
| `admin-on-surface` | `#111827` (gray-900) | Text on cards |
| `admin-outline` | `#E5E7EB` (gray-200) | Table row borders, input borders |

---

## 3. Component Specifications

### 3.1 Admin Navbar (sticky top)

Same as main navbar but with admin-specific items:

- **Left:** "Beranda" → `/admin` (dashboard overview)
- **Center:** Active page highlight
- **Right:** User profile with "Keluar" (same as main app)

### 3.2 Sidebar Navigation

```tsx
<nav className="space-y-2 p-2">
  <button
    type="button"
    className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors hover:bg-light-surface-container-low cursor-pointer ${
      active === "events" ? "bg-brand-tint text-brand-deep" : "text-light-on-surface-variant hover:text-light-on-surface"
    }"
    onClick={() => navigate("/admin/events")}
  >
    <span className="material-symbols-outlined text-lg">event</span>
    <span>Acara</span>
  </button>
  <button
    type="button"
    className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors hover:bg-light-surface-container-low cursor-pointer ${
      active === "categories" ? "bg-brand-tint text-brand-deep" : "text-light-on-surface-variant hover:text-light-on-surface"
    }"
    onClick={() => navigate("/admin/categories")}
  >
    <span className="material-symbols-outlined text-lg">ticket</span>
    <span>Kategori Tribun</span>
  </button>
</nav>
```

- Active item: bg-brand-tint with text-brand-deep
- Hover: text-light-on-surface-variant
- Icons: material-symbols-outlined consistent size

### 3.3 Page Header

```tsx
<div className="flex flex-col gap-2">
  <h1 className="font-display text-display-lg-mobile text-balance text-light-inverse-on-surface lg:text-display-lg">
    Manage Events
  </h1>
  <p className="font-body text-body-md text-light-on-surface-variant">
    Tambah, edit, atau hapus acara di Stadion GBK.
  </p>
</div>
```

- **Actions:** Right-aligned buttons inside header
  - "Create Event" button (primary, opens modal)
  - Example: `Button type="button" label="Create Event" variant="primary"`

### 3.4 Events Table

| Column | Header | Cell Content | Style |
|--------|--------|--------------|-------|
| Name | — | Event title | `font-label text-label-md text-light-on-surface` |
| Type | — | "Sepak Bola" / "Konser" | badge tag |
| Date | — | `DD Month YYYY` | `font-body text-body-md text-light-on-surface-variant` |
| Venue | — | "Stadion Gelora Bung Karno" | same as Date |
| Actions | — | Edit button (primary) / Delete (danger) | 2-button row |

**Table styling:**
```tsx
<div className="overflow-x-auto rounded-lg bg-light-surface-container-lowest shadow-sm">
  <table className="w-full text-sm text-light-on-surface-variant">
    <thead>
      <tr className="border-b border-light-outline-variant">
        <th className="p-3 font-label text-label-md text-light-on-surface">Nama</th>
        <th className="p-3 font-label text-label-md text-light-on-surface">Tipe</th>
        <th className="p-3 font-label text-label-md text-light-on-surface">Tanggal</th>
        <th className="p-3 font-label text-label-md text-light-on-surface">Venue</th>
        <th className="p-3 font-label text-label-md text-light-on-surface">Aksi</th>
      </tr>
    </thead>
    <tbody>
      {events.map((event) => (
        <tr key={event.id} className="border-b border-light-outline-variant hover:bg-light-surface-container">
          <td className="p-3">{event.title}</td>
          <td className="p-3">
            <span className="px-2 py-0.5 rounded text-xs font-label ${
              event.type === "football" ? "bg-brand-tint text-brand-deep" : "bg-light-surface-container text-light-on-surface-variant"
            }">{categoryLabel(event.type)}</span>
          </td>
          <td className="p-3">{formatDate(event.eventDate)}</td>
          <td className="p-3">{event.venue}</td>
          <td className="p-3 gap-1 flex">
            <Button
              type="button"
              label="Edit"
              variant="secondary"
              size="sm"
              onClick={() => openEditModal(event)}
            />
            <Button
              type="button"
              label="Hapus"
              variant="danger"
              size="sm"
              onClick={() => deleteEvent(event.id)}
            />
          </td>
        </tr>
      ))}
    </tbody>
  </table>
</div>
```

- **Hover row:** `bg-light-surface-container`
- **Table bg:** `bg-light-surface-container-lowest`
- **Borders:** `border-light-outline-variant`
- **Text color:** `text-light-on-surface-variant` for non-primary info

### 3.5 Create/Edit Modal (shadcn Dialog)

Follow existing modal patterns from `CheckoutPage` or `EventDetailPage`:

```tsx
<Dialog>
  <DialogTrigger asChild open={open} onOpenChange={setOpen}>
    <Button variant="outline" size="sm">Create Event</Button>
  </DialogTrigger>
  <DialogContent className="max-w-lg">
    <DialogHeader>
      <DialogTitle>Tambah Acara Baru</DialogTitle>
      <DialogDescription>
        Isi form di bawah ini untuk menambah acara baru di Tiket.ku
      </DialogDescription>
    </DialogHeader>
    <DialogBody className="space-y-4">
      {/* Zod form with error messages */}
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <InputField
          labelName="Nama Acara"
          placeholder="Misal: Indonesia vs Bahrain"
          {...register("title", { required: true })}
          error={errors.title?.message}
        />
        <InputField
          labelName="Subtitle/Artis"
          placeholder="Misal: Liga 1 2024"
          {...register("subtitle")}
        />
        <div className="grid grid-cols-2 gap-4">
          <InputField
            labelName="Tanggal"
            type="date"
            {...register("eventDate", { required: true })}
            error={errors.eventDate?.message}
          />
          <InputField
            labelName="Waktu"
            placeholder="20:00"
            {...register("eventTime", { required: true, pattern: /^([01]\d|2[0-3]):([0-5]\d)$/)}}
            error={errors.eventTime?.message}
          />
        </div>
        <InputField
          labelName="Venue"
          defaultValue="Stadion Gelora Bung Karno"
          disabled
        />
        <InputField
          labelName="Deskripsi"
          asChild
          placeholder="Deskripsi acara..."
          {...register("description")}
        />
        <InputField
          labelName="Gambar URL"
          placeholder="https://..."
          {...register("imageUrl")}
        />
        <select
          {...register("type", { required: true })}
          className="border rounded-lg px-3 py-2 text-sm focus:border-brand-blue focus:ring-1 focus:ring-brand-blue"
        >
          <option value="football">Sepak Bola</option>
          <option value="concert">Konser</option>
        </select>
      </form>
    </DialogBody>
    <DialogFooter>
      <Button type="button" onClick={cancel} variant="outline" size="sm">
        Batal
      </Button>
      <Button type="submit" form="event-form">
        Simpan Acara
      </Button>
    </DialogFooter>
  </DialogContent>
</Dialog>
```

- **Dialog bg:** `bg-light-surface-container` with `rounded-lg`
- **Header:** `font-title text-title-md text-light-on-surface` + description
- **Body:** `space-y-4` with InputField components
- **Footer:** Cancel (outline) + Save (primary)
- **Validation:** Zod schema with Indonesian error messages

### 3.6 Category Management Table

Same pattern as events table but with additional event selector:

| Column | Header | Cell |
|--------|--------|------|
| Name | — | Kategori name |
| Price | — | `Rp 50.000` format |
| Quota | — | `1000 total / 800 tersisa` |
| Event | — | Dropdown of available events |
| Actions | — | Edit / Delete |

**Quota display:**
```tsx
<span className="font-mono text-mono-sm tabular-nums text-light-on-surface">
  {cat.remaining} / {cat.quota}
</span>
```

### 3.7 Forms & Validation

All forms use **Zod** with `zodResolver`. Schema examples:

```ts
const eventSchema = z.object({
  title: z.string().min(1, "Nama acara wajib diisi"),
  subtitle: z.string().optional(),
  eventDate: z.string().refine((val) => !isNaN(new Date(val)), "Tanggal tidak valid"),
  eventTime: z.string().regex(/^([01]\d|2[0-3]):([0-5]\d)$/, "Format waktu HH:MM"),
  venue: z.string().default("Stadion Gelora Bung Karno"),
  description: z.string().optional(),
  imageUrl: z.string().url("URL gambar tidak valid").optional().or(z.null),
  type: z.enum(["football", "concert"]),
});
```

- **Error messages:** Bahasa Indonesia (per PRD)
- **Input styles:** `border-light-outline-variant bg-light-surface-container-lowest`
- **Focus state:** `focus:border-brand-blue focus:ring-1 focus:ring-brand-blue`
- **Disabled state:** `cursor-not-allowed opacity-50`

### 3.8 Toast Notifications

Success/error after CRUD operations:

```tsx
import { useToast } from "@/components/ui/use-toast"; // if using shadcn toast

// Success
useToast({
  title: "Sukses",
  description: "Acara berhasil disimpan",
  variant: "default",
});

// Error
useToast({
  title: "Error",
  description: errorMessage,
  variant: "destructive",
});
```

- **Position:** Top-right or bottom-center
- **Duration:** 4000ms auto-dismiss
- **Variant:** `default` for success, `destructive` for errors

### 3.9 Route Protection

Admin route guard component:

```tsx
<ProtectedAdminRoute>
  <EventsPage />
</ProtectedAdminRoute>
```

Logic:
- Check `session.user.user_metadata.role === "admin"` OR check for specific admin user ID
- If not admin: redirect to `/events` (with toast "Akses ditolak")
- If loading: show spinner

### 3.10 Mobile Responsiveness

- **Sidebar:** Collapses to bottom drawer on mobile
  - Hamburger menu → opens full-width drawer from bottom
  - Links stacked vertically
- **Table:** Horizontal scroll on mobile (`overflow-x-auto`)
- **Modals:** Full-width on mobile, max-w-sm
- **Buttons:** Full-width `w-full` on mobile

---

## 4. Page-Specific Designs

### 4.1 `/admin/events` — Events Management

```
+------------------------------------------+
| Admin Navbar (sticky)                    |
|← Beranda   |   Events (active)   |User↗|
+----------------------------------------+
|                                         |
|   +-------------------------------+      |
|   |  Page Header: Manage Events   |      |
|   |  + Create Event (button)      |      |
|   +-------------------------------+      |
|                                         |
|   +------------------------+            |
|   |   Events Table (scroll)    |            |
|   |  Nama  | Tipe | Tanggal   |            |
|   |  ------+------+---------   |            |
|   |  ABC    | Bola | 15 Feb 2025|            |
|   |  XYZ    | Konser| 20 Mar 2025|            |
|   +------------------------+            |
|                                         |
|   [Bottom: pagination if needed]        |
+----------------------------------------+
```

### 4.2 `/admin/categories` — Ticket Categories

```
+------------------------------------------+
| Admin Navbar (sticky)                    |
|← Beranda   |   Categories (active)  |User↗|
+----------------------------------------+
|                                         |
|   +-------------------------------+      |
|   |  Page Header: Manage Categories|     |
|   |  + Create Category (button)   |     |
|   +-------------------------------+      |
|                                         |
|   +------------------------+            |
|   |   Categories Table        |            |
|   | Kategori | Harga | Kuota | Event | |
|   | --------+-------+-------+-------| | |
|   | VIP      | Rp 100k | 500/1k | Acara1| | |
|   | Reg      | Rp  50k | 800/1k | Acara2| | |
|   +------------------------+            |
|                                         |
|   [Bottom: pagination if needed]        |
+----------------------------------------+
```

### 4.3 Admin Confirmation Dialogs

Before delete action:

```
+----------------------------------+
|          Hapus Acara?            |
|                                  |
|  Apakah Anda yakin ingin menghapus |
| acara "${event.title}" ini?      |
|                                  |
|  [Batal] [Hapus Permanen]        |
+----------------------------------+
```

- **Dialog:** shadcn `Dialog` with destructive action
- **Text:** `font-body text-body-md text-light-on-surface-variant`
- **Buttons:** Two-column, "Batal" (outline) kiri, "Hapus" (danger) kanan

---

## 5. Interaction Patterns

| Action | Trigger | Result | Feedback |
|--------|---------|--------|----------|
| Create | Click "Create Event" button | Modal opens | Focus traps in modal |
| Edit | Click "Edit" in table row | Pre-fill modal with data | Fields auto-populate |
| Delete | Click "Hapus" in table row | Confirmation dialog | If confirmed → API delete → table row removed + toast |
| Save | Submit form in modal | Validate → Supabase RPC → close modal | toast "Berhasil disimpan" or show errors |
| Cancel | Click "Batal" or Esc | Close modal without saving | No data changes |
| Navigate | Sidebar link click | Page reload with new data | Table refreshes |

---

## 6. Checklist Pembuatan

- [ ] Buat `DESIGN.md` atau file desain ini di `docs/superpowers/design/`
- [ ] Implementasikan navbar admin dengan sidebar
- [ ] Buat komponen page EventsPage sesuai desain
- [ ] Buat komponen page CategoriesPage sesuai desain
- [ ] Implementasikan CRUD services (eventService, categoryService)
- [ ] Tambahkan Zod validasi dengan pesan error Indonesia
- [ ] Tambahkan toast notifications untuk success/error
- [ ] Implementasikan route protection (hanya admin yang bisa akses)
- [ ] Test responsive: mobile dan desktop
- [ ] Pastikan styling konsisten dengan main app (Tailwind + shadcn/ui)

---

**Catatan:** Desain ini mengikuti pola yang sudah ada di codebase (EventsPage, CheckoutPage, EventDetailPage) dengan memperbarui warna menggunakan token admin (`admin-brand: #DC2626`, dll.) untuk membezakan fitur admin dari pengguna biasa. All components menggunakan shadcn/ui patterns yang konsisten dengan aplikasi utama.