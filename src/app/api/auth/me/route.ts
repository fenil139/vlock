import { getCurrentUser, publicUser } from "@/lib/auth";
import { handleApiError, json } from "@/lib/api";

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) return json({ error: "Not authenticated." }, 401);
    return json({ user: publicUser(user) });
  } catch (err) {
    return handleApiError(err);
  }
}
