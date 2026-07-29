from datetime import datetime

from fastapi import APIRouter, Depends, HTTPException
from jose import JWTError

from app.core.config import get_settings
from app.core.deps import get_current_user
from app.core.security import (
    create_access_token,
    create_email_verify_token,
    create_password_reset_token,
    create_refresh_token,
    decode_refresh_token,
    decode_utility_token,
    hash_password,
    verify_password,
)
from app.models.documents import User
from app.schemas.schemas import (
    ChangePasswordRequest,
    EmailRequest,
    LoginRequest,
    LoginResponse,
    MessageResponse,
    RefreshRequest,
    RegisterRequest,
    ResetPasswordRequest,
    TokenResponse,
    UpdateProfileRequest,
    UserOut,
    VerifyEmailRequest,
)
from app.services import email as email_service

router = APIRouter(prefix="/auth", tags=["auth"])


@router.post("/register", status_code=201)
async def register(body: RegisterRequest):
    existing = await User.find_one(User.email == body.email.lower())
    if existing:
        raise HTTPException(status_code=400, detail="Email already registered")

    user = User(
        email=body.email.lower(),
        password_hash=hash_password(body.password),
        display_name=body.display_name,
    )
    await user.insert()

    token = create_email_verify_token(str(user.id))
    await email_service.send_verification_email(user.email, token)
    payload: dict = {"message": "Account created. Check email to verify your account."}
    if get_settings().debug:
        payload["dev_verify_token"] = token
    return payload


@router.post("/login", response_model=LoginResponse)
async def login(body: LoginRequest):
    user = await User.find_one(User.email == body.email.lower())
    if not user or not verify_password(body.password, user.password_hash):
        raise HTTPException(status_code=401, detail="Invalid email or password")
    if not user.is_active:
        raise HTTPException(status_code=401, detail="Account is disabled")
    if not user.email_verified:
        raise HTTPException(status_code=401, detail="Email is not verified")

    access = create_access_token(str(user.id), user.role.value)
    refresh, jti = create_refresh_token(str(user.id))
    user.refresh_jtis.append(jti)
    # keep last 5 refresh tokens
    user.refresh_jtis = user.refresh_jtis[-5:]
    user.updated_at = datetime.utcnow()
    await user.save()

    return LoginResponse(
        message="Login successful",
        user=UserOut.from_doc(user),
        access_token=access,
        refresh_token=refresh,
    )


@router.post("/refresh", response_model=TokenResponse)
async def refresh(body: RefreshRequest):
    try:
        payload = decode_refresh_token(body.refresh_token)
    except JWTError:
        raise HTTPException(status_code=401, detail="Invalid refresh token")

    user_id = payload.get("sub")
    jti = payload.get("jti")
    user = await User.get(user_id)
    if not user or not user.is_active or jti not in user.refresh_jtis:
        raise HTTPException(status_code=401, detail="Invalid refresh token")

    user.refresh_jtis = [x for x in user.refresh_jtis if x != jti]
    access = create_access_token(str(user.id), user.role.value)
    new_refresh, new_jti = create_refresh_token(str(user.id))
    user.refresh_jtis.append(new_jti)
    user.refresh_jtis = user.refresh_jtis[-5:]
    user.updated_at = datetime.utcnow()
    await user.save()

    return TokenResponse(access_token=access, refresh_token=new_refresh)


@router.post("/logout", response_model=MessageResponse)
async def logout(body: RefreshRequest, user: User = Depends(get_current_user)):
    try:
        payload = decode_refresh_token(body.refresh_token)
        jti = payload.get("jti")
        if jti and jti in user.refresh_jtis:
            user.refresh_jtis = [x for x in user.refresh_jtis if x != jti]
            await user.save()
    except JWTError:
        pass
    return MessageResponse(message="Logged out")


@router.get("/me", response_model=UserOut)
async def me(user: User = Depends(get_current_user)):
    return UserOut.from_doc(user)


@router.put("/profile", response_model=UserOut)
async def update_profile(body: UpdateProfileRequest, user: User = Depends(get_current_user)):
    if body.display_name is not None:
        user.display_name = body.display_name
    if body.phone_number is not None:
        user.phone_number = body.phone_number
    if body.photo_url is not None:
        user.photo_url = body.photo_url
    user.updated_at = datetime.utcnow()
    await user.save()
    return UserOut.from_doc(user)


@router.put("/change-password", response_model=MessageResponse)
async def change_password(body: ChangePasswordRequest, user: User = Depends(get_current_user)):
    if not verify_password(body.current_password, user.password_hash):
        raise HTTPException(status_code=400, detail="Current password is incorrect")
    user.password_hash = hash_password(body.new_password)
    user.refresh_jtis = []
    user.updated_at = datetime.utcnow()
    await user.save()
    await email_service.send_password_changed_email(user.email)
    return MessageResponse(message="Password changed successfully")


@router.post("/forgot-password", response_model=MessageResponse)
async def forgot_password(body: EmailRequest):
    user = await User.find_one(User.email == body.email.lower())
    # Always return success to avoid email enumeration
    if user:
        token = create_password_reset_token(str(user.id))
        await email_service.send_password_reset_email(user.email, token)
    return MessageResponse(message="If that email exists, a reset link was sent")


@router.post("/reset-password", response_model=MessageResponse)
async def reset_password(body: ResetPasswordRequest):
    try:
        payload = decode_utility_token(body.token, "password_reset")
    except JWTError:
        raise HTTPException(status_code=400, detail="Invalid or expired reset token")
    user = await User.get(payload["sub"])
    if not user:
        raise HTTPException(status_code=400, detail="Invalid token")
    user.password_hash = hash_password(body.new_password)
    user.refresh_jtis = []
    user.updated_at = datetime.utcnow()
    await user.save()
    return MessageResponse(message="Password reset successful")


@router.post("/verify-email", response_model=MessageResponse)
async def verify_email(body: VerifyEmailRequest):
    try:
        payload = decode_utility_token(body.token, "email_verify")
    except JWTError:
        raise HTTPException(status_code=400, detail="Invalid or expired verification token")
    user = await User.get(payload["sub"])
    if not user:
        raise HTTPException(status_code=400, detail="Invalid token")
    user.email_verified = True
    user.updated_at = datetime.utcnow()
    await user.save()
    return MessageResponse(message="Email verified successfully")


@router.post("/resend-verification", response_model=MessageResponse)
async def resend_verification(body: EmailRequest):
    user = await User.find_one(User.email == body.email.lower())
    if user and not user.email_verified:
        token = create_email_verify_token(str(user.id))
        await email_service.send_verification_email(user.email, token)
    return MessageResponse(message="If that email exists and is unverified, a link was sent")
