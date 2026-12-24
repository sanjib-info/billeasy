import { auth } from "@/auth";
import { formatBillDownload } from "@/lib/bill-text";
import { findPaidBill } from "@/lib/paid-bill";
import { billIdSchema } from "@/lib/validators/bill-status";

const privateHeaders = {
  "Cache-Control": "private, no-store",
  "X-Content-Type-Options": "nosniff",
};

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  const userId = session?.user?.id;
  if (!userId) return new Response("Sign in to download a bill.", { status: 401, headers: privateHeaders });

  const parsedId = billIdSchema.safeParse((await params).id);
  if (!parsedId.success) return new Response("Bill not found.", { status: 404, headers: privateHeaders });

  const bill = await findPaidBill(userId, parsedId.data);
  if (!bill) return new Response("Bill not found.", { status: 404, headers: privateHeaders });

  const filename = `BillEasy-${bill.number.replace(/[^A-Za-z0-9_-]/g, "_")}.txt`;
  return new Response(formatBillDownload(bill), {
    headers: {
      ...privateHeaders,
      "Content-Type": "text/plain; charset=utf-8",
      "Content-Disposition": `attachment; filename="${filename}"`,
    },
  });
}
