import { Hono } from "npm:hono";
import { cors } from "npm:hono/cors";
import { logger } from "npm:hono/logger";
import * as kv from "./kv_store.tsx";
import { createClient } from "jsr:@supabase/supabase-js@2.49.8";

const app = new Hono();

// Helper to get Supabase client safely
const getSupabase = () => {
  const url = Deno.env.get("SUPABASE_URL");
  const key = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!url || !key) {
    throw new Error("Missing Supabase environment variables");
  }
  return createClient(url, key);
};

const getBearerToken = (c: any): string | null => {
  const auth = c.req.header("Authorization") || c.req.header("authorization");
  if (!auth) return null;
  const match = auth.match(/^Bearer\s+(.+)$/i);
  return match?.[1] ?? null;
};

const requireAdmin = async (c: any) => {
  const token = getBearerToken(c);
  if (!token) {
    return { ok: false as const, res: c.json({ error: "Unauthorized" }, 401) };
  }

  const supabase = getSupabase();
  const { data: userData, error: userError } = await supabase.auth.getUser(token);
  if (userError || !userData?.user) {
    return { ok: false as const, res: c.json({ error: "Unauthorized" }, 401) };
  }

  const userId = userData.user.id;
  const { data: adminRow, error: adminError } = await supabase
    .from("admin_users")
    .select("user_id")
    .eq("user_id", userId)
    .maybeSingle();

  if (adminError) {
    console.error("Admin check error:", adminError);
    return { ok: false as const, res: c.json({ error: "Internal Server Error" }, 500) };
  }

  if (!adminRow) {
    return { ok: false as const, res: c.json({ error: "Forbidden" }, 403) };
  }

  return { ok: true as const, supabase };
};

const BUCKET_NAME = "make-900d9680-images";

// Enable logger
app.use('*', logger(console.log));

// Enable CORS for all routes and methods
app.use(
  "/*",
  cors({
    origin: "*",
    allowHeaders: ["Content-Type", "Authorization"],
    allowMethods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    exposeHeaders: ["Content-Length"],
    maxAge: 600,
  }),
);

// Health check endpoint
app.get("/make-server-900d9680/health", (c) => {
  return c.json({ status: "ok" });
});

// Content Endpoints
app.get("/make-server-900d9680/content", async (c) => {
  try {
    const data = await kv.get("app_content");
    return c.json(data || null);
  } catch (e) {
    console.error("Error fetching content:", e);
    return c.json({ error: e.message }, 500);
  }
});

app.post("/make-server-900d9680/content", async (c) => {
  const guard = await requireAdmin(c);
  if (!guard.ok) return guard.res;
  try {
    const body = await c.req.json();
    await kv.set("app_content", body);
    return c.json({ success: true });
  } catch (e) {
    console.error("Error saving content:", e);
    return c.json({ error: e.message }, 500);
  }
});

// Image Proxy Endpoint
app.get("/make-server-900d9680/image/:filename", async (c) => {
  const filename = c.req.param("filename");
  const supabase = getSupabase();
  
  try {
    const { data, error } = await supabase.storage
      .from(BUCKET_NAME)
      .createSignedUrl(filename, 60 * 60); // 1 hour validity

    if (error || !data) {
      console.error("Error creating signed url:", error);
      return c.text("Image not found", 404);
    }

    return c.redirect(data.signedUrl);
  } catch (e) {
    console.error("Proxy error:", e);
    return c.text("Internal Server Error", 500);
  }
});

// Upload Endpoint
app.post("/make-server-900d9680/upload", async (c) => {
  try {
    const guard = await requireAdmin(c);
    if (!guard.ok) return guard.res;

    const supabase = guard.supabase;
    const body = await c.req.parseBody();
    const file = body['file'];
    
    if (file instanceof File) {
      // Ensure bucket exists
      const { data: buckets } = await supabase.storage.listBuckets();
      const bucketExists = buckets?.some(b => b.name === BUCKET_NAME);
      
      if (!bucketExists) {
        // Create a PRIVATE bucket for images
        await supabase.storage.createBucket(BUCKET_NAME, {
          public: false,
          fileSizeLimit: 10485760, // 10MB
          allowedMimeTypes: ['image/png', 'image/jpeg', 'image/gif', 'image/svg+xml', 'image/webp']
        });
      }

      const fileName = `${Date.now()}_${file.name.replace(/[^a-zA-Z0-9.-]/g, '_')}`;
      const { error: uploadError } = await supabase.storage
        .from(BUCKET_NAME)
        .upload(fileName, file, {
          contentType: file.type,
          upsert: true
        });

      if (uploadError) {
        throw uploadError;
      }

      // Return Proxy URL instead of Public URL
      const reqUrl = new URL(c.req.url);
      // Construct the proxy URL manually to be safe, ensuring correct path structure
      // reqUrl.origin will be the function domain (e.g. https://project.supabase.co)
      // We replace the current path with the image path
      const proxyUrl = `${reqUrl.origin}/functions/v1/make-server-900d9680/image/${fileName}`;
      
      return c.json({ url: proxyUrl });
    }
    
    return c.json({ error: "No file provided" }, 400);
  } catch (e) {
    console.error("Upload error:", e);
    return c.json({ error: e.message }, 500);
  }
});

// Leads Endpoint (public - create)
app.post("/make-server-900d9680/leads", async (c) => {
  try {
    const supabase = getSupabase();
    const body = await c.req.json();

    const name = String(body?.name ?? "").trim();
    const email = String(body?.email ?? "").trim();
    const company = String(body?.company ?? "").trim();
    const phone = String(body?.phone ?? "").trim();
    const message = String(body?.message ?? "").trim();

    if (!name || !email || !message) {
      return c.json({ error: "name, email, message are required" }, 400);
    }
    if (name.length > 100 || email.length > 255 || company.length > 255 || phone.length > 50 || message.length > 5000) {
      return c.json({ error: "Input too long" }, 400);
    }

    const { error } = await supabase.from("leads").insert({
      name,
      email,
      company: company || null,
      phone: phone || null,
      message,
      source: "website",
      status: "pending",
    });

    if (error) {
      console.error("Lead insert error:", error);
      return c.json({ error: "Failed to save lead" }, 500);
    }

    return c.json({ success: true });
  } catch (e) {
    console.error("Lead endpoint error:", e);
    return c.json({ error: e.message }, 500);
  }
});

// Leads List (admin only)
app.get("/make-server-900d9680/leads", async (c) => {
  try {
    const guard = await requireAdmin(c);
    if (!guard.ok) return guard.res;

    const supabase = guard.supabase;
    const { data, error } = await supabase
      .from("leads")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Leads fetch error:", error);
      return c.json({ error: "Failed to fetch leads" }, 500);
    }

    return c.json(data || []);
  } catch (e) {
    console.error("Leads list error:", e);
    return c.json({ error: e.message }, 500);
  }
});

// Lead Update Status (admin only)
app.patch("/make-server-900d9680/leads/:id", async (c) => {
  try {
    const guard = await requireAdmin(c);
    if (!guard.ok) return guard.res;

    const supabase = guard.supabase;
    const id = c.req.param("id");
    const body = await c.req.json();
    const status = body?.status;

    if (!status || !["pending", "in_progress", "completed", "cancelled"].includes(status)) {
      return c.json({ error: "Invalid status" }, 400);
    }

    const { error } = await supabase
      .from("leads")
      .update({ status, updated_at: new Date().toISOString() })
      .eq("id", id);

    if (error) {
      console.error("Lead update error:", error);
      return c.json({ error: "Failed to update lead" }, 500);
    }

    return c.json({ success: true });
  } catch (e) {
    console.error("Lead update error:", e);
    return c.json({ error: e.message }, 500);
  }
});

// Lead Delete (admin only)
app.delete("/make-server-900d9680/leads/:id", async (c) => {
  try {
    const guard = await requireAdmin(c);
    if (!guard.ok) return guard.res;

    const supabase = guard.supabase;
    const id = c.req.param("id");

    const { error } = await supabase
      .from("leads")
      .delete()
      .eq("id", id);

    if (error) {
      console.error("Lead delete error:", error);
      return c.json({ error: "Failed to delete lead" }, 500);
    }

    return c.json({ success: true });
  } catch (e) {
    console.error("Lead delete error:", e);
    return c.json({ error: e.message }, 500);
  }
});

Deno.serve(app.fetch);