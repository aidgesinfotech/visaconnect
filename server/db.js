import 'dotenv/config';
import mysql from 'mysql2/promise';

export const pool = mysql.createPool({
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  charset: 'utf8mb4',
});

export async function initDatabaseSchema() {
  const conn = await pool.getConnection();
  try {
    await conn.query(`
      CREATE TABLE IF NOT EXISTS countries (
        id VARCHAR(80) PRIMARY KEY,
        iso2 CHAR(4) NOT NULL,
        name VARCHAR(120) NOT NULL,
        flag VARCHAR(16) NOT NULL,
        flag_url VARCHAR(255) NOT NULL DEFAULT '',
        region VARCHAR(60) NOT NULL,
        city VARCHAR(100) NOT NULL,
        tagline VARCHAR(255) NOT NULL,
        summary TEXT,
        image VARCHAR(255) NOT NULL,
        visa_categories JSON NOT NULL,
        avg_processing VARCHAR(80) NOT NULL,
        approval_rate VARCHAR(30) NOT NULL,
        starting_price INT NOT NULL DEFAULT 120,
        packages JSON NOT NULL,
        checklist JSON NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    `);

    await conn.query(`
      CREATE TABLE IF NOT EXISTS agent_plans (
        agent_type ENUM('visa','student_loan','passport','flight_ticket') PRIMARY KEY,
        display_name VARCHAR(100) NOT NULL,
        plan_title VARCHAR(120) NOT NULL,
        monthly_fee_inr INT NOT NULL,
        customer_access_type ENUM('paid_24h','free_home') NOT NULL,
        customer_pass_fee_inr INT NOT NULL DEFAULT 0,
        description VARCHAR(255) NOT NULL,
        features JSON NOT NULL,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    `);

    await conn.query(`
      CREATE TABLE IF NOT EXISTS customers (
        id VARCHAR(64) PRIMARY KEY,
        name VARCHAR(120) NOT NULL,
        email VARCHAR(160) NOT NULL UNIQUE,
        phone VARCHAR(40) NOT NULL,
        password_hash VARCHAR(255) NOT NULL,
        nationality VARCHAR(80) DEFAULT 'India',
        issuing_country VARCHAR(80) DEFAULT 'India',
        passport_number VARCHAR(60) DEFAULT '',
        dob VARCHAR(30) DEFAULT '',
        passport_expiry VARCHAR(30) DEFAULT '',
        uploaded_file VARCHAR(255) DEFAULT '',
        verification_status ENUM('not_submitted','pending','verified','rejected') NOT NULL DEFAULT 'not_submitted',
        selected_country_id VARCHAR(80) NULL,
        saved_destinations JSON NOT NULL,
        submitted_at VARCHAR(40) DEFAULT '',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    `);

    await conn.query(`
      CREATE TABLE IF NOT EXISTS customer_country_passes (
        id VARCHAR(64) PRIMARY KEY,
        customer_id VARCHAR(64) NOT NULL,
        country_id VARCHAR(80) NOT NULL,
        amount_paid INT NOT NULL DEFAULT 499,
        payment_ref VARCHAR(80) NOT NULL,
        purchased_at_ms BIGINT NOT NULL,
        expires_at_ms BIGINT NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        INDEX idx_cust_country (customer_id, country_id)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    `);

    await conn.query(`
      CREATE TABLE IF NOT EXISTS agents (
        id VARCHAR(64) PRIMARY KEY,
        agent_type ENUM('visa','student_loan','passport','flight_ticket') NOT NULL DEFAULT 'visa',
        name VARCHAR(120) NOT NULL,
        email VARCHAR(160) NOT NULL UNIQUE,
        password_hash VARCHAR(255) NOT NULL,
        agency VARCHAR(160) NOT NULL DEFAULT '',
        avatar VARCHAR(255) DEFAULT '/images/agent-1.jpg',
        whatsapp VARCHAR(40) NOT NULL DEFAULT '',
        whatsapp_display VARCHAR(50) NOT NULL DEFAULT '',
        countries JSON NOT NULL,
        experience_years INT NOT NULL DEFAULT 3,
        languages JSON NOT NULL,
        bio TEXT,
        license_number VARCHAR(80) DEFAULT '',
        license_doc VARCHAR(255) DEFAULT '',
        face_selfie_url VARCHAR(255) DEFAULT '',
        office_video_url VARCHAR(255) DEFAULT '',
        bank_account_holder VARCHAR(120) DEFAULT '',
        bank_account_number VARCHAR(80) DEFAULT '',
        bank_ifsc VARCHAR(40) DEFAULT '',
        bank_name VARCHAR(120) DEFAULT '',
        bank_proof_doc VARCHAR(255) DEFAULT '',
        passport_number VARCHAR(60) DEFAULT '',
        passport_doc VARCHAR(255) DEFAULT '',
        documents JSON NOT NULL,
        brand_logo VARCHAR(255) DEFAULT '',
        brand_tagline VARCHAR(220) DEFAULT '',
        office_address VARCHAR(255) DEFAULT '',
        website_url VARCHAR(255) DEFAULT '',
        services_offered JSON NOT NULL,
        work_showcase_videos JSON NOT NULL,
        work_posts JSON NULL,
        verification_status ENUM('not_submitted','pending','verified','rejected') NOT NULL DEFAULT 'not_submitted',
        subscription_plan VARCHAR(80) DEFAULT NULL,
        subscription_status ENUM('inactive','active') NOT NULL DEFAULT 'inactive',
        subscription_fee_inr INT NOT NULL DEFAULT 0,
        subscription_expires_at VARCHAR(40) DEFAULT '',
        rating DECIMAL(3,2) NOT NULL DEFAULT 4.90,
        clients_helped INT NOT NULL DEFAULT 0,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    `);

    await conn.query(`
      CREATE TABLE IF NOT EXISTS admins (
        id VARCHAR(64) PRIMARY KEY,
        name VARCHAR(120) NOT NULL,
        email VARCHAR(160) NOT NULL UNIQUE,
        password_hash VARCHAR(255) NOT NULL,
        role VARCHAR(60) DEFAULT 'Super Admin',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    `);

    await conn.query(`
      CREATE TABLE IF NOT EXISTS leads (
        id VARCHAR(64) PRIMARY KEY,
        customer_id VARCHAR(64) NOT NULL,
        customer_name VARCHAR(120) NOT NULL,
        customer_email VARCHAR(160) NOT NULL,
        customer_phone VARCHAR(40) NOT NULL,
        passport_number VARCHAR(60) DEFAULT '',
        passport_verified TINYINT(1) NOT NULL DEFAULT 0,
        country_id VARCHAR(80) DEFAULT '',
        country_name VARCHAR(120) DEFAULT '',
        agent_id VARCHAR(64) NOT NULL,
        agent_name VARCHAR(120) NOT NULL,
        agent_type ENUM('visa','student_loan','passport','flight_ticket') NOT NULL DEFAULT 'visa',
        package_title VARCHAR(180) NOT NULL,
        package_price INT NOT NULL DEFAULT 0,
        pass_fee_paid INT NOT NULL DEFAULT 0,
        status VARCHAR(80) NOT NULL DEFAULT 'New Lead',
        message_preview TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    `);

    await conn.query(`
      CREATE TABLE IF NOT EXISTS activity_logs (
        id VARCHAR(64) PRIMARY KEY,
        type VARCHAR(40) NOT NULL,
        title VARCHAR(160) NOT NULL,
        detail VARCHAR(255) NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    `);

    await conn.query(`
      CREATE TABLE IF NOT EXISTS site_settings (
        id INT PRIMARY KEY,
        brand_name VARCHAR(120) NOT NULL,
        tagline VARCHAR(200) NOT NULL,
        logo_url VARCHAR(255) NOT NULL,
        support_email VARCHAR(160) NOT NULL,
        support_phone VARCHAR(60) NOT NULL,
        whatsapp_number VARCHAR(60) NOT NULL,
        office_address VARCHAR(255) NOT NULL,
        footer_description VARCHAR(500) NOT NULL,
        social_instagram VARCHAR(255) DEFAULT '',
        social_linkedin VARCHAR(255) DEFAULT '',
        social_youtube VARCHAR(255) DEFAULT '',
        social_facebook VARCHAR(255) DEFAULT '',
        social_x VARCHAR(255) DEFAULT '',
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    `);

    try {
      await conn.query(`ALTER TABLE countries ADD COLUMN flag_url VARCHAR(255) NOT NULL DEFAULT '' AFTER flag`);
    } catch {
      // Column already exists
    }
    try {
      await conn.query(`ALTER TABLE agents ADD COLUMN work_posts JSON NULL AFTER work_showcase_videos`);
    } catch {
      // Column already exists
    }
  } finally {
    conn.release();
  }
}

export function safeJsonParse(val, fallback) {
  if (val === null || val === undefined) return fallback;
  if (typeof val === 'object') return val;
  try {
    return JSON.parse(val);
  } catch {
    return fallback;
  }
}
