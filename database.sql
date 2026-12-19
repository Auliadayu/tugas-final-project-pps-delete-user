-- Jalankan file ini di phpMyAdmin (tab Import atau tab SQL)
CREATE DATABASE IF NOT EXISTS job_vacancy_db;
USE job_vacancy_db;

DROP TABLE IF EXISTS notifications, sessions, profiles, user_roles, users, roles;

CREATE TABLE roles (
  id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(30) NOT NULL UNIQUE
);

CREATE TABLE users (
  id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(100) NOT NULL UNIQUE,
  password VARCHAR(100) NOT NULL,
  status VARCHAR(20) NOT NULL DEFAULT 'active',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE user_roles (
  user_id INT PRIMARY KEY,
  role_id INT NOT NULL,
  FOREIGN KEY (user_id) REFERENCES users(id),
  FOREIGN KEY (role_id) REFERENCES roles(id)
);

CREATE TABLE profiles (
  id INT PRIMARY KEY AUTO_INCREMENT,
  user_id INT NOT NULL UNIQUE,
  phone VARCHAR(30),
  address VARCHAR(200),
  company_name VARCHAR(100),
  FOREIGN KEY (user_id) REFERENCES users(id)
);

CREATE TABLE sessions (
  token VARCHAR(64) PRIMARY KEY,
  user_id INT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE notifications (
  id INT PRIMARY KEY AUTO_INCREMENT,
  user_id INT NOT NULL,
  type VARCHAR(50) NOT NULL,
  message TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Data dummy. Password semua akun: admin123
INSERT INTO roles (id, name) VALUES (1,'super_admin'),(2,'job_seeker'),(3,'merchant');

INSERT INTO users (id, name, email, password) VALUES
(1,'Super Admin','admin@jobvacancy.test','$2a$10$rZBJp2PrNsA1QmazSz5md.t09BXOObRU/PTn5Jb/ypHbF9//Kor5S'),
(2,'Budi Santoso','budi@mail.test','$2a$10$rZBJp2PrNsA1QmazSz5md.t09BXOObRU/PTn5Jb/ypHbF9//Kor5S'),
(3,'Siti Aminah','siti@mail.test','$2a$10$rZBJp2PrNsA1QmazSz5md.t09BXOObRU/PTn5Jb/ypHbF9//Kor5S'),
(4,'Rina Wijaya','rina@mail.test','$2a$10$rZBJp2PrNsA1QmazSz5md.t09BXOObRU/PTn5Jb/ypHbF9//Kor5S'),
(5,'PT Maju Jaya','majujaya@corp.test','$2a$10$rZBJp2PrNsA1QmazSz5md.t09BXOObRU/PTn5Jb/ypHbF9//Kor5S'),
(6,'CV Sinar Abadi','sinar@corp.test','$2a$10$rZBJp2PrNsA1QmazSz5md.t09BXOObRU/PTn5Jb/ypHbF9//Kor5S');

INSERT INTO user_roles (user_id, role_id) VALUES (1,1),(2,2),(3,2),(4,2),(5,3),(6,3);

INSERT INTO profiles (user_id, phone, address, company_name) VALUES
(1,'081200000001','Surabaya',NULL),
(2,'081200000002','Sidoarjo',NULL),
(3,'081200000003','Gresik',NULL),
(4,'081200000004','Surabaya',NULL),
(5,'081200000005','Surabaya','PT Maju Jaya'),
(6,'081200000006','Malang','CV Sinar Abadi');
