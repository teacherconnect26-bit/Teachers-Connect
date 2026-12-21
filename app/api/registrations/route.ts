import { google } from "googleapis";
import { NextResponse } from "next/server";
import { indianLocations } from "@/lib/locations";

type RegistrationRequest = {
  name?: unknown;
  email?: unknown;
  phone?: unknown;
  organization?: unknown;
  state?: unknown;
  city?: unknown;
  website?: unknown;
};

function text(value: unknown, label: string, max: number) {
  if (typeof value !== "string") throw new Error(`${label} is required.`);
  const clean = value.trim();
  if (!clean) throw new Error(`${label} is required.`);
  if (clean.length > max) throw new Error(`${label} is too long.`);
  return clean;
}

export async function POST(request: Request) {
  let body: RegistrationRequest;
  try {
    body = await request.json() as RegistrationRequest;
  } catch {
    return NextResponse.json({ error: "Invalid registration." }, { status: 400 });
  }

  if (body.website) return NextResponse.json({ error: "Registration rejected." }, { status: 400 });

  try {
    const name = text(body.name, "Name", 100);
    const email = text(body.email, "Email ID", 254);
    const phone = text(body.phone, "Phone number", 20);
    const organization = text(body.organization, "Organization", 150);
    const state = text(body.state, "State", 80);
    const city = text(body.city, "City", 100);

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error("Enter a valid email address.");
    if (!/^[0-9+() -]{7,20}$/.test(phone)) throw new Error("Enter a valid phone number.");
    if (!indianLocations[state]) throw new Error("Select a valid state.");
    if (!indianLocations[state].includes(city)) throw new Error("Enter a valid city.");

    const sheetId = process.env.GOOGLE_SHEET_ID;
    const emailAddress = process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL;
    const privateKey = process.env.GOOGLE_PRIVATE_KEY?.replace(/\\n/g, "\n");
    if (!sheetId || !emailAddress || !privateKey) {
      throw new Error("Google Sheets is not configured.");
    }

    const auth = new google.auth.JWT({
      email: emailAddress,
      key: privateKey,
      scopes: ["https://www.googleapis.com/auth/spreadsheets"],
    });
    const sheets = google.sheets({ version: "v4", auth });
    await sheets.spreadsheets.values.append({
      spreadsheetId: sheetId,
      range: "Registrations!A:G",
      valueInputOption: "USER_ENTERED",
      insertDataOption: "INSERT_ROWS",
      requestBody: {
        values: [[new Date().toISOString(), name, email, phone, organization, state, city]],
      },
    });
    return NextResponse.json({ ok: true });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Registration failed.";
    const status = message.includes("not configured") ? 503 : 400;
    return NextResponse.json({ error: message }, { status });
  }
}
