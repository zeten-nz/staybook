<?php
// Bazaga ulanish (XAMPP standart: port 3306, user root, parol bo'sh).
// MySQL boshqa portda bo'lsa (masalan 3307), shu yerda port=... ni o'zgartiring.
$db = new PDO('mysql:host=127.0.0.1;port=3306;dbname=staybook;charset=utf8mb4', 'root', '');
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
