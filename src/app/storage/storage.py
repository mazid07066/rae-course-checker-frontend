from dotenv import load_dotenv
from pathlib import Path
from supabase import create_client, Client
import os

BASE_DIR = Path(__file__).resolve().parent.parent
load_dotenv(BASE_DIR / ".env")

SUPABASE_URL = os.getenv("SUPABASE_URL")
SUPABASE_SERVICE_ROLE_KEY = os.getenv("SUPABASE_SERVICE_ROLE_KEY")

SUPABASE_BUCKET_TRANSCRIPTS = os.getenv("SUPABASE_BUCKET_TRANSCRIPTS", "transcripts")
SUPABASE_BUCKET_REGISTRATIONS = os.getenv("SUPABASE_BUCKET_REGISTRATIONS", "registrations")
SUPABASE_BUCKET_REPORTS = os.getenv("SUPABASE_BUCKET_REPORTS", "reports")

if not SUPABASE_URL or not SUPABASE_SERVICE_ROLE_KEY:
    raise ValueError("SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY must be set in .env")

supabase: Client = create_client(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY)


def upload_bytes(bucket: str, path: str, data: bytes, content_type: str):
    return supabase.storage.from_(bucket).upload(
        path=path,
        file=data,
        file_options={
            "content-type": content_type,
            "upsert": "true"
        }
    )


def download_bytes(bucket: str, path: str) -> bytes:
    return supabase.storage.from_(bucket).download(path)


def create_signed_url(bucket: str, path: str, expires_in: int = 3600):
    return supabase.storage.from_(bucket).create_signed_url(path, expires_in)


def list_buckets():
    return supabase.storage.list_buckets()