# مهدیس کاشان — راهنمای Deploy روی Cloudflare Workers

---

## ساختار پروژه

```
alinoori/
├── src/                    فرانت‌اند React
│   ├── components/
│   ├── hooks/
│   │   └── useProducts.ts  اتصال به WooCommerce API
│   ├── data/carpets.ts     داده‌های محلی (fallback)
│   └── types/carpet.ts
├── worker/                 بک‌اند Cloudflare Worker
│   ├── src/index.ts        Worker اصلی (Hono)
│   ├── wrangler.toml       تنظیمات Worker
│   └── package.json
├── vite.config.ts
└── package.json
```

---

## پیش‌نیازها

- Node.js 18+
- حساب Cloudflare (رایگان) → cloudflare.com
- سایت WooCommerce فعال
- کلید Gemini API → aistudio.google.com

---

## مرحله ۱ — نصب

```bash
# در پوشه اصلی پروژه
npm install

# در پوشه worker
cd worker
npm install
cd ..
```

---

## مرحله ۲ — ساخت فایل‌های استاتیک

```bash
npm run build
```
فایل‌های آماده در پوشه `dist/` ذخیره می‌شن.

---

## مرحله ۳ — ساخت KV Namespace در Cloudflare

وارد داشبورد Cloudflare بشو و دو KV Namespace بساز:

```bash
cd worker

# ساخت KV برای سفارش‌ها
npx wrangler kv namespace create "ORDERS_KV"
# → یه ID بهت می‌ده مثل: xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx

# ساخت KV برای خبرنامه
npx wrangler kv namespace create "SUBSCRIBERS"
# → یه ID دیگه می‌ده
```

بعد `wrangler.toml` رو باز کن و این بخش رو اضافه کن (ID هارو جایگزین کن):

```toml
[[kv_namespaces]]
binding = "ORDERS_KV"
id = "ID_که_بهت_داد"

[[kv_namespaces]]
binding = "SUBSCRIBERS"
id = "ID_که_بهت_داد"
```

---

## مرحله ۴ — تنظیم Secrets

```bash
cd worker

# کلید Gemini
npx wrangler secret put GEMINI_API_KEY
# → کلیدت رو وارد کن

# آدرس سایت WooCommerce (مثلاً https://myshop.com)
npx wrangler secret put WC_URL

# WooCommerce Consumer Key
npx wrangler secret put WC_KEY

# WooCommerce Consumer Secret
npx wrangler secret put WC_SECRET
```

### چطور Consumer Key و Secret بگیریم؟
۱. وردپرس → WooCommerce → تنظیمات → پیشرفته → REST API
۲. «افزودن کلید» → نام بده → دسترسی: خواندن/نوشتن
۳. کلید و Secret رو کپی کن

---

## مرحله ۵ — Deploy

```bash
cd worker
npx wrangler deploy
```

آدرسی مثل این می‌گیری:
```
https://mahdis-kashan.YOUR-SUBDOMAIN.workers.dev
```

---

## مرحله ۶ — دامنه اختصاصی (اختیاری)

در داشبورد Cloudflare → Workers → پروژه‌ات → Settings → Triggers → Custom Domains → آدرس دامنه‌ات رو اضافه کن.

---

## تنظیمات WooCommerce

برای اینکه محصولات درست نمایش داده بشن، چند تا meta field اختیاری رو می‌تونی به محصولات اضافه کنی:

| نام فیلد | توضیح | مثال |
|----------|-------|------|
| `_title_prefix` | بخش اول عنوان | مهدیس کاشان |
| `_title_suffix` | بخش دوم عنوان | کلکسیون لاکی |
| `_manufacturer` | تولیدکننده | کارخانه مهدیس کاشان |
| `_warranty` | ضمانت | ۱۰ سال ضمانت کارخانه |
| `_thickness` | ضخامت خاب | ۸ میلی‌متر |
| `_material` | جنس نخ | اکریلیک هیت‌ست |
| `_density` | شانه و تراکم | ۱۲۰۰ شانه |
| `_area_sqm` | مساحت (عدد) | 6.0 |
| `_installment` | اقساطی | yes / no |
| `_custom_configurable` | سفارشی‌سازی | yes / no |

**نکته:** بدون این فیلدها هم کار می‌کنه — از اطلاعات پایه WooCommerce استفاده می‌شه.

---

## API Endpoints

| Method | مسیر | توضیح |
|--------|------|-------|
| GET | `/api/products` | لیست محصولات (با فیلتر category و search) |
| GET | `/api/products/:id` | یک محصول |
| GET | `/api/categories` | دسته‌بندی‌ها |
| POST | `/api/order` | ثبت سفارش در WooCommerce |
| POST | `/api/concierge` | مشاور هوشمند Gemini |
| POST | `/api/subscribe` | عضویت خبرنامه |
| GET | `/api/health` | وضعیت سرور |

---

## نکته مهم

اگه WooCommerce آدرس نداری یا API کار نکنه، سایت به طور خودکار از **داده‌های محلی** (`src/data/carpets.ts`) استفاده می‌کنه و خطایی نشون نمی‌ده.
