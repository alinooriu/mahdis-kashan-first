/**
 * Mahdis Kashan — Cloudflare Worker
 *
 * Routes
 * ──────
 * GET  /api/products          → WooCommerce products (all / by category)
 * GET  /api/products/:id      → single WooCommerce product
 * GET  /api/categories        → WooCommerce product categories
 * POST /api/order             → create WooCommerce order
 * POST /api/concierge         → Gemini AI chat advisor
 * POST /api/subscribe         → newsletter (KV store)
 * GET  /api/health            → health check
 *
 * Everything else → serve static Vite build from ASSETS binding
 */

import { Hono } from 'hono'
import { cors } from 'hono/cors'
import { logger } from 'hono/logger'
import { GoogleGenAI } from '@google/genai'

/* ── Environment bindings ─────────────────────────────────────────── */
export interface Env {
  ASSETS: Fetcher
  GEMINI_API_KEY: string
  WC_URL: string        // e.g. https://yourshop.com
  WC_KEY: string        // WooCommerce Consumer Key
  WC_SECRET: string     // WooCommerce Consumer Secret
  SUBSCRIBERS: KVNamespace
  ORDERS_KV: KVNamespace
  ENVIRONMENT: string
}

/* ── WooCommerce helpers ──────────────────────────────────────────── */

function wcAuth(env: Env) {
  return 'Basic ' + btoa(`${env.WC_KEY}:${env.WC_SECRET}`)
}

async function wcFetch(env: Env, path: string, options: RequestInit = {}) {
  const url = `${env.WC_URL}/wp-json/wc/v3${path}`
  const res = await fetch(url, {
    ...options,
    headers: {
      'Authorization': wcAuth(env),
      'Content-Type': 'application/json',
      ...options.headers,
    },
  })
  if (!res.ok) {
    const text = await res.text()
    throw new Error(`WooCommerce ${res.status}: ${text.slice(0, 200)}`)
  }
  return res.json()
}

/* Map WooCommerce product to our front-end Carpet shape */
function wcProductToCarpet(p: WcProduct) {
  const dim = p.dimensions
  const dimStr = dim?.length && dim?.width
    ? `${dim.length} × ${dim.width} سانتی‌متر`
    : p.dimensions_formatted ?? p.name

  const area = parseFloat(p.meta_data?.find((m: WcMeta) => m.key === '_area_sqm')?.value ?? '0') || 0

  return {
    id: String(p.id),
    sku: p.sku || `WC-${p.id}`,
    titlePrefix: p.meta_data?.find((m: WcMeta) => m.key === '_title_prefix')?.value ?? p.name,
    titleSuffix: p.meta_data?.find((m: WcMeta) => m.key === '_title_suffix')?.value ?? '',
    category: p.categories?.[0]?.name ?? 'فرش ماشینی',
    manufacturer: p.meta_data?.find((m: WcMeta) => m.key === '_manufacturer')?.value ?? 'مهدیس کاشان',
    warranty: p.meta_data?.find((m: WcMeta) => m.key === '_warranty')?.value ?? '۱۰ سال ضمانت کارخانه',
    installmentEligible: p.meta_data?.find((m: WcMeta) => m.key === '_installment')?.value !== 'no',
    dimensionsCm: dimStr,
    areaSqm: area,
    priceToman: parseFloat(p.price ?? p.regular_price ?? '0') || 0,
    thicknessLabel: 'ضخامت خاب',
    thicknessValue: p.meta_data?.find((m: WcMeta) => m.key === '_thickness')?.value ?? '',
    materialLabel: 'جنس نخ خاب',
    materialValue: p.meta_data?.find((m: WcMeta) => m.key === '_material')?.value ?? '',
    structureLabel: 'تولیدکننده',
    structureValue: p.meta_data?.find((m: WcMeta) => m.key === '_manufacturer')?.value ?? 'مهدیس کاشان',
    densityOrGrade: p.meta_data?.find((m: WcMeta) => m.key === '_density')?.value ?? '',
    rating: parseFloat(p.average_rating ?? '5') || 5,
    reviewCount: parseInt(p.rating_count ?? '0') || 0,
    shortStory: p.short_description ? stripTags(p.short_description) : '',
    fullProvenance: p.description ? stripTags(p.description) : '',
    image: p.images?.[0]?.src ?? '',
    inStock: p.stock_status === 'instock',
    featuredInHero: p.featured ?? false,
    isCustomConfigurable: p.meta_data?.find((m: WcMeta) => m.key === '_custom_configurable')?.value === 'yes',
    reviews: (p.meta_data?.find((m: WcMeta) => m.key === '_reviews')?.value as unknown[]) ?? [],
  }
}

function stripTags(html: string) {
  return html.replace(/<[^>]*>/g, '').trim()
}

interface WcMeta { key: string; value: unknown }
interface WcProduct {
  id: number
  name: string
  sku: string
  price: string
  regular_price: string
  short_description: string
  description: string
  images: { src: string }[]
  categories: { id: number; name: string; slug: string }[]
  dimensions: { length: string; width: string; height: string }
  dimensions_formatted: string
  average_rating: string
  rating_count: string
  stock_status: string
  featured: boolean
  meta_data: WcMeta[]
}

/* ── Gemini system prompt ─────────────────────────────────────────── */
const SYSTEM_INSTRUCTION = `
تو یک مشاور متخصص فرش و دکوراسیون منزل هستی که برای نمایندگی فرش مهدیس کاشان کار می‌کنی.
وظیفه‌ات راهنمایی مشتریان در انتخاب ابعاد و طرح مناسب فرش برای فضاهایشان است.

قوانین پاسخ‌دهی:
- همیشه به فارسی روان و صمیمی پاسخ بده
- پیشنهادهای عملی و قابل اجرا ارائه بده
- به ابعاد فضا، رنگ مبلمان و سبک دکوراسیون توجه کن
- محصولات مهدیس کاشان: فرش ماشینی ۱۲۰۰ و ۱۵۰۰ شانه، فرش لاکی، فرش سفارشی، موکت، کناره، قالیچه، تخت، سرویس چوب و مبلمان
- پیشنهاد خرید اقساطی (۶ یا ۱۲ ماهه) و ضمانت ۱۰ ساله کارخانه را یادآوری کن
- پاسخ‌ها کوتاه، مفید و حداکثر ۱۵۰ کلمه باشن
`.trim()

/* ── App ──────────────────────────────────────────────────────────── */
const app = new Hono<{ Bindings: Env }>()

app.use('*', logger())
app.use('/api/*', cors({
  origin: '*',
  allowMethods: ['GET', 'POST', 'OPTIONS'],
  allowHeaders: ['Content-Type', 'Authorization'],
}))

/* ── Health ───────────────────────────────────────────────────────── */
app.get('/api/health', (c) => {
  return c.json({ ok: true, env: c.env.ENVIRONMENT ?? 'unknown' })
})

/* ── GET /api/categories ──────────────────────────────────────────── */
app.get('/api/categories', async (c) => {
  try {
    const data = await wcFetch(c.env, '/product_categories?per_page=50&hide_empty=true')
    return c.json({ categories: data })
  } catch (err) {
    console.error('/api/categories', err)
    return c.json({ error: 'خطا در دریافت دسته‌بندی‌ها' }, 502)
  }
})

/* ── GET /api/products ────────────────────────────────────────────── */
app.get('/api/products', async (c) => {
  try {
    const category = c.req.query('category') ?? ''
    const search   = c.req.query('search') ?? ''
    const page     = c.req.query('page') ?? '1'
    const perPage  = c.req.query('per_page') ?? '20'

    let qs = `?per_page=${perPage}&page=${page}&status=publish`
    if (category) qs += `&category=${encodeURIComponent(category)}`
    if (search)   qs += `&search=${encodeURIComponent(search)}`

    const data = await wcFetch(c.env, `/products${qs}`)
    const carpets = (data as WcProduct[]).map(wcProductToCarpet)
    return c.json({ products: carpets })
  } catch (err) {
    console.error('/api/products', err)
    return c.json({ error: 'خطا در دریافت محصولات از فروشگاه' }, 502)
  }
})

/* ── GET /api/products/:id ────────────────────────────────────────── */
app.get('/api/products/:id', async (c) => {
  try {
    const id = c.req.param('id')
    const data = await wcFetch(c.env, `/products/${id}`)
    return c.json({ product: wcProductToCarpet(data as WcProduct) })
  } catch (err) {
    console.error('/api/products/:id', err)
    return c.json({ error: 'محصول یافت نشد' }, 404)
  }
})

/* ── POST /api/order ──────────────────────────────────────────────── */
app.post('/api/order', async (c) => {
  let body: Record<string, unknown>
  try {
    body = await c.req.json()
  } catch {
    return c.json({ error: 'بدنه درخواست نامعتبر است.' }, 400)
  }

  const { customerName, email, address, paymentMethod, installmentMonths, items, totalToman } = body as {
    customerName?: string
    email?: string
    address?: string
    paymentMethod?: string
    installmentMonths?: number
    items?: { sku: string; title: string; quantity: number; priceToman: number }[]
    totalToman?: number
  }

  if (!customerName || !email || !address || !items?.length) {
    return c.json({ error: 'اطلاعات سفارش ناقص است.' }, 400)
  }

  /* Build WooCommerce order payload */
  const wcOrder = {
    payment_method: 'cod',
    payment_method_title: paymentMethod ?? 'پرداخت در محل',
    set_paid: false,
    billing: {
      first_name: String(customerName).split(' ')[0],
      last_name: String(customerName).split(' ').slice(1).join(' ') || '-',
      address_1: String(address),
      city: '',
      country: 'IR',
      email: String(email).includes('@') ? String(email) : '',
      phone: String(email).includes('@') ? '' : String(email),
    },
    line_items: items.map((item) => ({
      name: item.title,
      quantity: item.quantity,
      total: String((item.priceToman * item.quantity).toFixed(0)),
    })),
    meta_data: [
      { key: 'payment_method_fa', value: paymentMethod ?? '' },
      { key: 'installment_months', value: String(installmentMonths ?? '') },
      { key: 'total_toman', value: String(totalToman ?? 0) },
    ],
  }

  try {
    const wcResult = await wcFetch(c.env, '/orders', {
      method: 'POST',
      body: JSON.stringify(wcOrder),
    }) as { id: number }

    const orderId = `MK-${wcResult.id}`

    /* Also cache in KV for quick lookup */
    if (c.env.ORDERS_KV) {
      await c.env.ORDERS_KV.put(orderId, JSON.stringify({
        ...body, orderId, wcOrderId: wcResult.id,
        createdAt: new Date().toLocaleDateString('fa-IR'),
      }), { expirationTtl: 60 * 60 * 24 * 90 }) // 90 days
    }

    return c.json({ success: true, orderId, wcOrderId: wcResult.id }, 201)
  } catch (err) {
    console.error('/api/order WC error', err)
    /* Fallback: save to KV only if WC is unreachable */
    const fallbackId = `MK-${Math.floor(1000 + Math.random() * 9000)}`
    if (c.env.ORDERS_KV) {
      await c.env.ORDERS_KV.put(fallbackId, JSON.stringify({
        ...body, orderId: fallbackId,
        createdAt: new Date().toLocaleDateString('fa-IR'),
        status: 'pending_wc_sync',
      }), { expirationTtl: 60 * 60 * 24 * 90 })
    }
    return c.json({ success: true, orderId: fallbackId, warning: 'سفارش ذخیره شد، هماهنگی با فروشگاه در دست اقدام است.' }, 201)
  }
})

/* ── POST /api/concierge ──────────────────────────────────────────── */
app.post('/api/concierge', async (c) => {
  let body: Record<string, unknown>
  try {
    body = await c.req.json()
  } catch {
    return c.json({ error: 'بدنه درخواست نامعتبر است.' }, 400)
  }

  const { message, roomDimensions, colorPreference, history } = body as {
    message?: string
    roomDimensions?: string
    colorPreference?: string
    history?: { role: 'user' | 'model'; parts: { text: string }[] }[]
  }

  if (!message || typeof message !== 'string' || !message.trim()) {
    return c.json({ error: 'پیام نمی‌تواند خالی باشد.' }, 400)
  }
  if (message.trim().length > 500) {
    return c.json({ error: 'پیام بیش از حد طولانی است.' }, 400)
  }
  if (!c.env.GEMINI_API_KEY) {
    return c.json({ error: 'سرویس مشاور هوشمند در حال حاضر در دسترس نیست.' }, 503)
  }

  try {
    const ai = new GoogleGenAI({ apiKey: c.env.GEMINI_API_KEY })

    let userPrompt = message.trim()
    if (roomDimensions) userPrompt = `ابعاد فضا: ${roomDimensions}\n${userPrompt}`
    if (colorPreference) userPrompt = `رنگ یا سبک: ${colorPreference}\n${userPrompt}`

    const chatHistory = Array.isArray(history)
      ? history.slice(-6).map((h) => ({
          role: h.role,
          parts: [{ text: String(h.parts?.[0]?.text ?? '') }],
        }))
      : []

    const chat = ai.chats.create({
      model: 'gemini-2.0-flash',
      config: { systemInstruction: SYSTEM_INSTRUCTION },
      history: chatHistory,
    })

    const response = await chat.sendMessage({ message: userPrompt })
    return c.json({ reply: response.text ?? '' })
  } catch (err) {
    console.error('/api/concierge', err)
    return c.json({ error: 'خطا در ارتباط با مشاور هوشمند. لطفاً دوباره تلاش کنید.' }, 502)
  }
})

/* ── POST /api/subscribe ──────────────────────────────────────────── */
app.post('/api/subscribe', async (c) => {
  let body: Record<string, unknown>
  try {
    body = await c.req.json()
  } catch {
    return c.json({ error: 'بدنه درخواست نامعتبر است.' }, 400)
  }

  const contact = String(body.contact ?? '').trim()
  if (contact.length < 5) {
    return c.json({ error: 'شماره تماس یا ایمیل معتبر وارد کنید.' }, 400)
  }

  if (c.env.SUBSCRIBERS) {
    await c.env.SUBSCRIBERS.put(`sub:${contact}`, JSON.stringify({
      contact,
      registeredAt: new Date().toISOString(),
    }))
  }

  return c.json({ success: true, message: 'با موفقیت در خبرنامه مهدیس کاشان ثبت شدید.' })
})

/* ── Fallback: serve static Vite build ───────────────────────────── */
app.all('*', async (c) => {
  return c.env.ASSETS.fetch(c.req.raw)
})

export default app
