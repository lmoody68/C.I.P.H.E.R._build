# =========================
# learning_store.py
# =========================

from datetime import datetime
from sqlalchemy import create_engine, Column, String, DateTime, JSON
from sqlalchemy.orm import declarative_base, sessionmaker

Base = declarative_base()

engine = create_engine("sqlite:///cipher_learning.db", echo=False)
SessionLocal = sessionmaker(bind=engine)

class LearningRecord(Base):
    __tablename__ = "learning_records"

    record_id = Column(String, primary_key=True)
    timestamp = Column(DateTime, default=datetime.utcnow)

    engine_type = Column(String)          # Interview | Technical | Cybersecurity
    domain = Column(String)               # Role / IT Domain / Security Domain
    experience_level = Column(String)     # Entry | Mid | Senior
    signal_type = Column(String)           # success | failure | gap | improvement
    metadata = Column(JSON)                # Flexible learning payload

Base.metadata.create_all(bind=engine)

class LearningStore:
    """
    Central memory for C.I.P.H.E.R.
    Deterministic, explainable, cloud-migratable.
    """

    @staticmethod
    def record(
        record_id: str,
        engine_type: str,
        domain: str,
        experience_level: str,
        signal_type: str,
        metadata: dict
    ):
        db = SessionLocal()
        db.add(LearningRecord(
            record_id=record_id,
            engine_type=engine_type,
            domain=domain,
            experience_level=experience_level,
            signal_type=signal_type,
            metadata=metadata
        ))
        db.commit()
        db.close()

    @staticmethod
    def fetch_patterns(engine_type: str, domain: str = None):
        db = SessionLocal()
        query = db.query(LearningRecord).filter(
            LearningRecord.engine_type == engine_type
        )
        if domain:
            query = query.filter(LearningRecord.domain == domain)

        results = query.all()
        db.close()
        return results
