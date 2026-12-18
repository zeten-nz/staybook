# StayBook

Mehmonxona bron qilish sayti. Front: HTML/CSS/JS. Backend: PHP. Baza: MySQL.

## Istalgan kompyuterda ishga tushirish (XAMPP)

### 1. Kerakli narsalar
- **XAMPP**: https://www.apachefriends.org (o'rnatilmagan bo'lsa yuklab o'rnating).

### 2. Loyihani yuklab olish
- GitHub sahifasida yashil **Code** → **Download ZIP** ni bosing.
- ZIP ni oching va ichidagi papkani `C:\xampp\htdocs\staybook` nomi bilan qo'ying.
  Ichida darhol `index.html`, `api.php` ko'rinishi kerak (`staybook\staybook-main\...` bo'lib qolmasin).
- Git bor bo'lsa: `cd C:\xampp\htdocs` → `git clone https://github.com/zeten-nz/staybook.git`

### 3. Serverni yoqish
- **XAMPP Control Panel** → **Apache** va **MySQL** yonidagi **Start**.

### 4. Bazani yaratish
- Brauzerda `http://localhost/phpmyadmin` → yuqorida **Import** → `database.sql` faylini tanlang → pastda **Import/Go**.
- Chapda `staybook` bazasi va 4 ta jadval paydo bo'ladi.

### 5. Saytni ochish
- `http://localhost/staybook/`

> Saytni faylni ikki marta bosib yoki VS Code Live Server (127.0.0.1:5500) orqali ochmang — PHP ishlamaydi.
> Faqat `http://localhost/staybook/` orqali oching.

## Admin bo'lish
1. Saytda oddiy ro'yxatdan o'ting.
2. phpMyAdmin → **SQL** oynasida:
   ```sql
   UPDATE staybook.users SET role = 'admin' WHERE email = 'sizning@email.uz';
   ```
3. Chiqib, qaytadan kiring. Profil sahifasida **Admin panel** havolasi chiqadi.

## Muammo bo'lsa
| Muammo | Yechim |
|---|---|
| MySQL Start bo'lmaydi: "port 3306 in use" | Kompyuterda boshqa MySQL ishlayapti. XAMPP'da MySQL → **Config** → `my.ini` da ikkala `port=3306` ni `port=3307` qiling, `phpMyAdmin\config.inc.php` ga `$cfg['Servers'][$i]['port'] = '3307';` qo'shing. `db.php` 3307 ni o'zi topadi. |
| Apache Start bo'lmaydi: "port 80 in use" | Skype/IIS kabi dastur 80-portni band qilgan. Uni yoping yoki Apache → Config → `httpd.conf` da `Listen 80` ni `Listen 8080` qiling va `http://localhost:8080/staybook/` ni oching. |
| Sahifada mehmonxonalar chiqmaydi | `database.sql` import qilinmagan yoki MySQL o'chiq. |
| "Bu email bilan ro'yxatdan o'tilgan" | Boshqa email bilan ro'yxatdan o'ting. |

## Fayllar
| Fayl | Nima qiladi |
|---|---|
| `database.sql` | Jadvallar: users, hotels, bookings, reports + 6 ta mehmonxona |
| `db.php` | MySQL ga ulanish (avval 3306, bo'lmasa 3307 port; login `root`, parol bo'sh) |
| `api.php` | Butun backend: `api.php?action=...` |
| `js/script.js` | Sayt fronti, `api()` orqali backendga murojaat qiladi |
| `admin.html`, `js/admin.js` | Admin panel |

## API action'lar
- `hotels`, `hotel_add`, `hotel_delete`
- `register`, `login`, `logout`, `me`, `profile`
- `book`, `my_bookings`, `cancel`
- `report` (aloqa formasi)
- `admin_data`, `user_delete`

Sevimlilar (♡) brauzerda (localStorage) saqlanadi.
