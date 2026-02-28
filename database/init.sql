-- ============================================================
-- 在线客服系统 - 数据库初始化脚本
-- ============================================================

CREATE DATABASE IF NOT EXISTS `customer_service` DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

USE `customer_service`;

-- 用户表 (客服人员/管理员)
CREATE TABLE IF NOT EXISTS `users` (
    `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    `username` VARCHAR(50) NOT NULL UNIQUE COMMENT '登录用户名',
    `password` VARCHAR(255) NOT NULL COMMENT '密码(bcrypt)',
    `nickname` VARCHAR(50) NOT NULL DEFAULT '' COMMENT '昵称',
    `avatar` VARCHAR(255) DEFAULT '' COMMENT '头像URL',
    `role` ENUM('admin', 'agent') DEFAULT 'agent' COMMENT '角色',
    `status` ENUM('online', 'offline', 'busy') DEFAULT 'offline' COMMENT '在线状态',
    `max_sessions` INT UNSIGNED DEFAULT 5 COMMENT '最大并发会话数',
    `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
    `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX `idx_role` (`role`),
    INDEX `idx_status` (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='用户表';

-- 访客表
CREATE TABLE IF NOT EXISTS `visitors` (
    `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    `visitor_key` VARCHAR(64) NOT NULL UNIQUE COMMENT '访客唯一标识',
    `name` VARCHAR(50) DEFAULT '' COMMENT '访客昵称',
    `ip` VARCHAR(45) DEFAULT '' COMMENT 'IP地址',
    `user_agent` TEXT COMMENT '浏览器UA',
    `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
    INDEX `idx_visitor_key` (`visitor_key`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='访客表';

-- 会话表
CREATE TABLE IF NOT EXISTS `chat_sessions` (
    `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    `visitor_id` INT UNSIGNED NOT NULL COMMENT '访客ID',
    `agent_id` INT UNSIGNED DEFAULT NULL COMMENT '客服ID',
    `status` ENUM('waiting', 'active', 'closed') DEFAULT 'waiting' COMMENT '会话状态',
    `started_at` DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '开始时间',
    `closed_at` DATETIME DEFAULT NULL COMMENT '关闭时间',
    FOREIGN KEY (`visitor_id`) REFERENCES `visitors`(`id`) ON DELETE CASCADE,
    FOREIGN KEY (`agent_id`) REFERENCES `users`(`id`) ON DELETE SET NULL,
    INDEX `idx_status` (`status`),
    INDEX `idx_agent_id` (`agent_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='会话表';

-- 消息表
CREATE TABLE IF NOT EXISTS `messages` (
    `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    `session_id` INT UNSIGNED NOT NULL COMMENT '会话ID',
    `sender_type` ENUM('visitor', 'agent', 'system') NOT NULL COMMENT '发送者类型',
    `sender_id` INT UNSIGNED NOT NULL DEFAULT 0 COMMENT '发送者ID',
    `content` TEXT NOT NULL COMMENT '消息内容',
    `msg_type` ENUM('text', 'image', 'file') DEFAULT 'text' COMMENT '消息类型',
    `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (`session_id`) REFERENCES `chat_sessions`(`id`) ON DELETE CASCADE,
    INDEX `idx_session_id` (`session_id`),
    INDEX `idx_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='消息表';
