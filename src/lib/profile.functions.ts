import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

const profileSchema = z.object({
  userId: z.string().uuid(),
  name: z.string().trim().min(1).max(100),
  email: z.string().trim().email().max(255),
  phone: z.string().trim().min(6).max(40),
});

export const updateShopProfile = createServerFn({ method: "POST" })
  .inputValidator((d) => profileSchema.parse(d))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: row, error } = await supabaseAdmin
      .from("shop_users")
      .update({ name: data.name, email: data.email, phone: data.phone })
      .eq("id", data.userId)
      .select("id, name, email, phone, avatar_url")
      .single();
    if (error) throw new Error(error.message);
    return row;
  });

const avatarSchema = z.object({
  userId: z.string().uuid(),
  // data URL, capped ~ 600KB encoded
  dataUrl: z.string().startsWith("data:image/").max(800_000),
});

export const updateShopAvatar = createServerFn({ method: "POST" })
  .inputValidator((d) => avatarSchema.parse(d))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: row, error } = await supabaseAdmin
      .from("shop_users")
      .update({ avatar_url: data.dataUrl })
      .eq("id", data.userId)
      .select("id, name, email, phone, avatar_url")
      .single();
    if (error) throw new Error(error.message);
    return row;
  });

const ordersSchema = z.object({ userId: z.string().uuid() });

export const getMyOrders = createServerFn({ method: "POST" })
  .inputValidator((d) => ordersSchema.parse(d))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: rows, error } = await supabaseAdmin
      .from("orders")
      .select("id, created_at, status, total, items, address, phone, note, customer_name")
      .eq("shop_user_id", data.userId)
      .order("created_at", { ascending: false });
    if (error) throw new Error(error.message);
    return rows ?? [];
  });