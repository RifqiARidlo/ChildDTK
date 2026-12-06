import { requireRole, STAFF_ROLES } from "@/lib/auth/require-role";
import { reportRows } from "@/lib/db/queries/kader";
import { reportCsv } from "@/lib/domain/report";
import { reportMonth } from "@/lib/report-month";

export async function GET(request: Request) {
  const profile = await requireRole(STAFF_ROLES);
  const month = reportMonth(new URL(request.url).searchParams.get("bulan"));
  const csv = reportCsv(await reportRows(profile, month));
  return new Response(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="laporan-posyandu-${month}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
