// Railway healthcheck path: /api/health
export async function GET() {
  return Response.json({ status: "ok" });
}
