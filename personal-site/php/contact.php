<?php
require_once 'config.php';

header('Content-Type: application/json');

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $action = $_POST['action'] ?? 'send';

    // ===== SEND MESSAGE =====
    if ($action === 'send') {
        $name    = trim($_POST['name'] ?? '');
        $email   = trim($_POST['email'] ?? '');
        $subject = trim($_POST['subject'] ?? '');
        $message = trim($_POST['message'] ?? '');

        // Validation
        if (empty($name) || empty($email) || empty($message)) {
            echo json_encode(['success' => false, 'message' => 'لطفاً تمام فیلدهای ضروری را پر کنید']);
            exit;
        }

        if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
            echo json_encode(['success' => false, 'message' => 'ایمیل وارد شده معتبر نیست']);
            exit;
        }

        if (strlen($message) < 10) {
            echo json_encode(['success' => false, 'message' => 'پیام باید حداقل ۱۰ کاراکتر باشد']);
            exit;
        }

        try {
            $db = getDB();
            $stmt = $db->prepare("INSERT INTO messages (name, email, subject, message) VALUES (?, ?, ?, ?)");
            $stmt->execute([$name, $email, $subject, $message]);
            echo json_encode(['success' => true, 'message' => 'پیام شما با موفقیت ارسال شد! ممنونم']);
        } catch (Exception $e) {
            echo json_encode(['success' => false, 'message' => 'خطا در ثبت پیام، لطفاً دوباره تلاش کنید']);
        }
        exit;
    }

    // ===== GET MESSAGES (admin only) =====
    if ($action === 'get_all') {
        if (!isLoggedIn()) {
            echo json_encode(['success' => false, 'message' => 'دسترسی ممنوع']);
            exit;
        }
        $db = getDB();
        $stmt = $db->query("SELECT * FROM messages ORDER BY created_at DESC");
        $messages = $stmt->fetchAll();
        echo json_encode(['success' => true, 'data' => $messages]);
        exit;
    }

    // ===== MARK AS READ (admin only) =====
    if ($action === 'mark_read') {
        if (!isLoggedIn()) {
            echo json_encode(['success' => false, 'message' => 'دسترسی ممنوع']);
            exit;
        }
        $id = intval($_POST['id'] ?? 0);
        $db = getDB();
        $stmt = $db->prepare("UPDATE messages SET is_read=1 WHERE id=?");
        $stmt->execute([$id]);
        echo json_encode(['success' => true]);
        exit;
    }
}

// ===== GET GALLERY (GET request) =====
if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    $db = getDB();
    $stmt = $db->query("SELECT * FROM gallery ORDER BY display_order ASC, created_at DESC");
    $items = $stmt->fetchAll();
    echo json_encode(['success' => true, 'data' => $items]);
    exit;
}

echo json_encode(['error' => 'درخواست نامعتبر']);
