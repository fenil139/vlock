import { NextRequest } from "next/server";
import { z } from "zod";
import { getDb } from "@/lib/db";
import { leads } from "@/db/schema";
import { handleApiError, json } from "@/lib/api";

const body = z.object({
  name: z.string().min(2, "Please enter your name."),
  email: z.email("A valid email is required."),
  phone: z.string().optional().default(""),
  projectType: z.string().optional().default(""),
  location: z.string().optional().default(""),
  propertySize: z.string().optional().default(""),
  budget: z.string().optional().default(""),
  timeline: z.string().optional().default(""),
  requirements: z.string().min(10, "Please outline your requirements."),
});

export async function POST(req: NextRequest) {
  try {
    const parsed = body.parse(await req.json());
    const db = await getDb();
    await db.insert(leads).values({ ...parsed, status: "NEW" });
    return json({ ok: true, message: "Estimate request received — our team will contact you within one business day." });
  } catch (err) {
    return handleApiError(err);
  }
}
