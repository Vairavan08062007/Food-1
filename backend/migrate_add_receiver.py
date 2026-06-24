from app.database import engine
from sqlalchemy import text

with engine.connect() as conn:
    # Check current columns
    result = conn.execute(text(
        "SELECT column_name, data_type FROM information_schema.columns "
        "WHERE table_name = 'food_listings' ORDER BY ordinal_position"
    ))
    cols = [row[0] for row in result]
    print("Current columns:", cols)

    added = []

    # Add receiver_id if missing
    if "receiver_id" not in cols:
        conn.execute(text(
            "ALTER TABLE food_listings "
            "ADD COLUMN receiver_id UUID REFERENCES users(id) ON DELETE SET NULL"
        ))
        added.append("receiver_id")
        print("Added: receiver_id")

    # Add accepted_at if missing
    if "accepted_at" not in cols:
        conn.execute(text(
            "ALTER TABLE food_listings "
            "ADD COLUMN accepted_at TIMESTAMPTZ NULL"
        ))
        added.append("accepted_at")
        print("Added: accepted_at")

    conn.commit()
    if added:
        print(f"Migration complete. Added: {added}")
    else:
        print("Nothing to add — columns already exist.")
