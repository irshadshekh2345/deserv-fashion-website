# DESERV Fashion — E-commerce Website

Premium dark + gold menswear store for DESERV Fashion, Mira Road East, Mumbai.
Plain HTML/CSS/JS single-page app — no build step, no server needed.

## Files
- `index.html` — page shell (header, footer, WhatsApp button)
- `styles.css` — dark premium theme, animations, mobile responsive
- `app.js` — all logic: products, cart, checkout, admin (data in browser localStorage)

## Run locally
```bash
cd deserv-fashion-site
python3 -m http.server 8000
# open http://localhost:8000
```
Or just open `index.html` in a browser (localStorage works from file:// in most browsers).

## Deploy free
- **Netlify / Vercel / GitHub Pages**: drag-and-drop this folder (or push to a repo). No build command, publish directory = this folder.
- Any static hosting works — it is 3 files.

## What's inside
- **Home**: hero, offer banner, New Drop, 8 category tiles (T-Shirts, Hoodies, Sweatshirts, Leather Jackets, Adidas Jackets, Jackets, Shirts, Waffle Tees), Bestsellers, store-visit section
- **Shop**: category chips, size filter (M/L/XL/XXL), max-price slider, search, sort by price/name
- **Product page**: photo, price + MRP + % off, size selector, quantity, Add to Cart, Buy Now, related products
- **Cart**: quantity +/-, remove, free delivery above ₹1,999 (else ₹99)
- **Checkout**: name/phone/address, UPI QR payment box, payment-screenshot upload, order saved as **Payment Pending**
- **Admin** (`#/admin`): stats, add/edit/delete products (photo upload or URL, price, MRP, stock, sizes, category, tag), orders list with screenshot view, **Confirm Payment**, order status (Confirmed/Shipped/Delivered/Cancelled), settings (offer banner, hero text, WhatsApp number, UPI ID, UPI QR upload, store address/timing)
- Floating WhatsApp button, sticky header with cart count, mobile menu

Sample data: 16 products (2 per category) with ₹ prices and styled placeholder images.

## Admin login
- Password: `admin123` — **change it before going live**: edit `ADMIN_PASSWORD` at the top of `app.js`.
- Note: this is a front-end-only site. Products/cart/orders/settings persist in the **browser's localStorage** of the device where they were entered. Admin edits made on one phone/computer do not sync to customers' devices. For a real multi-device store with shared orders/inventory, connect a backend (e.g. Firebase/Supabase) or use the existing WooCommerce store — this site is the fast, attractive front-end + demo/admin prototype.

## Replace before going live (Irshad to supply)
1. **Real product photos, names, prices, stock** — Admin → Products → Edit each sample product (upload photo) or delete and add fresh.
2. **Real UPI QR image + UPI ID** — Admin → Settings → upload QR, set UPI ID. Until then checkout shows a clearly-marked placeholder QR. Merchant name shown is only "DESERV Fashion".
3. **WhatsApp number** — Admin → Settings (format: 91 + 10 digits). Until then the button points to a placeholder number.
4. **Store full address + timing** — Admin → Settings.
5. **Offer banner / hero text** — Admin → Settings.
6. **Admin password** — change in `app.js`.

## Payment flow (manual, by design)
Customer scans QR → pays → uploads screenshot → order appears in Admin → Orders as Payment Pending → verify money in bank/UPI app → click **Confirm Payment** → update status to Shipped/Delivered. Never trust the screenshot alone; always check the bank/UPI app first.
