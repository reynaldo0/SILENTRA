"""One-shot database initializer & pre-flight check for Docker entrypoint.

Runs once before Uvicorn spawns multiple workers so schema creation and
idempotent seeding never race across worker processes.
"""

import asyncio
import logging
import sys

from app.core.config import get_settings
from app.core.database import engine
from app.main import initialize_database

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(name)s: %(message)s",
)
logger = logging.getLogger("silentra.init_db")


async def main() -> None:
    settings = get_settings()
    settings.validate_runtime_security()
    _ = settings.storage_path

    max_attempts = 30
    delay_seconds = 2.0

    for attempt in range(1, max_attempts + 1):
        try:
            await initialize_database()
            logger.info("Database schema & seed initialization complete.")
            await engine.dispose()
            return
        except Exception as exc:
            logger.warning(
                "Database not ready (attempt %d/%d): %s",
                attempt,
                max_attempts,
                exc,
            )
            if attempt == max_attempts:
                logger.error("Exhausted database connection retries. Exiting.")
                await engine.dispose()
                sys.exit(1)
            await asyncio.sleep(delay_seconds)


if __name__ == "__main__":
    asyncio.run(main())
