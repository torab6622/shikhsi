<?php
require_once 'config.php';

header('Content-Type: application/json');

// ===== GET GALLERY =====
if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    $category = $_GET['category'] ?? '';
    $db = getDB();

    if ($category && $category !== 'همه') {
        $stmt = $db->prepare("SELECT * FROM gallery WHERE category=? ORDER BY display_order ASC, created_at DESC");
        $stmt->execute([$category]);
    } else {
        $stmt = $db->query("SELECT * FROM gallery ORDER BY display_order ASC, created_at DESC");
    }

    $items = $stmt->fetchAll();
    echo json_encode(['success' => true, 'data' => $items]);
    exit;
}

// ===== UPLOAD IMAGE (admin only) =====
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    if (!isLoggedIn()) {
        echo json_encode(['success' => false, 'message' => 'دسترسی ممنوع']);
        exit;
    }

    $action = $_POST['action'] ?? 'upload';

    if ($action === 'upload' && isset($_FILES['image'])) {
        $file = $_FILES['image'];
        $allowed = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];

        if (!in_array($file['type'], $allowed)) {
            echo json_encode(['success' => false, 'message' => 'فقط فایل‌های تصویری مجاز هستند']);
            exit;
        }

        if ($file['size'] > 5 * 1024 * 1024) {
            echo json_encode(['success' => false, 'message' => 'حجم فایل نباید بیشتر از ۵ مگابایت باشد']);
            exit;
        }

        $uploadDir = '../uploads/gallery/';
        if (!is_dir($uploadDir)) mkdir($uploadDir, 0755, true);

        $ext = pathinfo($file['name'], PATHINFO_EXTENSION);
        $filename = uniqid('gallery_') . '.' . $ext;
        $filepath = $uploadDir . $filename;

        if (move_uploaded_file($file['tmp_name'], $filepath)) {
            $title    = trim($_POST['title'] ?? 'بدون عنوان');
            $desc     = trim($_POST['description'] ?? '');
            $category = trim($_POST['category'] ?? 'general');

            $db = getDB();
            $stmt = $db->prepare("INSERT INTO gallery (title, description, image_path, category) VALUES (?,?,?,?)");
            $stmt->execute([$title, $desc, 'uploads/gallery/' . $filename, $category]);

            echo json_encode(['success' => true, 'message' => 'تصویر با موفقیت آپلود شد', 'path' => 'uploads/gallery/' . $filename]);
        } else {
            echo json_encode(['success' => false, 'message' => 'خطا در آپلود فایل']);
        }
        exit;
    }

    if ($action === 'delete') {
        $id = intval($_POST['id'] ?? 0);
        $db = getDB();
        $stmt = $db->prepare("SELECT image_path FROM gallery WHERE id=?");
        $stmt->execute([$id]);
        $item = $stmt->fetch();

        if ($item) {
            $filePath = '../' . $item['image_path'];
            if (file_exists($filePath)) unlink($filePath);
            $stmt = $db->prepare("DELETE FROM gallery WHERE id=?");
            $stmt->execute([$id]);
            echo json_encode(['success' => true, 'message' => 'تصویر حذف شد']);
        } else {
            echo json_encode(['success' => false, 'message' => 'تصویر پیدا نشد']);
        }
        exit;
    }
}

echo json_encode(['error' => 'درخواست نامعتبر']);
