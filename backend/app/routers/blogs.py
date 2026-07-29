from datetime import datetime

from bson import ObjectId
from fastapi import APIRouter, Depends, File, Form, HTTPException, Query, UploadFile

from app.core.deps import get_current_user, get_current_user_optional, require_admin
from app.models.documents import Blog, User, UserRole
from app.schemas.schemas import ApproveRequest, BlogOut, MessageResponse
from app.services import email as email_service
from app.services.storage import upload_image

router = APIRouter(prefix="/blog", tags=["blogs"])


def _split_list(value: str | None) -> list[str]:
    if not value:
        return []
    if "," in value:
        return [v.strip() for v in value.split(",") if v.strip()]
    return [value]


@router.post("/add-blog", response_model=BlogOut, status_code=201)
async def add_blog(
    blog_title: str = Form(...),
    blog_author: str = Form(...),
    blog_web_link: str | None = Form(None),
    content: str | None = Form(None),
    blog_cat: str | None = Form(None),
    blog_image: UploadFile | None = File(None),
    user: User = Depends(get_current_user),
):
    image_url = await upload_image(blog_image, "blogs")
    blog = Blog(
        blog_title=blog_title,
        user_email=user.email,
        blog_author=blog_author,
        blog_web_link=blog_web_link,
        content=content,
        blog_cat=_split_list(blog_cat),
        blog_pub_date=datetime.utcnow(),
        is_approved=user.role == UserRole.ADMIN,
        blog_image=image_url,
    )
    await blog.insert()
    await email_service.send_blog_submission_email(user.email, blog_author)
    return BlogOut.from_doc(blog)


@router.post("/update-blog/{blog_id}", response_model=BlogOut)
async def update_blog(
    blog_id: str,
    blog_title: str = Form(...),
    blog_author: str = Form(...),
    blog_web_link: str | None = Form(None),
    content: str | None = Form(None),
    blog_cat: str | None = Form(None),
    blog_image: UploadFile | None = File(None),
    user: User = Depends(get_current_user),
):
    if not ObjectId.is_valid(blog_id):
        raise HTTPException(status_code=400, detail="Invalid blog id")
    blog = await Blog.get(blog_id)
    if not blog:
        raise HTTPException(status_code=404, detail="Blog not found")
    if blog.user_email != user.email and user.role != UserRole.ADMIN:
        raise HTTPException(status_code=403, detail="Not allowed")

    image_url = await upload_image(blog_image, "blogs")
    blog.blog_title = blog_title
    blog.blog_author = blog_author
    blog.blog_web_link = blog_web_link
    blog.content = content
    blog.blog_cat = _split_list(blog_cat)
    blog.is_approved = False if user.role != UserRole.ADMIN else blog.is_approved
    if image_url:
        blog.blog_image = image_url
    blog.updated_at = datetime.utcnow()
    await blog.save()
    await email_service.send_blog_submission_email(user.email, blog_author, updated=True)
    return BlogOut.from_doc(blog)


@router.post("/approve-blog/{blog_id}", response_model=BlogOut)
async def approve_blog(
    blog_id: str,
    body: ApproveRequest,
    _: User = Depends(require_admin),
):
    if not ObjectId.is_valid(blog_id):
        raise HTTPException(status_code=400, detail="Invalid blog id")
    blog = await Blog.get(blog_id)
    if not blog:
        raise HTTPException(status_code=404, detail="Blog not found")
    blog.is_approved = body.is_approved
    blog.updated_at = datetime.utcnow()
    await blog.save()
    return BlogOut.from_doc(blog)


@router.get("/all-blogs", response_model=list[BlogOut])
async def all_blogs(
    admin_view: bool = Query(False),
    user: User | None = Depends(get_current_user_optional),
):
    if admin_view:
        if not user or user.role != UserRole.ADMIN:
            raise HTTPException(status_code=403, detail="Admin access required")
        docs = await Blog.find_all().sort(-Blog.blog_pub_date).to_list()
    else:
        docs = await Blog.find(Blog.is_approved == True).sort(-Blog.blog_pub_date).to_list()  # noqa: E712
    return [BlogOut.from_doc(d) for d in docs]


@router.get("/pending", response_model=list[BlogOut])
async def pending_blogs(_: User = Depends(require_admin)):
    docs = await Blog.find(Blog.is_approved == False).sort(-Blog.blog_pub_date).to_list()  # noqa: E712
    return [BlogOut.from_doc(d) for d in docs]


@router.get("/my-blogs", response_model=list[BlogOut])
async def my_blogs(user: User = Depends(get_current_user)):
    docs = await Blog.find(Blog.user_email == user.email).sort(-Blog.blog_pub_date).to_list()
    return [BlogOut.from_doc(d) for d in docs]


@router.get("/search", response_model=list[BlogOut])
async def search_blog(q: str = Query(...)):
    docs = await Blog.find(
        {
            "$and": [
                {"is_approved": True},
                {
                    "$or": [
                        {"blog_title": {"$regex": q, "$options": "i"}},
                        {"blog_author": {"$regex": q, "$options": "i"}},
                    ]
                },
            ]
        }
    ).to_list()
    return [BlogOut.from_doc(d) for d in docs]


@router.get("/filter", response_model=list[BlogOut])
async def filter_blog(order: str = Query("desc")):
    sort = -Blog.blog_pub_date if order != "asc" else Blog.blog_pub_date
    docs = await Blog.find(Blog.is_approved == True).sort(sort).to_list()  # noqa: E712
    return [BlogOut.from_doc(d) for d in docs]


@router.get("/single-blog/{blog_id}", response_model=BlogOut)
async def blog_by_id(blog_id: str):
    if not ObjectId.is_valid(blog_id):
        raise HTTPException(status_code=400, detail="Invalid blog id")
    blog = await Blog.get(blog_id)
    if not blog:
        raise HTTPException(status_code=404, detail="Blog not found")
    return BlogOut.from_doc(blog)


@router.delete("/delete-blog/{blog_id}", response_model=MessageResponse)
async def delete_blog(blog_id: str, user: User = Depends(get_current_user)):
    if not ObjectId.is_valid(blog_id):
        raise HTTPException(status_code=400, detail="Invalid blog id")
    blog = await Blog.get(blog_id)
    if not blog:
        raise HTTPException(status_code=404, detail="Blog not found")
    if blog.user_email != user.email and user.role != UserRole.ADMIN:
        raise HTTPException(status_code=403, detail="Not allowed")
    await blog.delete()
    return MessageResponse(message="Blog deleted successfully")
