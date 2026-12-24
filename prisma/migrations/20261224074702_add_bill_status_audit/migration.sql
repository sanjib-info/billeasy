-- AlterTable
ALTER TABLE `Bill` ADD COLUMN `paidAt` DATETIME(3) NULL,
    ADD COLUMN `paymentMode` ENUM('CASH', 'UPI', 'CARD', 'NET_BANKING', 'OTHER') NULL;

-- CreateTable
CREATE TABLE `AuditLog` (
    `id` VARCHAR(191) NOT NULL,
    `userId` VARCHAR(191) NOT NULL,
    `billId` VARCHAR(191) NOT NULL,
    `action` ENUM('MARKED_PAID', 'UNMARKED_PAID') NOT NULL,
    `previousStatus` ENUM('UNPAID', 'PAID') NOT NULL,
    `newStatus` ENUM('UNPAID', 'PAID') NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `AuditLog_userId_billId_createdAt_idx`(`userId`, `billId`, `createdAt`),
    INDEX `AuditLog_billId_idx`(`billId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `AuditLog` ADD CONSTRAINT `AuditLog_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `User`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `AuditLog` ADD CONSTRAINT `AuditLog_billId_fkey` FOREIGN KEY (`billId`) REFERENCES `Bill`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
