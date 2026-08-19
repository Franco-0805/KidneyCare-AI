from sqlalchemy import Column
from sqlalchemy import Integer
from sqlalchemy import String
from sqlalchemy import Text
from datetime import datetime
from sqlalchemy import DateTime

from app.database import Base

class Report(Base):
    __tablename__ = "reports"

#define the columns of the table
    id = Column(
        Integer,
        primary_key=True,
        index=True
    )

    filename = Column(String)

    summary = Column(Text)

    indicators = Column(Text)

    possible_conditions = Column(Text)

    follow_up = Column(Text)


    created_at = Column(
        DateTime,
        default=datetime.utcnow 
    )