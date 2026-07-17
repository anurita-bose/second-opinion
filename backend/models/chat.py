from pydantic import BaseModel, Field
from typing import Optional
from datetime import datetime


class StartChat(BaseModel):
    doctorId: str
    specialty: Optional[str] = None
    hasInsurance: Optional[str] = None
    insuranceCompany: Optional[str] = None


class SendMessage(BaseModel):
    chatId: str
    content: str


class MessageResponse(BaseModel):
    id: str
    chatId: str
    senderId: str
    role: str  # patient | doctor | system
    originalText: Optional[str]
    translatedText: Optional[str]
    fileUrl: Optional[str]
    fileType: Optional[str]
    timestamp: datetime
    read: bool


class ChatResponse(BaseModel):
    id: str
    patientId: str
    doctorId: str
    createdAt: datetime
    lastMessageAt: Optional[datetime]
