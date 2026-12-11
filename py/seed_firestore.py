from datetime import datetime, timezone
import py.firebase_admin_init as fb

NOW = datetime.now(timezone.utc).isoformat()

SEED_DATA = {
    "users": {
        "Jurnalistik-Skenfour": {
            "Admin": "Ready",
            "name": "Admin Jurnalistik Skenfour",
            "role": "admin",
            "school": "SMKN 4 Palangka Raya",
            "updated_at": NOW,
        }
    },
    "members": {
        "member-001": {
            "name": "Muhammad Januarta",
            "division": "Reporter & Web Styling",
            "role": "editor",
            "school": "SMKN 4 Palangka Raya",
            "status": "active",
            "updated_at": NOW,
        }
    },
    "news": {
        "berita-selamat-datang": {
            "title": "Portal Jurnalistik Skenfour SMKN 4 Palangka Raya Aktif",
            "slug": "portal-jurnalistik-skenfour-aktif",
            "category": "Liputan Sekolah",
            "author": "Jurnalistik Skenfour",
            "status": "published",
            "summary": "Publikasi berita, dokumentasi kegiatan, dan arsip resmi Jurnalistik Skenfour SMKN 4 Palangka Raya.",
            "created_at": NOW,
        }
    },
    "galleries": {
        "galeri-kegiatan-skenfour": {
            "title": "Dokumentasi Kegiatan SMKN 4 Palangka Raya",
            "event_date": "2026-12-11",
            "cover_url": "",
            "status": "published",
            "created_at": NOW,
        }
    },
    "photos": {
        "foto-sample-001": {
            "gallery_id": "galeri-kegiatan-skenfour",
            "caption": "Dokumentasi awal Jurnalistik Skenfour",
            "storage_path": "galleries/sample.jpg",
            "url": "",
            "created_at": NOW,
        }
    },
    "drive_links": {
        "arsip-utama": {
            "title": "Arsip Dokumen & Liputan Jurnalistik Skenfour",
            "division": "Umum",
            "drive_url": "https://drive.google.com/",
            "description": "Folder arsip naskah, foto, dan berkas redaksi.",
            "updated_at": NOW,
        }
    },
    "recruitment": {
        "pendaftar-sample-001": {
            "full_name": "Contoh Pendaftar",
            "class_name": "X",
            "division": "Reporter",
            "secondary_division": "Fotografi",
            "status": "pending",
            "submitted_at": NOW,
        }
    },
    "schedules": {
        "jadwal-rapat-redaksi": {
            "title": "Rapat Koordinasi Redaksi Jurnalistik Skenfour",
            "date": "2026-12-14",
            "location": "SMKN 4 Palangka Raya",
            "notes": "Pembagian tugas liputan, dokumentasi, dan publikasi.",
            "created_at": NOW,
        }
    },
    "assignments": {
        "tugas-liputan-001": {
            "title": "Liputan & Dokumentasi Kegiatan Sekolah",
            "assigned_to": "Reporter & Fotografi",
            "deadline": "2026-12-15",
            "status": "in_progress",
            "created_at": NOW,
        }
    },
    "announcements": {
        "pengumuman-redaksi-001": {
            "title": "Selamat Datang di Portal Internal Jurnalistik Skenfour",
            "audience": "anggota",
            "pinned": True,
            "body": "Gunakan portal untuk memantau jadwal liputan, penugasan, dan arsip redaksi.",
            "created_at": NOW,
        }
    },
}


def seed_all():
    total = 0
    for col_key, docs in SEED_DATA.items():
        col_name = fb.COLLECTIONS[col_key]
        for doc_id, payload in docs.items():
            fb.db.collection(col_name).document(doc_id).set(payload, merge=True)
            total += 1
        print(f"[OK] Koleksi '{col_name}': {len(docs)} dokumen disinkronkan.")
    print(f"Selesai seeding {total} dokumen ke database Firestore '{fb.DATABASE_ID}'.")


if __name__ == "__main__":
    seed_all()
