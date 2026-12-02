"""MongoDB Atlas connection and collection access via PyMongo."""

import logging
from typing import Optional
import certifi
from pymongo import MongoClient
from pymongo.database import Database
from pymongo.errors import PyMongoError

from backend.config import settings

logger = logging.getLogger("churnshield.database")


class DatabaseUnavailableError(Exception):
    """Raised when MongoDB Atlas is not configured or cannot be reached."""


class MongoManager:
    """Manages a single PyMongo client connected to MongoDB Atlas."""

    def __init__(self) -> None:
        self._client: Optional[MongoClient] = None
        self._db: Optional[Database] = None
        self._last_error: Optional[str] = None

    def connect(self) -> None:
        """Initialize MongoDB Atlas connection if MONGODB_URI is provided."""
        if not settings.MONGODB_URI:
            self._last_error = (
                "MONGODB_URI environment variable is not set. "
                "Configure a valid MongoDB Atlas connection string in backend/.env."
            )
            logger.warning(self._last_error)
            return

        try:
            self._client = MongoClient(
                settings.MONGODB_URI,
                tlsCAFile=certifi.where(),
                serverSelectionTimeoutMS=15000,
                connectTimeoutMS=10000,
            )
            # Verify connectivity immediately
            self._client.admin.command("ping")
            self._db = self._client[settings.MONGODB_DB_NAME]
            self._last_error = None
            logger.info("Connected to MongoDB Atlas database '%s'.", settings.MONGODB_DB_NAME)
        except PyMongoError as exc:
            self._client = None
            self._db = None
            self._last_error = f"MongoDB Atlas connection failed: {exc}"
            logger.error(self._last_error)

    def close(self) -> None:
        if self._client is not None:
            self._client.close()
            self._client = None
            self._db = None

    def is_connected(self) -> bool:
        if self._client is None or self._db is None:
            return False
        try:
            self._client.admin.command("ping")
            return True
        except PyMongoError as exc:
            self._last_error = f"MongoDB ping failed: {exc}"
            return False

    @property
    def last_error(self) -> Optional[str]:
        return self._last_error

    def get_db(self) -> Database:
        """Return active MongoDB Database or raise DatabaseUnavailableError."""
        if self._db is None or not self.is_connected():
            raise DatabaseUnavailableError(
                self._last_error or "MongoDB Atlas is unavailable."
            )
        return self._db

    def get_collections(self) -> dict:
        db = self.get_db()
        return {
            "customers": db["customers"],
            "predictions": db["predictions"],
            "prediction_history": db["prediction_history"],
            "model_info": db["model_info"],
        }


mongo_manager = MongoManager()
