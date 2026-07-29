import logging
import mimetypes
import uuid
from functools import lru_cache

import boto3
from botocore.client import Config
from fastapi import HTTPException, UploadFile

from app.core.config import get_settings

logger = logging.getLogger(__name__)


@lru_cache
def _client():
    settings = get_settings()
    if not settings.r2_endpoint or not settings.r2_access_key_id:
        return None
    return boto3.client(
        "s3",
        endpoint_url=settings.r2_endpoint,
        aws_access_key_id=settings.r2_access_key_id,
        aws_secret_access_key=settings.r2_secret_access_key,
        config=Config(signature_version="s3v4"),
        region_name="auto",
    )


async def upload_image(file: UploadFile | None, folder: str) -> str:
    """Upload image to Cloudflare R2. Returns public URL or empty string."""
    if file is None or not file.filename:
        return ""

    settings = get_settings()
    client = _client()
    if client is None or not settings.r2_bucket:
        logger.warning("R2 not configured; skipping upload for %s", file.filename)
        return ""

    ext = ""
    if "." in file.filename:
        ext = "." + file.filename.rsplit(".", 1)[-1].lower()
    key = f"{folder}/{uuid.uuid4().hex}{ext}"
    content_type = file.content_type or mimetypes.guess_type(file.filename)[0] or "application/octet-stream"
    body = await file.read()

    try:
        client.put_object(
            Bucket=settings.r2_bucket,
            Key=key,
            Body=body,
            ContentType=content_type,
        )
    except Exception as exc:
        logger.exception("R2 upload failed")
        raise HTTPException(status_code=500, detail=f"Image upload failed: {exc}") from exc

    base = settings.r2_public_base_url.rstrip("/")
    return f"{base}/{key}"
