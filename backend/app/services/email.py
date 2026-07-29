import logging
from email.message import EmailMessage

import aiosmtplib

from app.core.config import get_settings

logger = logging.getLogger(__name__)


async def send_email(to: str, subject: str, html: str) -> None:
    settings = get_settings()
    if not settings.smtp_user or not settings.smtp_pass:
        logger.warning("SMTP not configured; skipping email to %s: %s", to, subject)
        return

    message = EmailMessage()
    message["From"] = settings.email_from
    message["To"] = to
    message["Subject"] = subject
    message.set_content(html, subtype="html")

    await aiosmtplib.send(
        message,
        hostname=settings.smtp_host,
        port=settings.smtp_port,
        username=settings.smtp_user,
        password=settings.smtp_pass,
        start_tls=True,
    )


async def send_verification_email(to: str, token: str) -> None:
    settings = get_settings()
    link = f"{settings.frontend_url}/verify-email?token={token}"
    html = f"""
    <p>Dear {to},</p>
    <p>Thank you for signing up for Mboacare! Verify your email:</p>
    <p><a href="{link}">{link}</a></p>
    <p>Best regards,<br/>Mboacare</p>
    """
    await send_email(to, "Email Verification", html)


async def send_password_reset_email(to: str, token: str) -> None:
    settings = get_settings()
    link = f"{settings.frontend_url}/reset-password?token={token}"
    html = f"""
    <p>Dear {to},</p>
    <p>Reset your password using this link:</p>
    <p><a href="{link}">{link}</a></p>
    <p>If you did not request this, ignore this email.</p>
    <p>Best regards,<br/>Mboacare</p>
    """
    await send_email(to, "Password Reset", html)


async def send_password_changed_email(to: str) -> None:
    html = f"""
    <p>Dear {to},</p>
    <p>Your password has been successfully changed.</p>
    <p>If you did not initiate this, contact support immediately.</p>
    <p>Best regards,<br/>Mboacare</p>
    """
    await send_email(to, "Password Update Notification", html)


async def send_hospital_submission_email(to: str, hospital_name: str, updated: bool = False) -> None:
    action = "updated" if updated else "submitted"
    html = f"""
    <p>Dear {hospital_name},</p>
    <p>Thank you for {action} your hospital details. Your information is under review.</p>
    <p>We will get back to you after evaluation.</p>
    <p>Best regards,<br/>Mboacare</p>
    """
    subject = "Hospital Details Updated" if updated else "Hospital Details Submission Successful"
    await send_email(to, subject, html)


async def send_blog_submission_email(to: str, author: str, updated: bool = False) -> None:
    action = "updating" if updated else "submitting"
    html = f"""
    <p>Dear {author},</p>
    <p>Thank you for {action} your blog. It is currently under review.</p>
    <p>Best regards,<br/>Mboacare</p>
    """
    subject = "Blog Update Submission Successful" if updated else "Blog Submission Successful"
    await send_email(to, subject, html)
