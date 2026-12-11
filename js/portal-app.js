import {
  COLLECTIONS,
  loginRedaksi,
  logoutRedaksi,
  watchAuthAndRole,
  fetchPublishedNews,
  fetchCollectionItems,
  createCollectionItem,
  deleteCollectionItem,
} from "./firebase.js";

function escapeHtml(value = "") {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

// --- Bagian Publik: Berita, Galeri, Arsip Drive, Pengumuman & Open Recruitment ---
export async function renderPublicSections() {
  const newsEl = document.getElementById("news-list");
  if (newsEl) {
    try {
      const items = await fetchPublishedNews(12);
      newsEl.innerHTML = items.length
        ? items
            .map(
              (n) => `
              <article class="card">
                <h3>${escapeHtml(n.title || "Tanpa Judul")}</h3>
                <p>${escapeHtml(n.summary || "")}</p>
                <small>${escapeHtml(n.category || "Berita")} • ${escapeHtml(n.author || "Jurnalistik Skenfour")}</small>
              </article>`
            )
            .join("")
        : "<p>Belum ada berita terbit.</p>";
    } catch (err) {
      newsEl.innerHTML = `<p>Gagal memuat berita: ${escapeHtml(err.message)}</p>`;
    }
  }

  const announcementsEl = document.getElementById("announcements-list");
  if (announcementsEl) {
    try {
      const items = await fetchCollectionItems(COLLECTIONS.announcements, 10);
      announcementsEl.innerHTML = items.length
        ? items
            .map(
              (a) => `
              <div class="announcement-item">
                <strong>${escapeHtml(a.title || "Pengumuman")}</strong>
                <p>${escapeHtml(a.content || a.body || "")}</p>
              </div>`
            )
            .join("")
        : "<p>Belum ada pengumuman.</p>";
    } catch (err) {
      announcementsEl.innerHTML = `<p>Gagal memuat pengumuman: ${escapeHtml(err.message)}</p>`;
    }
  }

  const driveEl = document.getElementById("drive-links-list");
  if (driveEl) {
    try {
      const items = await fetchCollectionItems(COLLECTIONS.driveLinks, 20);
      driveEl.innerHTML = items.length
        ? items
            .map((d) => {
              const url = d.drive_url || d.url || "#";
              return `
                <li>
                  <a href="${escapeHtml(url)}" target="_blank" rel="noopener noreferrer">
                    ${escapeHtml(d.title || "Arsip Google Drive")}
                  </a>
                  ${d.division ? `<span> (${escapeHtml(d.division)})</span>` : ""}
                </li>`;
            })
            .join("")
        : "<li>Belum ada tautan arsip.</li>";
    } catch (err) {
      driveEl.innerHTML = `<li>Gagal memuat arsip: ${escapeHtml(err.message)}</li>`;
    }
  }

  const galleryEl = document.getElementById("gallery-list");
  if (galleryEl) {
    try {
      const items = await fetchCollectionItems(COLLECTIONS.photos, 20);
      galleryEl.innerHTML = items.length
        ? items
            .map(
              (p) => `
              <figure class="gallery-card">
                ${p.url ? `<img src="${escapeHtml(p.url)}" alt="${escapeHtml(p.caption || "Dokumentasi")}" loading="lazy" />` : ""}
                <figcaption>${escapeHtml(p.caption || p.title || "Dokumentasi Skenfour")}</figcaption>
              </figure>`
            )
            .join("")
        : "<p>Belum ada foto galeri.</p>";
    } catch (err) {
      galleryEl.innerHTML = `<p>Gagal memuat galeri: ${escapeHtml(err.message)}</p>`;
    }
  }
}

export function bindRecruitmentForm(formId = "recruitment-form", statusId = "recruitment-status") {
  const form = document.getElementById(formId);
  const statusEl = document.getElementById(statusId);
  if (!form) return;

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const fd = new FormData(form);
    const payload = {
      full_name: String(fd.get("full_name") || "").trim(),
      class_name: String(fd.get("class_name") || "").trim(),
      division: String(fd.get("division") || "").trim(),
      phone: String(fd.get("phone") || "").trim(),
      reason: String(fd.get("reason") || "").trim(),
      status: "pending",
    };

    if (!payload.full_name || !payload.division) {
      if (statusEl) statusEl.textContent = "Nama lengkap dan divisi wajib diisi.";
      return;
    }

    try {
      if (statusEl) statusEl.textContent = "Mengirim pendaftaran...";
      await createCollectionItem(COLLECTIONS.recruitment, payload);
      form.reset();
      if (statusEl) statusEl.textContent = "Pendaftaran Open Recruitment berhasil dikirim!";
    } catch (err) {
      if (statusEl) statusEl.textContent = `Gagal mengirim pendaftaran: ${err.message}`;
    }
  });
}

// --- Bagian Portal Internal: Login, Peran & Publikasi Berita ---
export function bindInternalPortal() {
  const loginForm = document.getElementById("login-form");
  const logoutBtn = document.getElementById("logout-btn");
  const roleBadge = document.getElementById("role-badge");
  const editorPanel = document.getElementById("editor-panel");
  const newsForm = document.getElementById("news-form");
  const internalStatus = document.getElementById("internal-status");
  const internalNewsList = document.getElementById("internal-news-list");

  if (loginForm) {
    loginForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const fd = new FormData(loginForm);
      const email = String(fd.get("email") || "").trim();
      const password = String(fd.get("password") || "");
      try {
        if (internalStatus) internalStatus.textContent = "Memproses login...";
        await loginRedaksi(email, password);
        if (internalStatus) internalStatus.textContent = "Login berhasil.";
      } catch (err) {
        if (internalStatus) internalStatus.textContent = `Login gagal: ${err.message}`;
      }
    });
  }

  if (logoutBtn) {
    logoutBtn.addEventListener("click", async () => {
      await logoutRedaksi();
      if (internalStatus) internalStatus.textContent = "Anda sudah keluar.";
    });
  }

  watchAuthAndRole(async ({ user, profile, role }) => {
    if (!user) {
      if (roleBadge) roleBadge.textContent = "Belum login";
      if (editorPanel) editorPanel.hidden = true;
      if (internalNewsList) internalNewsList.innerHTML = "";
      return;
    }

    const displayName = profile?.name || user.email;
    if (roleBadge) roleBadge.textContent = `${displayName} (${role})`;

    const canWrite = role === "admin" || role === "editor";
    if (editorPanel) editorPanel.hidden = !canWrite;

    if (internalNewsList) {
      try {
        const allNews = await fetchCollectionItems(COLLECTIONS.news, 25);
        internalNewsList.innerHTML = allNews
          .map(
            (n) => `
            <li>
              <strong>${escapeHtml(n.title || n.id)}</strong> [${escapeHtml(n.status || "draft")}]
              ${role === "admin" ? `<button type="button" data-del-news="${escapeHtml(n.id)}">Hapus</button>` : ""}
            </li>`
          )
          .join("");

        if (role === "admin") {
          internalNewsList.querySelectorAll("[data-del-news]").forEach((btn) => {
            btn.addEventListener("click", async () => {
              await deleteCollectionItem(COLLECTIONS.news, btn.dataset.delNews);
              if (internalStatus) internalStatus.textContent = "Berita dihapus.";
              btn.closest("li")?.remove();
            });
          });
        }
      } catch (err) {
        internalNewsList.innerHTML = `<li>Gagal memuat daftar internal: ${escapeHtml(err.message)}</li>`;
      }
    }
  });

  if (newsForm) {
    newsForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const fd = new FormData(newsForm);
      const title = String(fd.get("title") || "").trim();
      const category = String(fd.get("category") || "Liputan Sekolah").trim();
      const summary = String(fd.get("summary") || "").trim();
      const status = String(fd.get("status") || "published").trim();
      const slug = title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "");

      try {
        await createCollectionItem(COLLECTIONS.news, {
          title,
          slug,
          category,
          summary,
          status,
          author: "Jurnalistik Skenfour",
        });
        newsForm.reset();
        if (internalStatus) internalStatus.textContent = "Berita berhasil disimpan ke Firestore.";
        await renderPublicSections();
      } catch (err) {
        if (internalStatus) internalStatus.textContent = `Gagal menyimpan berita: ${err.message}`;
      }
    });
  }
}

document.addEventListener("DOMContentLoaded", () => {
  renderPublicSections();
  bindRecruitmentForm();
  bindInternalPortal();
});
