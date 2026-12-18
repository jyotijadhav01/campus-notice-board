CREATE DATABASE IF NOT EXISTS campus_app
CHARACTER SET utf8mb4
COLLATE utf8mb4_unicode_ci;
USE campus_app;
CREATE TABLE IF NOT EXISTS notices (
id INT AUTO_INCREMENT PRIMARY KEY,
title VARCHAR(100) NOT NULL,
message TEXT NOT NULL,
created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
-- Optional sample records for testing.
INSERT INTO notices (title, message)
VALUES
('Exam Notice', 'Semester examinations will begin from Monday.'),
('Holiday Notice', 'The college will remain closed on the announced holiday.');