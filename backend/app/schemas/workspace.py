from typing import Literal
from pydantic import BaseModel, Field

WorkspaceStatus = Literal["Draft", "Live", "Paused"]
PiiPolicy = Literal["Mask", "Block", "Allow"]
SourceStatus = Literal["Uploaded", "Processing", "Ready", "Failed"]


class AssistantConfig(BaseModel):
    name: str
    instructions: str = ""
    no_answer: str = "I could not find a supported answer in the uploaded workspace sources."


class SourceItem(BaseModel):
    id: str
    name: str
    type: str
    size_mb: float
    status: SourceStatus
    reason: str | None = None
    pii_tokens: list[str] = Field(default_factory=list)


class ApiKeyItem(BaseModel):
    id: str
    name: str
    prefix: str
    created_at: str


class ApiKeyCreated(ApiKeyItem):
    secret: str


class ApiKeyCreate(BaseModel):
    name: str = Field(..., min_length=1, max_length=120)


class MemberItem(BaseModel):
    id: str
    name: str
    email: str
    role: str
    status: str


class MemberCreate(BaseModel):
    name: str = Field(..., min_length=1, max_length=120)
    email: str = Field(..., min_length=3, max_length=200)
    role: str = Field(default="Editor", min_length=1, max_length=60)


class WorkspaceDetail(BaseModel):
    id: str
    name: str
    status: WorkspaceStatus
    policy: PiiPolicy = "Mask"
    assistant: AssistantConfig
    queries_used: int = 0
    storage_mb: float = 0.0
    evaluation_status: str = "Not run"
    reviewed: bool = False
    sources: list[SourceItem] = Field(default_factory=list)
    api_keys: list[ApiKeyItem] = Field(default_factory=list)
    members: list[MemberItem] = Field(default_factory=list)
    activity: list[str] = Field(default_factory=list)


class WorkspaceCreate(BaseModel):
    name: str = Field(..., min_length=1, max_length=120)


class WorkspaceUpdate(BaseModel):
    name: str | None = None
    status: WorkspaceStatus | None = None
    policy: PiiPolicy | None = None
    reviewed: bool | None = None
    evaluation_status: str | None = None
    assistant: AssistantConfig | None = None


class ChatRequest(BaseModel):
    question: str = Field(..., min_length=1, max_length=2000)


class Citation(BaseModel):
    source_id: str
    source_name: str
    page: int | None = None
    excerpt: str


class ChatResponse(BaseModel):
    workspace_id: str
    answer: str
    supported: bool
    model: str | None = None
    citations: list[Citation] = Field(default_factory=list)


class SearchRequest(BaseModel):
    query: str = Field(..., min_length=1, max_length=1000)
    limit: int = Field(default=5, ge=1, le=20)


class SearchResponse(BaseModel):
    workspace_id: str
    results: list[Citation] = Field(default_factory=list)


class EvaluationItem(BaseModel):
    question: str
    expected_keyword: str = ""


class EvaluationRequest(BaseModel):
    cases: list[EvaluationItem] = Field(default_factory=list)


class EvaluationResult(BaseModel):
    question: str
    passed: bool
    answer: str
    model: str | None = None


class EvaluationResponse(BaseModel):
    workspace_id: str
    passed: int
    total: int
    correctness: int = 0
    refusal: int = 100
    citations_rate: int = 0
    status: str
    results: list[EvaluationResult] = Field(default_factory=list)
