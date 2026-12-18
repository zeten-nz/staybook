-- StayBook bazasi. phpMyAdmin -> Import orqali shu faylni yuklang.

CREATE DATABASE IF NOT EXISTS staybook CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE staybook;

-- Foydalanuvchilar
CREATE TABLE users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(100) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  role VARCHAR(10) NOT NULL DEFAULT 'user',   -- 'user' yoki 'admin'
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Mehmonxonalar
CREATE TABLE hotels (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  city VARCHAR(50) NOT NULL,
  type VARCHAR(50) NOT NULL,
  price INT NOT NULL,
  rating DECIMAL(2,1) NOT NULL DEFAULT 4.5,
  image VARCHAR(255) NOT NULL DEFAULT 'assets/images/hotel1.jpg'
);

-- Bronlar
CREATE TABLE bookings (
  id INT AUTO_INCREMENT PRIMARY KEY,
  code VARCHAR(20) NOT NULL,
  user_id INT NOT NULL,
  hotel_id INT NOT NULL,
  hotel VARCHAR(100) NOT NULL,
  room VARCHAR(50) NOT NULL,
  price INT NOT NULL,
  check_in DATE NOT NULL,
  check_out DATE NOT NULL,
  guests INT NOT NULL DEFAULT 1,
  total INT NOT NULL,
  method VARCHAR(50) NOT NULL,
  status VARCHAR(30) NOT NULL DEFAULT 'Tasdiqlangan',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Aloqa xabarlari (reports)
CREATE TABLE reports (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(100) NOT NULL,
  subject VARCHAR(200) NOT NULL,
  message TEXT NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Boshlang'ich mehmonxonalar
INSERT INTO hotels (name, city, type, price, rating, image) VALUES
('Registon Palace',     'Samarqand', 'Mehmonxona', 1200000, 4.8, 'assets/images/hotel1.jpg'),
('Tashkent Grand Hotel','Toshkent',  'Mehmonxona',  950000, 4.7, 'assets/images/hotel2.jpg'),
('Bukhara Boutique',    'Buxoro',    'Mehmonxona',  650000, 4.6, 'assets/images/hotel3.jpg'),
('Khiva Residence',     'Xiva',      'Apartament',  550000, 4.5, 'assets/images/hotel4.jpg'),
('City Hostel',         'Toshkent',  'Hostel',      180000, 4.3, 'assets/images/hotel5.jpg'),
('Silk Road Resort',    'Samarqand', 'Resort',     1450000, 4.9, 'assets/images/hotel6.jpg');

-- Admin qilish: avval saytda ro'yxatdan o'ting, keyin shuni ishga tushiring:
-- UPDATE users SET role = 'admin' WHERE email = 'sizning@email.uz';
