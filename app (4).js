/* ============================================================
   RelFun Interactive — app.js
   Menyimpan progres siswa di localStorage (tanpa server).
   Semua halaman memanggil RF.initPage() saat dimuat.
   ============================================================ */

const RF = (() => {

  const STORAGE_KEY = "relfun_student_v1";

  // Urutan materi inti yang dihitung sebagai progres belajar
  const LEARNING_PAGES = [
    "tujuan.html", "petakonsep.html", "materi.html", "diagram.html",
    "animasi.html", "grafik.html", "video.html", "latihan.html", "refleksi.html"
  ];

  const BADGES = [
    { min: 0,   name: "Pemula",        emoji: "🌱" },
    { min: 100, name: "Penjelajah",    emoji: "🧭" },
    { min: 250, name: "Ahli Relasi",   emoji: "🔗" },
    { min: 400, name: "Master Fungsi", emoji: "👑" },
  ];

  function defaultState() {
    return {
      nama: "",
      points: 0,
      visited: [],          // halaman yang sudah dikunjungi
      quizScore: null,      // {benar, total, tanggal}
      quizAnswers: {},
      refleksi: null,
      history: []           // [{tanggal, aktivitas, poin}]
    };
  }

  function getState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaultState();
      return { ...defaultState(), ...JSON.parse(raw) };
    } catch (e) {
      return defaultState();
    }
  }

  function setState(state) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }

  function currentBadge(points) {
    let b = BADGES[0];
    for (const badge of BADGES) if (points >= badge.min) b = badge;
    return b;
  }

  function level(points) {
    return Math.max(1, Math.floor(points / 60) + 1);
  }

  function addPoints(amount, aktivitas) {
    const s = getState();
    s.points += amount;
    s.history.unshift({
      tanggal: new Date().toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" }),
      aktivitas, poin: amount
    });
    setState(s);
    return s;
  }

  function markVisited(pageFile) {
    const s = getState();
    if (!s.visited.includes(pageFile)) {
      s.visited.push(pageFile);
      setState(s);
      if (LEARNING_PAGES.includes(pageFile)) {
        addPoints(10, "Membuka " + pageTitle(pageFile));
      }
    }
    return getState();
  }

  function pageTitle(file) {
    const map = {
      "tujuan.html": "Tujuan Pembelajaran", "petakonsep.html": "Peta Konsep",
      "materi.html": "Materi Pembelajaran", "diagram.html": "Diagram Panah",
      "animasi.html": "Domain Kodomain Range", "grafik.html": "Grafik Fungsi",
      "video.html": "Video Pembelajaran", "latihan.html": "Latihan Soal",
      "refleksi.html": "Refleksi Diri"
    };
    return map[file] || file;
  }

  function progressPercent() {
    const s = getState();
    const done = LEARNING_PAGES.filter(p => s.visited.includes(p)).length;
    return Math.round((done / LEARNING_PAGES.length) * 100);
  }

  function setName(name) {
    const s = getState();
    s.nama = name;
    setState(s);
  }

  function saveQuizResult(benar, total) {
    const s = getState();
    s.quizScore = { benar, total, tanggal: new Date().toLocaleDateString("id-ID") };
    setState(s);
    addPoints(benar * 8, "Menyelesaikan Latihan Soal (" + benar + "/" + total + ")");
    return getState();
  }

  function saveRefleksi(data) {
    const s = getState();
    s.refleksi = data;
    setState(s);
    addPoints(15, "Mengisi Refleksi Diri");
  }

  function toast(msg) {
    let el = document.querySelector(".toast");
    if (!el) {
      el = document.createElement("div");
      el.className = "toast";
      document.body.appendChild(el);
    }
    el.textContent = msg;
    requestAnimationFrame(() => el.classList.add("show"));
    clearTimeout(el._t);
    el._t = setTimeout(() => el.classList.remove("show"), 2400);
  }

  // Nama file halaman ini, mis. "materi.html"
  function currentFile() {
    const path = window.location.pathname.split("/").pop();
    return path === "" ? "index.html" : path;
  }

  function renderTopbarStats() {
    const s = getState();
    const el = document.querySelector(".topbar-stats");
    if (!el) return;
    const b = currentBadge(s.points);
    el.innerHTML = `
      <span class="chip">⭐ ${s.points} poin</span>
      <span class="chip">🎮 Level ${level(s.points)}</span>
      <span class="chip">${b.emoji} ${b.name}</span>
    `;
  }

  function renderBottomNavActive() {
    const file = currentFile();
    document.querySelectorAll(".bottom-nav a").forEach(a => {
      const href = a.getAttribute("href");
      a.classList.toggle("active", href === file);
    });
  }

  // Dipanggil di setiap halaman saat dimuat
  function initPage() {
    const file = currentFile();
    markVisited(file);
    renderTopbarStats();
    renderBottomNavActive();

    // isi nama siswa yang tersimpan ke elemen #namaSiswa jika ada
    const s = getState();
    const namaEl = document.querySelector("#namaSiswa");
    if (namaEl) namaEl.textContent = s.nama ? s.nama : "Halo, Sobat Fungsi! (isi namamu di Profil)";

    const progFill = document.querySelector("#progressFill");
    const progPersen = document.querySelector("#persenProgress");
    if (progFill) progFill.style.width = progressPercent() + "%";
    if (progPersen) progPersen.textContent = progressPercent() + "%";
  }

  return {
    getState, setState, addPoints, markVisited, progressPercent, setName,
    saveQuizResult, saveRefleksi, currentBadge, level, toast, initPage,
    LEARNING_PAGES, pageTitle, currentFile
  };
})();

document.addEventListener("DOMContentLoaded", RF.initPage);
