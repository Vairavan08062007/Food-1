"""
Migrate food_listings: add volunteer_id, assigned_at, picked_up_at, delivered_at
Run: python migrate_volunteer_columns.py
"""
from app.database import engine
from sqlalchemy import text

with engine.connect() as conn:
    result = conn.execute(text(
        "SELECT column_name FROM information_schema.columns "
        "WHERE table_name = 'food_listings' ORDER BY ordinal_position"
    ))
    existing = [row[0] for row in result]
    print("Existing columns:", existing)

    migrations = [
        ("volunteer_id",  "ALTER TABLE food_listings ADD COLUMN volunteer_id UUID REFERENCES users(id) ON DELETE SET NULL"),
        ("assigned_at",   "ALTER TABLE food_listings ADD COLUMN assigned_at TIMESTAMPTZ NULL"),
        ("picked_up_at",  "ALTER TABLE food_listings ADD COLUMN picked_up_at TIMESTAMPTZ NULL"),
        ("delivered_at",  "ALTER TABLE food_listings ADD COLUMN delivered_at TIMESTAMPTZ NULL"),
    ]

    added = []
    for col, sql in migrations:
        if col not in existing:
            conn.execute(text(sql))
            added.append(col)
            print(f"  + Added: {col}")
        else:
            print(f"  = Skipped (exists): {col}")

    conn.commit()
    print(f"\nMigration complete. Added: {added or 'nothing new'}")
