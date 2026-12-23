import asyncio
import logging
from typing import List, Dict, Any
from fastapi import WebSocket

logger = logging.getLogger("sadak_drishti.broadcaster")


class LiveBroadcaster:
    """
    Manages active WebSocket connections for real-time hazard broadcast,
    telemetry synchronization, and community verification notifications across all drivers.
    """

    def __init__(self):
        self.active_connections: List[WebSocket] = []

    async def connect(self, websocket: WebSocket):
        await websocket.accept()
        self.active_connections.append(websocket)
        logger.info(
            f"WebSocket client connected. Total active connections: {len(self.active_connections)}"
        )

    def disconnect(self, websocket: WebSocket):
        if websocket in self.active_connections:
            self.active_connections.remove(websocket)
            logger.info(
                f"WebSocket client disconnected. Remaining connections: {len(self.active_connections)}"
            )

    async def broadcast(self, message: Dict[str, Any]):
        """
        Broadcasts JSON payload to all connected clients.
        Automatically cleans up stale or disconnected sockets.
        """
        disconnected = []
        for connection in list(self.active_connections):
            try:
                await connection.send_json(message)
            except Exception as e:
                logger.warning(f"Error broadcasting to client, removing: {e}")
                disconnected.append(connection)

        for dead in disconnected:
            self.disconnect(dead)


broadcaster = LiveBroadcaster()
