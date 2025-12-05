# Notes App Backend (MySQL Version)

Ini adalah backend server untuk aplikasi Notes App. Backend ini dibangun menggunakan Node.js, Express, dan database MySQL. Backend ini mendukung fitur: <br>Authentifikasi (Register & Login) dengan Hashing Password (Bcrypt).<br>CRUD Catatan (Create, Read, Update, Delete).<br>Arsip & Batal Arsip Catatan.<br>Penyimpanan data permanen di MySQL.

Tech StackRuntime: Node.js<br>Framework: Express.js<br>Database: MySQL<br>Auth: Nanoid (Session/Token simulation) & Bcrypt (Password Hashing)

Cara Menjalankan di Local (Komputer Sendiri)<br>Ikuti langkah ini jika Anda ingin menjalankan server ini di komputer Anda.<br>1. Prasyarat<br>Pastikan Anda sudah menginstall:<br>Node.js<br>MySQL (Bisa menggunakan XAMPP untuk Windows).<br>2. Clone & Install<br>git clone [https://github.com/VevaR02/notes-backend.git](https://github.com/VevaR02/notes-backend.git)<br>
cd notes-backend<br>
npm install
## Setup Database
Nyalakan MySQL (via XAMPP Control Panel).Buka PHPMyAdmin (http://localhost/phpmyadmin) atau terminal MySQL. Buat database baru bernama notes_db. Import file schema yang ada di folder ini (jika ada) atau jalankan query berikut di tab SQL:<br><br>
CREATE DATABASE IF NOT EXISTS notes_db;<br>
USE notes_db;

CREATE TABLE users (<br>
    id VARCHAR(50) PRIMARY KEY,<br>
    name VARCHAR(100) NOT NULL,<br>
    email VARCHAR(100) UNIQUE NOT NULL,<br>
    password VARCHAR(255) NOT NULL<br>
);

CREATE TABLE notes (<br>
    id VARCHAR(50) PRIMARY KEY,<br>
    title VARCHAR(255) NOT NULL,<br>
    body TEXT NOT NULL,<br>
    archived BOOLEAN DEFAULT FALSE,<br>
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,<br>
    owner_id VARCHAR(50) NOT NULL,<br>
    FOREIGN KEY (owner_id) REFERENCES users(id) ON DELETE CASCADE<br>
);
## Konfigurasi Database (Opsional)
Jika password MySQL lokal Anda bukan kosong (default XAMPP biasanya kosong), atau username bukan root, Anda bisa mengubahnya di server.js.<br>Default config di server.js:<br><br>const dbConfig = {<br>
    host: 'localhost',<br>
    user: 'root',<br>
    password: '', <br>
    database: 'notes_db'<br>
};
## Jalankan 
node server.js <br>
Server akan berjalan di http://localhost:5000.