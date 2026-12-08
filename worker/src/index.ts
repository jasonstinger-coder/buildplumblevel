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

/** Extension → MIME for Workers static assets that may arrive as octet-stream. */
const EXT_MIME: Record<string, string> = {
  ".html": "text/html; charset=utf-8",
  ".htm": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".svg": "image/svg+xml",
  ".json": "application/json",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".gif": "image/gif",
  ".ico": "image/x-icon",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
  ".map": "application/json",
  ".txt": "text/plain; charset=utf-8",
  ".xml": "application/xml",
};

function mimeForPath(pathname: string): string | null {
  const lower = pathname.toLowerCase();
  const leaf = lower.split("/").pop() || "";
  const dot = leaf.lastIndexOf(".");
  if (dot >= 0) {
    return EXT_MIME[leaf.slice(dot)] ?? null;
  }
  // `/` and SPA client routes (no file extension) → HTML
  return "text/html; charset=utf-8";
}

function withCorrectedContentType(
  pathname: string,
  response: Response,
): Response {
  const current = response.headers.get("Content-Type") || "";
  if (current && !current.includes("application/octet-stream")) {
    return response;
  }
  const mime = mimeForPath(pathname);
  if (!mime) return response;

  const headers = new Headers(response.headers);
  headers.set("Content-Type", mime);
  headers.delete("Content-Disposition");
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}

async function serveAssets(request: Request, env: Env): Promise<Response> {
  if (!env.ASSETS) {
    return json({ error: "Not found" }, 404);
  }
  const url = new URL(request.url);
  const response = await env.ASSETS.fetch(request);
  return withCorrectedContentType(url.pathname, response);
}

const PUBLIC_LISTING_COLUMNS = `
  id,
  slug,
  firm_name,
  discipline,
  specialty,
  city,
  zip,
  status,
  website_url,
  public_phone,
  public_email,
  tech_stack,
  zone_tags
`;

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

function parseJsonArray(raw: unknown): string[] {
  if (Array.isArray(raw)) return raw.map((v) => String(v)).filter(Boolean);
  if (typeof raw === "string" && raw.trim()) {
    try {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed.map((v) => String(v)).filter(Boolean);
    } catch {
      return raw
        .split(",")
        .map((v) => v.trim())
        .filter(Boolean);
    }
  }
  return [];
}

type ListingRow = Record<string, unknown>;

function shapePublicListing(row: ListingRow) {
  return {
    id: row.id,
    slug: row.slug,
    firm_name: row.firm_name,
    discipline: row.discipline,
    specialty: row.specialty,
    city: row.city,
    zip: row.zip,
    status: row.status,
    website_url: row.website_url,
    public_phone: row.public_phone,
    public_email: row.public_email,
    tech_stack: parseJsonArray(row.tech_stack),
    zone_tags: parseJsonArray(row.zone_tags),
  };
}

async function listListings(env: Env, url: URL): Promise<Response> {
  const discipline = (url.searchParams.get("discipline") || "").trim();
  const q = (url.searchParams.get("q") || url.searchParams.get("search") || "")
    .trim()
    .toLowerCase();
  const status = (url.searchParams.get("status") || "").trim().toLowerCase();

  let query = `SELECT ${PUBLIC_LISTING_COLUMNS} FROM listings WHERE 1 = 1`;
  const binds: string[] = [];

  if (discipline && discipline.toLowerCase() !== "all") {
    const normalized =
      discipline.charAt(0).toUpperCase() + discipline.slice(1).toLowerCase();
    if (!["Build", "Plumb", "Level"].includes(normalized)) {
      return json({ error: "Invalid discipline. Use Build, Plumb, or Level." }, 400);
    }
    query += ` AND discipline = ?`;
    binds.push(normalized);
  }

  if (status) {
    if (!["unclaimed", "verified", "featured"].includes(status)) {
      return json({ error: "Invalid status filter." }, 400);
    }
    query += ` AND status = ?`;
    binds.push(status);
  }

  if (q) {
    query += ` AND (
      lower(firm_name) LIKE ? OR
      lower(COALESCE(specialty, '')) LIKE ? OR
      lower(COALESCE(city, '')) LIKE ?
    )`;
    const like = `%${q}%`;
    binds.push(like, like, like);
  }

  query += ` ORDER BY
    CASE status WHEN 'featured' THEN 0 WHEN 'verified' THEN 1 ELSE 2 END,
    firm_name ASC
    LIMIT 200`;

  const stmt = env.DB.prepare(query);
  const result = await (binds.length ? stmt.bind(...binds) : stmt).all<ListingRow>();
  const listings = (result.results ?? []).map(shapePublicListing);

  // Hard privacy assertion: never include private CRM keys
  for (const item of listings) {
    for (const banned of [
      "contact_name",
      "private_phone",
      "private_email",
      "it_opportunity_note",
    ] as const) {
      if (banned in item) {
        return json({ error: "Privacy guard failed" }, 500);
      }
    }
  }

  return json({
    listings,
    count: listings.length,
    filters: {
      discipline: discipline || "all",
      q: q || null,
      status: status || null,
    },
  });
}

async function createClaimOrApply(env: Env, request: Request): Promise<Response> {
  let body: JsonBody;
  try {
    body = (await request.json()) as JsonBody;
  } catch {
    return json({ error: "Invalid JSON body" }, 400);
  }

  const kind = String(body.kind ?? "claim").trim().toLowerCase() || "claim";
  const firmName = String(body.firm_name ?? "").trim();
  const contactName = String(body.contact_name ?? "").trim();
  const email = String(body.email ?? body.work_email ?? "").trim().toLowerCase();
  const phone = String(body.phone ?? "").trim();
  const websiteUrl = String(body.website_url ?? body.website ?? "").trim();
  const discipline = String(body.discipline ?? "").trim();
  const notes = String(body.notes ?? body.message ?? "").trim();
  const listingId = body.listing_id ? String(body.listing_id) : "";
  const techStack = parseJsonArray(body.tech_stack ?? body.tech_stacks);
  const zoneTags = parseJsonArray(body.zone_tags ?? body.specialties);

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
    return json({ error: "A valid work email is required" }, 400);
  }
  if (!phone) {
    return json({ error: "phone is required" }, 400);
  }
  if (!websiteUrl) {
    return json({ error: "website_url is required" }, 400);
  }
  if (notes.length > 2000) {
    return json({ error: "notes is too long (max 2000 characters)" }, 400);
  }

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
      listingId || null,
      firmName,
      contactName,
      email,
      phone,
      websiteUrl,
      discipline || null,
      null,
      null,
      techStack.length ? JSON.stringify(techStack) : null,
      zoneTags.length ? JSON.stringify(zoneTags) : null,
      notes || null,
    )
    .run();

  return json(
    {
      id,
      status: "pending",
      kind,
      firm_name: firmName,
      website_url: websiteUrl,
    },
    201,
  );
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
          headers: { "Content-Type": "application/json", ...corsHeaders },
        });
      }
      return listListings(env, url);
    }

    if (url.pathname === "/api/claim-apply" && request.method === "POST") {
      return createClaimOrApply(env, request);
    }

    return serveAssets(request, env);
  },
};
