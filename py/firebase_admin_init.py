import firebase_admin
from firebase_admin import credentials, firestore, storage

CRED_PATH = "py/serviceAccountKey.json"
STORAGE_BUCKET = "jurnalistik-skenfour-82664.firebasestorage.app"

if not firebase_admin._apps:
    cred = credentials.Certificate(CRED_PATH)
    firebase_admin.initialize_app(cred, {
        "storageBucket": STORAGE_BUCKET
    })

db = firestore.client()
bucket = storage.bucket()

COLLECTIONS = {
    "users": "users",
    "members": "members",
    "news": "news",
    "galleries": "galleries",
    "photos": "photos",
    "drive_links": "drive_links",
    "recruitment": "recruitment",
    "schedules": "schedules",
    "assignments": "assignments",
    "announcements": "announcements",
}

if __name__ == "__main__":
    print("Koleksi siap:", list(COLLECTIONS.values()))
