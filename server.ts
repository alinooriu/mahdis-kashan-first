/**
 * Express back-end for Mahdis Kashan storefront.
 *
 * Endpoints
 * ---------
 * POST /api/concierge   – AI carpet-sizing advisor (Gemini)
 * POST /api/order       – persist order to in-memory store + acknowledge
 * GET  /api/orders      – retrieve all orders (demo, session-scoped)
 * POST /api/subscribe   – newsletter / callback registration
 *
 * In production the Vite build output is served from ./dist.
 * In development Vite handles its own dev-server; this file is started
 * separately with:  npx tsx server.ts
 */

import dotenv from 'dotenv';
dotenv.config();

import express, {
  type Request,
  type Response,
  type NextFunction,
} from 'express';
import path from 'path';
import {fileURLToPath} from 'url';
import {GoogleGenAI} from '@google/genai';

/* ------------------------------------------------------------------ */
/*  Bootstrap                                                           */
/* ------------------------------------------------------------------ */

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = Number(process.env.PORT ?? 4000);

app.use(express.json({limit: '256kb'}));

/* Basic security headers */
app.use((_req: Request, res: Response, next: NextFunction) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  next();
});

/* ------------------------------------------------------------------ */
/*  Gemini client (lazy — only used if GEMINI_API_KEY is present)      */
/* ------------------------------------------------------------------ */

function getGenAI(): GoogleGenAI {
  const key = process.env.GEMINI_API_KEY;
  if (!key) {
    throw new Error('GEMINI_API_KEY environment variable is not set.');
  }
  return new GoogleGenAI({apiKey: key});
}

/* ------------------------------------------------------------------ */
/*  In-memory stores (replace with a DB for real production)           */
/* ------------------------------------------------------------------ */

interface StoredOrder {
  orderId: string;
  createdAt: string;
  customerName: string;
  email: string;
  address: string;
  paymentMethod: string;
  installmentMonths?: number;
  items: {
    sku: string;
    title: string;
    dimensionsCm: string;
    quantity: number;
    priceToman: number;
  }[];
  totalToman: number;
}

interface Subscriber {
  contact: string;
  registeredAt: string;
}

const orders: StoredOrder[] = [];
const subscribers: Subscriber[] = [];

/* ------------------------------------------------------------------ */
/*  POST /api/concierge  — AI interior-design advisor                  */
/* ------------------------------------------------------------------ */

const SYSTEM_INSTRUCTION = `
تو یک مشاور متخصص فرش و دکوراسیون منزل هستی که برای نمایندگی فرش مهدیس کاشان کار می‌کنی.
وظیفه‌ات راهنمایی مشتریان در انتخاب ابعاد و طرح مناسب فرش برای فضاهایشان است.

قوانین پاسخ‌دهی:
- همیشه به فارسی روان و صمیمی پاسخ بده
- پیشنهادهای عملی و قابل اجرا ارائه بده
- به ابعاد فضا، رنگ مبلمان و سبک دکوراسیون توجه کن
- محصولات مهدیس کاشان شامل: فرش ماشینی ۱۲۰۰ و ۱۵۰۰ شانه، فرش لاکی، فرش سفارشی، موکت، کناره، قالیچه، تخت، سرویس چوب و مبلمان
- پیشنهاد خرید اقساطی (۶ یا ۱۲ ماهه) و ضمانت ۱۰ ساله کارخانه را یادآوری کن
- پاسخ‌ها کوتاه، مفید و حداکثر ۱۵۰ کلمه باشن
`.trim();

app.post('/api/concierge', async (req: Request, res: Response) => {
  const {message, roomDimensions, colorPreference, history} = req.body as {
    message?: string;
    roomDimensions?: string;
    colorPreference?: string;
    history?: {role: 'user' | 'model'; parts: {text: string}[]}[];
  };

  if (!message || typeof message !== 'string' || message.trim().length === 0) {
    res.status(400).json({error: 'پیام ارسالی نمی‌تواند خالی باشد.'});
    return;
  }

  if (message.trim().length > 500) {
    res.status(400).json({error: 'پیام بیش از حد طولانی است.'});
    return;
  }

  try {
    const ai = getGenAI();

    /* Build a context-enriched user prompt */
    let userPrompt = message.trim();
    if (roomDimensions) {
      userPrompt = `ابعاد فضا: ${roomDimensions}\n${userPrompt}`;
    }
    if (colorPreference) {
      userPrompt = `رنگ یا سبک مد نظر: ${colorPreference}\n${userPrompt}`;
    }

    /* Build conversation history (max last 6 turns to stay within context) */
    const chatHistory = Array.isArray(history)
      ? history.slice(-6).map((h) => ({
          role: h.role,
          parts: [{text: String(h.parts?.[0]?.text ?? '')}],
        }))
      : [];

    const chat = ai.chats.create({
      model: 'gemini-2.0-flash',
      config: {systemInstruction: SYSTEM_INSTRUCTION},
      history: chatHistory,
    });

    const response = await chat.sendMessage({message: userPrompt});
    const text = response.text ?? '';

    res.json({reply: text});
  } catch (err) {
    const message =
      err instanceof Error ? err.message : 'خطای ناشناخته در سرویس هوش مصنوعی';
    console.error('[/api/concierge]', message);

    if (message.includes('GEMINI_API_KEY')) {
      res.status(503).json({
        error:
          'سرویس هوش مصنوعی در حال حاضر در دسترس نیست. لطفاً از طریق تلفن با مشاوران مهدیس کاشان تماس بگیرید.',
      });
    } else {
      res.status(502).json({
        error: 'خطا در ارتباط با سرویس هوش مصنوعی. لطفاً دوباره تلاش کنید.',
      });
    }
  }
});

/* ------------------------------------------------------------------ */
/*  POST /api/order  — record a completed order                        */
/* ------------------------------------------------------------------ */

app.post('/api/order', (req: Request, res: Response) => {
  const body = req.body as Partial<StoredOrder>;

  if (
    !body.orderId ||
    !body.customerName ||
    !body.email ||
    !body.address ||
    !Array.isArray(body.items) ||
    body.items.length === 0
  ) {
    res.status(400).json({error: 'اطلاعات سفارش ناقص است.'});
    return;
  }

  const order: StoredOrder = {
    orderId: String(body.orderId).slice(0, 32),
    createdAt: body.createdAt ?? new Date().toLocaleDateString('fa-IR'),
    customerName: String(body.customerName).slice(0, 120),
    email: String(body.email).slice(0, 200),
    address: String(body.address).slice(0, 500),
    paymentMethod: String(body.paymentMethod ?? 'پرداخت نقدی و اینترنتی').slice(0, 60),
    installmentMonths: body.installmentMonths,
    items: body.items.map((i) => ({
      sku: String(i.sku ?? '').slice(0, 32),
      title: String(i.title ?? '').slice(0, 200),
      dimensionsCm: String(i.dimensionsCm ?? '').slice(0, 100),
      quantity: Math.max(1, Number(i.quantity) || 1),
      priceToman: Math.max(0, Number(i.priceToman) || 0),
    })),
    totalToman: Math.max(0, Number(body.totalToman) || 0),
  };

  orders.push(order);
  console.info(`[/api/order] New order: ${order.orderId} — ${order.customerName}`);

  res.status(201).json({
    success: true,
    orderId: order.orderId,
    message: `سفارش ${order.orderId} با موفقیت ثبت شد.`,
  });
});

/* ------------------------------------------------------------------ */
/*  GET /api/orders  — retrieve all orders (demo)                      */
/* ------------------------------------------------------------------ */

app.get('/api/orders', (_req: Request, res: Response) => {
  res.json({orders});
});

/* ------------------------------------------------------------------ */
/*  POST /api/subscribe  — newsletter / callback request               */
/* ------------------------------------------------------------------ */

app.post('/api/subscribe', (req: Request, res: Response) => {
  const {contact} = req.body as {contact?: string};

  if (!contact || typeof contact !== 'string' || contact.trim().length < 5) {
    res.status(400).json({error: 'شماره تماس یا ایمیل معتبر وارد کنید.'});
    return;
  }

  const entry: Subscriber = {
    contact: contact.trim().slice(0, 200),
    registeredAt: new Date().toISOString(),
  };
  subscribers.push(entry);
  console.info(`[/api/subscribe] New subscriber: ${entry.contact}`);

  res.json({success: true, message: 'با موفقیت در خبرنامه مهدیس کاشان ثبت شدید.' });
});

/* ------------------------------------------------------------------ */
/*  Serve Vite production build                                        */
/* ------------------------------------------------------------------ */

const distDir = path.join(__dirname, 'dist');
app.use(express.static(distDir));

app.get('*', (_req: Request, res: Response) => {
  res.sendFile(path.join(distDir, 'index.html'));
});

/* ------------------------------------------------------------------ */
/*  Start                                                               */
/* ------------------------------------------------------------------ */

app.listen(PORT, () => {
  console.log(`✅  Mahdis Kashan server running on http://localhost:${PORT}`);
});

export default app;
