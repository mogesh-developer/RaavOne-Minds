import sys
import importlib.util
from pathlib import Path

# Prevent namespace collision between local backend app/ and site-packages/app from RaavOne-Memory
_site_pkg = next(p for p in sys.path if "site-packages" in p)

def _load_raavone_mod(name: str, rel_path: str):
    full_path = Path(_site_pkg) / rel_path
    spec = importlib.util.spec_from_file_location(name, str(full_path))
    mod = importlib.util.module_from_spec(spec)
    mod.__package__ = "app"
    sys.modules[name] = mod
    spec.loader.exec_module(mod)
    return mod

# Load RaavOne-Memory package modules
_load_raavone_mod("app.config", "app/config.py")
_db_mod = _load_raavone_mod("app.database", "app/database.py")
_schema_msg_mod = _load_raavone_mod("app.schemas.message", "app/schemas/message.py")
_model_msg_mod = _load_raavone_mod("app.models.message", "app/models/message.py")
_model_mem_mod = _load_raavone_mod("app.models.memory", "app/models/memory.py")
_svc_mem_mod = _load_raavone_mod("app.services.memory_service_raavone", "app/services/memory_service.py")

SessionLocal = _db_mod.SessionLocal
engine = _db_mod.engine
Base = _db_mod.Base
MessageCreate = _schema_msg_mod.MessageCreate
save_memory = _svc_mem_mod.save_memory
get_history = _svc_mem_mod.get_history


class MemoryService:
    def __init__(self):
        # Ensure storage directory exists for RaavOne-Memory SQLite database
        Path("storage").mkdir(parents=True, exist_ok=True)
        try:
            Base.metadata.create_all(bind=engine)
        except Exception as e:
            print("Database initialization note:", e)

    def _get_db(self):
        return SessionLocal()

    def get_history(self, chat_id: str = None, user_id: str = "default_user") -> list:
        """Returns the format expected by Groq LLM: list of {'role', 'content'}"""
        db = self._get_db()
        try:
            messages = get_history(db, user_id=user_id)
            formatted = []
            for msg in messages:
                if chat_id and getattr(msg, "session_id", None) != chat_id:
                    continue
                formatted.append({
                    "role": msg.role,
                    "content": msg.text
                })
            return formatted
        finally:
            db.close()

    def add_user(self, message: str, chat_id: str = None, document_name: str = None, title: str = None, user_id: str = "default_user"):
        db = self._get_db()
        try:
            data = MessageCreate(
                user_id=user_id,
                role="user",
                text=message,
                session_id=chat_id or "default_session"
            )
            save_memory(db, data)
        finally:
            db.close()

    def add_assistant(self, message: str, chat_id: str = None, sources: list = None, user_id: str = "default_user"):
        db = self._get_db()
        try:
            data = MessageCreate(
                user_id=user_id,
                role="assistant",
                text=message,
                session_id=chat_id or "default_session"
            )
            save_memory(db, data)
        finally:
            db.close()

    def get_sessions(self, user_id: str = "default_user") -> list:
        db = self._get_db()
        try:
            messages = get_history(db, user_id=user_id)
            sessions_dict = {}
            for msg in messages:
                sid = getattr(msg, "session_id", "default_session")
                if sid not in sessions_dict:
                    sessions_dict[sid] = {
                        "chat_id": sid,
                        "title": msg.text[:30] + ("..." if len(msg.text) > 30 else ""),
                        "document_name": "all"
                    }
            return list(sessions_dict.values())
        finally:
            db.close()

    def get_session_messages(self, chat_id: str, user_id: str = "default_user") -> list:
        db = self._get_db()
        try:
            messages = get_history(db, user_id=user_id)
            return [
                {
                    "role": msg.role,
                    "text": msg.text
                }
                for msg in messages
                if getattr(msg, "session_id", None) == chat_id
            ]
        finally:
            db.close()

    def delete_session(self, chat_id: str):
        pass

    def clear(self, chat_id: str = None):
        pass