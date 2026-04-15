import json
import uuid

from fastapi import APIRouter, Request
from pydantic import BaseModel
from sse_starlette.sse import EventSourceResponse

from app.agent.graph import build_graph, get_checkpointer

router = APIRouter(prefix="/api/chat", tags=["chat"])


class ChatRequest(BaseModel):
    message: str
    thread_id: str | None = None


@router.post("")
async def chat(request: Request, body: ChatRequest):
    thread_id = body.thread_id or str(uuid.uuid4())
    checkpointer = await get_checkpointer()
    graph = build_graph(checkpointer)
    config = {"configurable": {"thread_id": thread_id}}

    async def event_stream():
        full_response = ""
        try:
            async for event in graph.astream_events(
                {"messages": [{"role": "user", "content": body.message}]},
                config=config,
                version="v2",
            ):
                kind = event["event"]

                if kind == "on_chat_model_stream":
                    chunk = event["data"]["chunk"]
                    content = chunk.content
                    # Gemini may return content as a list of parts
                    if isinstance(content, list):
                        content = "".join(
                            part.get("text", "") if isinstance(part, dict) else str(part)
                            for part in content
                        )
                    if content:
                        full_response += content
                        yield {
                            "event": "token",
                            "data": json.dumps(
                                {"content": content}, ensure_ascii=False
                            ),
                        }

                elif kind == "on_tool_start":
                    yield {
                        "event": "tool_call",
                        "data": json.dumps(
                            {
                                "tool": event["name"],
                                "input": event["data"].get("input", {}),
                            },
                            ensure_ascii=False,
                        ),
                    }

                elif kind == "on_tool_end":
                    yield {
                        "event": "tool_result",
                        "data": json.dumps(
                            {
                                "tool": event["name"],
                                "result": event["data"].get("output", ""),
                            },
                            ensure_ascii=False,
                            default=str,
                        ),
                    }
        except Exception as e:
            yield {
                "event": "error",
                "data": json.dumps(
                    {"error": str(e)}, ensure_ascii=False
                ),
            }
            return

        yield {
            "event": "done",
            "data": json.dumps(
                {"thread_id": thread_id, "full_response": full_response},
                ensure_ascii=False,
            ),
        }

    return EventSourceResponse(
        event_stream(),
        ping=15,
        media_type="text/event-stream",
    )
