# DOOR BD Skincare — Expandable Pinned-Product Story & Shop

Single-file foundation (`index.html`) for **DOOR BD Skincare and Cosmetics**, featuring a **6-scene pinned-product interactive story** on top (`Seven Green Shampoo Bar — 120g Original`) followed seamlessly by an **expandable Shop grid & Build-Your-Pack** section below.

## Expandable Catalog (`CONFIG.products`)
Open `index.html` and edit `CONFIG` at the top of `<script>`:

- **`unitPrice`**: `1499` (`৳১,৪৯৯` per bar). Automatically updates Scene 1, Scene 6, 1/2/3-pc bundle cards, Build-Your-Pack, live COD order math, Google Sheet payload, and downloadable PNG receipt.
- **`products` array**: Every card in `#shopGrid` renders dynamically from `CONFIG.products`. To add a new product in the future, append one object:
  ```js
  {
    id: 'new-product-slug',
    name: 'New Product Name',
    subtitle: 'Short Bangla description',
    badge: 'নতুন',
    customPrice: 1250,
    image: 'images/new-product.webp'
  }
  ```
- **`deliveryAreas`**: Shown **only inside the Order Drawer** (`inside_dhaka`: Delivery `৳৮০`, Advance `৳১০০` → `1,499 + 80 − 100 = COD ৳1,479`; `outside_dhaka`: Delivery `৳১৫০`, Advance `৳২০০` → `1,499 + 150 − 200 = COD ৳1,449`).

## Hosting
- Static site (`.`), single `index.html` + `images/`, ready for **Vercel** with zero build command.
