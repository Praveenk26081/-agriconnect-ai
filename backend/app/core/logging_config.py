import logging
import sys


def setup_logging():
    logger = logging.getLogger("agriconnect")
    logger.setLevel(logging.INFO)

    formatter = logging.Formatter(
        "[%(asctime)s] [%(levelname)s] [%(name)s:%(lineno)d] - %(message)s"
    )

    stream_handler = logging.StreamHandler(sys.stdout)
    stream_handler.setFormatter(formatter)

    if not logger.handlers:
        logger.addHandler(stream_handler)

    return logger


logger = setup_logging()


def log_audit_event(action: str, actor_id: str, target: str, outcome: str = "success") -> None:
    """Emit structured security audit log without sensitive credentials or PII."""
    logger.info(
        "AUDIT action=%s actor_id=%s target=%s outcome=%s",
        action,
        actor_id,
        target,
        outcome,
    )
