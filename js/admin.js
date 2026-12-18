// Admin panel. Umumiy narsalar (menyu, header) script.js dan keladi.
import { api } from "./script.js";

const $ = (s) => document.querySelector(s);

const esc = (s) =>
  String(s ?? "").replace(/[&<>"']/g, (c) => "&#" + c.charCodeAt(0) + ";");

const money = (n) => Number(n).toLocaleString("uz-UZ") + " so‘m";

// Faqat admin kira oladi
const me = await api("me");

if (!me || me.role !== "admin") {
  alert("Bu sahifa faqat admin uchun.");
  location.href = "login.html";
}

// Jadval chizish: columns = [["Sarlavha", (qator) => qiymat], ...]
function table(el, rows, columns) {
  $(el).innerHTML =
    "<tr>" + columns.map((c) => `<th>${c[0]}</th>`).join("") + "</tr>" +
    (rows.length
      ? rows
          .map((r) => "<tr>" + columns.map((c) => `<td>${c[1](r)}</td>`).join("") + "</tr>")
          .join("")
      : `<tr><td colspan="${columns.length}">Hozircha bo‘sh</td></tr>`);
}

async function load() {
  const hotels = await api("hotels");
  const data = await api("admin_data");

  table("#hotels-table", hotels, [
    ["ID", (h) => h.id],
    ["Nomi", (h) => esc(h.name)],
    ["Shahar", (h) => esc(h.city)],
    ["Turi", (h) => esc(h.type)],
    ["Narx", (h) => money(h.price)],
    ["Reyting", (h) => h.rating],
    ["", (h) => `<button class="btn outline" data-del-hotel="${h.id}">O‘chirish</button>`],
  ]);

  table("#users-table", data.users, [
    ["ID", (u) => u.id],
    ["Ism", (u) => esc(u.name)],
    ["Email", (u) => esc(u.email)],
    ["Rol", (u) => u.role],
    ["Sana", (u) => u.created_at],
    ["", (u) => (u.id === me.id ? "" : `<button class="btn outline" data-del-user="${u.id}">O‘chirish</button>`)],
  ]);

  table("#bookings-table", data.bookings, [
    ["Kod", (b) => esc(b.code)],
    ["Mehmonxona", (b) => esc(b.hotel) + " · " + esc(b.room)],
    ["Sana", (b) => b.check_in + " — " + b.check_out],
    ["Mehmon", (b) => b.guests],
    ["Jami", (b) => money(b.total)],
    ["To‘lov", (b) => esc(b.method)],
    ["Holat", (b) => esc(b.status)],
  ]);

  table("#reports-table", data.reports, [
    ["Sana", (r) => r.created_at],
    ["Ism", (r) => esc(r.name)],
    ["Email", (r) => esc(r.email)],
    ["Mavzu", (r) => esc(r.subject)],
    ["Xabar", (r) => esc(r.message)],
  ]);
}

load();

// Mehmonxona qo'shish
$("#hotel-form").addEventListener("submit", async (e) => {
  e.preventDefault();
  const f = e.target;
  const r = await api("hotel_add", Object.fromEntries(new FormData(f)));
  f.querySelector(".status").textContent = r.error || "Qo‘shildi.";
  if (!r.error) {
    f.reset();
    load();
  }
});

// O'chirish tugmalari
document.addEventListener("click", async (e) => {
  const h = e.target.closest("[data-del-hotel]");
  const u = e.target.closest("[data-del-user]");

  if (h && confirm("Mehmonxonani o‘chirasizmi?")) {
    await api("hotel_delete", { id: h.dataset.delHotel });
    load();
  }

  if (u && confirm("Foydalanuvchini o‘chirasizmi?")) {
    await api("user_delete", { id: u.dataset.delUser });
    load();
  }
});
