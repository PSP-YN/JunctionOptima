from pydantic import BaseModel, Field
from typing import List, Dict, Any, Optional
from datetime import datetime

class JunctionBase(BaseModel):
    junction_id: str
    name: str
    metadata: Dict[str, Any]
    nodes: List[Dict[str, Any]]
    edges: List[Dict[str, Any]]
    conflict_zones: Optional[List[Dict[str, Any]]] = None

class JunctionCreate(JunctionBase):
    pass

class JunctionUpdate(BaseModel):
    name: Optional[str] = None
    metadata: Optional[Dict[str, Any]] = None
    nodes: Optional[List[Dict[str, Any]]] = None
    edges: Optional[List[Dict[str, Any]]] = None
    conflict_zones: Optional[List[Dict[str, Any]]] = None

class JunctionResponse(JunctionBase):
    created_at: datetime
    updated_at: Optional[datetime] = None

    class Config:
        from_attributes = True
