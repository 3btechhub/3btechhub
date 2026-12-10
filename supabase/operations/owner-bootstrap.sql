-- One-time Owner bootstrap for a fresh environment.
-- This operation is restricted to the permanent Owner Auth identity.

DO $$
DECLARE
  target_id constant uuid := '0074818e-942d-4752-ada2-01a11e291ff4';
  target_email constant text := '3btechhub@gmail.com';
  owner_id uuid;
  confirmed_email text;
  confirmed_at timestamptz;
BEGIN
  SELECT lower(email), email_confirmed_at
    INTO confirmed_email, confirmed_at
  FROM auth.users
  WHERE id = target_id;

  IF confirmed_email IS DISTINCT FROM target_email OR confirmed_at IS NULL THEN
    RAISE EXCEPTION 'The permanent Owner Auth account must exist and have a confirmed matching email.';
  END IF;

  SELECT id INTO owner_id
  FROM public.role
  WHERE name = 'Owner';

  IF owner_id IS NULL THEN
    RAISE EXCEPTION 'The permanent Owner role does not exist.';
  END IF;

  INSERT INTO public.profile (id, email, name)
  SELECT id, lower(email), coalesce(nullif(raw_user_meta_data->>'name',''), '3B TECH HUB')
  FROM auth.users
  WHERE id = target_id
  ON CONFLICT (id) DO UPDATE
    SET email = EXCLUDED.email;

  INSERT INTO public.user_role (user_id, role_id)
  VALUES (target_id, owner_id)
  ON CONFLICT (user_id, role_id) DO NOTHING;

  DELETE FROM public.user_role
  WHERE user_id = target_id
    AND role_id <> owner_id;
END $$;
