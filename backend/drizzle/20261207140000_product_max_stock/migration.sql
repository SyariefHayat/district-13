ALTER TABLE products ADD COLUMN IF NOT EXISTS max_stock integer;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'products_max_stock_nonnegative'
      AND conrelid = 'products'::regclass
  ) THEN
    ALTER TABLE products
      ADD CONSTRAINT products_max_stock_nonnegative
      CHECK (max_stock IS NULL OR max_stock >= 0);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'products_stock_range_valid'
      AND conrelid = 'products'::regclass
  ) THEN
    ALTER TABLE products
      ADD CONSTRAINT products_stock_range_valid
      CHECK (max_stock IS NULL OR max_stock >= min_stock);
  END IF;
END $$;
