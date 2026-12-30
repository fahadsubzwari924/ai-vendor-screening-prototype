import { NextResponse, type NextRequest } from "next/server";
import { SID_COOKIE, SID_HEADER, vendorExists } from "@/lib/store";

// 1. Gives every visitor a `demo_sid` cookie, so each visitor has their own demo copy.
//    On the very first request the id is also passed on as a request header, so the
//    route or page answering this same request already sees it.
// 2. A report page for an unknown vendor id answers HTTP 404 (not a 200 "soft 404").
//    With Cache Components the page shell streams before the page could check the id,
//    so the check runs here. It reads the same in-memory store as the route handlers
//    (Proxy runs on Node.js in this process). The rewrite target matches no route, so
//    Next renders app/not-found.tsx with status 404.
export function proxy(req: NextRequest) {
  const existing = req.cookies.get(SID_COOKIE)?.value;
  const sid = existing ?? crypto.randomUUID();

  const headers = new Headers(req.headers);
  headers.set(SID_HEADER, sid);

  const path = req.nextUrl.pathname;
  let res: NextResponse;
  if (path.startsWith("/vendors/")) {
    const id = decodeURIComponent(path.slice("/vendors/".length));
    res =
      id && !id.includes("/") && vendorExists(existing, id)
        ? NextResponse.next({ request: { headers } })
        : NextResponse.rewrite(new URL("/vendor-not-found", req.url), { request: { headers } });
  } else {
    res = NextResponse.next({ request: { headers } });
  }

  if (!existing) {
    res.cookies.set(SID_COOKIE, sid, { httpOnly: true, sameSite: "lax", path: "/", maxAge: 60 * 60 * 24 * 7 });
  }
  return res;
}

export const config = {
  matcher: ["/((?!_next/|api/health|icon.svg|favicon.ico).*)"],
};
