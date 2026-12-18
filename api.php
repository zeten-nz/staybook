<?php
// Butun backend shu faylda: api.php?action=...
// Javob doim JSON. Xato bo'lsa: {"error": "..."}

require 'db.php';
session_start();
header('Content-Type: application/json; charset=utf-8');

$action = $_GET['action'] ?? '';
$in = json_decode(file_get_contents('php://input'), true) ?? []; // POST ma'lumotlari
$user = $_SESSION['user'] ?? null;                               // tizimga kirgan user

function send($data)
{
    echo json_encode($data, JSON_UNESCAPED_UNICODE);
    exit;
}

function fail($msg)
{
    send(['error' => $msg]);
}

function needLogin()
{
    global $user;
    if (!$user) fail('Avval tizimga kiring.');
}

function needAdmin()
{
    global $user;
    if (!$user || $user['role'] !== 'admin') fail('Faqat admin uchun.');
}

switch ($action) {

    // ---------- MEHMONXONALAR ----------

    case 'hotels':
        send(q('SELECT * FROM hotels ORDER BY id')->fetchAll());

    case 'hotel_add':
        needAdmin();
        q(
            'INSERT INTO hotels (name, city, type, price, rating, image) VALUES (?, ?, ?, ?, ?, ?)',
            [$in['name'], $in['city'], $in['type'], $in['price'], $in['rating'], $in['image'] ?: 'assets/images/hotel1.jpg']
        );
        send(['ok' => true]);

    case 'hotel_delete':
        needAdmin();
        q('DELETE FROM hotels WHERE id = ?', [$in['id']]);
        send(['ok' => true]);

    // ---------- AUTH ----------

    case 'register':
        if (q('SELECT id FROM users WHERE email = ?', [$in['email']])->fetch()) {
            fail('Bu email bilan ro‘yxatdan o‘tilgan.');
        }
        q(
            'INSERT INTO users (name, email, password) VALUES (?, ?, ?)',
            [$in['name'], $in['email'], password_hash($in['password'], PASSWORD_DEFAULT)]
        );
        $_SESSION['user'] = ['id' => (int) $db->lastInsertId(), 'name' => $in['name'], 'email' => $in['email'], 'role' => 'user'];
        send($_SESSION['user']);

    case 'login':
        $u = q('SELECT * FROM users WHERE email = ?', [$in['email']])->fetch();
        if (!$u || !password_verify($in['password'], $u['password'])) {
            fail('Email yoki parol noto‘g‘ri.');
        }
        $_SESSION['user'] = ['id' => $u['id'], 'name' => $u['name'], 'email' => $u['email'], 'role' => $u['role']];
        send($_SESSION['user']);

    case 'logout':
        session_destroy();
        send(['ok' => true]);

    case 'me':
        send($user); // tizimga kirmagan bo'lsa null

    case 'profile':
        needLogin();
        q('UPDATE users SET name = ?, email = ? WHERE id = ?', [$in['name'], $in['email'], $user['id']]);
        $_SESSION['user']['name'] = $in['name'];
        $_SESSION['user']['email'] = $in['email'];
        send($_SESSION['user']);

    // ---------- BRONLAR ----------

    case 'book':
        needLogin();
        $code = 'SB-' . strtoupper(base_convert(time(), 10, 36));
        q(
            'INSERT INTO bookings (code, user_id, hotel_id, hotel, room, price, check_in, check_out, guests, total, method)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
            [$code, $user['id'], $in['hotel_id'], $in['hotel'], $in['room'], $in['price'],
             $in['in'], $in['out'], $in['guests'], $in['total'], $in['method']]
        );
        send(['code' => $code]);

    case 'my_bookings':
        needLogin();
        send(q('SELECT * FROM bookings WHERE user_id = ? ORDER BY id DESC', [$user['id']])->fetchAll());

    case 'cancel':
        needLogin();
        q("UPDATE bookings SET status = 'Bekor qilingan' WHERE code = ? AND user_id = ?", [$in['code'], $user['id']]);
        send(['ok' => true]);

    // ---------- ALOQA XABARLARI (reports) ----------

    case 'report':
        q(
            'INSERT INTO reports (name, email, subject, message) VALUES (?, ?, ?, ?)',
            [$in['name'], $in['email'], $in['subject'], $in['message']]
        );
        send(['ok' => true]);

    // ---------- ADMIN ----------

    case 'admin_data':
        needAdmin();
        send([
            'users'    => q('SELECT id, name, email, role, created_at FROM users ORDER BY id DESC')->fetchAll(),
            'bookings' => q('SELECT * FROM bookings ORDER BY id DESC')->fetchAll(),
            'reports'  => q('SELECT * FROM reports ORDER BY id DESC')->fetchAll(),
        ]);

    case 'user_delete':
        needAdmin();
        q('DELETE FROM users WHERE id = ?', [$in['id']]);
        send(['ok' => true]);

    default:
        fail('Noma’lum action: ' . $action);
}
