import { COLLECTIONS } from "./firebase.js";
import { loginUser, logoutUser, observeAuth } from "./auth.js";
import {
  getCollectionDocs,
  addNewsItem,
  addRecruitmentItem,
  addDriveItem,
  updateItem,
  deleteItem
} from "./db-service.js";

let allNews = [];
let allGalleries = [];
let allDrive = [];
let currentUser = null;

function escapeHTML(str = "") {
  return String(str)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

async function loadPublicData() {
  try {
    [allNews, allGalleries, allDrive] = await Promise.all([
      getCollectionDocs(COLLECTIONS.NEWS).catch(() => []),
      getCollectionDocs(COLLECTIONS.GALLERIES).catch(() => []),
      getCollectionDocs(COLLECTIONS.DRIVE_LINKS).catch(() => [])
    ]);
  } catch (err) {
    console.error(err);
  }

  document.getElementById("statNews").textContent = allNews.filter((n) => n.status === "published").length;
  document.getElementById("statGallery").textContent = allGalleries.length;
  document.getElementById("statDrive").textContent = allDrive.length;

  renderNews();
  renderGalleries();
  renderDrive();
}

function renderNews() {
  const keyword = document.getElementById("searchNews").value.toLowerCase().trim();
  const category = document.getElementById("filterCategory").value;
  const container = document.getElementById("newsList");

  const filtered = allNews.filter((item) => {
    const isPublished = item.status === "published" || Boolean(currentUser);
    const matchCat = category === "Semua" || item.kategori === category;
    const matchText =
      !keyword ||
      (item.judul || "").toLowerCase().includes(keyword) ||
      (item.ringkasan || "").toLowerCase().includes(keyword);
    return isPublished && matchCat && matchText;
  });

  if (!filtered.length) {
    container.innerHTML = `<div class="card"><p>Belum ada berita untuk ditampilkan.</p></div>`;
    return;
  }

  container.innerHTML = filtered
    .map(
      (n) => `
      <article class="card">
        ${n.imageUrl ? `<img src="${escapeHTML(n.imageUrl)}" alt="${escapeHTML(n.judul)}" />` : ""}
        <span class="tag">${escapeHTML(n.kategori || "Berita")} • ${escapeHTML(n.status || "published")}</span>
        <h3>${escapeHTML(n.judul)}</h3>
        <p>${escapeHTML(n.ringkasan || n.konten || "")}</p>
      </article>
    `
    )
    .join("");
}

function renderGalleries() {
  const cat = document.getElementById("filterGallery").value;
  const container = document.getElementById("galleryList");
  const list = cat === "Semua" ? allGalleries : allGalleries.filter((g) => g.kategori === cat);

  if (!list.length) {
    container.innerHTML = `<div class="card"><p>Belum ada album dokumentasi.</p></div>`;
    return;
  }

  container.innerHTML = list
    .map(
      (g) => `
      <article class="card">
        ${g.coverUrl ? `<img src="${escapeHTML(g.coverUrl)}" alt="${escapeHTML(g.judul)}" />` : ""}
        <span class="tag">${escapeHTML(g.kategori || "Galeri")}</span>
        <h3>${escapeHTML(g.judul)}</h3>
        <p>${escapeHTML(g.deskripsi || "")}</p>
      </article>
    `
    )
    .join("");
}

function renderDrive() {
  const container = document.getElementById("driveList");
  if (!allDrive.length) {
    container.innerHTML = `<div class="card"><p>Belum ada tautan arsip Google Drive.</p></div>`;
    return;
  }

  container.innerHTML = allDrive
    .map(
      (d) => `
      <div class="card">
        <span class="tag">Google Drive</span>
        <h3>${escapeHTML(d.judul)}</h3>
        <a href="${escapeHTML(d.url)}" target="_blank" rel="noopener noreferrer" class="btn btn-navy btn-sm">Buka Folder Drive</a>
      </div>
    `
    )
    .join("");
}

async function loadInternalDashboard(user) {
  const authBox = document.getElementById("authBox");
  const dashPanel = document.getElementById("dashboardPanel");
  const editorAdminTools = document.getElementById("editorAdminTools");
  const adminOnlyTools = document.getElementById("adminOnlyTools");

  if (!user) {
    authBox.classList.remove("hidden");
    dashPanel.classList.add("hidden");
    return;
  }

  authBox.classList.add("hidden");
  dashPanel.classList.remove("hidden");
  document.getElementById("userBadge").textContent = user.nama || user.email;
  document.getElementById("roleBadge").textContent = user.role;

  const isAdmin = user.role === "Admin";
  const isEditorOrAdmin = user.role === "Admin" || user.role === "Editor";

  editorAdminTools.classList.toggle("hidden", !isEditorOrAdmin);
  adminOnlyTools.classList.toggle("hidden", !isAdmin);

  if (isAdmin) {
    await renderRecruitmentAdmin();
  }
  await renderInternalFeeds();
}

async function renderRecruitmentAdmin() {
  const box = document.getElementById("recruitmentList");
  const items = await getCollectionDocs(COLLECTIONS.RECRUITMENT).catch(() => []);
  if (!items.length) {
    box.innerHTML = `<p>Belum ada pendaftar.</p>`;
    return;
  }

  box.innerHTML = items
    .map(
      (r) => `
      <div class="list-row">
        <div>
          <strong>${escapeHTML(r.nama)}</strong> (${escapeHTML(r.kelas)}) — <span>${escapeHTML(r.divisi)}</span><br/>
          <small>Status: <strong>${escapeHTML(r.status)}</strong> | WA: ${escapeHTML(r.wa)}</small>
          ${r.portfolioUrl ? `<br/><a href="${escapeHTML(r.portfolioUrl)}" target="_blank" rel="noopener noreferrer">Lihat Portofolio</a>` : ""}
        </div>
        <div>
          <button class="btn btn-navy btn-sm" data-approve="${r.id}">Terima</button>
          <button class="btn btn-red btn-sm" data-delete-rec="${r.id}">Hapus</button>
        </div>
      </div>
    `
    )
    .join("");

  box.querySelectorAll("[data-approve]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      await updateItem(COLLECTIONS.RECRUITMENT, btn.dataset.approve, { status: "Diterima" });
      await renderRecruitmentAdmin();
    });
  });

  box.querySelectorAll("[data-delete-rec]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      await deleteItem(COLLECTIONS.RECRUITMENT, btn.dataset.deleteRec);
      await renderRecruitmentAdmin();
    });
  });
}

async function renderInternalFeeds() {
  const feedBox = document.getElementById("internalFeeds");
  const [schedules, assignments, announcements] = await Promise.all([
    getCollectionDocs(COLLECTIONS.SCHEDULES).catch(() => []),
    getCollectionDocs(COLLECTIONS.ASSIGNMENTS).catch(() => []),
    getCollectionDocs(COLLECTIONS.ANNOUNCEMENTS).catch(() => [])
  ]);

  feedBox.innerHTML = `
    <div class="card">
      <span class="tag">Jadwal Liputan</span>
      ${schedules.length ? schedules.map((s) => `<p>• ${escapeHTML(s.judul || s.kegiatan || "")}</p>`).join("") : "<p>Belum ada jadwal.</p>"}
    </div>
    <div class="card">
      <span class="tag">Daftar Tugas</span>
      ${assignments.length ? assignments.map((a) => `<p>• ${escapeHTML(a.judul || a.tugas || "")}</p>`).join("") : "<p>Belum ada tugas.</p>"}
    </div>
    <div class="card">
      <span class="tag">Pengumuman</span>
      ${announcements.length ? announcements.map((p) => `<p>• ${escapeHTML(p.judul || p.isi || "")}</p>`).join("") : "<p>Belum ada pengumuman.</p>"}
    </div>
  `;
}

document.getElementById("searchNews").addEventListener("input", renderNews);
document.getElementById("filterCategory").addEventListener("change", renderNews);
document.getElementById("filterGallery").addEventListener("change", renderGalleries);

document.getElementById("recruitmentForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  const statusEl = document.getElementById("recruitmentStatus");
  const fd = new FormData(e.target);
  try {
    statusEl.textContent = "Mengirim pendaftaran...";
    await addRecruitmentItem(
      {
        nama: fd.get("nama"),
        kelas: fd.get("kelas"),
        wa: fd.get("wa"),
        divisi: fd.get("divisi"),
        alasan: fd.get("alasan")
      },
      fd.get("portfolio")
    );
    e.target.reset();
    statusEl.textContent = "Pendaftaran berhasil dikirim.";
  } catch (err) {
    statusEl.textContent = `Gagal: ${err.message}`;
  }
});

document.getElementById("loginForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  const email = document.getElementById("loginEmail").value;
  const pass = document.getElementById("loginPassword").value;
  try {
    await loginUser(email, pass);
    e.target.reset();
  } catch (err) {
    alert(`Login gagal: ${err.message}`);
  }
});

document.getElementById("logoutBtn").addEventListener("click", () => logoutUser());

document.getElementById("newsForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  const fd = new FormData(e.target);
  try {
    await addNewsItem(
      {
        judul: fd.get("judul"),
        kategori: fd.get("kategori"),
        status: fd.get("status"),
        ringkasan: fd.get("ringkasan"),
        konten: fd.get("konten"),
        penulis: currentUser?.nama || currentUser?.email || "Redaksi"
      },
      fd.get("foto")
    );
    e.target.reset();
    await loadPublicData();
    alert("Berita tersimpan.");
  } catch (err) {
    alert(`Gagal menyimpan berita: ${err.message}`);
  }
});

document.getElementById("driveForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  const fd = new FormData(e.target);
  try {
    await addDriveItem({ judul: fd.get("judul"), url: fd.get("url") });
    e.target.reset();
    await loadPublicData();
  } catch (err) {
    alert(`Gagal menyimpan link Drive: ${err.message}`);
  }
});

observeAuth(async (user) => {
  currentUser = user;
  await loadPublicData();
  await loadInternalDashboard(user);
});
