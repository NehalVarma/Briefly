from fastapi import APIRouter, HTTPException, status, Depends
from datetime import timedelta
from database import users_collection
from models import UserCreate, UserLogin, Token
from auth_utils import (
    verify_password,
    get_password_hash,
    create_access_token,
    verify_token
)
from config import get_settings

router = APIRouter()
settings = get_settings()

@router.post("/create", status_code=status.HTTP_201_CREATED)
async def create_user(user: UserCreate):
    # Check if user already exists
    existing_user = users_collection.find_one({"email": user.email})
    if existing_user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email already registered"
        )
    
    # Create new user
    hashed_password = get_password_hash(user.password)
    user_dict = {
        "name": user.name,
        "email": user.email,
        "hashed_password": hashed_password
    }
    
    result = users_collection.insert_one(user_dict)
    
    return {
        "message": "User created successfully",
        "user_id": str(result.inserted_id)
    }

@router.post("/verify", response_model=dict)
async def login_user(user: UserLogin):
    # Find user
    db_user = users_collection.find_one({"email": user.email})
    if not db_user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password"
        )
    
    # Verify password
    if not verify_password(user.password, db_user["hashed_password"]):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password"
        )
    
    # Create access token
    access_token_expires = timedelta(minutes=settings.access_token_expire_minutes)
    access_token = create_access_token(
        data={"sub": user.email}, expires_delta=access_token_expires
    )
    
    return {
        "token": access_token,
        "token_type": "bearer",
        "user_id": str(db_user["_id"]),
        "name": db_user["name"],
        "email": db_user["email"]
    }

@router.get("/me")
async def get_current_user(token_data = Depends(verify_token)):
    user = users_collection.find_one({"email": token_data.email})
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found"
        )
    return {
        "user_id": str(user["_id"]),
        "name": user["name"],
        "email": user["email"]
    }
