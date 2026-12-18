<?php
// Bazaga ulanish (XAMPP: user root, parol bo'sh).
// Avval standart 3306 portni sinaymiz, bo'lmasa 3307 ni
// (3306 ni boshqa MySQL band qilgan kompyuterlar uchun).
$db = null;
foreach ([3306, 3307] as $port) {
    try {
        $db = new PDO("mysql:host=127.0.0.1;port=$port;dbname=staybook;charset=utf8mb4", 'root', '');
        break;
    } catch (PDOException $e) {
        $db = null;
    }
}

if (!$db) {
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode(['error' => 'Bazaga ulanib bo‘lmadi. XAMPP da MySQL yoqilganmi va database.sql import qilinganmi?'], JSON_UNESCAPED_UNICODE);
    exit;
}

$db->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
$db->setAttribute(PDO::ATTR_DEFAULT_FETCH_MODE, PDO::FETCH_ASSOC);
$db->setAttribute(PDO::ATTR_EMULATE_PREPARES, false); // sonlar son bo'lib qaytadi

// So'rov yuborish uchun yordamchi funksiya
function q($sql, $params = [])
{
    global $db;
    $st = $db->prepare($sql);
    $st->execute($params);
    return $st;
}
