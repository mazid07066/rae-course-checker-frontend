from pathlib import Path
from datetime import datetime
import tempfile

from fastapi import APIRouter, Depends, UploadFile, File, HTTPException
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import User, MasterCourse, StudentReportLog
from app.dependencies import get_current_user
from app.parser_pdf import parse_result_pdf
from app.parser_registration_pdf import parse_registration_pdf
from app.matcher import build_student_course_status
from app.report_generator import export_multi_student_report
from app.semester_utils import get_latest_semester
from app.storage import (
    upload_bytes,
    SUPABASE_BUCKET_TRANSCRIPTS,
    SUPABASE_BUCKET_REGISTRATIONS,
    SUPABASE_BUCKET_REPORTS,
)

router = APIRouter(prefix="/upload", tags=["upload"])


def make_unique_filename(prefix: str, original_name: str) -> str:
    timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
    safe_name = Path(original_name).name
    return f"{prefix}_{timestamp}_{safe_name}"


@router.post("/student-report")
async def generate_student_report(
    transcript_file: UploadFile = File(...),
    registration_file: UploadFile = File(None),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    if not transcript_file.filename.lower().endswith(".pdf"):
        raise HTTPException(status_code=400, detail="Transcript file must be a PDF")

    transcript_saved_name = make_unique_filename("transcript", transcript_file.filename)
    transcript_bytes = await transcript_file.read()

    # temp local file only for parsing
    with tempfile.NamedTemporaryFile(delete=False, suffix=".pdf") as tmp_transcript:
        tmp_transcript.write(transcript_bytes)
        transcript_temp_path = tmp_transcript.name

    # upload original transcript to Supabase Storage
    upload_bytes(
        bucket=SUPABASE_BUCKET_TRANSCRIPTS,
        path=transcript_saved_name,
        data=transcript_bytes,
        content_type="application/pdf"
    )

    registration_data = {
        "student_id": "",
        "student_name": "",
        "registration_semester": "",
        "registered_credit": 0.0,
        "registered_courses": []
    }
    registration_saved_name = None

    if registration_file and registration_file.filename:
        if not registration_file.filename.lower().endswith(".pdf"):
            raise HTTPException(status_code=400, detail="Registration file must be a PDF")

        registration_saved_name = make_unique_filename("registration", registration_file.filename)
        registration_bytes = await registration_file.read()

        with tempfile.NamedTemporaryFile(delete=False, suffix=".pdf") as tmp_registration:
            tmp_registration.write(registration_bytes)
            registration_temp_path = tmp_registration.name

        upload_bytes(
            bucket=SUPABASE_BUCKET_REGISTRATIONS,
            path=registration_saved_name,
            data=registration_bytes,
            content_type="application/pdf"
        )

        registration_data = parse_registration_pdf(str(registration_temp_path))

    student_data = parse_result_pdf(str(transcript_temp_path))
    latest_completed_semester = get_latest_semester(student_data["results"])

    master_courses = db.query(MasterCourse).all()
    if not master_courses:
        raise HTTPException(
            status_code=400,
            detail="No master courses found in database. Upload master course list first."
        )

    master_courses_list = [
        {
            "course_code": c.course_code,
            "course_title": c.course_title,
            "normalized_title": c.normalized_title,
            "credit": c.credit
        }
        for c in master_courses
    ]

    course_rows = build_student_course_status(
        master_courses=master_courses_list,
        student_results=student_data["results"],
        registered_courses=registration_data["registered_courses"],
        registration_semester=registration_data["registration_semester"]
    )

    timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
    excel_filename = f"{student_data['student_id']}_report_{timestamp}.xlsx"

    # build Excel locally in temp path, then upload to storage
    with tempfile.NamedTemporaryFile(delete=False, suffix=".xlsx") as tmp_excel:
        excel_temp_path = tmp_excel.name

    student_reports = [{
        "student_id": student_data["student_id"],
        "student_name": student_data["student_name"],
        "latest_completed_semester": latest_completed_semester,
        "registration_semester": registration_data["registration_semester"],
        "total_earned_credits": student_data["total_earned_credits"],
        "gpa": student_data["gpa"],
        "course_rows": course_rows
    }]

    export_multi_student_report(student_reports, excel_temp_path)

    with open(excel_temp_path, "rb") as f:
        excel_bytes = f.read()

    upload_bytes(
        bucket=SUPABASE_BUCKET_REPORTS,
        path=excel_filename,
        data=excel_bytes,
        content_type="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
    )

    log = StudentReportLog(
        student_id=student_data["student_id"],
        student_name=student_data["student_name"],
        uploaded_by_user_id=current_user.id,
        transcript_filename=transcript_saved_name,
        registration_filename=registration_saved_name,
        latest_completed_semester=latest_completed_semester,
        registration_semester=registration_data["registration_semester"],
        total_earned_credits=student_data["total_earned_credits"],
        gpa=student_data["gpa"],
        generated_excel_path=excel_filename
    )

    db.add(log)
    db.commit()

    return {
        "student_id": student_data["student_id"],
        "student_name": student_data["student_name"],
        "latest_completed_semester": latest_completed_semester,
        "registration_semester": registration_data["registration_semester"],
        "total_earned_credits": student_data["total_earned_credits"],
        "gpa": student_data["gpa"],
        "excel_file": excel_filename
    }