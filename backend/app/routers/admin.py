from datetime import datetime

from bson import ObjectId
from fastapi import APIRouter, Depends, HTTPException

from app.core.deps import require_admin
from app.models.documents import Blog, Hospital, Notification, User
from app.schemas.schemas import DashboardStats, MessageResponse, UpdateUserAdminRequest, UserOut

router = APIRouter(prefix="/admin", tags=["admin"])


@router.get("/stats", response_model=DashboardStats)
async def stats(_: User = Depends(require_admin)):
    return DashboardStats(
        users=await User.count(),
        hospitals=await Hospital.count(),
        pending_hospitals=await Hospital.find(Hospital.is_approved == False).count(),  # noqa: E712
        blogs=await Blog.count(),
        pending_blogs=await Blog.find(Blog.is_approved == False).count(),  # noqa: E712
        notifications=await Notification.count(),
    )


@router.get("/users", response_model=list[UserOut])
async def list_users(_: User = Depends(require_admin)):
    users = await User.find_all().sort(-User.created_at).to_list()
    return [UserOut.from_doc(u) for u in users]


@router.get("/users/{user_id}", response_model=UserOut)
async def get_user(user_id: str, _: User = Depends(require_admin)):
    if not ObjectId.is_valid(user_id):
        raise HTTPException(status_code=400, detail="Invalid user id")
    user = await User.get(user_id)
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    return UserOut.from_doc(user)


@router.patch("/users/{user_id}", response_model=UserOut)
async def update_user(
    user_id: str,
    body: UpdateUserAdminRequest,
    admin: User = Depends(require_admin),
):
    if not ObjectId.is_valid(user_id):
        raise HTTPException(status_code=400, detail="Invalid user id")
    user = await User.get(user_id)
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    if str(user.id) == str(admin.id) and body.is_active is False:
        raise HTTPException(status_code=400, detail="Cannot disable your own account")
    if body.role is not None:
        user.role = body.role
    if body.is_active is not None:
        user.is_active = body.is_active
        if not body.is_active:
            user.refresh_jtis = []
    user.updated_at = datetime.utcnow()
    await user.save()
    return UserOut.from_doc(user)


@router.delete("/users/{user_id}", response_model=MessageResponse)
async def delete_user(user_id: str, admin: User = Depends(require_admin)):
    if not ObjectId.is_valid(user_id):
        raise HTTPException(status_code=400, detail="Invalid user id")
    if str(admin.id) == user_id:
        raise HTTPException(status_code=400, detail="Cannot delete your own account")
    user = await User.get(user_id)
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    await user.delete()
    return MessageResponse(message="User deleted successfully")
