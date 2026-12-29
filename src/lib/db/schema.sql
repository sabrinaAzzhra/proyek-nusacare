-- NusaCare Database Schema (MySQL)
-- Database: nusacare_db

CREATE DATABASE IF NOT EXISTS `nusacare_db` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE `nusacare_db`;

-- 1. Users Table
CREATE TABLE IF NOT EXISTS `users` (
  `id` VARCHAR(64) NOT NULL PRIMARY KEY,
  `name` VARCHAR(191) NOT NULL,
  `email` VARCHAR(191) NOT NULL UNIQUE,
  `phone` VARCHAR(50) NOT NULL,
  `password_hash` VARCHAR(255) NULL,
  `role` ENUM('guest', 'user', 'officer', 'partner', 'admin') NOT NULL DEFAULT 'user',
  `status` ENUM('ACTIVE', 'SUSPENDED', 'PENDING_VERIFICATION') NOT NULL DEFAULT 'PENDING_VERIFICATION',
  `is_active` BOOLEAN NOT NULL DEFAULT FALSE,
  `otp_expires_at` BIGINT NULL,
  `suspension_reason` TEXT NULL,
  `suspended_at` DATETIME NULL,
  `joined_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `last_active_at` DATETIME NULL,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX `idx_users_email` (`email`),
  INDEX `idx_users_status` (`status`),
  INDEX `idx_users_role` (`role`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 2. OTP Verifications Table
CREATE TABLE IF NOT EXISTS `otp_verifications` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `email` VARCHAR(191) NOT NULL,
  `otp_code` VARCHAR(10) NOT NULL,
  `expires_at` BIGINT NOT NULL,
  `attempts` INT NOT NULL DEFAULT 0,
  `is_consumed` BOOLEAN NOT NULL DEFAULT FALSE,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX `idx_otp_email` (`email`),
  INDEX `idx_otp_consumed` (`is_consumed`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 3. Disaster Reports Table
CREATE TABLE IF NOT EXISTS `disaster_reports` (
  `id` VARCHAR(64) NOT NULL PRIMARY KEY,
  `reporter_id` VARCHAR(64) NOT NULL,
  `reporter_name` VARCHAR(191) NOT NULL,
  `reporter_phone` VARCHAR(50) NOT NULL,
  `reporter_email` VARCHAR(191) NOT NULL,
  `disaster_type` VARCHAR(50) NOT NULL,
  `title` VARCHAR(255) NOT NULL,
  `description` TEXT NOT NULL,
  `address` TEXT NOT NULL,
  `province` VARCHAR(100) NOT NULL,
  `regency` VARCHAR(100) NOT NULL,
  `district` VARCHAR(100) NULL,
  `village` VARCHAR(100) NULL,
  `latitude` DECIMAL(10, 8) NULL,
  `longitude` DECIMAL(11, 8) NULL,
  `severity` ENUM('LOW', 'MEDIUM', 'HIGH', 'CRITICAL') NOT NULL DEFAULT 'MEDIUM',
  `verified_level` ENUM('RENDAH', 'TINGGI', 'WASPADA') NULL,
  `published_to` ENUM('NONE', 'ACTIVE_INCIDENT', 'EMERGENCY_ALERT') NOT NULL DEFAULT 'NONE',
  `incident_id` VARCHAR(64) NULL,
  `emergency_alert_id` VARCHAR(64) NULL,
  `verified_by` VARCHAR(64) NULL,
  `verified_at` DATETIME NULL,
  `verification_notes` TEXT NULL,
  `status` ENUM('SUBMITTED', 'VERIFIED', 'REJECTED', 'NEEDS_INFO') NOT NULL DEFAULT 'SUBMITTED',
  `photos` JSON NULL,
  `victim_count` INT NOT NULL DEFAULT 0,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX `idx_reports_status` (`status`),
  INDEX `idx_reports_disaster_type` (`disaster_type`),
  INDEX `idx_reports_regency` (`regency`),
  INDEX `idx_reports_verified_level` (`verified_level`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 4. Incidents Table
CREATE TABLE IF NOT EXISTS `incidents` (
  `id` VARCHAR(64) NOT NULL PRIMARY KEY,
  `code` VARCHAR(50) NOT NULL UNIQUE,
  `title` VARCHAR(255) NOT NULL,
  `disaster_type` VARCHAR(50) NOT NULL,
  `severity` ENUM('LOW', 'MEDIUM', 'HIGH', 'CRITICAL', 'WASPADA', 'RENDAH', 'SEDANG', 'TINGGI') NOT NULL DEFAULT 'MEDIUM',
  `is_emergency_alert` BOOLEAN NOT NULL DEFAULT FALSE,
  `emergency_alert_id` VARCHAR(64) NULL,
  `source_report_id` VARCHAR(64) NULL,
  `status` ENUM('ACTIVE', 'CONTAINED', 'RESOLVED', 'CLOSED') NOT NULL DEFAULT 'ACTIVE',
  `location_name` VARCHAR(255) NOT NULL,
  `province` VARCHAR(100) NOT NULL,
  `regency` VARCHAR(100) NOT NULL,
  `latitude` DECIMAL(10, 8) NULL,
  `longitude` DECIMAL(11, 8) NULL,
  `affected_people` INT NOT NULL DEFAULT 0,
  `image_url` VARCHAR(500) NULL,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX `idx_incidents_status` (`status`),
  INDEX `idx_incidents_regency` (`regency`),
  INDEX `idx_incidents_is_alert` (`is_emergency_alert`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 5. Needs Assessments Table
CREATE TABLE IF NOT EXISTS `needs_assessments` (
  `id` VARCHAR(64) NOT NULL PRIMARY KEY,
  `incident_id` VARCHAR(64) NOT NULL,
  `assessor_id` VARCHAR(64) NOT NULL,
  `assessor_name` VARCHAR(191) NOT NULL,
  `priority` ENUM('LOW', 'MEDIUM', 'HIGH', 'CRITICAL') NOT NULL DEFAULT 'HIGH',
  `immediate_needs` JSON NULL,
  `shelter_needed` INT NOT NULL DEFAULT 0,
  `food_needed` INT NOT NULL DEFAULT 0,
  `medical_needed` INT NOT NULL DEFAULT 0,
  `notes` TEXT NULL,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX `idx_assessments_incident` (`incident_id`),
  INDEX `idx_assessments_priority` (`priority`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 6. Aid Requests Table
CREATE TABLE IF NOT EXISTS `aid_requests` (
  `id` VARCHAR(64) NOT NULL PRIMARY KEY,
  `incident_id` VARCHAR(64) NOT NULL,
  `requester_id` VARCHAR(64) NOT NULL,
  `requester_name` VARCHAR(191) NOT NULL,
  `urgency` ENUM('IMMEDIATE', 'WITHIN_24H', 'WITHIN_48H', 'FLEXIBLE') NOT NULL DEFAULT 'WITHIN_24H',
  `status` ENUM('SUBMITTED', 'UNDER_REVIEW', 'APPROVED', 'IN_DELIVERY', 'FULFILLED', 'REJECTED') NOT NULL DEFAULT 'SUBMITTED',
  `category` VARCHAR(100) NOT NULL DEFAULT 'LOGISTICS',
  `items` JSON NULL,
  `beneficiary_count` INT NOT NULL DEFAULT 0,
  `location_text` VARCHAR(255) NOT NULL,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX `idx_aid_incident` (`incident_id`),
  INDEX `idx_aid_status` (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 7. Aid Tracking Table
CREATE TABLE IF NOT EXISTS `aid_tracking` (
  `id` VARCHAR(64) NOT NULL PRIMARY KEY,
  `request_id` VARCHAR(64) NOT NULL,
  `incident_id` VARCHAR(64) NOT NULL,
  `status` ENUM('PACKED', 'DISPATCHED', 'IN_TRANSIT', 'ARRIVED', 'DISTRIBUTED') NOT NULL DEFAULT 'PACKED',
  `carrier_name` VARCHAR(191) NOT NULL,
  `driver_phone` VARCHAR(50) NULL,
  `estimated_arrival` DATETIME NULL,
  `current_location` VARCHAR(255) NULL,
  `checkpoints` JSON NULL,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX `idx_tracking_request` (`request_id`),
  INDEX `idx_tracking_status` (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 8. Donation Campaigns Table
CREATE TABLE IF NOT EXISTS `donation_campaigns` (
  `id` VARCHAR(64) NOT NULL PRIMARY KEY,
  `title` VARCHAR(255) NOT NULL,
  `description` TEXT NOT NULL,
  `target_amount` DECIMAL(15, 2) NOT NULL,
  `collected_amount` DECIMAL(15, 2) NOT NULL DEFAULT 0,
  `status` ENUM('ACTIVE', 'COMPLETED', 'PAUSED') NOT NULL DEFAULT 'ACTIVE',
  `category` VARCHAR(50) NOT NULL DEFAULT 'BENCANA_ALAM',
  `deadline` DATE NULL,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX `idx_campaigns_status` (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 9. Donation Transactions Table
CREATE TABLE IF NOT EXISTS `donation_transactions` (
  `id` VARCHAR(64) NOT NULL PRIMARY KEY,
  `campaign_id` VARCHAR(64) NOT NULL,
  `donor_id` VARCHAR(64) NOT NULL,
  `donor_name` VARCHAR(191) NOT NULL,
  `donor_email` VARCHAR(191) NOT NULL,
  `amount` DECIMAL(15, 2) NOT NULL,
  `payment_method` VARCHAR(50) NOT NULL DEFAULT 'QRIS',
  `status` ENUM('PENDING', 'CONFIRMED', 'FAILED') NOT NULL DEFAULT 'CONFIRMED',
  `is_anonymous` BOOLEAN NOT NULL DEFAULT FALSE,
  `verified_at` DATETIME NULL,
  `verified_by` VARCHAR(64) NULL,
  `verified_by_name` VARCHAR(191) NULL,
  `verification_note` TEXT NULL,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX `idx_transactions_campaign` (`campaign_id`),
  INDEX `idx_transactions_donor` (`donor_id`),
  UNIQUE KEY `uq_donation_user_event` (`donor_id`, `campaign_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 10. Volunteer Campaigns Table
CREATE TABLE IF NOT EXISTS `volunteer_campaigns` (
  `id` VARCHAR(64) NOT NULL PRIMARY KEY,
  `title` VARCHAR(255) NOT NULL,
  `description` TEXT NOT NULL,
  `target_volunteers` INT NOT NULL DEFAULT 10,
  `current_volunteers` INT NOT NULL DEFAULT 0,
  `status` ENUM('ACTIVE', 'CLOSED') NOT NULL DEFAULT 'ACTIVE',
  `location` VARCHAR(255) NOT NULL,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX `idx_volunteer_camp_status` (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 11. Volunteer Applications Table
CREATE TABLE IF NOT EXISTS `volunteer_applications` (
  `id` VARCHAR(64) NOT NULL PRIMARY KEY,
  `campaign_id` VARCHAR(64) NOT NULL,
  `user_id` VARCHAR(64) NOT NULL,
  `user_name` VARCHAR(191) NOT NULL,
  `user_email` VARCHAR(191) NOT NULL,
  `skills` JSON NULL,
  `availability` VARCHAR(100) NOT NULL DEFAULT 'FULL_TIME',
  `status` ENUM('PENDING', 'APPROVED', 'REJECTED', 'WITHDRAWN') NOT NULL DEFAULT 'PENDING',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX `idx_vol_app_campaign` (`campaign_id`),
  INDEX `idx_vol_app_user` (`user_id`),
  INDEX `idx_vol_app_status` (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 12. Volunteer Assignments Table
CREATE TABLE IF NOT EXISTS `volunteer_assignments` (
  `id` VARCHAR(64) NOT NULL PRIMARY KEY,
  `campaign_id` VARCHAR(64) NOT NULL,
  `application_id` VARCHAR(64) NOT NULL,
  `volunteer_id` VARCHAR(64) NOT NULL,
  `role_title` VARCHAR(191) NOT NULL,
  `status` ENUM('ASSIGNED', 'ACTIVE', 'COMPLETED', 'CANCELLED') NOT NULL DEFAULT 'ASSIGNED',
  `location` VARCHAR(255) NOT NULL,
  `notes` TEXT NULL,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX `idx_vol_assign_camp` (`campaign_id`),
  INDEX `idx_vol_assign_vol` (`volunteer_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 13. Official Updates Table
CREATE TABLE IF NOT EXISTS `official_updates` (
  `id` VARCHAR(64) NOT NULL PRIMARY KEY,
  `incident_id` VARCHAR(64) NOT NULL,
  `author_id` VARCHAR(64) NOT NULL,
  `author_name` VARCHAR(191) NOT NULL,
  `title` VARCHAR(255) NOT NULL,
  `content` TEXT NOT NULL,
  `status` ENUM('PUBLISHED', 'DRAFT', 'ARCHIVED') NOT NULL DEFAULT 'PUBLISHED',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX `idx_updates_incident` (`incident_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 14. Emergency Alerts Table
CREATE TABLE IF NOT EXISTS `emergency_alerts` (
  `id` VARCHAR(64) NOT NULL PRIMARY KEY,
  `source_report_id` VARCHAR(64) NULL,
  `incident_id` VARCHAR(64) NULL,
  `title` VARCHAR(255) NOT NULL,
  `message` TEXT NOT NULL,
  `severity` ENUM('INFO', 'WARNING', 'DANGER', 'CRITICAL') NOT NULL DEFAULT 'WARNING',
  `alert_level` ENUM('WASPADA', 'SIAGA', 'AWAS') NOT NULL DEFAULT 'WASPADA',
  `region` VARCHAR(100) NOT NULL,
  `target_area` VARCHAR(255) NULL,
  `action_label` VARCHAR(100) DEFAULT 'Instruksi Evakuasi',
  `action_url` VARCHAR(255) NULL,
  `is_active` BOOLEAN NOT NULL DEFAULT TRUE,
  `status` ENUM('DRAFT', 'APPROVED', 'SENT', 'RESOLVED') NOT NULL DEFAULT 'SENT',
  `is_bmkg` BOOLEAN NOT NULL DEFAULT FALSE,
  `valid_period` VARCHAR(255) NULL,
  `source_url` VARCHAR(500) NULL,
  `expires_at` DATETIME NULL,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX `idx_alerts_region` (`region`),
  INDEX `idx_alerts_active` (`is_active`),
  INDEX `idx_alerts_source_report` (`source_report_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 15. Forum Posts Table
CREATE TABLE IF NOT EXISTS `forum_posts` (
  `id` VARCHAR(64) NOT NULL PRIMARY KEY,
  `author_id` VARCHAR(64) NOT NULL,
  `author_name` VARCHAR(191) NOT NULL,
  `title` VARCHAR(255) NOT NULL,
  `content` TEXT NOT NULL,
  `category` VARCHAR(50) NOT NULL DEFAULT 'UMUM',
  `upvotes` INT NOT NULL DEFAULT 0,
  `is_pinned` BOOLEAN NOT NULL DEFAULT FALSE,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX `idx_forum_author` (`author_id`),
  INDEX `idx_forum_category` (`category`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 16. Forum Comments Table
CREATE TABLE IF NOT EXISTS `forum_comments` (
  `id` VARCHAR(64) NOT NULL PRIMARY KEY,
  `post_id` VARCHAR(64) NOT NULL,
  `author_id` VARCHAR(64) NOT NULL,
  `author_name` VARCHAR(191) NOT NULL,
  `content` TEXT NOT NULL,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX `idx_comments_post` (`post_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 17. Audit Logs Table
CREATE TABLE IF NOT EXISTS `audit_logs` (
  `id` VARCHAR(64) NOT NULL PRIMARY KEY,
  `timestamp` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `actor_id` VARCHAR(64) NOT NULL,
  `actor_name` VARCHAR(191) NOT NULL,
  `actor_role` VARCHAR(50) NOT NULL,
  `action` VARCHAR(100) NOT NULL,
  `object_type` VARCHAR(50) NOT NULL,
  `object_id` VARCHAR(64) NOT NULL,
  `old_value` TEXT NULL,
  `new_value` TEXT NULL,
  `result` VARCHAR(50) NOT NULL DEFAULT 'SUCCESS',
  INDEX `idx_audit_actor` (`actor_id`),
  INDEX `idx_audit_action` (`action`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
