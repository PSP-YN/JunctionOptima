from sqlalchemy import Column, String, DateTime, func
from sqlalchemy.dialects.postgresql import JSONB
from database import Base

class Junction(Base):
    __tablename__ = "junctions"

    junction_id = Column(String, primary_key=True, index=True)
    name = Column(String, index=True)
    data = Column(JSONB, nullable=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
