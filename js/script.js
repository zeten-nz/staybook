"use strict";

const $ = (s) => document.querySelector(s),
  $$ = (s) => [...document.querySelectorAll(s)];

const params = new URLSearchParams(location.search);

// Backendga so'rov: api("hotels") yoki api("login", {email, password})
export async function api(action, data) {
  try {
    const res = await fetch(
      "api.php?action=" + action,
      data ? { method: "POST", body: JSON.stringify(data) } : undefined,
    );
    return await res.json();
  } catch {
    // Server yo'q yoki PHP xato berdi: sahifa qotib qolmasin
    return { error: "Server bilan aloqa yo‘q. Saytni http://localhost/staybook/ orqali oching." };
  }
}

// Mehmonxonalar bazadan olinadi
const hotelList = await api("hotels");

if (hotelList.error) alert(hotelList.error);

const hotels = (Array.isArray(hotelList) ? hotelList : []).map((h) => ({
  ...h,
  id: Number(h.id),
  price: Number(h.price),
  rating: Number(h.rating),
}));

// Tizimga kirgan user (yoki null)
const me = await api("me");
const user = me && !me.error ? me : null;

const get = (k, d) => {
  try {
    return JSON.parse(localStorage.getItem("staybook-" + k)) ?? d;
  } catch {
    return d;
  }
};

const save = (k, v) => localStorage.setItem("staybook-" + k, JSON.stringify(v));

const money = (n) => Number(n).toLocaleString("uz-UZ") + " so‘m";

const esc = (s) =>
  String(s ?? "").replace(
    /[&<>"']/g,
    (c) =>
      ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;",
      })[c],
  );

const hotel =
  hotels.find((h) => h.id === Number(params.get("id"))) || hotels[0];

const room = Math.max(0, Math.min(2, Number(params.get("room")) || 0));

const roomNames = ["Standart xona", "Deluxe xona", "Lux xona"];

const roomPrice = (h, r) => h.price + r * 250000;

const today = new Date();

const localDate = (d) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(
    d.getDate(),
  ).padStart(2, "0")}`;

const tomorrow = new Date(today);
tomorrow.setDate(today.getDate() + 1);

function dateSetup() {
  $$("input[type=date][name=in]").forEach((i) => {
    i.min = localDate(today);
    i.value = params.get("in") || localDate(today);

    const o = i.form.elements.out;

    if (!o) return;

    function update() {
      const d = new Date(i.value + "T12:00:00");

      if (isNaN(d)) return;

      d.setDate(d.getDate() + 1);

      o.min = localDate(d);

      if (!o.value || o.value < o.min) {
        o.value = o.min;
      }
    }

    o.value = params.get("out") || localDate(tomorrow);

    update();

    i.addEventListener("change", update);
  });
}

dateSetup();

const menuButton = $(".menu");

menuButton?.addEventListener("click", () => {
  const open = $("nav").classList.toggle("open");

  menuButton.setAttribute("aria-expanded", String(open));
});

const pageName = location.pathname.split("/").pop() || "index.html";

$$("nav a").forEach((link) => {
  if (link.getAttribute("href") === pageName) {
    link.setAttribute("aria-current", "page");
  }
});

// Profil/bronlar sahifasi faqat tizimga kirganlar uchun
if (!user && ["profile.html", "bookings.html", "payment.html"].includes(pageName)) {
  location.href = "login.html";
}

if (user) {
  const a = $("header .btn");

  a.textContent = "Profil";
  a.href = "profile.html";
}

const photo = (h, cls = "") => `
  <div class="photo tone${h.id % 4} ${cls}">
    <img
      src="${esc(h.image || `assets/images/hotel${h.id}.jpg`)}"
      alt="${esc(h.name || "Mehmonxona")}"
      loading="lazy"
    >
  </div>
`;

document.addEventListener(
  "error",
  (e) => {
    if (e.target.matches?.(".photo img")) {
      e.target.hidden = true;
    }
  },
  true,
);

function card(h) {
  const liked = get("favorites", []).includes(h.id);

  return `
    <article class="hotel-card">

      ${photo(h)}

      <button
        class="heart"
        data-fav="${h.id}"
        aria-label="Sevimlilarga qo‘shish yoki olib tashlash"
        aria-pressed="${liked}"
      >
        ${liked ? "♥" : "♡"}
      </button>

      <div class="card-content">

        <div class="row">
          <h3>${h.name}</h3>
          <span class="stars">★ ${h.rating}</span>
        </div>

        <p>${h.city} · ${h.type}</p>

        <div class="row">
          <div>
            <strong class="price">
              ${money(h.price)}
            </strong>
            <small> / kecha</small>
          </div>

          <a
            class="btn"
            href="hotel.html?id=${h.id}"
          >
            Ko‘rish
          </a>
        </div>

      </div>
    </article>
  `;
}

function render() {
  $$("[data-hotels]").forEach((el) => {
    let list = [...hotels];

    const mode = el.dataset.hotels;

    if (mode === "featured") {
      list = list.slice(0, 3);
    }

    if (mode === "favorites") {
      list = list.filter((h) => get("favorites", []).includes(h.id));
    }

    if (mode === "all") {
      const city = $("#city-filter").value.toLowerCase();

      const price = Number($("#price-filter").value);

      const type = $("#type-filter").value;

      list = list.filter(
        (h) =>
          (!city || h.city.toLowerCase().includes(city)) &&
          (!price || h.price <= price) &&
          (!type || h.type === type),
      );

      const sort = $("#sort").value;

      if (sort !== "default") {
        list.sort((a, b) =>
          sort === "asc" ? a.price - b.price : b.price - a.price,
        );
      }

      $("#count").textContent = list.length + " ta mehmonxona topildi";
    }

    el.innerHTML = list.length
      ? list.map(card).join("")
      : mode === "favorites"
        ? `
        <div class="panel empty-state">
          <h3>Sevimlilar ro‘yxati bo‘sh</h3>
          <p>
            Yoqtirgan mehmonxonalarni sevimlilar
            ro‘yxatiga qo‘shing.
          </p>
          <a class="btn" href="hotels.html">
            Mehmonxonalarni ko‘rish
          </a>
        </div>
      `
        : `
        <div class="panel empty-state">
          <h3>Mehmonxona topilmadi</h3>
          <p>
            Filtrlarni o‘zgartirib qayta urinib ko‘ring.
          </p>
        </div>
      `;
  });
}

if ($("#city-filter")) {
  const city = params.get("city") || "";

  const opt = [...$("#city-filter").options].find(
    (o) => o.value.toLowerCase() === city.toLowerCase(),
  );

  if (opt) {
    $("#city-filter").value = opt.value;
  } else if (city) {
    $("#city-filter").add(new Option(city, city));
    $("#city-filter").value = city;
  }

  $("#type-filter").value = params.get("type") || "";

  $("#apply-filter").onclick = render;
  $("#sort").onchange = render;
}

render();

const cities = [
  {
    name: "Toshkent",
    image: "assets/images/tashkent.jpg",
  },
  {
    name: "Samarqand",
    image: "assets/images/samarkand.jpg",
  },
  {
    name: "Buxoro",
    image: "assets/images/bukhara.jpg",
  },
  {
    name: "Xiva",
    image: "assets/images/khiva.jpg",
  },
];

if ($("#cities")) {
  $("#cities").innerHTML = cities
    .map(
      (c, i) => `
        <a
          class="hotel-card"
          href="hotels.html?city=${encodeURIComponent(c.name)}"
        >
          <div class="photo tone${i}">
            <img
              src="${c.image}"
              alt="${c.name}"
              loading="lazy"
            >
          </div>

          <div class="card-content">
            <h3>${c.name}</h3>
            <p>Mehmonxonalarni ko‘rish</p>
          </div>
        </a>
      `,
    )
    .join("");
}

document.addEventListener("click", (e) => {
  const b = e.target.closest("[data-fav]");

  if (!b) return;

  const id = Number(b.dataset.fav);
  const list = get("favorites", []);

  save(
    "favorites",
    list.includes(id) ? list.filter((x) => x !== id) : [...list, id],
  );

  render();
});

const gallery = (h) => `
  <div class="gallery">

    ${photo(h)}

    <div class="small">
      ${photo(h)}
      ${photo(h)}
    </div>

  </div>
`;

if ($("#hotel-detail")) {
  $("#hotel-detail").innerHTML = `
    <div class="listing reverse">

      <div>

        <h1>${hotel.name}</h1>

        <p>${hotel.city} · ★ ${hotel.rating}</p>

        ${gallery(hotel)}

        <div class="panel">
          <h2>Mehmonxona haqida</h2>

          <p>
            Qulay xonalar, Wi-Fi va dam olish
            uchun sharoitlar. Demo tavsif.
          </p>

          <h3>Qulayliklar</h3>

          <p>
            Wi-Fi · Konditsioner · Nonushta · Avtoturargoh
          </p>
        </div>

        <h2 style="margin-top:24px">
          Mavjud xonalar
        </h2>

        ${roomNames
          .map(
            (n, r) => `
              <article class="panel room-row">

                ${photo(hotel)}

                <div>
                  <h3>${n}</h3>

                  <span class="price">
                    ${money(roomPrice(hotel, r))}
                  </span>

                  <p>Bir kecha uchun</p>
                </div>

                <a
                  class="btn"
                  href="room.html?id=${hotel.id}&room=${r}"
                >
                  Tanlash
                </a>

              </article>
            `,
          )
          .join("")}

      </div>

      <aside class="panel">

        <h3>Bir kecha uchun</h3>

        <strong class="price">
          ${money(hotel.price)}
        </strong>

        <p>Bron qilish uchun xonani tanlang.</p>

        <a
          class="btn"
          href="room.html?id=${hotel.id}"
        >
          Xonani tanlash
        </a>

      </aside>

    </div>
  `;
}

if ($("#room-detail")) {
  $("#room-detail").innerHTML = `
    <div class="listing reverse">

      <div>

        ${gallery(hotel)}

        <article class="panel">

          <h2>
            ${roomNames[room]} — ${hotel.name}
          </h2>

          <p>
            2 kishilik xona · Wi-Fi · Konditsioner · Hammom
          </p>

          <h3>Xona haqida</h3>

          <p>Shinam va qulay demo xona.</p>

        </article>

      </div>

      <aside class="panel">

        <strong class="price">
          ${money(roomPrice(hotel, room))}
        </strong>

        <p>Bir kecha uchun</p>

        <a
          class="btn"
          href="booking.html?id=${hotel.id}&room=${room}"
        >
          Bron qilish
        </a>

      </aside>

    </div>
  `;
}

const bookingForm = $("[data-form=booking]");

function nights(a, b) {
  return Math.round((Date.parse(b) - Date.parse(a)) / 86400000);
}

function order() {
  const el = $("#order");

  if (!el) return;

  const draft = bookingForm
    ? {
        hotel: hotel.name,
        room: roomNames[room],
        price: roomPrice(hotel, room),
        in: bookingForm.elements.in.value,
        out: bookingForm.elements.out.value,
      }
    : get("draft", null);

  if (!draft) {
    el.innerHTML = `
      <p>Bron tanlanmagan.</p>
      <a href="hotels.html">
        Mehmonxona tanlash
      </a>
    `;

    return;
  }

  const n = Math.max(0, nights(draft.in, draft.out) || 0);

  el.innerHTML = `
    <h2>Bron tafsilotlari</h2>

    <p>
      ${esc(draft.hotel)} · ${esc(draft.room)}
    </p>

    <p>
      ${esc(draft.in)} — ${esc(draft.out)}
    </p>

    <p>
      ${n} kecha × ${money(draft.price)}
    </p>

    <hr>

    <h3>
      Jami:
      <span class="total">
        ${money(n * draft.price)}
      </span>
    </h3>
  `;
}

order();

bookingForm?.addEventListener("input", order);

function status(f, msg, error = false) {
  const el = f.querySelector(".status");

  if (el) {
    el.textContent = msg;
    el.classList.toggle("error", error);
  }
}

$$("form[data-form]").forEach((f) =>
  f.addEventListener("submit", async (e) => {
    e.preventDefault();

    const d = Object.fromEntries(new FormData(f));

    switch (f.dataset.form) {
      case "booking": {
        const n = nights(d.in, d.out);

        if (!Number.isFinite(n) || n < 1) {
          status(
            f,
            "Ketish sanasi kelish sanasidan keyin bo‘lishi kerak.",
            true,
          );

          return;
        }

        save("draft", {
          hotel_id: hotel.id,
          hotel: hotel.name,
          room: roomNames[room],
          price: roomPrice(hotel, room),
          in: d.in,
          out: d.out,
          guests: d.guests,
          total: n * roomPrice(hotel, room),
        });

        location.href = "payment.html";

        break;
      }

      case "payment": {
        const draft = get("draft", null);

        if (!draft) {
          status(f, "Avval mehmonxonani tanlang.", true);

          return;
        }

        const r = await api("book", { ...draft, method: d.method });

        if (r.error) return status(f, r.error, true);

        save("last", r.code);

        localStorage.removeItem("staybook-draft");

        location.href = "success.html";

        break;
      }

      case "register": {
        if (d.password !== d.confirm) {
          status(f, "Parollar mos emas.", true);
          return;
        }

        const r = await api("register", d);

        if (r.error) return status(f, r.error, true);

        // Bron qilayotgan bo'lsa, to'lovga qaytaramiz
        location.href = get("draft", null) ? "payment.html" : "profile.html";

        break;
      }

      case "login": {
        const r = await api("login", d);

        if (r.error) return status(f, r.error, true);

        location.href = get("draft", null) ? "payment.html" : "profile.html";

        break;
      }

      case "profile": {
        const r = await api("profile", d);

        if (r.error) return status(f, r.error, true);

        $("#welcome").textContent = "Xush kelibsiz, " + d.name;

        status(f, "Ma’lumotlar saqlandi.");

        break;
      }

      case "contact": {
        const r = await api("report", d);

        if (r.error) return status(f, r.error, true);

        status(f, "Xabaringiz yuborildi. Rahmat!");

        f.reset();

        break;
      }
    }
  }),
);

if ($("#confirmation")) {
  $("#confirmation").textContent = get("last", "")
    ? "Bron raqamingiz: " + get("last", "")
    : "Hozircha tasdiqlangan bron yo‘q.";
}

// Profil sahifasida bronlar soni uchun
const myBookings =
  user && $("#welcome, #bookings") ? await api("my_bookings") : [];

if ($("#welcome") && user) {
  $("#welcome").textContent = "Xush kelibsiz, " + user.name;

  const avatar = $(".account-avatar");

  if (avatar) {
    avatar.textContent = user.name.trim().charAt(0).toUpperCase();
  }

  // Admin bo'lsa admin panel havolasini ko'rsatamiz
  if (user.role === "admin") $("#admin-link").hidden = false;

  $("#booking-count").textContent = myBookings.length;

  $("#favorite-count").textContent = get("favorites", []).length;

  const f = $("[data-form=profile]");

  f.elements.name.value = user.name;

  f.elements.email.value = user.email;
}

$("#logout")?.addEventListener("click", async () => {
  await api("logout");

  location.href = "login.html";
});

function showBookings(list) {
  const el = $("#bookings");

  if (!el) return;

  el.innerHTML = list.length
    ? list
        .map(
          (b) => `
            <article class="panel booking-card">

              <div class="row">

                <h3>${esc(b.hotel)}</h3>

                <strong class="status-badge${
                  b.status === "Bekor qilingan" ? " cancelled" : ""
                }">
                  ${esc(b.status)}
                </strong>

              </div>

              <p>
                ${esc(b.room)} ·
                ${esc(b.check_in)} — ${esc(b.check_out)}
              </p>

              <p>
                ${esc(b.code)} · ${money(b.total)}
              </p>

              ${
                b.status === "Tasdiqlangan"
                  ? `
                    <button
                      class="btn outline"
                      data-cancel="${esc(b.code)}"
                    >
                      Bekor qilish
                    </button>
                  `
                  : ""
              }

            </article>
          `,
        )
        .join("")
    : `
      <div class="panel empty-state">

        <h3>Hozircha bronlar yo‘q</h3>

        <p>
          Sayohatingizni boshlash uchun
          mehmonxonani tanlang.
        </p>

        <a class="btn" href="hotels.html">
          Mehmonxonalarni ko‘rish
        </a>

      </div>
    `;
}

showBookings(myBookings);

$("#bookings")?.addEventListener("click", async (e) => {
  const b = e.target.closest("[data-cancel]");

  if (b && confirm("Bronni bekor qilasizmi?")) {
    await api("cancel", { code: b.dataset.cancel });

    showBookings(await api("my_bookings"));
  }
});
