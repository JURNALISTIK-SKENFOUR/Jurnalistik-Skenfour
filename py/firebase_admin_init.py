import firebase_admin
from firebase_admin import credentials, storage
from google.cloud import firestore
from google.oauth2 import service_account

CRED_PATH = "py/serviceAccountKey.json"
STORAGE_BUCKET = "jurnalistik-skenfour-82664.firebasestorage.app"
DATABASE_ID = "default"

if not firebase_admin._apps:
    cred = credentials.Certificate(CRED_PATH)
    firebase_admin.initialize_app(cred, {
        "storageBucket": STORAGE_BUCKET
    })

gcp_creds = service_account.Credentials.from_service_account_file(CRED_PATH)
db = firestore.Client(
    project="jurnalistik-skenfour-82664",
    database=DATABASE_ID,
    credentials=gcp_creds,
)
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
