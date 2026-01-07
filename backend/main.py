from fastapi import FastAPI
from fastapi.responses import StreamingResponse
from fastapi.middleware.cors import CORSMiddleware
import json, time
from aws_resource_guardian import full_scan

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/scan-stream")
def scan_stream(region: str = "us-west-2"):
    def stream():
        yield f"data: INFO: Scanning region {region}\n\n"
        time.sleep(0.3)

        report = full_scan(region)

        yield f"data: REPORT::{json.dumps(report)}\n\n"
        yield f"data: DONE\n\n"

    return StreamingResponse(stream(), media_type="text/event-stream")
