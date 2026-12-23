from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import Optional

router = APIRouter()

AUTH_UNAVAILABLE_DETAIL = "Authentication is not configured for this application."


class UserRegisterRequest(BaseModel):
    name: str
    email: str
    password: str
    vehicle_type: str = "CAR"
    preferred_language: str = "hi"


class UserLoginRequest(BaseModel):
    email: Optional[str] = None
    password: Optional[str] = None
    google_token: Optional[str] = None


@router.post("/register")
async def register_user(req: UserRegisterRequest):
    raise HTTPException(status_code=503, detail=AUTH_UNAVAILABLE_DETAIL)


@router.post("/login")
async def login_user(req: UserLoginRequest):
    raise HTTPException(status_code=503, detail=AUTH_UNAVAILABLE_DETAIL)


@router.get("/me")
async def get_current_user(token: Optional[str] = None):
    raise HTTPException(status_code=503, detail=AUTH_UNAVAILABLE_DETAIL)
