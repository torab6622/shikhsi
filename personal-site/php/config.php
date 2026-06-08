<?php
// ===================================
// تنظیمات دیتابیس
// ===================================

define('DB_HOST', 'localhost');
define('DB_USER', 'root');        // یوزر MySQL خودت
define('DB_PASS', '');            // پسورد MySQL خودت
define('DB_NAME', 'personal_site');

function getDB() {
    static $pdo = null;
    if ($pdo === null) {
        try {
            $dsn = "mysql:host=" . DB_HOST . ";dbname=" . DB_NAME . ";charset=utf8mb4";
            $pdo = new PDO($dsn, DB_USER, DB_PASS, [
                PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
                PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
                PDO::ATTR_EMULATE_PREPARES   => false,
            ]);
        } catch (PDOException $e) {
            die(json_encode(['error' => 'خطا در اتصال به دیتابیس: ' . $e->getMessage()]));
        }
    }
    return $pdo;
}

// Session config
session_start();

function isLoggedIn() {
    return isset($_SESSION['admin_logged_in']) && $_SESSION['admin_logged_in'] === true;
}
