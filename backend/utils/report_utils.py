from io import StringIO
from fastapi.responses import StreamingResponse


def generate_csv_response(df, filename):

    buffer = StringIO()

    df.to_csv(buffer, index=False)

    buffer.seek(0)

    return StreamingResponse(
        iter([buffer.getvalue()]),
        media_type="text/csv; charset=utf-8",
        headers={
            "Content-Disposition":
                f'attachment; filename="{filename}"'
        }
    )