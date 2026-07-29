from datetime import datetime

from bson import ObjectId
from fastapi import APIRouter, Depends, File, Form, HTTPException, Query, UploadFile

from app.core.deps import get_current_user, get_current_user_optional, require_admin
from app.models.documents import Hospital, User, UserRole
from app.schemas.schemas import ApproveRequest, HospitalOut, MessageResponse
from app.services import email as email_service
from app.services.storage import upload_image

router = APIRouter(prefix="/hospital", tags=["hospitals"])


def _split_list(value: str | None) -> list[str]:
    if not value:
        return []
    if "," in value:
        return [v.strip() for v in value.split(",") if v.strip()]
    return [value]


@router.post("/add-hospital", response_model=HospitalOut, status_code=201)
async def add_hospital(
    name: str = Form(...),
    email: str = Form(...),
    website: str = Form(...),
    phone_number: str | None = Form(None),
    place_address: str | None = Form(None),
    latitude: str | None = Form(None),
    longitude: str | None = Form(None),
    service_type: str | None = Form(None),
    facilities_type: str | None = Form(None),
    hospital_type: str | None = Form(None),
    hospital_owner: str | None = Form(None),
    hospital_size: str | None = Form(None),
    hospital_image: UploadFile | None = File(None),
    user: User = Depends(get_current_user),
):
    image_url = await upload_image(hospital_image, "hospitals")
    hospital = Hospital(
        user_email=user.email,
        name=name,
        phone_number=phone_number,
        email=email,
        website=website,
        place_address=place_address,
        latitude=latitude,
        longitude=longitude,
        service_type=_split_list(service_type),
        facilities_type=_split_list(facilities_type),
        hospital_type=hospital_type,
        hospital_owner=hospital_owner,
        hospital_size=hospital_size,
        is_approved=user.role == UserRole.ADMIN,
        hospital_image=image_url,
    )
    await hospital.insert()
    await email_service.send_hospital_submission_email(user.email, name)
    return HospitalOut.from_doc(hospital)


@router.post("/update-hospital/{hospital_id}", response_model=HospitalOut)
async def update_hospital(
    hospital_id: str,
    name: str = Form(...),
    email: str = Form(...),
    website: str = Form(...),
    phone_number: str | None = Form(None),
    place_address: str | None = Form(None),
    latitude: str | None = Form(None),
    longitude: str | None = Form(None),
    service_type: str | None = Form(None),
    facilities_type: str | None = Form(None),
    hospital_type: str | None = Form(None),
    hospital_owner: str | None = Form(None),
    hospital_size: str | None = Form(None),
    hospital_image: UploadFile | None = File(None),
    user: User = Depends(get_current_user),
):
    if not ObjectId.is_valid(hospital_id):
        raise HTTPException(status_code=400, detail="Invalid hospital id")
    hospital = await Hospital.get(hospital_id)
    if not hospital:
        raise HTTPException(status_code=404, detail="Hospital not found")
    if hospital.user_email != user.email and user.role != UserRole.ADMIN:
        raise HTTPException(status_code=403, detail="Not allowed")

    image_url = await upload_image(hospital_image, "hospitals")
    hospital.name = name
    hospital.email = email
    hospital.website = website
    hospital.phone_number = phone_number
    hospital.place_address = place_address
    hospital.latitude = latitude
    hospital.longitude = longitude
    hospital.service_type = _split_list(service_type)
    hospital.facilities_type = _split_list(facilities_type)
    hospital.hospital_type = hospital_type
    hospital.hospital_owner = hospital_owner
    hospital.hospital_size = hospital_size
    hospital.is_approved = False
    if image_url:
        hospital.hospital_image = image_url
    hospital.updated_at = datetime.utcnow()
    await hospital.save()
    await email_service.send_hospital_submission_email(user.email, name, updated=True)
    return HospitalOut.from_doc(hospital)


@router.post("/approve-hospital/{hospital_id}", response_model=HospitalOut)
async def approve_hospital(
    hospital_id: str,
    body: ApproveRequest,
    _: User = Depends(require_admin),
):
    if not ObjectId.is_valid(hospital_id):
        raise HTTPException(status_code=400, detail="Invalid hospital id")
    hospital = await Hospital.get(hospital_id)
    if not hospital:
        raise HTTPException(status_code=404, detail="Hospital not found")
    hospital.is_approved = body.is_approved
    hospital.updated_at = datetime.utcnow()
    await hospital.save()
    return HospitalOut.from_doc(hospital)


@router.get("/all-hospital", response_model=list[HospitalOut])
async def all_hospitals(
    admin_view: bool = Query(False),
    user: User | None = Depends(get_current_user_optional),
):
    # Public/mobile: approved only. Admin with admin_view=true: all.
    if admin_view:
        if not user or user.role != UserRole.ADMIN:
            raise HTTPException(status_code=403, detail="Admin access required")
        docs = await Hospital.find_all().sort(-Hospital.created_at).to_list()
    else:
        docs = await Hospital.find(Hospital.is_approved == True).sort(-Hospital.created_at).to_list()  # noqa: E712
    return [HospitalOut.from_doc(d) for d in docs]


@router.get("/pending", response_model=list[HospitalOut])
async def pending_hospitals(_: User = Depends(require_admin)):
    docs = await Hospital.find(Hospital.is_approved == False).sort(-Hospital.created_at).to_list()  # noqa: E712
    return [HospitalOut.from_doc(d) for d in docs]


@router.get("/my-hospitals", response_model=list[HospitalOut])
async def my_hospitals(user: User = Depends(get_current_user)):
    docs = await Hospital.find(Hospital.user_email == user.email).sort(-Hospital.created_at).to_list()
    return [HospitalOut.from_doc(d) for d in docs]


@router.get("/search", response_model=list[HospitalOut])
async def search_hospital(q: str = Query(...)):
    docs = await Hospital.find(
        Hospital.name == q,
        Hospital.is_approved == True,  # noqa: E712
    ).to_list()
    return [HospitalOut.from_doc(d) for d in docs]


@router.get("/single-hospital/{hospital_id}", response_model=HospitalOut)
async def single_hospital(hospital_id: str):
    if not ObjectId.is_valid(hospital_id):
        raise HTTPException(status_code=400, detail="Invalid hospital id")
    hospital = await Hospital.get(hospital_id)
    if not hospital:
        raise HTTPException(status_code=404, detail="Hospital not found")
    return HospitalOut.from_doc(hospital)


@router.delete("/delete-hospital/{hospital_id}", response_model=MessageResponse)
async def delete_hospital(hospital_id: str, user: User = Depends(get_current_user)):
    if not ObjectId.is_valid(hospital_id):
        raise HTTPException(status_code=400, detail="Invalid hospital id")
    hospital = await Hospital.get(hospital_id)
    if not hospital:
        raise HTTPException(status_code=404, detail="Hospital not found")
    if hospital.user_email != user.email and user.role != UserRole.ADMIN:
        raise HTTPException(status_code=403, detail="Not allowed")
    await hospital.delete()
    return MessageResponse(message="Hospital deleted successfully")
