-- AlterTable Admins: add password_hash, fix updatedAt
ALTER TABLE "Admins" ADD COLUMN IF NOT EXISTS "password_hash" TEXT;
UPDATE "Admins" SET "password_hash" = '$2b$12$placeholder.change.on.next.login' WHERE "password_hash" IS NULL;
ALTER TABLE "Admins" ALTER COLUMN "password_hash" SET NOT NULL;

-- AlterTable Clients: replace otp/otp_time with hashed OTP fields
ALTER TABLE "Clients" ADD COLUMN IF NOT EXISTS "otp_hash" TEXT;
ALTER TABLE "Clients" ADD COLUMN IF NOT EXISTS "otp_expires" TIMESTAMP(3);

ALTER TABLE "Clients" DROP COLUMN IF EXISTS "otp";
ALTER TABLE "Clients" DROP COLUMN IF EXISTS "otp_time";

-- Rename Amenties -> Amenities (preserve data if table exists)
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.tables
    WHERE table_name = 'Amenties'
  ) AND NOT EXISTS (
    SELECT 1 FROM information_schema.tables
    WHERE table_name = 'Amenities'
  ) THEN
    ALTER TABLE "Amenties" RENAME TO "Amenities";
  END IF;
END $$;

-- Category unique name
CREATE UNIQUE INDEX IF NOT EXISTS "Category_name_key" ON "Category"("name");

-- Cities unique name
CREATE UNIQUE INDEX IF NOT EXISTS "Cities_name_key" ON "Cities"("name");

-- District unique per city
CREATE UNIQUE INDEX IF NOT EXISTS "District_city_id_name_key" ON "District"("city_id", "name");
CREATE INDEX IF NOT EXISTS "District_city_id_idx" ON "District"("city_id");

-- Apartments indexes + Restrict category FK
CREATE INDEX IF NOT EXISTS "Apartments_client_id_idx" ON "Apartments"("client_id");
CREATE INDEX IF NOT EXISTS "Apartments_category_id_idx" ON "Apartments"("category_id");
CREATE INDEX IF NOT EXISTS "Apartments_status_idx" ON "Apartments"("status");

ALTER TABLE "Apartments" DROP CONSTRAINT IF EXISTS "Apartments_category_id_fkey";
ALTER TABLE "Apartments"
  ADD CONSTRAINT "Apartments_category_id_fkey"
  FOREIGN KEY ("category_id") REFERENCES "Category"("id")
  ON DELETE RESTRICT ON UPDATE CASCADE;

-- Images index
CREATE INDEX IF NOT EXISTS "Images_apartment_id_idx" ON "Images"("apartment_id");

-- Location: Restrict district delete + index
CREATE INDEX IF NOT EXISTS "Location_district_id_idx" ON "Location"("district_id");
ALTER TABLE "Location" DROP CONSTRAINT IF EXISTS "Location_district_id_fkey";
ALTER TABLE "Location"
  ADD CONSTRAINT "Location_district_id_fkey"
  FOREIGN KEY ("district_id") REFERENCES "District"("id")
  ON DELETE RESTRICT ON UPDATE CASCADE;

-- Amenities unique name
CREATE UNIQUE INDEX IF NOT EXISTS "Amenities_name_key" ON "Amenities"("name");

-- Favorites uniqueness + indexes
CREATE UNIQUE INDEX IF NOT EXISTS "Favorites_client_id_apartment_id_key"
  ON "Favorites"("client_id", "apartment_id");
CREATE INDEX IF NOT EXISTS "Favorites_client_id_idx" ON "Favorites"("client_id");
CREATE INDEX IF NOT EXISTS "Favorites_apartment_id_idx" ON "Favorites"("apartment_id");

-- Fix join table rename for amenities M2M if Prisma used _AmentiesToApartments
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.tables
    WHERE table_name = '_AmentiesToApartments'
  ) AND NOT EXISTS (
    SELECT 1 FROM information_schema.tables
    WHERE table_name = '_AmenitiesToApartments'
  ) THEN
    ALTER TABLE "_AmentiesToApartments" RENAME TO "_AmenitiesToApartments";
  END IF;
END $$;
