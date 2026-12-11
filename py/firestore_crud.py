from datetime import datetime, timezone
import py.firebase_admin_init as fb


def _col(collection_key: str):
    if collection_key not in fb.COLLECTIONS:
        raise ValueError(f"Koleksi tidak dikenal: {collection_key}")
    return fb.db.collection(fb.COLLECTIONS[collection_key])


def create_or_update_doc(collection_key: str, doc_id: str, data: dict, merge: bool = True):
    payload = dict(data)
    payload.setdefault("updated_at", datetime.now(timezone.utc).isoformat())
    _col(collection_key).document(doc_id).set(payload, merge=merge)
    return doc_id


def add_doc(collection_key: str, data: dict):
    payload = dict(data)
    now = datetime.now(timezone.utc).isoformat()
    payload.setdefault("created_at", now)
    payload.setdefault("updated_at", now)
    _, ref = _col(collection_key).add(payload)
    return ref.id


def get_doc(collection_key: str, doc_id: str):
    snap = _col(collection_key).document(doc_id).get()
    if not snap.exists:
        return None
    item = snap.to_dict() or {}
    item["id"] = snap.id
    return item


def list_docs(collection_key: str, limit: int = 50):
    results = []
    for snap in _col(collection_key).limit(limit).stream():
        item = snap.to_dict() or {}
        item["id"] = snap.id
        results.append(item)
    return results


def delete_doc(collection_key: str, doc_id: str):
    _col(collection_key).document(doc_id).delete()
    return doc_id


if __name__ == "__main__":
    print("Modul CRUD siap untuk koleksi:", list(fb.COLLECTIONS.keys()))
