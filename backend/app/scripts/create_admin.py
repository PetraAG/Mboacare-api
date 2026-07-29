"""Create an admin user. Usage:

  python -m app.scripts.create_admin --email admin@mboacare.com --password secret123
"""

import argparse
import asyncio

from app.core.security import hash_password
from app.db.session import close_db, connect_db
from app.models.documents import User, UserRole


async def main(email: str, password: str, display_name: str) -> None:
    await connect_db()
    existing = await User.find_one(User.email == email.lower())
    if existing:
        existing.role = UserRole.ADMIN
        existing.email_verified = True
        existing.is_active = True
        existing.password_hash = hash_password(password)
        if display_name:
            existing.display_name = display_name
        await existing.save()
        print(f"Updated existing user to admin: {email}")
    else:
        user = User(
            email=email.lower(),
            password_hash=hash_password(password),
            display_name=display_name or "Admin",
            role=UserRole.ADMIN,
            email_verified=True,
            is_active=True,
        )
        await user.insert()
        print(f"Created admin user: {email}")
    await close_db()


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Create or promote an admin user")
    parser.add_argument("--email", required=True)
    parser.add_argument("--password", required=True)
    parser.add_argument("--name", default="Admin")
    args = parser.parse_args()
    asyncio.run(main(args.email, args.password, args.name))
