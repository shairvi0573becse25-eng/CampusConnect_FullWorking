CREATE DATABASE IF NOT EXISTS campus_events_planner
  CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE campus_events_planner;

CREATE TABLE IF NOT EXISTS users (
  user_id INT AUTO_INCREMENT PRIMARY KEY,
  full_name VARCHAR(120) NOT NULL,
  email VARCHAR(190) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS events (
  event_id INT AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(180) NOT NULL,
  category VARCHAR(80) NOT NULL,
  description TEXT NOT NULL,
  event_date DATE NOT NULL,
  event_time TIME NOT NULL,
  venue VARCHAR(180) NOT NULL,
  total_seats INT NOT NULL DEFAULT 1,
  registered_count INT NOT NULL DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS registrations (
  registration_id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  event_id INT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uq_registration(user_id,event_id),
  CONSTRAINT fk_reg_user FOREIGN KEY(user_id) REFERENCES users(user_id) ON DELETE CASCADE,
  CONSTRAINT fk_reg_event FOREIGN KEY(event_id) REFERENCES events(event_id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS saved_events (
  saved_id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  event_id INT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uq_saved(user_id,event_id),
  CONSTRAINT fk_saved_user FOREIGN KEY(user_id) REFERENCES users(user_id) ON DELETE CASCADE,
  CONSTRAINT fk_saved_event FOREIGN KEY(event_id) REFERENCES events(event_id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS contact_messages (
  message_id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  email VARCHAR(190) NOT NULL,
  subject VARCHAR(200) DEFAULT '',
  message TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- Optional starter events. The website also works with an empty events table.
INSERT INTO events(title,category,description,event_date,event_time,venue,total_seats,registered_count)
SELECT 'Electro Wave 2K26','DJ Night','A high-energy campus DJ night with music, lights, dance and food.','2026-12-18','19:00:00','Main Auditorium',500,210
WHERE NOT EXISTS (SELECT 1 FROM events WHERE title='Electro Wave 2K26');
INSERT INTO events(title,category,description,event_date,event_time,venue,total_seats,registered_count)
SELECT 'Code Storm','Coding','A competitive coding contest designed to test speed, logic and problem-solving.','2026-12-20','09:00:00','Innovation Lab',200,126
WHERE NOT EXISTS (SELECT 1 FROM events WHERE title='Code Storm');
INSERT INTO events(title,category,description,event_date,event_time,venue,total_seats,registered_count)
SELECT 'Innovate Hack','Hackathon','Build a useful prototype with your team and pitch it to the judges.','2027-01-10','10:00:00','Block C Lab 4',300,218
WHERE NOT EXISTS (SELECT 1 FROM events WHERE title='Innovate Hack');
