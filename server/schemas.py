"""
schemas.py — Pydantic models that define and validate the Junction Layout JSON.

These models are the "contract" for the API: any junction layout sent to or
returned by the server must match these shapes. FastAPI uses them automatically
to validate request bodies, build the /docs page, and serialize responses.

Source of truth for this structure:
  - docs/RailTwin Junction JSON Docs.pdf      (the written spec)
  - docs/RailTwin Junction JSON Example.json  (a real, validated example)

Top-level shape of a junction:
  junction_id, name, metadata, nodes[], edges[], conflict_zones[]

Note: `extra="forbid"` is set on most models. This makes validation STRICT —
any unexpected/misspelled field (e.g. "cordinates") is rejected instead of
silently ignored. If you ever need to accept extra fields, remove that line
from the relevant model.
"""

from __future__ import annotations

from datetime import datetime
from typing import Annotated, Dict, List, Literal, Optional, Union

from pydantic import BaseModel, ConfigDict, Field

# ---------------------------------------------------------------------------
# Shared primitives
# Small building blocks reused across nodes, edges, and metadata.
# ---------------------------------------------------------------------------


class Coordinate(BaseModel):
    """A single (x, y) point on the layout canvas, in canvas units."""

    model_config = ConfigDict(extra="forbid")

    x: float
    y: float


class CanvasDimensions(BaseModel):
    """The size of the drawing area the frontend renders the junction onto."""

    model_config = ConfigDict(extra="forbid")

    width: float
    height: float


class Metadata(BaseModel):
    """Layout-level info that isn't part of the physical track network itself."""

    model_config = ConfigDict(extra="forbid")

    # Used by the frontend to size/scale the layout view.
    canvas_dimensions: CanvasDimensions
    # Schema/version tag. Present in the example, optional in the spec.
    version: Optional[str] = None


# ---------------------------------------------------------------------------
# Nodes
# A node is a physical, lockable point in the junction (entry, signal, switch,
# platform). The four types share a common base but carry DIFFERENT extra data,
# so we model them as a "discriminated union" keyed on the `type` field.
# ---------------------------------------------------------------------------


class _NodeBase(BaseModel):
    """Fields every node has, regardless of its type."""

    model_config = ConfigDict(extra="forbid")

    node_id: str          # unique id, e.g. "SIG-01"
    name: str             # human-readable label, e.g. "Signal 1"
    coordinates: Coordinate  # where to draw it on the canvas


class TrackEntryNode(_NodeBase):
    """Where trains enter/leave the junction. Carries no extra state."""

    type: Literal["TRACK_ENTRY"]


class SignalState(BaseModel):
    """A signal's current aspect (the light it is showing)."""

    model_config = ConfigDict(extra="forbid")

    # Only these three aspects are allowed; anything else is rejected.
    aspect: Literal["CLEAR", "CAUTION", "STOP"]


class SignalNode(_NodeBase):
    """A stop-and-wait gatekeeper. `state` is optional for static layouts."""

    type: Literal["SIGNAL"]
    state: Optional[SignalState] = None


class SwitchState(BaseModel):
    """A switch's current position (which way the points are set)."""

    model_config = ConfigDict(extra="forbid")

    position: Literal["NORMAL", "REVERSE"]


class SwitchNode(_NodeBase):
    """A track switch/turnout that splits or merges routes."""

    type: Literal["SWITCH"]
    state: Optional[SwitchState] = None


class PlatformState(BaseModel):
    """Whether a platform currently has a train on it."""

    model_config = ConfigDict(extra="forbid")

    occupied: bool


class PlatformNode(_NodeBase):
    """A station platform track. `capacity` is how many trains it holds (1)."""

    type: Literal["PLATFORM"]
    capacity: int = 1
    state: Optional[PlatformState] = None


# Pydantic reads the `type` field and validates each node against the matching
# model above. This is why a SIGNAL must have a valid `aspect` while a
# TRACK_ENTRY must not carry `state` or `capacity` at all.
LayoutNode = Annotated[
    Union[TrackEntryNode, SignalNode, SwitchNode, PlatformNode],
    Field(discriminator="type"),
]


# ---------------------------------------------------------------------------
# Edges
# An edge is a directional track segment connecting two nodes
# (from_node -> to_node), with timing/speed attributes and draw points.
# ---------------------------------------------------------------------------


class EdgeAttributes(BaseModel):
    """Operational properties of a track segment used by the simulation."""

    model_config = ConfigDict(extra="forbid")

    min_traversal_time: float   # seconds a train needs to cross this edge
    speed_limit_kmh: float      # max speed on this edge

    # Route-locking rule: this edge can only be used when the listed switches
    # are in the given positions, e.g. {"SW-01": "NORMAL"}. Optional.
    requires_switch_state: Optional[Dict[str, Literal["NORMAL", "REVERSE"]]] = None

    # Headway category (A/B/C). In the example but not the written spec, so optional.
    headway_class: Optional[str] = None


class LayoutEdge(BaseModel):
    """A single directional track segment between two nodes."""

    model_config = ConfigDict(extra="forbid")

    edge_id: str       # unique id, e.g. "E-SIG1-SW1"
    from_node: str     # node_id this edge starts at
    to_node: str       # node_id this edge ends at
    attributes: EdgeAttributes

    # Polyline points the frontend draws to render curves without extra nodes.
    render_points: List[Coordinate]

    # Frontend-only visual hint to grey out a blocked edge. Optional.
    is_blocked_visual: Optional[bool] = None


# ---------------------------------------------------------------------------
# Conflict zones
# Pre-computed groups of edges that can NEVER be reserved at the same time
# (e.g. two routes sharing one switch). Used for collision detection.
# ---------------------------------------------------------------------------


class ConflictZone(BaseModel):
    """A set of edges that are mutually exclusive — only one may be active."""

    model_config = ConfigDict(extra="forbid")

    zone_id: str   # unique id, e.g. "CZ-SW01"
    name: str
    # If two trains try to reserve any two edges in this list at once -> alert.
    mutually_exclusive_edges: List[str]


# ---------------------------------------------------------------------------
# Junction (top-level)
# The complete layout object. `*Base` holds the shared fields; the Create /
# Update / Response variants below tailor it for each API operation.
# ---------------------------------------------------------------------------


class JunctionBase(BaseModel):
    """Shared fields that make up a full junction layout."""

    junction_id: str
    name: str
    metadata: Metadata
    nodes: List[LayoutNode]
    edges: List[LayoutEdge]
    # Optional so a minimal layout can be created before zones are computed.
    conflict_zones: Optional[List[ConflictZone]] = None


class JunctionCreate(JunctionBase):
    """Request body for POST /junctions/ (creating a new junction)."""

    pass


class JunctionUpdate(BaseModel):
    """Request body for PUT /junctions/{id}.

    Every field is optional so callers can send a PARTIAL update — only the
    fields included are changed; everything else is left as-is. (junction_id
    is intentionally absent: you don't change a junction's id via update.)
    """

    name: Optional[str] = None
    metadata: Optional[Metadata] = None
    nodes: Optional[List[LayoutNode]] = None
    edges: Optional[List[LayoutEdge]] = None
    conflict_zones: Optional[List[ConflictZone]] = None


class JunctionResponse(JunctionBase):
    """Response body returned by the API. Adds DB-managed timestamps.

    `from_attributes=True` lets FastAPI build this directly from ORM-style
    objects in addition to plain dicts.
    """

    created_at: datetime
    updated_at: Optional[datetime] = None

    model_config = ConfigDict(from_attributes=True)
