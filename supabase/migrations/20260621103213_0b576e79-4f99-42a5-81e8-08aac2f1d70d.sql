ALTER TABLE public.shop_users ADD COLUMN IF NOT EXISTS avatar_url text;
UPDATE public.shop_users SET phone = '' WHERE phone IS NULL;
ALTER TABLE public.shop_users ALTER COLUMN phone SET NOT NULL;