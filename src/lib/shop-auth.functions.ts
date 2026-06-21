import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

const signupSchema = z.object({
  name: z.string().trim().min(1).max(100),
  email: z.string().trim().email().max(255),
  phone: z.string().trim().min(6).max(40),
  password: z.string().min(6).max(200),
});

export const shopSignup = createServerFn({ method: "POST" })
  .inputValidator((data) => signupSchema.parse(data))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: existing } = await supabaseAdmin
      .from("shop_users").select("id").eq("email", data.email).maybeSingle();
    if (existing) throw new Error("An account with this email already exists");
    const { data: row, error } = await supabaseAdmin
      .from("shop_users")
      .insert({ name: data.name, email: data.email, phone: data.phone, password: data.password })
      .select("id, name, email, phone, avatar_url")
      .single();
    if (error) throw new Error(error.message);
    return row;
  });

const loginSchema = z.object({
  email: z.string().trim().email().max(255),
  password: z.string().min(1).max(200),
});

export const shopLogin = createServerFn({ method: "POST" })
  .inputValidator((data) => loginSchema.parse(data))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: row, error } = await supabaseAdmin
      .from("shop_users")
      .select("id, name, email, phone, password, avatar_url")
      .eq("email", data.email)
      .maybeSingle();
    if (error) throw new Error(error.message);
    if (!row || row.password !== data.password) throw new Error("Invalid email or password");
    return { id: row.id, name: row.name, email: row.email, phone: row.phone, avatar_url: (row as any).avatar_url ?? null };
  });