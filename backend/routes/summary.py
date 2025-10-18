from fastapi import APIRouter, HTTPException, status, Depends, File, UploadFile, Form
from typing import List, Optional
from datetime import datetime
from bson import ObjectId
import PyPDF2
import io
from database import users_collection, summaries_collection
from models import SummaryCreate, ShareSummary, RegenerateSummary
from auth_utils import verify_token
from ai_service import generate_summary_mistral

router = APIRouter()

@router.post("/create", status_code=status.HTTP_201_CREATED)
async def create_summary(
    summary: SummaryCreate,
    token_data = Depends(verify_token)
):
    # Generate summary using AI
    summary_text = generate_summary_mistral(summary.content, summary.summary_type)
    
    # Create summary document
    summary_dict = {
        "user_id": summary.user_id,
        "title": summary.title,
        "original_content": summary.content,
        "summary_text": summary_text,
        "summary_type": summary.summary_type,
        "created_at": datetime.utcnow(),
        "shared_with": []
    }
    
    result = summaries_collection.insert_one(summary_dict)
    
    return {
        "message": "Summary created successfully",
        "summary_id": str(result.inserted_id),
        "summary_text": summary_text
    }

@router.post("/upload", status_code=status.HTTP_201_CREATED)
async def upload_file(
    file: UploadFile = File(...),
    user_id: str = Form(...),
    summary_type: str = Form(...),
    title: str = Form(...),
    token_data = Depends(verify_token)
):
    # Read file content
    content = await file.read()
    
    # Extract text based on file type
    if file.filename.endswith('.pdf'):
        text = extract_text_from_pdf(content)
    elif file.filename.endswith(('.txt', '.md')):
        text = content.decode('utf-8')
    else:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Unsupported file format. Please upload PDF, TXT, or MD files."
        )
    
    # Generate summary
    summary_text = generate_summary_mistral(text, summary_type)
    
    # Create summary document
    summary_dict = {
        "user_id": user_id,
        "title": title,
        "original_content": text,
        "summary_text": summary_text,
        "summary_type": summary_type,
        "created_at": datetime.utcnow(),
        "file_name": file.filename,
        "shared_with": []
    }
    
    result = summaries_collection.insert_one(summary_dict)
    
    return {
        "message": "File uploaded and summary created successfully",
        "summary_id": str(result.inserted_id),
        "summary_text": summary_text
    }

@router.get("/user/{user_id}/summaries")
async def get_user_summaries(
    user_id: str,
    token_data = Depends(verify_token)
):
    summaries = list(summaries_collection.find({"user_id": user_id}))
    
    # Convert ObjectId to string
    for summary in summaries:
        summary["_id"] = str(summary["_id"])
    
    return summaries

@router.get("/{summary_id}")
async def get_summary(
    summary_id: str,
    token_data = Depends(verify_token)
):
    if not ObjectId.is_valid(summary_id):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid summary ID"
        )
    
    summary = summaries_collection.find_one({"_id": ObjectId(summary_id)})
    
    if not summary:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Summary not found"
        )
    
    summary["_id"] = str(summary["_id"])
    return summary

@router.delete("/{summary_id}")
async def delete_summary(
    summary_id: str,
    token_data = Depends(verify_token)
):
    if not ObjectId.is_valid(summary_id):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid summary ID"
        )
    
    result = summaries_collection.delete_one({"_id": ObjectId(summary_id)})
    
    if result.deleted_count == 0:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Summary not found"
        )
    
    return {"message": "Summary deleted successfully"}

@router.post("/regenerate/{summary_id}")
async def regenerate_summary(
    summary_id: str,
    regenerate_data: RegenerateSummary,
    token_data = Depends(verify_token)
):
    if not ObjectId.is_valid(summary_id):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid summary ID"
        )
    
    summary = summaries_collection.find_one({"_id": ObjectId(summary_id)})
    
    if not summary:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Summary not found"
        )
    
    # Regenerate summary with feedback
    new_summary_text = generate_summary_mistral(
        summary["original_content"],
        summary["summary_type"],
        regenerate_data.feedback
    )
    
    # Update summary
    summaries_collection.update_one(
        {"_id": ObjectId(summary_id)},
        {
            "$set": {
                "summary_text": new_summary_text,
                "updated_at": datetime.utcnow()
            }
        }
    )
    
    return {
        "message": "Summary regenerated successfully",
        "summary_text": new_summary_text
    }

@router.post("/share")
async def share_summary(
    share_data: ShareSummary,
    token_data = Depends(verify_token)
):
    # Find recipient user
    recipient = users_collection.find_one({"email": share_data.recipient_email})
    
    if not recipient:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Recipient user not found"
        )
    
    # Update summary to add recipient
    if not ObjectId.is_valid(share_data.summary_id):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid summary ID"
        )
    
    result = summaries_collection.update_one(
        {"_id": ObjectId(share_data.summary_id)},
        {"$addToSet": {"shared_with": str(recipient["_id"])}}
    )
    
    if result.matched_count == 0:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Summary not found"
        )
    
    return {"message": "Summary shared successfully"}

@router.get("/user/{user_id}/shared-summaries")
async def get_shared_summaries(
    user_id: str,
    token_data = Depends(verify_token)
):
    summaries = list(summaries_collection.find({"shared_with": user_id}))
    
    # Convert ObjectId to string and add owner info
    for summary in summaries:
        summary["_id"] = str(summary["_id"])
        owner = users_collection.find_one({"_id": ObjectId(summary["user_id"])})
        if owner:
            summary["owner_email"] = owner["email"]
            summary["owner_name"] = owner["name"]
    
    return summaries

def extract_text_from_pdf(pdf_content: bytes) -> str:
    """Extract text from PDF file"""
    try:
        pdf_file = io.BytesIO(pdf_content)
        pdf_reader = PyPDF2.PdfReader(pdf_file)
        
        text = ""
        for page in pdf_reader.pages:
            text += page.extract_text()
        
        return text
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Error reading PDF: {str(e)}"
        )
