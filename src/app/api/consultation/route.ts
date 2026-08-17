import { NextRequest } from "next/server";
import { z } from "zod";
import { getDb } from "@/lib/db";
import { consultations } from "@/db/schema";
import { handleApiError, json } from "@/lib/api";

const body = z.object({
  name: z.string().min(2, "Please enter your name."),
  email: z.email("A valid email is required."),
  phone: z.string().optional().default(""),
  projectType: z.string().optional().default(""),
  message: z.string().min(10, "Please describe your project."),
  budget: z.string().optional().default(""),
  timeline: z.string().optional().default(""),
});

export async function POST(req: NextRequest) {
  try {
    const parsed = body.parse(await req.json());
    const db = await getDb();
    await db.insert(consultations).values({ ...parsed, status: "NEW" });
    return json({ ok: true, message: "Consultation requested — we will confirm your appointment by email." });
  } catch (err) {
    return handleApiError(err);
  }
}
