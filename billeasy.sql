-- phpMyAdmin SQL Dump
-- version 5.2.1deb3
-- https://www.phpmyadmin.net/
--
-- Host: localhost:3306
-- Generation Time: Dec 24, 2026 at 12:46 PM
-- Server version: 8.0.46-0ubuntu0.24.04.6
-- PHP Version: 8.3.6

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `billeasy`
--

-- --------------------------------------------------------

--
-- Table structure for table `AuditLog`
--

CREATE TABLE `AuditLog` (
  `id` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `userId` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `billId` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `action` enum('MARKED_PAID','UNMARKED_PAID') COLLATE utf8mb4_unicode_ci NOT NULL,
  `previousStatus` enum('UNPAID','PAID') COLLATE utf8mb4_unicode_ci NOT NULL,
  `newStatus` enum('UNPAID','PAID') COLLATE utf8mb4_unicode_ci NOT NULL,
  `createdAt` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `AuditLog`
--

INSERT INTO `AuditLog` (`id`, `userId`, `billId`, `action`, `previousStatus`, `newStatus`, `createdAt`) VALUES
('cmy19kazu0000lkk2iq6o043n', 'cmy19hnom0000adk20630ixpk', 'cmy19hnov0002adk2nx4vqbgk', 'MARKED_PAID', 'UNPAID', 'PAID', '2026-12-24 07:52:19.626'),
('cmy19kehx0001lkk2r77qsx4u', 'cmy19hnom0000adk20630ixpk', 'cmy19hnov0002adk2nx4vqbgk', 'UNMARKED_PAID', 'PAID', 'UNPAID', '2026-12-24 07:52:24.165'),
('cmy19wbck0002lkk26ig0hegt', 'cmy19hnom0000adk20630ixpk', 'cmy19hnov0002adk2nx4vqbgk', 'MARKED_PAID', 'UNPAID', 'PAID', '2026-12-24 08:01:39.956'),
('cmy1a55x80003lkk2ufey9qxv', 'cmy19hnom0000adk20630ixpk', 'cmy19hnov0002adk2nx4vqbgk', 'UNMARKED_PAID', 'PAID', 'UNPAID', '2026-12-24 08:08:32.828'),
('cmy1a5cwt0004lkk2qq8hnit4', 'cmy19hnom0000adk20630ixpk', 'cmy19hnov0002adk2nx4vqbgk', 'MARKED_PAID', 'UNPAID', 'PAID', '2026-12-24 08:08:41.885'),
('cmy1anwid000clkk2einle3to', 'cmy05gljp00002pk2s3pxfbjl', 'cmy1anoyd000alkk2hn2s8ccw', 'MARKED_PAID', 'UNPAID', 'PAID', '2026-12-24 08:23:07.093');

-- --------------------------------------------------------

--
-- Table structure for table `Bill`
--

CREATE TABLE `Bill` (
  `id` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `userId` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `number` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL,
  `customerId` varchar(191) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `customerName` varchar(191) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `customerPhone` varchar(20) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `shopName` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `address` varchar(500) COLLATE utf8mb4_unicode_ci NOT NULL,
  `templateId` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `subtotal` decimal(18,2) NOT NULL,
  `tax` decimal(18,2) NOT NULL,
  `discount` decimal(18,2) NOT NULL DEFAULT '0.00',
  `total` decimal(18,2) NOT NULL,
  `paymentStatus` enum('UNPAID','PAID') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'UNPAID',
  `createdAt` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` datetime(3) NOT NULL,
  `paidAt` datetime(3) DEFAULT NULL,
  `paymentMode` enum('CASH','UPI','CARD','NET_BANKING','OTHER') COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `footerText` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'Thank you for your business',
  `printLayout` enum('THERMAL_58','THERMAL_80','A4') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'THERMAL_80',
  `shopGstin` varchar(15) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `shopPhone` varchar(30) COLLATE utf8mb4_unicode_ci DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `Bill`
--

INSERT INTO `Bill` (`id`, `userId`, `number`, `customerId`, `customerName`, `customerPhone`, `shopName`, `address`, `templateId`, `subtotal`, `tax`, `discount`, `total`, `paymentStatus`, `createdAt`, `updatedAt`, `paidAt`, `paymentMode`, `footerText`, `printLayout`, `shopGstin`, `shopPhone`) VALUES
('cmy19hnov0002adk2nx4vqbgk', 'cmy19hnom0000adk20630ixpk', 'BILL-0001', NULL, NULL, NULL, 'Test shop', 'Test address', 'cmy19hnop0001adk2exbqcntz', 100.00, 0.00, 0.00, 100.00, 'PAID', '2026-12-24 07:50:16.111', '2026-12-24 08:08:41.883', '2026-12-24 08:08:41.882', 'CASH', 'Thank you for your business', 'THERMAL_80', NULL, NULL),
('cmy1alck90007lkk2vmslhhyb', 'cmy05gljp00002pk2s3pxfbjl', 'BILL-0001', 'cmy1alck00006lkk2mb29eqyc', 'test', '9876543210', 'My shop', 'Add your shop address', 'cmy05glju00012pk2rzecwrrn', 264.00, 0.00, 0.00, 264.00, 'UNPAID', '2026-12-24 08:21:07.930', '2026-12-24 08:21:07.930', NULL, NULL, 'Thank you for your business', 'THERMAL_80', NULL, NULL),
('cmy1anoyd000alkk2hn2s8ccw', 'cmy05gljp00002pk2s3pxfbjl', 'BILL-0002', 'cmy1alck00006lkk2mb29eqyc', 'test', '9876543210', 'My shop', 'Kolkata, West Bengal, India', 'cmy1amlv70009lkk2j77mamlr', 264.00, 0.00, 0.00, 264.00, 'PAID', '2026-12-24 08:22:57.301', '2026-12-24 08:23:07.088', '2026-12-24 08:23:07.087', 'CASH', 'Thank you for your business', 'THERMAL_58', NULL, '8013247400');

-- --------------------------------------------------------

--
-- Table structure for table `BillLine`
--

CREATE TABLE `BillLine` (
  `id` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `billId` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `productName` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `unitPrice` decimal(10,2) NOT NULL,
  `taxRate` decimal(5,2) NOT NULL,
  `quantity` decimal(10,3) NOT NULL,
  `lineTotal` decimal(18,2) NOT NULL,
  `createdAt` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `BillLine`
--

INSERT INTO `BillLine` (`id`, `billId`, `productName`, `unitPrice`, `taxRate`, `quantity`, `lineTotal`, `createdAt`) VALUES
('cmy19hnow0003adk2d0h70ewm', 'cmy19hnov0002adk2nx4vqbgk', 'Test item', 100.00, 0.00, 1.000, 100.00, '2026-12-24 07:50:16.111'),
('cmy1alckd0008lkk2kd0ds0s1', 'cmy1alck90007lkk2vmslhhyb', 'product 1', 12.00, 0.00, 22.000, 264.00, '2026-12-24 08:21:07.930'),
('cmy1anoyd000blkk2ljzhljg7', 'cmy1anoyd000alkk2hn2s8ccw', 'product 1', 12.00, 0.00, 22.000, 264.00, '2026-12-24 08:22:57.301');

-- --------------------------------------------------------

--
-- Table structure for table `Customer`
--

CREATE TABLE `Customer` (
  `id` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `userId` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `name` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `phone` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL,
  `createdAt` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` datetime(3) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `Customer`
--

INSERT INTO `Customer` (`id`, `userId`, `name`, `phone`, `createdAt`, `updatedAt`) VALUES
('cmy1alck00006lkk2mb29eqyc', 'cmy05gljp00002pk2s3pxfbjl', 'test', '9876543210', '2026-12-24 08:21:07.920', '2026-12-24 08:21:07.920');

-- --------------------------------------------------------

--
-- Table structure for table `Product`
--

CREATE TABLE `Product` (
  `id` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `userId` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `name` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `unitPrice` decimal(10,2) NOT NULL,
  `taxRate` decimal(5,2) NOT NULL DEFAULT '0.00',
  `defaultQuantity` decimal(10,3) NOT NULL DEFAULT '1.000',
  `createdAt` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` datetime(3) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `Product`
--

INSERT INTO `Product` (`id`, `userId`, `name`, `unitPrice`, `taxRate`, `defaultQuantity`, `createdAt`, `updatedAt`) VALUES
('cmy1akfh40005lkk2bkec5klc', 'cmy05gljp00002pk2s3pxfbjl', 'product 1', 12.00, 0.00, 22.000, '2026-12-24 08:20:25.048', '2026-12-24 08:20:25.048');

-- --------------------------------------------------------

--
-- Table structure for table `Template`
--

CREATE TABLE `Template` (
  `id` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `userId` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `name` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `layout` enum('THERMAL_58','THERMAL_80','A4') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'THERMAL_80',
  `isDefault` tinyint(1) NOT NULL DEFAULT '0',
  `createdAt` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` datetime(3) NOT NULL,
  `address` varchar(500) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'Add your shop address',
  `footerText` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'Thank you for your business',
  `gstin` varchar(15) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `phone` varchar(30) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `shopName` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'My shop'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `Template`
--

INSERT INTO `Template` (`id`, `userId`, `name`, `layout`, `isDefault`, `createdAt`, `updatedAt`, `address`, `footerText`, `gstin`, `phone`, `shopName`) VALUES
('cmy05glju00012pk2rzecwrrn', 'cmy05gljp00002pk2s3pxfbjl', 'Default template', 'THERMAL_80', 1, '2026-12-23 13:09:42.042', '2026-12-23 13:09:42.042', 'Add your shop address', 'Thank you for your business', NULL, NULL, 'My shop'),
('cmy19hnop0001adk2exbqcntz', 'cmy19hnom0000adk20630ixpk', 'Phase 6 test', 'THERMAL_80', 1, '2026-12-24 07:50:16.102', '2026-12-24 07:50:16.102', 'Test address', 'Thank you for your business', NULL, NULL, 'Test shop'),
('cmy1amlv70009lkk2j77mamlr', 'cmy05gljp00002pk2s3pxfbjl', 'My shop template', 'THERMAL_58', 0, '2026-12-24 08:22:06.643', '2026-12-24 08:22:06.643', 'Kolkata, West Bengal, India', 'Thank you for your business', NULL, '8013247400', 'My shop');

-- --------------------------------------------------------

--
-- Table structure for table `User`
--

CREATE TABLE `User` (
  `id` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `email` varchar(191) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `phone` varchar(20) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `passwordHash` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `createdAt` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` datetime(3) NOT NULL,
  `billSequence` int NOT NULL DEFAULT '0',
  `onboardingCompletedAt` datetime(3) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `User`
--

INSERT INTO `User` (`id`, `email`, `phone`, `passwordHash`, `createdAt`, `updatedAt`, `billSequence`, `onboardingCompletedAt`) VALUES
('cmy05gljp00002pk2s3pxfbjl', 'sanjib@ibarts.in', NULL, 'db652e3bf8ccd28a40ceabfe6adcc7b6:fb733caa5fdfc6e7755a92f4569a9257bfca4b562949e7193ab147055a93d96574e7324bb09b77873952969e6f6f9583b45928026224a82f19d6fbc7547f9f09', '2026-12-23 13:09:42.037', '2026-12-24 11:55:36.374', 2, '2026-12-24 11:55:36.372'),
('cmy19hnom0000adk20630ixpk', 'phase6-check-2b0056f923e7@example.test', NULL, 'c418e18c086f42bdea8a328aca16b324:df04b5145254a24404300ad0eebdf2634308de6a57a894dce572518c23f1be4d39cfc9ece9adf58d6c30b2987e1cd2b4d54ade6f8d1b6fd536e37d5d56eca78f', '2026-12-24 07:50:16.102', '2026-12-24 07:50:16.102', 1, NULL);

-- --------------------------------------------------------

--
-- Table structure for table `_prisma_migrations`
--

CREATE TABLE `_prisma_migrations` (
  `id` varchar(36) COLLATE utf8mb4_unicode_ci NOT NULL,
  `checksum` varchar(64) COLLATE utf8mb4_unicode_ci NOT NULL,
  `finished_at` datetime(3) DEFAULT NULL,
  `migration_name` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `logs` text COLLATE utf8mb4_unicode_ci,
  `rolled_back_at` datetime(3) DEFAULT NULL,
  `started_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `applied_steps_count` int UNSIGNED NOT NULL DEFAULT '0'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `_prisma_migrations`
--

INSERT INTO `_prisma_migrations` (`id`, `checksum`, `finished_at`, `migration_name`, `logs`, `rolled_back_at`, `started_at`, `applied_steps_count`) VALUES
('03293069-9268-44b6-b991-9c60ff5d3cbc', '78cbfe03dab7e7e81f0c656964c7a63b24f2bfd2805691e35d0d50c927a67f44', '2026-12-23 13:37:40.107', '20261223133740_add_product', NULL, NULL, '2026-12-23 13:37:40.034', 1),
('0f6ffbdd-69b8-4d61-9289-47c418b3d081', '1840fc9f41bdf39bf06d4bd7b9f75a4523f582643203b1fb5a3d99f7277f858e', '2026-12-23 13:06:48.598', '20261223000000_init', NULL, NULL, '2026-12-23 13:06:48.458', 1),
('1ea0b201-c323-46bc-bb8c-5ec7a445a063', 'f8314a76a7a1ec1c68bc8adb4c2e09c66edb141c83c7d6bbbfad5d5abd55bb5a', '2026-12-23 13:44:51.946', '20261223134451_add_customer', NULL, NULL, '2026-12-23 13:44:51.870', 1),
('6df0577e-6e27-4d31-abd4-f9b5f3251768', 'aaaa639fa9a618f0600395ef956d1d5cfcc9b26e3fb08243178061d93ab5fa8e', '2026-12-23 13:29:31.261', '20261223132931_add_template_details', NULL, NULL, '2026-12-23 13:29:31.241', 1),
('6e1e0fc5-281b-4ca4-bec7-1413c80e1384', '1bd84c0e531cd12b07f6905f9ac31da39793bcac3a32fc3c948d579fe1f2421c', '2026-12-24 08:46:21.152', '20261224084621_add_onboarding_completion', NULL, NULL, '2026-12-24 08:46:21.126', 1),
('9249becc-ff3b-4d76-b826-482c3351d574', '71c79ace186055f661564ff52f3c26fda9a34bcb90cb271c8c5b9b87feda2b95', '2026-12-24 07:47:02.895', '20261224074702_add_bill_status_audit', NULL, NULL, '2026-12-24 07:47:02.691', 1),
('a48d26c9-0b41-4cad-8c94-514da8be9c57', '331fa710ed90265e900ff7ea995b8ce9616c5c23a9340dcf9acabea68e33cb51', '2026-12-24 07:59:12.791', '20261224075856_snapshot_bill_print_settings', NULL, NULL, '2026-12-24 07:59:12.768', 1),
('ad9c8f24-dd8c-4797-94d1-84c3de0c8451', '4059fea0e790a33c707a3f1643ede0e813b836e35f43cef78b45e9a0c19f1689', '2026-12-23 13:58:08.621', '20261223135808_add_billing', NULL, NULL, '2026-12-23 13:58:08.329', 1);

--
-- Indexes for dumped tables
--

--
-- Indexes for table `AuditLog`
--
ALTER TABLE `AuditLog`
  ADD PRIMARY KEY (`id`),
  ADD KEY `AuditLog_userId_billId_createdAt_idx` (`userId`,`billId`,`createdAt`),
  ADD KEY `AuditLog_billId_idx` (`billId`);

--
-- Indexes for table `Bill`
--
ALTER TABLE `Bill`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `Bill_userId_number_key` (`userId`,`number`),
  ADD KEY `Bill_userId_createdAt_idx` (`userId`,`createdAt`),
  ADD KEY `Bill_customerId_idx` (`customerId`),
  ADD KEY `Bill_templateId_fkey` (`templateId`);

--
-- Indexes for table `BillLine`
--
ALTER TABLE `BillLine`
  ADD PRIMARY KEY (`id`),
  ADD KEY `BillLine_billId_idx` (`billId`);

--
-- Indexes for table `Customer`
--
ALTER TABLE `Customer`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `Customer_userId_phone_key` (`userId`,`phone`);

--
-- Indexes for table `Product`
--
ALTER TABLE `Product`
  ADD PRIMARY KEY (`id`),
  ADD KEY `Product_userId_idx` (`userId`);

--
-- Indexes for table `Template`
--
ALTER TABLE `Template`
  ADD PRIMARY KEY (`id`),
  ADD KEY `Template_userId_idx` (`userId`);

--
-- Indexes for table `User`
--
ALTER TABLE `User`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `User_email_key` (`email`),
  ADD UNIQUE KEY `User_phone_key` (`phone`);

--
-- Indexes for table `_prisma_migrations`
--
ALTER TABLE `_prisma_migrations`
  ADD PRIMARY KEY (`id`);

--
-- Constraints for dumped tables
--

--
-- Constraints for table `AuditLog`
--
ALTER TABLE `AuditLog`
  ADD CONSTRAINT `AuditLog_billId_fkey` FOREIGN KEY (`billId`) REFERENCES `Bill` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  ADD CONSTRAINT `AuditLog_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `User` (`id`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Constraints for table `Bill`
--
ALTER TABLE `Bill`
  ADD CONSTRAINT `Bill_customerId_fkey` FOREIGN KEY (`customerId`) REFERENCES `Customer` (`id`) ON DELETE SET NULL ON UPDATE CASCADE,
  ADD CONSTRAINT `Bill_templateId_fkey` FOREIGN KEY (`templateId`) REFERENCES `Template` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
  ADD CONSTRAINT `Bill_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `User` (`id`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Constraints for table `BillLine`
--
ALTER TABLE `BillLine`
  ADD CONSTRAINT `BillLine_billId_fkey` FOREIGN KEY (`billId`) REFERENCES `Bill` (`id`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Constraints for table `Customer`
--
ALTER TABLE `Customer`
  ADD CONSTRAINT `Customer_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `User` (`id`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Constraints for table `Product`
--
ALTER TABLE `Product`
  ADD CONSTRAINT `Product_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `User` (`id`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Constraints for table `Template`
--
ALTER TABLE `Template`
  ADD CONSTRAINT `Template_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `User` (`id`) ON DELETE CASCADE ON UPDATE CASCADE;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
