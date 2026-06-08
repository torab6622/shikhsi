<?php
require_once 'config.php';

header('Content-Type: application/json');

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $action = $_POST['action'] ?? '';

    // ===== LOGIN =====
    if ($action === 'login') {
        $username = trim($_POST['username'] ?? '');
        $password = $_POST['password'] ?? '';

        if (empty($username) || empty($password)) {
            echo json_encode(['success' => false, 'message' => 'لطفاً یوزرنیم و پسورد را وارد کنید']);
            exit;
        }

        $db = getDB();
        $stmt = $db->prepare("SELECT * FROM users WHERE username = ?");
        $stmt->execute([$username]);
        $user = $stmt->fetch();

        if ($user && password_verify($password, $user['password'])) {
            $_SESSION['admin_logged_in'] = true;
            $_SESSION['admin_username'] = $user['username'];
            echo json_encode(['success' => true, 'message' => 'خوش آمدید!']);
        } else {
            echo json_encode(['success' => false, 'message' => 'یوزرنیم یا پسورد اشتباه است']);
        }
        exit;
    }

    // ===== LOGOUT =====
    if ($action === 'logout') {
        session_destroy();
        echo json_encode(['success' => true]);
        exit;
    }

    // ===== CHECK SESSION =====
    if ($action === 'check') {
        echo json_encode(['loggedIn' => isLoggedIn()]);
        exit;
    }
}

echo json_encode(['error' => 'درخواست نامعتبر']);
