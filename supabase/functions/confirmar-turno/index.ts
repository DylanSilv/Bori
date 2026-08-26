// =============================================================================
// confirmar-turno — manda el mail de confirmación del turno.
//
// El navegador sólo manda el CÓDIGO. Todos los datos personales se leen acá
// contra la base con la clave de servicio: nunca viajan desde el cliente ni
// pueden ser falseados.
//
// Si falla, no pasa nada grave: el turno ya quedó reservado en la base. Este
// paso es un extra, no parte de la reserva.
// =============================================================================
import "jsr:@supabase/functions-js/edge-runtime.d.ts";

const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SERVICE_KEY   = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const RESEND_KEY    = Deno.env.get("RESEND_API_KEY");
const MAIL_DESDE    = Deno.env.get("MAIL_DESDE")    ?? "Lo del Bori <onboarding@resend.dev>";
const MAIL_BARBERIA = Deno.env.get("MAIL_BARBERIA") ?? "";
const DIRECCION     = Deno.env.get("DIRECCION")     ?? "";
const TZ = "America/Montevideo";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const json = (cuerpo: unknown, status = 200) =>
  new Response(JSON.stringify(cuerpo), {
    status,
    headers: { ...cors, "Content-Type": "application/json" },
  });

const escapar = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

function fechaLarga(iso: string): string {
  return new Intl.DateTimeFormat("es-UY", {
    weekday: "long", day: "numeric", month: "long", timeZone: TZ,
  }).format(new Date(iso));
}

function hora(iso: string): string {
  return new Intl.DateTimeFormat("es-UY", {
    hour: "2-digit", minute: "2-digit", hour12: false, timeZone: TZ,
  }).format(new Date(iso));
}

function plantilla(t: any): string {
  const precio = "$" + new Intl.NumberFormat("es-UY").format(t.servicios.precio);
  const cuando = `${fechaLarga(t.inicio)}, ${hora(t.inicio)} a ${hora(t.fin)}`;
  const fila = (k: string, v: string) =>
    `<tr><td style="padding:10px 0;border-bottom:1px solid #d8d2c8;color:#57524a;` +
    `font:11px/1.4 Helvetica,Arial,sans-serif;letter-spacing:.16em;text-transform:uppercase">${k}</td>` +
    `<td style="padding:10px 0;border-bottom:1px solid #d8d2c8;text-align:right;` +
    `font:15px/1.4 Helvetica,Arial,sans-serif;color:#121110;font-weight:600">${escapar(v)}</td></tr>`;

  return `<!doctype html><html lang="es"><body style="margin:0;background:#efeae3;padding:32px 16px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center">
<table role="presentation" width="100%" style="max-width:520px" cellpadding="0" cellspacing="0">
  <tr><td style="padding-bottom:24px">
    <p style="margin:0;font:11px/1 Helvetica,Arial,sans-serif;letter-spacing:.2em;text-transform:uppercase;color:#57524a">Lo del</p>
    <p style="margin:2px 0 0;font:700 26px/1 Helvetica,Arial,sans-serif;letter-spacing:-.01em;color:#121110">BORI</p>
  </td></tr>
  <tr><td style="padding:24px 0;border-top:1px solid #121110">
    <h1 style="margin:0 0 8px;font:400 28px/1.15 Helvetica,Arial,sans-serif;color:#121110">Tu turno está confirmado.</h1>
    <p style="margin:0;font:15px/1.5 Helvetica,Arial,sans-serif;color:#57524a">Te esperamos, ${escapar(t.nombre.split(" ")[0])}.</p>
  </td></tr>
  <tr><td>
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-top:1px solid #d8d2c8">
      ${fila("Código", t.codigo)}
      ${fila("Servicio", t.servicios.nombre)}
      ${fila("Cuándo", cuando)}
      ${fila("Precio", precio)}
      ${DIRECCION ? fila("Dónde", DIRECCION) : ""}
    </table>
  </td></tr>
  <tr><td style="padding-top:24px">
    <p style="margin:0;font:13px/1.6 Helvetica,Arial,sans-serif;color:#57524a">
      Llegá 5 minutos antes. Si no vas a poder venir, avisanos así le damos el lugar a otra persona.
    </p>
  </td></tr>
</table></td></tr></table></body></html>`;
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return json({ ok: false, error: "metodo_no_permitido" }, 405);

  let codigo: string;
  try {
    const cuerpo = await req.json();
    codigo = String(cuerpo?.codigo ?? "").trim().toUpperCase();
  } catch {
    return json({ ok: false, error: "cuerpo_invalido" }, 400);
  }
  if (!/^[0-9A-F]{8}$/.test(codigo)) return json({ ok: false, error: "codigo_invalido" }, 400);

  // Los datos se leen de la base, no se confía en lo que mandó el navegador
  const url = `${SUPABASE_URL}/rest/v1/turnos` +
    `?select=codigo,inicio,fin,nombre,email,estado,email_enviado,servicios(nombre,precio)` +
    `&codigo=eq.${codigo}&limit=1`;

  const r = await fetch(url, {
    headers: { apikey: SERVICE_KEY, Authorization: `Bearer ${SERVICE_KEY}` },
  });
  if (!r.ok) return json({ ok: false, error: "lectura_fallida" }, 500);

  const filas = await r.json();
  const t = filas?.[0];
  if (!t) return json({ ok: false, error: "turno_inexistente" }, 404);
  if (t.estado !== "confirmado") return json({ ok: false, error: "turno_cancelado" }, 409);
  if (t.email_enviado) return json({ ok: true, ya_enviado: true });

  if (!RESEND_KEY) {
    // Falta configurar el envío. No es un error del turno: se avisa y se sigue.
    console.warn("RESEND_API_KEY sin configurar: no se manda el mail");
    return json({ ok: false, error: "sin_configurar" }, 200);
  }

  const cuando = `${fechaLarga(t.inicio)} ${hora(t.inicio)}`;
  const destinatarios = [t.email];
  if (MAIL_BARBERIA) destinatarios.push(MAIL_BARBERIA);

  const envio = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${RESEND_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: MAIL_DESDE,
      to: destinatarios,
      subject: `Turno confirmado — ${cuando}`,
      html: plantilla(t),
    }),
  });

  if (!envio.ok) {
    const detalle = await envio.text();
    console.error("Resend rechazó el envío:", envio.status, detalle.slice(0, 300));
    return json({ ok: false, error: "envio_fallido", status: envio.status }, 200);
  }

  await fetch(`${SUPABASE_URL}/rest/v1/turnos?codigo=eq.${codigo}`, {
    method: "PATCH",
    headers: {
      apikey: SERVICE_KEY,
      Authorization: `Bearer ${SERVICE_KEY}`,
      "Content-Type": "application/json",
      Prefer: "return=minimal",
    },
    body: JSON.stringify({ email_enviado: true }),
  });

  return json({ ok: true });
});
