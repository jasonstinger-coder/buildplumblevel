export interface Env {
  DB: D1Database;
  ASSETS?: Fetcher;
  ENVIRONMENT?: string;
}

type JsonBody = Record<string, unknown>;

const corsHeaders: HeadersInit = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
};

function json(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json",
      ...corsHeaders,
    },
  });
}

async function listPros(env: Env, url: URL): Promise<Response> {
  const discipline = url.searchParams.get("discipline");
  const tech = url.searchParams.get("tech");
  const specialty = url.searchParams.get("specialty");

  let query = `
    SELECT DISTINCT p.*
    FROM pros p
    LEFT JOIN pro_tech_stacks t ON t.pro_id = p.id
    LEFT JOIN pro_specialties s ON s.pro_id = p.id
    WHERE 1 = 1
  `;
  const binds: string[] = [];

  if (discipline) {
    query += ` AND p.discipline = ?`;
    binds.push(discipline);
  }
  if (tech) {
    query += ` AND t.tech = ?`;
    binds.push(tech);
  }
  if (specialty) {
    query += ` AND s.specialty = ?`;
    binds.push(specialty);
  }

  query += ` ORDER BY p.featured DESC, p.firm_name ASC LIMIT 100`;

  const stmt = env.DB.prepare(query);
  const result = await (binds.length ? stmt.bind(...binds) : stmt).all();
  return json({ pros: result.results ?? [] });
}

async function createClaimOrApply(env: Env, request: Request): Promise<Response> {
  let body: JsonBody;
  try {
    body = (await request.json()) as JsonBody;
  } catch {
    return json({ error: "Invalid JSON body" }, 400);
  }

  const kind = String(body.kind ?? "");
  const firmName = String(body.firm_name ?? "").trim();
  const contactName = String(body.contact_name ?? "").trim();
  const email = String(body.email ?? "").trim();

  if (!["claim", "apply"].includes(kind)) {
    return json({ error: "kind must be 'claim' or 'apply'" }, 400);
  }
  if (!firmName || !contactName || !email) {
    return json({ error: "firm_name, contact_name, and email are required" }, 400);
  }

  const id = crypto.randomUUID();
  await env.DB.prepare(
    `INSERT INTO claim_applications (
      id, kind, target_pro_id, firm_name, contact_name, email, phone, website,
      discipline, license_type, license_number, tech_stacks_json, specialties_json, message
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  )
    .bind(
      id,
      kind,
      body.target_pro_id ? String(body.target_pro_id) : null,
      firmName,
      contactName,
      email,
      body.phone ? String(body.phone) : null,
      body.website ? String(body.website) : null,
      body.discipline ? String(body.discipline) : null,
      body.license_type ? String(body.license_type) : null,
      body.license_number ? String(body.license_number) : null,
      body.tech_stacks ? JSON.stringify(body.tech_stacks) : null,
      body.specialties ? JSON.stringify(body.specialties) : null,
      body.message ? String(body.message) : null
    )
    .run();

  return json({ id, status: "pending" }, 201);
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);

    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: corsHeaders });
    }

    if (url.pathname === "/api/health") {
      return json({
        ok: true,
        service: "buildplumblevel-api",
        environment: env.ENVIRONMENT ?? "unknown",
      });
    }

    if (url.pathname === "/api/pros" && request.method === "GET") {
      return listPros(env, url);
    }

    if (url.pathname === "/api/claim-apply" && request.method === "POST") {
      return createClaimOrApply(env, request);
    }

    if (env.ASSETS) {
      return env.ASSETS.fetch(request);
    }

    return json({ error: "Not found" }, 404);
  },
};