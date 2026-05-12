import { NextResponse } from "next/server";
import type { Category } from "@/types";

const categoryHints: Array<[Category, RegExp]> = [
  ["Food", /swiggy|zomato|canteen|cafe|food|meal|restaurant/i],
  ["Travel", /uber|ola|metro|bus|train|fuel|travel/i],
  ["Books", /book|stationery|library|notebook/i],
  ["Fees", /fee|tuition|exam|admission|college/i],
  ["Hostel", /hostel|mess|rent|room/i],
];

function mockParse(text: string) {
  const amountMatch = text.match(/(?:rs\.?|inr|₹)?\s*([0-9]+(?:\.[0-9]{1,2})?)/i);
  const merchantMatch = text.match(/(?:to|at|from)\s+([a-z0-9 &.-]{2,40}?)(?:\s+using|\s+on|$)/i);
  const dateMatch = text.match(/(\d{4}-\d{2}-\d{2}|\d{1,2}\s+[a-z]{3,9})/i);
  const category = categoryHints.find(([, pattern]) => pattern.test(text))?.[0] ?? "Other";
  const parsedDate = parseDate(dateMatch?.[1]);

  return {
    amount: Number(amountMatch?.[1] ?? 0),
    merchant: merchantMatch?.[1]?.trim() ?? "Unknown merchant",
    date: parsedDate,
    category,
    paymentMethod: /card/i.test(text) ? "Card" : /cash/i.test(text) ? "Cash" : "UPI",
    notes: text.slice(0, 140),
  };
}

function parseDate(value?: string) {
  if (!value) return new Date().toISOString().slice(0, 10);
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) return value;

  const match = value.match(/^(\d{1,2})\s+([a-z]{3,9})$/i);
  if (!match) return new Date().toISOString().slice(0, 10);

  const monthIndex = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"].findIndex((month) =>
    match[2].toLowerCase().startsWith(month),
  );
  const year = new Date().getFullYear();
  const month = String(monthIndex + 1).padStart(2, "0");
  const day = match[1].padStart(2, "0");
  return monthIndex >= 0 ? `${year}-${month}-${day}` : new Date().toISOString().slice(0, 10);
}

export async function POST(request: Request) {
  const { text } = (await request.json()) as { text?: string };
  if (!text) return NextResponse.json({ error: "Text is required" }, { status: 400 });

  if (!process.env.GEMINI_API_KEY) {
    return NextResponse.json(mockParse(text));
  }

  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${process.env.GEMINI_API_KEY}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                {
                  text: `Extract a student expense from this message as strict JSON with amount, merchant, date YYYY-MM-DD, category one of Food Travel Books Fees Hostel Other, paymentMethod one of Cash UPI Card, notes. Message: ${text}`,
                },
              ],
            },
          ],
          generationConfig: { responseMimeType: "application/json" },
        }),
      },
    );
    const data = await response.json();
    const raw = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    return NextResponse.json(raw ? JSON.parse(raw) : mockParse(text));
  } catch {
    return NextResponse.json(mockParse(text));
  }
}
