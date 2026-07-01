import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

export const ADMIN_EMAIL = "rafiuzzamansourov@gmail.com";

// Idempotently creates the hardcoded admin account and grants the admin role.
// Safe to call from the admin login page on mount — only succeeds for this one email.
export const seedAdminAccount = createServerFn({ method: "POST" }).handler(async () => {
  const ADMIN_PASSWORD = "hearifyy@business.com";
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

  // Find or create the auth user
  let userId: string | null = null;
  const { data: list, error: listErr } = await supabaseAdmin.auth.admin.listUsers({ page: 1, perPage: 200 });
  if (listErr) throw new Error(listErr.message);
  const existing = list.users.find((u) => u.email?.toLowerCase() === ADMIN_EMAIL);
  if (existing) {
    userId = existing.id;
    // Make sure the password is up-to-date with the configured one
    await supabaseAdmin.auth.admin.updateUserById(existing.id, { password: ADMIN_PASSWORD, email_confirm: true });
  } else {
    const { data: created, error: createErr } = await supabaseAdmin.auth.admin.createUser({
      email: ADMIN_EMAIL,
      password: ADMIN_PASSWORD,
      email_confirm: true,
    });
    if (createErr) throw new Error(createErr.message);
    userId = created.user?.id ?? null;
  }
  if (!userId) throw new Error("Could not provision admin user");

  // Grant admin role (ignore duplicate-key collisions)
  const { error: roleErr } = await supabaseAdmin
    .from("user_roles")
    .upsert({ user_id: userId, role: "admin" }, { onConflict: "user_id,role" });
  if (roleErr && !roleErr.message.includes("duplicate")) throw new Error(roleErr.message);

  return { ok: true };
});

// Lets the FIRST signed-in user claim the admin role.
// Once any admin exists, further calls are rejected.
export const claimFirstAdmin = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

    const { count, error: countErr } = await supabaseAdmin
      .from("user_roles")
      .select("*", { count: "exact", head: true })
      .eq("role", "admin");
    if (countErr) throw new Error(countErr.message);
    if ((count ?? 0) > 0) {
      throw new Error("An admin already exists. Contact the current admin.");
    }

    const { error } = await supabaseAdmin
      .from("user_roles")
      .insert({ user_id: context.userId, role: "admin" });
    if (error) throw new Error(error.message);
    return { ok: true };
  });

// Ensures the configured owner account always has admin access after signing in.
// The caller must be authenticated as the configured admin email.
export const ensureConfiguredAdmin = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

    const { data: authUser, error: userErr } = await supabaseAdmin.auth.admin.getUserById(context.userId);
    if (userErr) throw new Error(userErr.message);

    const email = authUser.user?.email?.trim().toLowerCase();
    if (email !== ADMIN_EMAIL) throw new Error("Only the configured admin account can access this panel");

    const { error } = await supabaseAdmin
      .from("user_roles")
      .upsert({ user_id: context.userId, role: "admin" }, { onConflict: "user_id,role" });
    if (error) throw new Error(error.message);
    return { ok: true };
  });