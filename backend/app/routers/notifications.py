from datetime import datetime

from bson import ObjectId
from fastapi import APIRouter, Depends, HTTPException

from app.core.deps import require_admin
from app.models.documents import Notification, User
from app.schemas.schemas import (
    MessageResponse,
    NotificationCreate,
    NotificationOut,
    NotificationUpdate,
)

router = APIRouter(prefix="/notification", tags=["notifications"])


@router.post("/add-notification", response_model=NotificationOut, status_code=201)
async def add_notification(body: NotificationCreate, _: User = Depends(require_admin)):
    if not body.title.strip() or not body.content.strip():
        raise HTTPException(status_code=400, detail="Title and content are required")
    notification = Notification(
        title=body.title.strip(),
        content=body.content.strip(),
        pub_date=body.pub_date or datetime.utcnow(),
    )
    await notification.insert()
    return NotificationOut.from_doc(notification)


@router.get("/all-notifications", response_model=list[NotificationOut])
async def all_notifications():
    docs = await Notification.find_all().sort(-Notification.pub_date).to_list()
    return [NotificationOut.from_doc(d) for d in docs]


@router.get("/single-notifications/{notification_id}", response_model=NotificationOut)
async def notification_by_id(notification_id: str):
    if not ObjectId.is_valid(notification_id):
        raise HTTPException(status_code=400, detail="Invalid notification id")
    doc = await Notification.get(notification_id)
    if not doc:
        raise HTTPException(status_code=404, detail="Notification not found")
    return NotificationOut.from_doc(doc)


@router.put("/update-notification/{notification_id}", response_model=NotificationOut)
async def update_notification(
    notification_id: str,
    body: NotificationUpdate,
    _: User = Depends(require_admin),
):
    if not ObjectId.is_valid(notification_id):
        raise HTTPException(status_code=400, detail="Invalid notification id")
    doc = await Notification.get(notification_id)
    if not doc:
        raise HTTPException(status_code=404, detail="Notification not found")
    if body.title is not None:
        doc.title = body.title
    if body.content is not None:
        doc.content = body.content
    if body.pub_date is not None:
        doc.pub_date = body.pub_date
    doc.updated_at = datetime.utcnow()
    await doc.save()
    return NotificationOut.from_doc(doc)


@router.delete("/delete-notification/{notification_id}", response_model=MessageResponse)
async def delete_notification(notification_id: str, _: User = Depends(require_admin)):
    if not ObjectId.is_valid(notification_id):
        raise HTTPException(status_code=400, detail="Invalid notification id")
    doc = await Notification.get(notification_id)
    if not doc:
        raise HTTPException(status_code=404, detail="Notification not found")
    await doc.delete()
    return MessageResponse(message="Notification deleted successfully")
