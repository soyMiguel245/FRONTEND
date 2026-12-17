import { NextRequest, NextResponse } from "next/server";
import { sessionUser } from "@/lib/demo-auth";
import { consultar, registrar, type Libro } from "@/lib/gestion";
import { inicial } from "@/lib/demo-registros";
import { conRegistros } from "@/data/demo/escenario";

declare global {
  var libroCampus: Libro | undefined;
}
function json(data: unknown, status = 200) {
  return NextResponse.json(data, {
    status,
    headers: { "Cache-Control": "private, no-store" },
  });
}
async function atender(req: NextRequest) {
  if (process.env.NODE_ENV !== "development") return json({}, 404);
  const token = req.cookies.get("micampus_session")?.value;
  const role = sessionUser(token)?.role;
  if (!role) return json({}, 401);
  if (
    (role !== "cash" && role !== "secretary" && role !== "well") ||
    role !== req.nextUrl.searchParams.get("rol")
  )
    return json({}, 403);
  if (req.method === "POST" && req.headers.get("origin") !== req.nextUrl.origin)
    return json({}, 403);
  if (Number(req.headers.get("content-length")) > 8192) return json({}, 413);
  try {
    const form = req.method === "POST" ? await req.formData() : null;
    if (sessionUser(token)?.role !== role) return json({}, 401);
    const cuentas = (globalThis.campusCuentas ??= new Map());
    function cuenta(r: "student" | "teacher", user: string) {
      const key = [r, user.trim(), conRegistros].join(":");
      const registro = cuentas.get(key) ?? {
        datos: inicial(r),
        archivos: new Map<string, File>(),
      };
      cuentas.set(key, registro);
      return registro;
    }
    const estudiante = cuenta("student", process.env.DEMO_USER ?? "12345678");
    const ctx = {
      est: estudiante.datos,
      doc: cuenta("teacher", process.env.DEMO_TEACHER_USER ?? "87654321").datos,
      libro: (globalThis.libroCampus ??= { movimientos: [], version: 0 }),
    };
    const id = req.nextUrl.searchParams.get("archivo");
    if (id) {
      const permitido = consultar(role, ctx).filas.some((f) =>
        f.archivos?.some((a) => a.id === id),
      );
      const file = permitido && estudiante.archivos.get(id);
      return file
        ? new Response(file, {
            headers: {
              "Content-Disposition":
                "attachment; filename*=UTF-8''" + encodeURIComponent(file.name),
              "Content-Type": "application/octet-stream",
              "X-Content-Type-Options": "nosniff",
              "Cache-Control": "private, no-store",
            },
          })
        : json({}, 404);
    }
    if (form) registrar(role, ctx, form);
    return json(consultar(role, ctx));
  } catch (e) {
    return json(
      {
        error:
          e instanceof Error && e.constructor === Error
            ? e.message
            : "Solicitud inválida.",
      },
      400,
    );
  }
}
export const GET = atender;
export const POST = atender;
