import { NextResponse } from "next/server";
import { timingSafeEq } from "@/lib/admin-auth";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

// SEC-002: admin-auth protected. Provide the admin key via `x-admin-key` header
// or `?key=` query parameter so operators can hit it from a browser.
export async function GET(req) {
  const expected = process.env.ADMIN_PASSWORD || "";
  const url = new URL(req.url);
  const provided =
    req.headers.get("x-admin-key") || url.searchParams.get("key") || "";
  if (!expected || !timingSafeEq(provided, expected)) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const mongo = process.env.MONGO_URL || "";
  const whatsapp = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "";

  const result = {
    env: {
      MONGO_URL_present: Boolean(mongo),
      DB_NAME_present: Boolean(process.env.DB_NAME),
      DB_NAME: process.env.DB_NAME || null,
      ADMIN_PASSWORD_present: Boolean(process.env.ADMIN_PASSWORD),
      DRIVER_CONFIRM_SECRET_present: Boolean(process.env.DRIVER_CONFIRM_SECRET),
      WHATSAPP_API_TOKEN_present: Boolean(process.env.WHATSAPP_API_TOKEN),
      WHATSAPP_PHONE_NUMBER_ID_present: Boolean(process.env.WHATSAPP_PHONE_NUMBER_ID),
      WHATSAPP_PHONE_NUMBER_ID: process.env.WHATSAPP_PHONE_NUMBER_ID || null,
      WHATSAPP_BUSINESS_ACCOUNT_ID_present: Boolean(process.env.WHATSAPP_BUSINESS_ACCOUNT_ID),
      WHATSAPP_TEMPLATE_NAME: process.env.WHATSAPP_TEMPLATE_NAME || null,
      WHATSAPP_TEMPLATE_LANGUAGE: process.env.WHATSAPP_TEMPLATE_LANGUAGE || null,
      ADMIN_WHATSAPP_NUMBER: process.env.ADMIN_WHATSAPP_NUMBER || null,
      RESEND_API_KEY_present: Boolean(process.env.RESEND_API_KEY),
      SENDER_EMAIL: process.env.SENDER_EMAIL || null,
      ADMIN_EMAIL: process.env.ADMIN_EMAIL || null,
      TELEGRAM_BOT_TOKEN_present: Boolean(process.env.TELEGRAM_BOT_TOKEN),
      TELEGRAM_CHAT_ID_present: Boolean(process.env.TELEGRAM_CHAT_ID),
      TELEGRAM_CHAT_ID: process.env.TELEGRAM_CHAT_ID || null,
      NEXT_PUBLIC_WHATSAPP_NUMBER_present: Boolean(whatsapp),
      NEXT_PUBLIC_WHATSAPP_NUMBER: whatsapp || null,
      NODE_ENV: process.env.NODE_ENV || null,
      VERCEL_ENV: process.env.VERCEL_ENV || null,
      VERCEL_REGION: process.env.VERCEL_REGION || null,
    },
    distanceTest: null,
    mongoTest: null,
    telegramTest: null,
  };

  // Live OpenStreetMap (Photon/Nominatim) + OSRM probe
  try {
    const { fetchDistance } = await import("@/lib/pricing");
    const info = await fetchDistance("Zürich HB", "Flughafen Zürich");
    result.distanceTest = { ok: true, distanceText: info.distanceText, durationText: info.durationText, approximate: info.approximate };
  } catch (err) {
    result.distanceTest = { ok: false, error: String(err?.message || err) };
  }

  // Live MongoDB probe
  if (mongo && process.env.DB_NAME) {
    try {
      const { getBookingsCollection } = await import("@/lib/mongodb");
      const col = await getBookingsCollection();
      const count = await col.countDocuments({});
      result.mongoTest = { ok: true, bookingsCount: count };
    } catch (err) {
      result.mongoTest = { ok: false, error: String(err?.message || err) };
    }
  } else {
    result.mongoTest = { ok: false, error: "MONGO_URL or DB_NAME missing" };
  }

  // Live Telegram bot probe (does NOT send a message, only verifies the token
  // and chat visibility via getMe + getChat endpoints).
  const tgToken = process.env.TELEGRAM_BOT_TOKEN;
  const tgChatId = process.env.TELEGRAM_CHAT_ID;
  if (tgToken) {
    try {
      const me = await fetch(`https://api.telegram.org/bot${tgToken}/getMe`, {
        cache: "no-store",
      }).then((r) => r.json());
      let chat = null;
      if (tgChatId) {
        chat = await fetch(
          `https://api.telegram.org/bot${tgToken}/getChat?chat_id=${encodeURIComponent(tgChatId)}`,
          { cache: "no-store" }
        ).then((r) => r.json());
      }
      result.telegramTest = {
        ok: Boolean(me?.ok) && (tgChatId ? Boolean(chat?.ok) : true),
        bot: me?.ok ? { username: me.result?.username, id: me.result?.id } : null,
        chat: chat?.ok
          ? { type: chat.result?.type, title: chat.result?.title || chat.result?.username || null }
          : null,
        error:
          me?.description || chat?.description || (!tgChatId ? "TELEGRAM_CHAT_ID missing" : null),
      };
    } catch (err) {
      result.telegramTest = { ok: false, error: String(err?.message || err) };
    }
  } else {
    result.telegramTest = { ok: false, error: "TELEGRAM_BOT_TOKEN missing" };
  }

  return NextResponse.json(result, { status: 200 });
}
