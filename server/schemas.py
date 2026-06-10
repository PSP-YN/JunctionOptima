from pydantic import BaseModel, Field
from typing import Dict, Any, List, Optional

class CanvasDimensions(BaseModel):
    width: int
    height: int

class Metadata(BaseModel):
    version: str
    canvas_dimensions: CanvasDimensions

class Coordinates(BaseModel):
    x: int
    y: int

class NodeState(BaseModel):
    aspect: Optional[str] = None
    position: Optional[str] = None
    occupied: Optional[bool] = None

class Node(BaseModel):
    node_id: str
    type: str
    name: str
    coordinates: Coordinates
    state: Optional[NodeState] = None
    capacity: Optional[int] = None

class EdgeAttributes(BaseModel):
    min_traversal_time: int
    speed_limit_kmh: int
    headway_class: Optional[str] = None
    requires_switch_state: Optional[Dict[str, str]] = None

class Edge(BaseModel):
    edge_id: str
    from_node: str
    to_node: str
    attributes: EdgeAttributes
    is_blocked_visual: Optional[bool] = False
    render_points: List[Coordinates]

class ConflictZone(BaseModel):
    zone_id: str
    name: str
    mutually_exclusive_edges: List[str]

class JunctionBase(BaseModel):
    junction_id: str
    name: str
    metadata: Metadata
    nodes: List[Node]
    edges: List[Edge]
    conflict_zones: List[ConflictZone]

class JunctionCreate(JunctionBase):
    pass

class JunctionResponse(JunctionBase):
    id: int
    class Config:
        from_attributes = True

class TrainTimetableCreate(BaseModel):
    train_no: str
    train_name: str
    timetable: Dict[str, Any]

class TrainTimetableResponse(TrainTimetableCreate):
    id: int
    class Config:
        from_attributes = True
