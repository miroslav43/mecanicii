"""Admin API endpoints for managing mechanics, clients, and videos."""

from typing import Optional
from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func
from sqlalchemy.orm import selectinload

from app.database import get_db
from app.models.models import User, Mechanic, Client, VideoReport, ServiceAccount
from app.schemas.schemas import (
    MechanicCreate,
    MechanicUpdate,
    MechanicResponse,
    ClientCreate,
    ClientUpdate,
    ClientResponse,
    VideoReportResponse,
    VideoReportUpdate,
    PaginatedResponse,
    MessageResponse,
    UserCreate,
    ServiceAccountResponse,
    ServiceAccountUpdate
)
from app.core.security import get_current_admin, get_password_hash

router = APIRouter()


# ============ Mechanics CRUD ============

@router.get("/mechanics", response_model=PaginatedResponse)
async def list_mechanics(
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    search: Optional[str] = None,
    active_only: bool = False,
    db: AsyncSession = Depends(get_db),
    _: User = Depends(get_current_admin)
):
    """List all mechanics with pagination and optional filtering."""
    query = select(Mechanic)
    count_query = select(func.count(Mechanic.id))
    
    if active_only:
        query = query.where(Mechanic.active == True)
        count_query = count_query.where(Mechanic.active == True)
    
    if search:
        search_filter = f"%{search}%"
        query = query.where(
            (Mechanic.name.ilike(search_filter)) |
            (Mechanic.email.ilike(search_filter)) |
            (Mechanic.phone.ilike(search_filter))
        )
        count_query = count_query.where(
            (Mechanic.name.ilike(search_filter)) |
            (Mechanic.email.ilike(search_filter)) |
            (Mechanic.phone.ilike(search_filter))
        )
    
    # Get total count
    total_result = await db.execute(count_query)
    total = total_result.scalar()
    
    # Get paginated results
    offset = (page - 1) * page_size
    query = query.offset(offset).limit(page_size).order_by(Mechanic.created_at.desc())
    result = await db.execute(query)
    mechanics = result.scalars().all()
    
    return PaginatedResponse(
        items=[MechanicResponse.model_validate(m) for m in mechanics],
        total=total,
        page=page,
        page_size=page_size,
        pages=(total + page_size - 1) // page_size
    )


@router.post("/mechanics", response_model=MechanicResponse, status_code=status.HTTP_201_CREATED)
async def create_mechanic(
    data: MechanicCreate,
    db: AsyncSession = Depends(get_db),
    _: User = Depends(get_current_admin)
):
    """Create a new mechanic. Optionally create a user account for them."""
    # Check if email already exists
    result = await db.execute(select(Mechanic).where(Mechanic.email == data.email))
    if result.scalar_one_or_none():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Mechanic with this email already exists"
        )
    
    user_id = None
    
    # Create user account if password provided
    if data.password:
        # Check if user with email exists
        user_result = await db.execute(select(User).where(User.email == data.email))
        if user_result.scalar_one_or_none():
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="User with this email already exists"
            )
        
        user = User(
            email=data.email,
            password_hash=get_password_hash(data.password),
            role="mechanic"
        )
        db.add(user)
        await db.flush()
        user_id = user.id
    
    mechanic = Mechanic(
        user_id=user_id,
        name=data.name,
        phone=data.phone,
        email=data.email
    )
    db.add(mechanic)
    await db.commit()
    await db.refresh(mechanic)
    
    return mechanic


@router.get("/mechanics/{mechanic_id}", response_model=MechanicResponse)
async def get_mechanic(
    mechanic_id: int,
    db: AsyncSession = Depends(get_db),
    _: User = Depends(get_current_admin)
):
    """Get a specific mechanic by ID."""
    result = await db.execute(select(Mechanic).where(Mechanic.id == mechanic_id))
    mechanic = result.scalar_one_or_none()
    
    if not mechanic:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Mechanic not found"
        )
    
    return mechanic


@router.patch("/mechanics/{mechanic_id}", response_model=MechanicResponse)
async def update_mechanic(
    mechanic_id: int,
    data: MechanicUpdate,
    db: AsyncSession = Depends(get_db),
    _: User = Depends(get_current_admin)
):
    """Update a mechanic's information."""
    result = await db.execute(select(Mechanic).where(Mechanic.id == mechanic_id))
    mechanic = result.scalar_one_or_none()
    
    if not mechanic:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Mechanic not found"
        )
    
    update_data = data.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(mechanic, field, value)
    
    await db.commit()
    await db.refresh(mechanic)
    
    return mechanic


@router.delete("/mechanics/{mechanic_id}", response_model=MessageResponse)
async def delete_mechanic(
    mechanic_id: int,
    db: AsyncSession = Depends(get_db),
    _: User = Depends(get_current_admin)
):
    """Delete a mechanic (soft delete by setting active=False)."""
    result = await db.execute(select(Mechanic).where(Mechanic.id == mechanic_id))
    mechanic = result.scalar_one_or_none()
    
    if not mechanic:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Mechanic not found"
        )
    
    mechanic.active = False
    await db.commit()
    
    return MessageResponse(message="Mechanic deactivated successfully")


# ============ Clients CRUD ============

@router.get("/clients", response_model=PaginatedResponse)
async def list_clients(
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    search: Optional[str] = None,
    db: AsyncSession = Depends(get_db),
    _: User = Depends(get_current_admin)
):
    """List all clients with pagination and optional search."""
    query = select(Client)
    count_query = select(func.count(Client.id))
    
    if search:
        search_filter = f"%{search}%"
        query = query.where(
            (Client.name.ilike(search_filter)) |
            (Client.phone.ilike(search_filter)) |
            (Client.email.ilike(search_filter))
        )
        count_query = count_query.where(
            (Client.name.ilike(search_filter)) |
            (Client.phone.ilike(search_filter)) |
            (Client.email.ilike(search_filter))
        )
    
    total_result = await db.execute(count_query)
    total = total_result.scalar()
    
    offset = (page - 1) * page_size
    query = query.offset(offset).limit(page_size).order_by(Client.created_at.desc())
    result = await db.execute(query)
    clients = result.scalars().all()
    
    return PaginatedResponse(
        items=[ClientResponse.model_validate(c) for c in clients],
        total=total,
        page=page,
        page_size=page_size,
        pages=(total + page_size - 1) // page_size
    )


@router.post("/clients", response_model=ClientResponse, status_code=status.HTTP_201_CREATED)
async def create_client(
    data: ClientCreate,
    db: AsyncSession = Depends(get_db),
    _: User = Depends(get_current_admin)
):
    """Create a new client with registration number."""
    # Check if registration number already exists
    existing = await db.execute(
        select(Client).where(Client.registration_number == data.registration_number.upper())
    )
    if existing.scalar_one_or_none():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Există deja un client cu numărul de înmatriculare {data.registration_number}"
        )
    
    client = Client(
        name=data.name,
        phone=data.phone,
        registration_number=data.registration_number.upper().replace(" ", ""),
        email=data.email
    )
    db.add(client)
    await db.commit()
    await db.refresh(client)
    
    return client


@router.get("/clients/{client_id}", response_model=ClientResponse)
async def get_client(
    client_id: int,
    db: AsyncSession = Depends(get_db),
    _: User = Depends(get_current_admin)
):
    """Get a specific client by ID."""
    result = await db.execute(select(Client).where(Client.id == client_id))
    client = result.scalar_one_or_none()
    
    if not client:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Client not found"
        )
    
    return client


@router.patch("/clients/{client_id}", response_model=ClientResponse)
async def update_client(
    client_id: int,
    data: ClientUpdate,
    db: AsyncSession = Depends(get_db),
    _: User = Depends(get_current_admin)
):
    """Update a client's information."""
    result = await db.execute(select(Client).where(Client.id == client_id))
    client = result.scalar_one_or_none()
    
    if not client:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Client not found"
        )
    
    update_data = data.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(client, field, value)
    
    await db.commit()
    await db.refresh(client)
    
    return client


@router.delete("/clients/{client_id}", response_model=MessageResponse)
async def delete_client(
    client_id: int,
    db: AsyncSession = Depends(get_db),
    _: User = Depends(get_current_admin)
):
    """Delete a client."""
    result = await db.execute(select(Client).where(Client.id == client_id))
    client = result.scalar_one_or_none()
    
    if not client:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Client not found"
        )
    
    await db.delete(client)
    await db.commit()
    
    return MessageResponse(message="Client deleted successfully")


# ============ Videos Management ============

@router.get("/videos", response_model=PaginatedResponse)
async def list_videos(
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    registration: Optional[str] = None,
    mechanic_id: Optional[int] = None,
    active_only: bool = False,
    db: AsyncSession = Depends(get_db),
    _: User = Depends(get_current_admin)
):
    """List all video reports with pagination and filtering."""
    query = select(VideoReport).options(
        selectinload(VideoReport.mechanic),
        selectinload(VideoReport.client)
    )
    count_query = select(func.count(VideoReport.id))
    
    if active_only:
        query = query.where(VideoReport.active == True)
        count_query = count_query.where(VideoReport.active == True)
    
    if registration:
        query = query.where(VideoReport.registration_number.ilike(f"%{registration}%"))
        count_query = count_query.where(VideoReport.registration_number.ilike(f"%{registration}%"))
    
    if mechanic_id:
        query = query.where(VideoReport.mechanic_id == mechanic_id)
        count_query = count_query.where(VideoReport.mechanic_id == mechanic_id)
    
    total_result = await db.execute(count_query)
    total = total_result.scalar()
    
    offset = (page - 1) * page_size
    query = query.offset(offset).limit(page_size).order_by(VideoReport.created_at.desc())
    result = await db.execute(query)
    videos = result.scalars().all()
    
    return PaginatedResponse(
        items=[VideoReportResponse.model_validate(v) for v in videos],
        total=total,
        page=page,
        page_size=page_size,
        pages=(total + page_size - 1) // page_size
    )


@router.get("/videos/{video_id}", response_model=VideoReportResponse)
async def get_video(
    video_id: int,
    db: AsyncSession = Depends(get_db),
    _: User = Depends(get_current_admin)
):
    """Get a specific video report by ID."""
    result = await db.execute(
        select(VideoReport)
        .where(VideoReport.id == video_id)
        .options(
            selectinload(VideoReport.mechanic),
            selectinload(VideoReport.client)
        )
    )
    video = result.scalar_one_or_none()
    
    if not video:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Video report not found"
        )
    
    return video


@router.patch("/videos/{video_id}", response_model=VideoReportResponse)
async def update_video(
    video_id: int,
    data: VideoReportUpdate,
    db: AsyncSession = Depends(get_db),
    _: User = Depends(get_current_admin)
):
    """Update a video report (e.g., deactivate link)."""
    result = await db.execute(
        select(VideoReport)
        .where(VideoReport.id == video_id)
        .options(
            selectinload(VideoReport.mechanic),
            selectinload(VideoReport.client)
        )
    )
    video = result.scalar_one_or_none()
    
    if not video:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Video report not found"
        )
    
    update_data = data.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(video, field, value)
    
    await db.commit()
    await db.refresh(video)
    
    return video


# ============ Service Account / Tokens ============

@router.get("/account", response_model=ServiceAccountResponse)
async def get_service_account(
    db: AsyncSession = Depends(get_db),
    _: User = Depends(get_current_admin)
):
    """Get the service account with token count."""
    result = await db.execute(select(ServiceAccount).limit(1))
    account = result.scalar_one_or_none()
    
    if not account:
        # Create default account
        account = ServiceAccount(name="Service Auto", tokens=100)
        db.add(account)
        await db.commit()
        await db.refresh(account)
    
    return account


@router.patch("/account", response_model=ServiceAccountResponse)
async def update_service_account(
    data: ServiceAccountUpdate,
    db: AsyncSession = Depends(get_db),
    _: User = Depends(get_current_admin)
):
    """Update service account (e.g., add tokens)."""
    result = await db.execute(select(ServiceAccount).limit(1))
    account = result.scalar_one_or_none()
    
    if not account:
        account = ServiceAccount(name="Service Auto", tokens=100)
        db.add(account)
        await db.flush()
    
    update_data = data.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(account, field, value)
    
    await db.commit()
    await db.refresh(account)
    
    return account


@router.post("/account/add-tokens", response_model=ServiceAccountResponse)
async def add_tokens(
    amount: int = Query(..., ge=1, le=10000),
    db: AsyncSession = Depends(get_db),
    _: User = Depends(get_current_admin)
):
    """Add tokens to the service account."""
    result = await db.execute(select(ServiceAccount).limit(1))
    account = result.scalar_one_or_none()
    
    if not account:
        account = ServiceAccount(name="Service Auto", tokens=amount)
        db.add(account)
    else:
        account.tokens += amount
    
    await db.commit()
    await db.refresh(account)
    
    return account
