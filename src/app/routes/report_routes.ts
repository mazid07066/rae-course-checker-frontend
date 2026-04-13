from fastapi import APIRouter, Depends, HTTPException, Query, Response
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import StudentReportLog, User
from app.dependencies import get_current_user
from app.auth import decode_access_token
from app.storage import download_bytes, SUPABASE_BUCKET_REPORTS

router = APIRouter(prefix="/report", tags=["report"])


def get_user_from_token_param(token: str, db: Session):
    payload = decode_access_token(token)
    if not payload:
        return None

    username = payload.get("sub")
    if not username:
        return None

    user = db.query(User).filter(
        User.username == username,
        User.is_active == True
    ).first()

    return user


@router.get("/download/{student_id}")
def download_report(
    student_id: str,
    token: str = Query(...),
    db: Session = Depends(get_db)
):
    current_user = get_user_from_token_param(token, db)
    if not current_user:
        raise HTTPException(status_code=401, detail="Invalid token")

    log = (
        db.query(StudentReportLog)
        .filter(StudentReportLog.student_id == student_id)
        .order_by(StudentReportLog.id.desc())
        .first()
    )

    if not log or not log.generated_excel_path:
        raise HTTPException(status_code=404, detail="Report not found")

    try:
        file_bytes = download_bytes(SUPABASE_BUCKET_REPORTS, log.generated_excel_path)
    except Exception:
        raise HTTPException(status_code=404, detail="Generated file missing in storage")

    return Response(
        content=file_bytes,
        media_type="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        headers={
            "Content-Disposition": f'attachment; filename="{log.generated_excel_path}"'
        }
    )


@router.get("/history")
def report_history(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    logs = (
        db.query(StudentReportLog)
        .order_by(StudentReportLog.id.desc())
        .limit(50)
        .all()
    )

    return [
        {
            "id": log.id,
            "student_id": log.student_id,
            "student_name": log.student_name,
            "transcript_filename": log.transcript_filename,
            "registration_filename": log.registration_filename,
            "latest_completed_semester": log.latest_completed_semester,
            "registration_semester": log.registration_semester,
            "gpa": log.gpa,
            "total_earned_credits": log.total_earned_credits,
            "generated_excel_path": log.generated_excel_path,
            "created_at": log.created_at,
        }
        for log in logs
    ]