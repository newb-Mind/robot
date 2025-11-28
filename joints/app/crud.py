from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, desc
from app.models import JointRecord
from app.schemas import JointUpdate
from app.state import latest_joints


async def get_latest_joint(db: AsyncSession) -> JointRecord | None:
    stmt = select(JointRecord).order_by(desc(JointRecord.created_at)).limit(1)
    res = await db.execute(stmt)
    return res.scalar_one_or_none()


async def insert_joint(db: AsyncSession, data: JointUpdate):
    joints = data.joints

    record = JointRecord(
        j0=joints[0],
        j1=joints[1],
        j2=joints[2],
        j3=joints[3],
        j4=joints[4],
        j5=joints[5],
    )
    db.add(record)
    await db.commit()
    await db.refresh(record)

    latest_joints.update(joints)
    

    return record
