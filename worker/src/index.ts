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
  let assetRequest = request;
  if (url.pathname === "/directory" || url.pathname === "/directory/") {
    const rewritten = new URL(request.url);
    rewritten.pathname = "/directory.html";
    assetRequest = new Request(rewritten.toString(), request);
  }
  const response = await env.ASSETS.fetch(assetRequest);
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

type HandoffSlotId =
  | "build_architect"
  | "plumb_structural"
  | "plumb_civil_grading"
  | "plumb_geotech"
  | "plumb_dehq_owts"
  | "level_gc"
  | "level_site_underground_septic";

const HANDOFF_SLOT_META: Record<
  HandoffSlotId,
  { pillar: "Build" | "Plumb" | "Level"; label: string }
> = {
  build_architect: { pillar: "Build", label: "Architect / Designer" },
  plumb_structural: { pillar: "Plumb", label: "Structural" },
  plumb_civil_grading: { pillar: "Plumb", label: "Civil / Grading" },
  plumb_geotech: { pillar: "Plumb", label: "Geotech" },
  plumb_dehq_owts: { pillar: "Plumb", label: "DEHQ OWTS" },
  level_gc: { pillar: "Level", label: "General Contractor" },
  level_site_underground_septic: {
    pillar: "Level",
    label: "Site / Underground / Septic",
  },
};

const EAST_MOUNTAIN_HINTS = [
  "descanso",
  "ramona",
  "alpine",
  "lakeside",
  "santee",
  "poway",
  "el cajon",
  "la mesa",
  "julian",
  "pine valley",
  "campo",
  "jacumba",
  "boulevard",
  "east county",
  "mountain",
  "rural county",
];

function extractLicenseDisplay(
  firmName: unknown,
  specialty: unknown,
): string | null {
  const specialtyText = String(specialty ?? "");
  const firmText = String(firmName ?? "");
  const paren = specialtyText.match(/\(([^)]+)\)/);
  if (paren && /DEHQ|REHS|PE|CEG|GEG|CSLB|AIA|\bC\s*\d+/i.test(paren[1])) {
    return paren[1].trim();
  }
  const fromName = firmText.match(
    /,\s*((?:REHS|P\.?E\.?|CEG|AIA|CSLB)[^,]*)/i,
  );
  if (fromName) return fromName[1].trim();
  return null;
}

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
    license_display: extractLicenseDisplay(row.firm_name, row.specialty),
  };
}

function assertNoPrivateFields(
  listings: ReturnType<typeof shapePublicListing>[],
): Response | null {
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
  return null;
}

function classifyHandoffSlots(listing: {
  discipline: unknown;
  specialty?: unknown;
  zone_tags?: string[];
}): HandoffSlotId[] {
  const discipline = String(listing.discipline ?? "");
  const specialty = String(listing.specialty ?? "").toLowerCase();
  const zones = (listing.zone_tags ?? []).map((z) => z.toLowerCase()).join(" ");
  const blob = `${specialty} ${zones}`;
  const slots: HandoffSlotId[] = [];

  if (discipline === "Build") {
    if (/architect|designer/.test(specialty) || !specialty) {
      slots.push("build_architect");
    }
    return slots;
  }

  if (discipline === "Plumb") {
    if (/owts|septic|percolation|dehq/.test(blob)) {
      slots.push("plumb_dehq_owts");
    }
    if (/structural/.test(specialty)) {
      slots.push("plumb_structural");
    }
    if (
      /geotech|soils|geologist|ceg/.test(specialty) &&
      !slots.includes("plumb_dehq_owts")
    ) {
      slots.push("plumb_geotech");
    } else if (/geotech|soils|geologist|ceg/.test(specialty)) {
      // OWTS geologists also appear under geotech when dual-tagged
      if (!slots.includes("plumb_geotech")) slots.push("plumb_geotech");
    }
    if (
      /civil|land surveyor|land planner|land development|grading/.test(
        specialty,
      ) &&
      !/owts|septic/.test(specialty)
    ) {
      slots.push("plumb_civil_grading");
    } else if (
      /civil/.test(specialty) &&
      /owts|septic/.test(specialty) &&
      !slots.includes("plumb_civil_grading")
    ) {
      // Civil + OWTS firms stay primary in DEHQ slot; still useful for civil pick lists
      slots.push("plumb_civil_grading");
    }
    if (slots.length === 0) slots.push("plumb_civil_grading");
    return slots;
  }

  if (discipline === "Level") {
    if (/septic|owts|underground|site grading|landscape|masonry/.test(blob)) {
      slots.push("level_site_underground_septic");
    }
    if (
      /general contractor|design-build|construction consulting|structural remodel|remodel|beam|wall removal|trade services|new construction|new build/.test(
        specialty,
      ) ||
      slots.length === 0
    ) {
      if (!/septic|owts|underground|site grading/.test(specialty)) {
        slots.push("level_gc");
      } else if (slots.length === 0) {
        slots.push("level_site_underground_septic");
      }
    }
    return slots;
  }

  return slots;
}

function matchesRegion(
  listing: {
    city?: unknown;
    zip?: unknown;
    zone_tags?: string[];
    specialty?: unknown;
  },
  region: string,
): boolean {
  const normalized = region.trim().toLowerCase();
  if (!normalized || normalized === "all") return true;
  const city = String(listing.city ?? "").toLowerCase();
  const zip = String(listing.zip ?? "");
  const zones = (listing.zone_tags ?? []).map((z) => z.toLowerCase()).join(" ");
  const specialty = String(listing.specialty ?? "").toLowerCase();
  const hay = `${city} ${zip} ${zones} ${specialty}`;

  if (
    normalized === "east" ||
    normalized === "east-county" ||
    normalized === "mountain" ||
    normalized === "east-mountain" ||
    normalized === "mountain-east"
  ) {
    return EAST_MOUNTAIN_HINTS.some((hint) => hay.includes(hint));
  }
  if (normalized === "coastal" || normalized === "coast") {
    return /la jolla|solana|cardiff|encinitas|oceanside|carlsbad|coronado|del mar|92037|92075|92007|92024|92054|92008|92118/.test(
      hay,
    );
  }
  if (normalized === "city" || normalized === "city-of-san-diego") {
    return /san diego/.test(city) && !/county|north county/.test(city);
  }
  return hay.includes(normalized);
}

async function queryPublicListings(
  env: Env,
  filters: {
    discipline?: string;
    q?: string;
    status?: string;
    specialty?: string;
    region?: string;
    pillar?: string;
    slot?: string;
  },
): Promise<
  | { ok: true; listings: ReturnType<typeof shapePublicListing>[] }
  | { ok: false; response: Response }
> {
  const discipline = (filters.discipline || "").trim();
  const q = (filters.q || "").trim().toLowerCase();
  const status = (filters.status || "").trim().toLowerCase();
  const specialty = (filters.specialty || "").trim().toLowerCase();
  const region = (filters.region || "").trim();
  const pillar = (filters.pillar || "").trim();
  const slot = (filters.slot || "").trim() as HandoffSlotId | "";

  let query = `SELECT ${PUBLIC_LISTING_COLUMNS} FROM listings WHERE 1 = 1`;
  const binds: string[] = [];

  const disciplineFilter = pillar || discipline;
  if (disciplineFilter && disciplineFilter.toLowerCase() !== "all") {
    const normalized =
      disciplineFilter.charAt(0).toUpperCase() +
      disciplineFilter.slice(1).toLowerCase();
    if (!["Build", "Plumb", "Level"].includes(normalized)) {
      return {
        ok: false,
        response: json(
          { error: "Invalid discipline. Use Build, Plumb, or Level." },
          400,
        ),
      };
    }
    query += ` AND discipline = ?`;
    binds.push(normalized);
  }

  if (status) {
    if (!["unclaimed", "verified", "featured"].includes(status)) {
      return {
        ok: false,
        response: json({ error: "Invalid status filter." }, 400),
      };
    }
    query += ` AND status = ?`;
    binds.push(status);
  }

  if (q) {
    query += ` AND (
      lower(firm_name) LIKE ? OR
      lower(COALESCE(specialty, '')) LIKE ? OR
      lower(COALESCE(city, '')) LIKE ? OR
      lower(COALESCE(zone_tags, '')) LIKE ? OR
      lower(COALESCE(tech_stack, '')) LIKE ?
    )`;
    const like = `%${q}%`;
    binds.push(like, like, like, like, like);
  }

  if (specialty) {
    query += ` AND lower(COALESCE(specialty, '')) LIKE ?`;
    binds.push(`%${specialty}%`);
  }

  query += ` ORDER BY
    CASE status WHEN 'featured' THEN 0 WHEN 'verified' THEN 1 ELSE 2 END,
    firm_name ASC
    LIMIT 200`;

  const stmt = env.DB.prepare(query);
  const result = await (binds.length ? stmt.bind(...binds) : stmt).all<ListingRow>();
  let listings = (result.results ?? []).map(shapePublicListing);

  const privacyError = assertNoPrivateFields(listings);
  if (privacyError) return { ok: false, response: privacyError };

  if (region) {
    listings = listings.filter((row) => matchesRegion(row, region));
  }

  if (slot) {
    if (!(slot in HANDOFF_SLOT_META)) {
      return {
        ok: false,
        response: json({ error: "Invalid handoff slot filter." }, 400),
      };
    }
    listings = listings.filter((row) =>
      classifyHandoffSlots(row).includes(slot),
    );
  }

  return { ok: true, listings };
}

async function listListings(env: Env, url: URL): Promise<Response> {
  const discipline = (url.searchParams.get("discipline") || "").trim();
  const q = (url.searchParams.get("q") || url.searchParams.get("search") || "")
    .trim()
    .toLowerCase();
  const status = (url.searchParams.get("status") || "").trim().toLowerCase();
  const specialty = (url.searchParams.get("specialty") || "").trim();
  const region =
    (url.searchParams.get("region") || url.searchParams.get("city") || "").trim();
  const pillar = (url.searchParams.get("pillar") || "").trim();
  const slot = (url.searchParams.get("slot") || "").trim();

  const result = await queryPublicListings(env, {
    discipline,
    q,
    status,
    specialty,
    region,
    pillar,
    slot,
  });
  if (!result.ok) return result.response;

  const grouped = {
    Build: result.listings.filter((row) => row.discipline === "Build"),
    Plumb: result.listings.filter((row) => row.discipline === "Plumb"),
    Level: result.listings.filter((row) => row.discipline === "Level"),
  };

  return json({
    firms: result.listings,
    listings: result.listings,
    count: result.listings.length,
    grouped,
    filters: {
      discipline: discipline || pillar || "all",
      q: q || null,
      status: status || null,
      specialty: specialty || null,
      region: region || null,
      pillar: pillar || null,
      slot: slot || null,
    },
  });
}

async function listHandoffOptions(env: Env, url: URL): Promise<Response> {
  const region = (url.searchParams.get("region") || "").trim();
  const q = (url.searchParams.get("q") || url.searchParams.get("search") || "")
    .trim()
    .toLowerCase();
  const status = (url.searchParams.get("status") || "").trim().toLowerCase();

  const result = await queryPublicListings(env, { region, q, status });
  if (!result.ok) return result.response;

  const slots = Object.fromEntries(
    (Object.keys(HANDOFF_SLOT_META) as HandoffSlotId[]).map((id) => [
      id,
      {
        ...HANDOFF_SLOT_META[id],
        id,
        firms: [] as ReturnType<typeof shapePublicListing>[],
      },
    ]),
  ) as Record<
    HandoffSlotId,
    {
      id: HandoffSlotId;
      pillar: "Build" | "Plumb" | "Level";
      label: string;
      firms: ReturnType<typeof shapePublicListing>[];
    }
  >;

  for (const listing of result.listings) {
    for (const slotId of classifyHandoffSlots(listing)) {
      slots[slotId].firms.push(listing);
    }
  }

  const byPillar = {
    Build: result.listings.filter((row) => row.discipline === "Build"),
    Plumb: result.listings.filter((row) => row.discipline === "Plumb"),
    Level: result.listings.filter((row) => row.discipline === "Level"),
  };

  return json({
    count: result.listings.length,
    listings: result.listings,
    by_pillar: byPillar,
    slots,
    slot_order: Object.keys(HANDOFF_SLOT_META),
    reference_stacks: {
      descanso: {
        label: "Descanso Reference Stack",
        project: {
          project_name: "Descanso Reference Parcel",
          jurisdiction: "unincorporated-county",
          timeline: "pre-design",
        },
        selections: {
          build_architect: "gene-cipparone-architect-inc",
          plumb_structural: "lovelace-engineering",
          plumb_dehq_owts: "gary-maxwell-rehs",
          level_site_underground_septic: "accurate-underground-grading",
        },
      },
    },
    filters: {
      region: region || null,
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

const LICENSE_TYPES = ["AIA", "PE", "CSLB"] as const;
const INTRO_TIMELINES = [
  "pre-design",
  "schematic",
  "permit-ready",
  "under-construction",
] as const;

async function readJson(request: Request): Promise<JsonBody | Response> {
  try {
    return (await request.json()) as JsonBody;
  } catch {
    return json({ error: "Invalid JSON body" }, 400);
  }
}

async function listingExists(env: Env, firmId: string): Promise<boolean> {
  const row = await env.DB.prepare(`SELECT id FROM listings WHERE id = ? LIMIT 1`)
    .bind(firmId)
    .first();
  return Boolean(row);
}

async function createClaim(env: Env, request: Request): Promise<Response> {
  const body = await readJson(request);
  if (body instanceof Response) return body;

  const firmId = String(body.firm_id ?? body.listing_id ?? "").trim();
  const contactName = String(body.contact_name ?? "").trim();
  const email = String(body.email ?? body.work_email ?? "").trim().toLowerCase();
  const phone = String(body.phone ?? "").trim();
  const licenseType = String(body.license_type ?? "").trim().toUpperCase();
  const licenseNumber = String(body.license_number ?? "").trim();
  const notes = String(body.notes ?? body.message ?? "").trim();

  if (!firmId) return json({ error: "firm_id is required" }, 400);
  if (!contactName || contactName.length < 2) {
    return json({ error: "contact_name is required" }, 400);
  }
  if (!email || !normalizeEmail(email)) {
    return json({ error: "A valid work email is required" }, 400);
  }
  if (phone.replace(/\D/g, "").length < 7) {
    return json({ error: "A valid phone number is required" }, 400);
  }
  if (!LICENSE_TYPES.includes(licenseType as (typeof LICENSE_TYPES)[number])) {
    return json({ error: "license_type must be AIA, PE, or CSLB" }, 400);
  }
  if (licenseNumber.length < 3 || licenseNumber.length > 40) {
    return json({ error: "license_number is required" }, 400);
  }
  if (notes.length > 2000) {
    return json({ error: "notes is too long (max 2000 characters)" }, 400);
  }
  if (!(await listingExists(env, firmId))) {
    return json({ error: "Firm not found" }, 404);
  }

  const id = crypto.randomUUID();
  const row = await env.DB.prepare(
    `INSERT INTO claims (
      id, firm_id, contact_name, email, phone, license_type, license_number, notes
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    RETURNING id, firm_id, created_at`,
  )
    .bind(
      id,
      firmId,
      contactName,
      email,
      phone,
      licenseType,
      licenseNumber,
      notes || null,
    )
    .first<{ id: string; firm_id: string; created_at: string }>();

  return json(
    {
      id: row?.id ?? id,
      firm_id: row?.firm_id ?? firmId,
      created_at: row?.created_at ?? null,
      status: "pending",
    },
    201,
  );
}

async function createIntro(env: Env, request: Request): Promise<Response> {
  const body = await readJson(request);
  if (body instanceof Response) return body;

  const firmId = String(body.firm_id ?? body.listing_id ?? "").trim();
  const projectAddress = String(
    body.project_address ?? body.address ?? body.apn ?? "",
  ).trim();
  const scope = String(body.scope ?? "").trim();
  const timeline = String(body.timeline ?? body.target_timeline ?? "").trim();
  const requesterName = String(
    body.requester_name ?? body.contact_name ?? "",
  ).trim();
  const requesterEmail = String(
    body.requester_email ?? body.email ?? "",
  )
    .trim()
    .toLowerCase();
  const requesterPhone = String(body.requester_phone ?? body.phone ?? "").trim();

  if (!firmId) return json({ error: "firm_id is required" }, 400);
  if (projectAddress.length < 4) {
    return json({ error: "project_address or APN is required" }, 400);
  }
  if (scope.length < 4) return json({ error: "scope is required" }, 400);
  if (scope.length > 2000) {
    return json({ error: "scope is too long (max 2000 characters)" }, 400);
  }
  if (!INTRO_TIMELINES.includes(timeline as (typeof INTRO_TIMELINES)[number])) {
    return json(
      {
        error:
          "timeline must be pre-design, schematic, permit-ready, or under-construction",
      },
      400,
    );
  }
  if (!requesterName || requesterName.length < 2) {
    return json({ error: "requester_name is required" }, 400);
  }
  if (!requesterEmail || !normalizeEmail(requesterEmail)) {
    return json({ error: "A valid requester email is required" }, 400);
  }
  if (requesterPhone && requesterPhone.replace(/\D/g, "").length < 7) {
    return json({ error: "requester_phone is not a valid phone number" }, 400);
  }
  if (!(await listingExists(env, firmId))) {
    return json({ error: "Firm not found" }, 404);
  }

  const id = crypto.randomUUID();
  const row = await env.DB.prepare(
    `INSERT INTO project_intros (
      id, firm_id, project_address, scope, timeline,
      requester_name, requester_email, requester_phone
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    RETURNING id, firm_id, created_at`,
  )
    .bind(
      id,
      firmId,
      projectAddress,
      scope,
      timeline,
      requesterName,
      requesterEmail,
      requesterPhone || null,
    )
    .first<{ id: string; firm_id: string; created_at: string }>();

  return json(
    {
      id: row?.id ?? id,
      firm_id: row?.firm_id ?? firmId,
      created_at: row?.created_at ?? null,
      status: "received",
    },
    201,
  );
}

const APPLY_DISCIPLINES = ["Build", "Plumb", "Level"] as const;

async function createApplication(env: Env, request: Request): Promise<Response> {
  const body = await readJson(request);
  if (body instanceof Response) return body;

  const firmName = String(body.firm_name ?? "").trim();
  const disciplineRaw = String(body.discipline ?? "").trim();
  const discipline =
    disciplineRaw.charAt(0).toUpperCase() + disciplineRaw.slice(1).toLowerCase();
  const city = String(body.city ?? "").trim();
  const licenseType = String(body.license_type ?? "").trim().toUpperCase();
  const licenseNumber = String(body.license_number ?? body.license ?? "").trim();
  const website = String(body.website_url ?? body.website ?? "").trim();
  const contactName = String(body.contact_name ?? "").trim();
  const email = String(body.email ?? body.work_email ?? "").trim().toLowerCase();
  const phone = String(body.phone ?? "").trim();
  const techStack = parseJsonArray(body.tech_stack ?? body.tech_stacks);
  const notes = String(body.notes ?? "").trim();

  if (!firmName || firmName.length < 2) {
    return json({ error: "firm_name is required" }, 400);
  }
  if (!APPLY_DISCIPLINES.includes(discipline as (typeof APPLY_DISCIPLINES)[number])) {
    return json({ error: "discipline must be Build, Plumb, or Level" }, 400);
  }
  if (city.length < 2) return json({ error: "city is required" }, 400);
  if (!LICENSE_TYPES.includes(licenseType as (typeof LICENSE_TYPES)[number])) {
    return json({ error: "license_type must be AIA, PE, or CSLB" }, 400);
  }
  if (licenseNumber.length < 3 || licenseNumber.length > 40) {
    return json({ error: "license_number is required" }, 400);
  }
  if (!website || !/^https?:\/\/.+\..+/.test(website)) {
    return json({ error: "A valid website_url is required" }, 400);
  }
  if (!contactName || contactName.length < 2) {
    return json({ error: "contact_name is required" }, 400);
  }
  if (!email || !normalizeEmail(email)) {
    return json({ error: "A valid work email is required" }, 400);
  }
  if (phone.replace(/\D/g, "").length < 7) {
    return json({ error: "A valid phone number is required" }, 400);
  }
  if (notes.length > 2000) {
    return json({ error: "notes is too long (max 2000 characters)" }, 400);
  }

  const id = crypto.randomUUID();
  const row = await env.DB.prepare(
    `INSERT INTO firm_applications (
      id, firm_name, discipline, city, license_type, license_number, website,
      tech_stack, contact_name, email, phone, notes
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    RETURNING id, created_at`,
  )
    .bind(
      id,
      firmName,
      discipline,
      city,
      licenseType,
      licenseNumber,
      website,
      techStack.length ? JSON.stringify(techStack) : null,
      contactName,
      email,
      phone,
      notes || null,
    )
    .first<{ id: string; created_at: string }>();

  return json(
    {
      id: row?.id ?? id,
      created_at: row?.created_at ?? null,
      status: "pending",
      firm_name: firmName,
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
        url.pathname === "/api/pros" ||
        url.pathname === "/api/firms") &&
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

    if (
      url.pathname === "/api/handoff/options" &&
      (request.method === "GET" || request.method === "HEAD")
    ) {
      if (request.method === "HEAD") {
        return new Response(null, {
          status: 200,
          headers: { "Content-Type": "application/json", ...corsHeaders },
        });
      }
      return listHandoffOptions(env, url);
    }

    if (url.pathname === "/api/claim-apply" && request.method === "POST") {
      return createClaimOrApply(env, request);
    }

    if (url.pathname === "/api/claims" && request.method === "POST") {
      return createClaim(env, request);
    }

    if (url.pathname === "/api/intros" && request.method === "POST") {
      return createIntro(env, request);
    }

    if (url.pathname === "/api/apply" && request.method === "POST") {
      return createApplication(env, request);
    }

    return serveAssets(request, env);
  },
};
