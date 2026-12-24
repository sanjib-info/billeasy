import { auth } from "@/auth";
import { billWhatsAppUrl } from "@/lib/bill-text";
import { findPaidBill } from "@/lib/paid-bill";
import { billIdSchema } from "@/lib/validators/bill-status";

const privateHeaders = {
  "Cache-Control": "private, no-store",
  "Referrer-Policy": "no-referrer",
};

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  const userId = session?.user?.id;
  if (!userId) return new Response("Sign in to share a bill.", { status: 401, headers: privateHeaders });

  const parsedId = billIdSchema.safeParse((await params).id);
  if (!parsedId.success) return new Response("Bill not found.", { status: 404, headers: privateHeaders });

  const bill = await findPaidBill(userId, parsedId.data);
  if (!bill) return new Response("Bill not found.", { status: 404, headers: privateHeaders });

  return new Response(null, {
    status: 303,
    headers: { ...privateHeaders, Location: billWhatsAppUrl(bill) },
  });
}
