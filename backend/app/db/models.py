from sqlalchemy import Column, String, DateTime, func
from sqlalchemy.dialects.postgresql import JSONB
from app.db.session import Base
from sqlalchemy.types import TypeDecorator, TEXT
import json

class JSONEncodedDict(TypeDecorator):
    impl = TEXT
    def process_bind_param(self, value, dialect):
        if value is not None: return json.dumps(value)
        return value
    def process_result_value(self, value, dialect):
        if value is not None: return json.loads(value)
        return value

class Junction(Base):
    __tablename__ = "junctions"

    junction_id = Column(String, primary_key=True, index=True)
    name = Column(String, index=True)
    data = Column(JSONB().with_variant(JSONEncodedDict(), 'sqlite'), nullable=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
