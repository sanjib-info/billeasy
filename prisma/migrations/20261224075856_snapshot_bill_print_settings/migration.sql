-- AlterTable
ALTER TABLE `Bill` ADD COLUMN `footerText` VARCHAR(255) NOT NULL DEFAULT 'Thank you for your business',
    ADD COLUMN `printLayout` ENUM('THERMAL_58', 'THERMAL_80', 'A4') NOT NULL DEFAULT 'THERMAL_80',
    ADD COLUMN `shopGstin` VARCHAR(15) NULL,
    ADD COLUMN `shopPhone` VARCHAR(30) NULL;

-- Copy the current template settings into the new snapshot columns for existing bills.
UPDATE `Bill` AS b
JOIN `Template` AS t ON t.id = b.templateId AND t.userId = b.userId
SET b.footerText = t.footerText,
    b.printLayout = t.layout,
    b.shopGstin = t.gstin,
    b.shopPhone = t.phone;
