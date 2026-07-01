from fastapi import APIRouter, WebSocket, WebSocketDisconnect

from app.core.event_engine import event_engine

router = APIRouter(tags=["stream"])


@router.websocket("/stream")
async def stream(socket: WebSocket) -> None:
    await socket.accept()
    event_engine.publish("client_connected", {"transport": "websocket"})
    try:
        await socket.send_json({"type": "status", "message": "Sentinel stream connected"})
        while True:
            message = await socket.receive_text()
            event = event_engine.publish("client_message", {"message": message})
            await socket.send_json({"type": event.type, "payload": event.payload})
    except WebSocketDisconnect:
        event_engine.publish("client_disconnected", {})
