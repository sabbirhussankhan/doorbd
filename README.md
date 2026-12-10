# DOOR BD — Seven Green Shampoo Bar Landing Page

Single-file interactive pinned-product landing page (`index.html`) for **DOOR BD Skincare and Cosmetics — Seven Green Shampoo Bar (120g Original)**.

## Quick Configuration (Price, Discounts, Photos)
Open `index.html` and edit the `CONFIG` object at the top of `<script>`:

- **`unitPrice`**: `1499` (`৳১,৪৯৯` for 1 pc / `৳২,৯৯৮` for 2 pcs / `৳৪,৪৯৭` for 3 pcs). Changing this single value updates the Hero button, Final scene CTA, 1/2/3-pack selector, live COD bill breakdown, Google Sheet payload, and downloadable PNG receipt.
- **`comboDiscounts`**: Optional discount in Taka for `1`, `2`, or `3` pieces (`0` by default).
- **`deliveryAreas`**:
  - `inside_dhaka`: Delivery `৳৮০`, Advance `৳১০০` (`1,499 + 80 − 100 = COD ৳1,479`).
  - `outside_dhaka`: Delivery `৳১৫০`, Advance `৳২০০` (`1,499 + 150 − 200 = COD ৳1,449`).
  - Story scenes show only the product price and `"সারা দেশে Cash on Delivery"`; delivery charges & advance breakdown appear inside the Order Drawer before advance payment.
- **`proofImages` & `reviewScreenshots`**: Drop real barcode/scale photos or customer review screenshots into `images/` and list their paths in `CONFIG`. Empty paths are skipped automatically so no placeholder text appears to customers.

## Backend & Hosting
- **Google Sheet Backend:** Posts partial auto-saves (`status: "Partial"`) and confirmed orders (`status: "Complete"`) with `type: "order"` to the unified Door BD Apps Script endpoint (`Orders` tab).
- **Vercel Deploy:** Static root directory (`.`), no build command needed.
