import type { NextRequest } from "next/server";
import { resetStoreFor } from "@/lib/store";

// POST /api/demo/reset -> this visitor's demo goes back to the 12 sample vendors (seed v1).
export async function POST(req: NextRequest) {
  const s = resetStoreFor(req);
  return Response.json({ vendors: s.vendors.length });
}
