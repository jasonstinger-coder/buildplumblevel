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

const DISCIPLINE_GROUPS: Record<string, string[]> = {
  build: ["architect", "residential_designer"],
  plumb: ["structural_engineer", "civil_engineer", "mep_engineer"],
  level: ["general_contractor", "design_build"],
};

const TECH_ALIASES: Record<string, string> = {
  revit: "revit_bim",
  revit_bim: "revit_bim",
  autocad: "autocad_dwg",
  autocad_dwg: "autocad_dwg",
  bluebeam: "bluebeam_studio",
  bluebeam_studio: "bluebeam_studio",
  procore: "procore",
  buildertrend: "buildertrend",
  ai: "ai_mcp_ready",
  "ai/mcp": "ai_mcp_ready",
  ai_mcp: "ai_mcp_ready",
  ai_mcp_ready: "ai_mcp_ready",
};

const ZONE_ALIASES: Record<string, string> = {
  adus: "adus",
  coastal: "coastal_overlay",
  coastal_overlay: "coastal_overlay",
  wui: "wui_fire_zone",
  wui_fire_zone: "wui_fire_zone",
  hillside: "hillside_canyon_slope",
  hillside_canyon_slope: "hillside_canyon_slope",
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

function normalizeEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function resolveDisciplineFilter(raw: string | null): string[] | null {
  if (!raw) return null;
  const key = raw.trim().toLowerCase();
  if (DISCIPLINE_GROUPS[key]) return DISCIPLINE_GROUPS[key];
  // Allow exact DB discipline values
  const all = Object.values(DISCIPLINE_GROUPS).flat();
  if (all.includes(key)) return [key];
  return null;
}

function resolveTech(raw: string | null): string | null {
  if (!raw) return null;
  return TECH_ALIASES[raw.trim().toLowerCase()] ?? null;
}

function resolveZone(raw: string | null): string | null {
  if (!raw) return null;
  return ZONE_ALIASES[raw.trim().toLowerCase()] ?? null;
}

type ProRow = Record<string, unknown> & { id: string };

async function attachTags(
  env: Env,
  pros: ProRow[],
): Promise<
  Array<
    ProRow & {
      tech_stacks: string[];
      specialties: string[];
      discipline_group: "build" | "plumb" | "level" | "other";
    }
  >
> {
  if (pros.length === 0) return [];
  const ids = pros.map((p) => p.id);
  const placeholders = ids.map(() => "?").join(", ");

  const techRows = await env.DB.prepare(
    `SELECT pro_id, tech FROM pro_tech_stacks WHERE pro_id IN (${placeholders})`,
  )
    .bind(...ids)
    .all<{ pro_id: string; tech: string }>();

  const specialtyRows = await env.DB.prepare(
    `SELECT pro_id, specialty FROM pro_specialties WHERE pro_id IN (${placeholders})`,
  )
    .bind(...ids)
    .all<{ pro_id: string; specialty: string }>();

  const techMap = new Map<string, string[]>();
  for (const row of techRows.results ?? []) {
    const list = techMap.get(row.pro_id) ?? [];
    list.push(row.tech);
    techMap.set(row.pro_id, list);
  }

  const specialtyMap = new Map<string, string[]>();
  for (const row of specialtyRows.results ?? []) {
    const list = specialtyMap.get(row.pro_id) ?? [];
    list.push(row.specialty);
    specialtyMap.set(row.pro_id, list);
  }

  return pros.map((pro) => {
    const discipline = String(pro.discipline ?? "");
    let discipline_group: "build" | "plumb" | "level" | "other" = "other";
    if (DISCIPLINE_GROUPS.build.includes(discipline)) discipline_group = "build";
    else if (DISCIPLINE_GROUPS.plumb.includes(discipline)) discipline_group = "plumb";
    else if (DISCIPLINE_GROUPS.level.includes(discipline)) discipline_group = "level";

    return {
      ...pro,
      tech_stacks: techMap.get(pro.id) ?? [],
      specialties: specialtyMap.get(pro.id) ?? [],
      discipline_group,
    };
  });
}

async function listListings(env: Env, url: URL): Promise<Response> {
  const disciplineParam =
    url.searchParams.get("discipline") ?? url.searchParams.get("group");
  const techParam = url.searchParams.get("tech") ?? url.searchParams.get("stack");
  const zoneParam =
    url.searchParams.get("zone") ??
    url.searchParams.get("specialty") ??
    url.searchParams.get("tag");

  const disciplines = resolveDisciplineFilter(disciplineParam);
  if (disciplineParam && !disciplines) {
    return json(
      {
        error:
          "Invalid discipline. Use build, plumb, level, or an exact discipline key.",
      },
      400,
    );
  }

  const tech = resolveTech(techParam);
  if (techParam && !tech) {
    return json({ error: "Invalid tech stack filter." }, 400);
  }

  const specialty = resolveZone(zoneParam);
  if (zoneParam && !specialty) {
    return json({ error: "Invalid zone / specialty filter." }, 400);
  }

  let query = `
    SELECT DISTINCT p.*
    FROM pros p
    LEFT JOIN pro_tech_stacks t ON t.pro_id = p.id
    LEFT JOIN pro_specialties s ON s.pro_id = p.id
    WHERE 1 = 1
  `;
  const binds: string[] = [];

  if (disciplines?.length) {
    query += ` AND p.discipline IN (${disciplines.map(() => "?").join(", ")})`;
    binds.push(...disciplines);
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
  const result = await (binds.length ? stmt.bind(...binds) : stmt).all<ProRow>();
  const listings = await attachTags(env, result.results ?? []);

  return json({
    listings,
    // Backward-compatible alias
    pros: listings,
    filters: {
      discipline: disciplineParam,
      tech: techParam,
      zone: zoneParam,
    },
    count: listings.length,
  });
}

async function createClaimOrApply(env: Env, request: Request): Promise<Response> {
  let body: JsonBody;
  try {
    body = (await request.json()) as JsonBody;
  } catch {
    return json({ error: "Invalid JSON body" }, 400);
  }

  const kind = String(body.kind ?? "").trim().toLowerCase();
  const firmName = String(body.firm_name ?? "").trim();
  const contactName = String(body.contact_name ?? "").trim();
  const email = String(body.email ?? "").trim().toLowerCase();
  const phone = body.phone ? String(body.phone).trim() : "";
  const website = body.website ? String(body.website).trim() : "";
  const message = body.message ? String(body.message).trim() : "";

  if (!["claim", "apply"].includes(kind)) {
    return json({ error: "kind must be 'claim' or 'apply'" }, 400);
  }
  if (!firmName || firmName.length < 2) {
    return json({ error: "firm_name is required" }, 400);
  }
  if (!contactName || contactName.length < 2) {
    return json({ error: "contact_name is required" }, 400);
  }
  if (!email || !normalizeEmail(email)) {
    return json({ error: "A valid email is required" }, 400);
  }
  if (firmName.length > 200 || contactName.length > 120 || email.length > 200) {
    return json({ error: "One or more fields exceed the allowed length" }, 400);
  }
  if (message.length > 2000) {
    return json({ error: "message is too long (max 2000 characters)" }, 400);
  }

  const techStacks = Array.isArray(body.tech_stacks)
    ? body.tech_stacks.map((t) => String(t))
    : [];
  const specialties = Array.isArray(body.specialties)
    ? body.specialties.map((s) => String(s))
    : [];

  const id = crypto.randomUUID();
  await env.DB.prepare(
    `INSERT INTO claim_applications (
      id, kind, target_pro_id, firm_name, contact_name, email, phone, website,
      discipline, license_type, license_number, tech_stacks_json, specialties_json, message
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
  )
    .bind(
      id,
      kind,
      body.target_pro_id ? String(body.target_pro_id) : null,
      firmName,
      contactName,
      email,
      phone || null,
      website || null,
      body.discipline ? String(body.discipline) : null,
      body.license_type ? String(body.license_type) : null,
      body.license_number ? String(body.license_number) : null,
      techStacks.length ? JSON.stringify(techStacks) : null,
      specialties.length ? JSON.stringify(specialties) : null,
      message || null,
    )
    .run();

  return json({ id, status: "pending", kind, firm_name: firmName }, 201);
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

    if (
      (url.pathname === "/api/listings" ||
        url.pathname === "/api/directory" ||
        url.pathname === "/api/pros") &&
      (request.method === "GET" || request.method === "HEAD")
    ) {
      if (request.method === "HEAD") {
        return new Response(null, {
          status: 200,
          headers: {
            "Content-Type": "application/json",
            ...corsHeaders,
          },
        });
      }
      return listListings(env, url);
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
