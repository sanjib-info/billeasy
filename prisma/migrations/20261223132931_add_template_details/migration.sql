-- AlterTable
ALTER TABLE `Template` ADD COLUMN `address` VARCHAR(500) NOT NULL DEFAULT 'Add your shop address',
    ADD COLUMN `footerText` VARCHAR(255) NOT NULL DEFAULT 'Thank you for your business',
    ADD COLUMN `gstin` VARCHAR(15) NULL,
    ADD COLUMN `phone` VARCHAR(30) NULL,
    ADD COLUMN `shopName` VARCHAR(191) NOT NULL DEFAULT 'My shop';
