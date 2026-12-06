DO $$ BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'categories_name_valid'
      AND conrelid = 'categories'::regclass
  ) THEN
    ALTER TABLE "categories" ADD CONSTRAINT "categories_name_valid"
      CHECK (char_length(btrim("name")) BETWEEN 1 AND 100);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'products_name_valid'
      AND conrelid = 'products'::regclass
  ) THEN
    ALTER TABLE "products" ADD CONSTRAINT "products_name_valid"
      CHECK (char_length(btrim("name")) BETWEEN 1 AND 120);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'products_price_nonnegative'
      AND conrelid = 'products'::regclass
  ) THEN
    ALTER TABLE "products" ADD CONSTRAINT "products_price_nonnegative"
      CHECK ("price" >= 0);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'addons_name_valid'
      AND conrelid = 'addons'::regclass
  ) THEN
    ALTER TABLE "addons" ADD CONSTRAINT "addons_name_valid"
      CHECK (char_length(btrim("name")) BETWEEN 1 AND 100);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'addons_price_nonnegative'
      AND conrelid = 'addons'::regclass
  ) THEN
    ALTER TABLE "addons" ADD CONSTRAINT "addons_price_nonnegative"
      CHECK ("price" >= 0);
  END IF;
END $$;
