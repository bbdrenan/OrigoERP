-- Tabela para armazenar códigos 2FA
CREATE TABLE IF NOT EXISTS two_factor_codes (
  id varchar(36) NOT NULL PRIMARY KEY,
  userId int NOT NULL,
  code varchar(6) NOT NULL,
  method enum('email', 'sms') NOT NULL,
  destination varchar(255) NOT NULL,
  attempts int DEFAULT 0,
  maxAttempts int DEFAULT 3,
  expiresAt timestamp NOT NULL,
  createdAt timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_userId (userId),
  INDEX idx_expiresAt (expiresAt)
);

-- Tabela para rastrear sessões de usuário
CREATE TABLE IF NOT EXISTS user_sessions (
  id varchar(36) NOT NULL PRIMARY KEY,
  userId int NOT NULL,
  refreshToken text NOT NULL,
  userAgent varchar(500),
  ipAddress varchar(45),
  deviceName varchar(255),
  lastActivityAt timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  expiresAt timestamp NOT NULL,
  createdAt timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_userId (userId),
  INDEX idx_expiresAt (expiresAt),
  INDEX idx_refreshToken (refreshToken(100))
);

-- Tabela para armazenar configurações de 2FA do usuário
CREATE TABLE IF NOT EXISTS user_2fa_settings (
  id varchar(36) NOT NULL PRIMARY KEY,
  userId int NOT NULL UNIQUE,
  enabled boolean DEFAULT false,
  method enum('email', 'sms') DEFAULT 'email',
  phoneNumber varchar(20),
  backupCodes text,
  createdAt timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updatedAt timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_userId (userId)
);

-- Tabela para OAuth providers
CREATE TABLE IF NOT EXISTS oauth_accounts (
  id varchar(36) NOT NULL PRIMARY KEY,
  userId int NOT NULL,
  provider enum('google', 'github') NOT NULL,
  providerAccountId varchar(255) NOT NULL,
  email varchar(320),
  name varchar(255),
  avatar varchar(500),
  createdAt timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updatedAt timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY unique_provider_account (provider, providerAccountId),
  INDEX idx_userId (userId)
);
