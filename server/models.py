from sqlalchemy import Column, Integer, String, JSON, DateTime
from datetime import datetime
from database import Base

class Junction(Base):
    __tablename__ = "junctions"
    id = Column(Integer, primary_key=True, index=True)
    junction_id = Column(String, unique=True, nullable=False)
    name = Column(String, nullable=False)
    metadata_info = Column(JSON, nullable=False)
    nodes = Column(JSON, nullable=False)
    edges = Column(JSON, nullable=False)
    conflict_zones = Column(JSON, nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)

    @property
    def metadata(self):
        return self.metadata_info

    @metadata.setter
    def metadata(self, value):
        self.metadata_info = value

class TrainTimetable(Base):
    __tablename__ = "train_timetables"
    id = Column(Integer, primary_key=True, index=True)
    train_no = Column(String, unique=True, nullable=False)
    train_name = Column(String, nullable=False)
    timetable = Column(JSON, nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)
