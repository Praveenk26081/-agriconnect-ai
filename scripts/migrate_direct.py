import getpass
import os
import psycopg2


def run_migration(db_password: str) -> bool:
    host = os.getenv("SUPABASE_DB_HOST", "aws-0-ap-northeast-1.pooler.supabase.com")
    port = int(os.getenv("SUPABASE_DB_PORT", "6543"))
    user = os.getenv("SUPABASE_DB_USER", "postgres.vpqrdyhxoxveaorcwtkv")
    database = os.getenv("SUPABASE_DB_NAME", "postgres")

    base_dir = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    sql_file = os.path.join(base_dir, "database", "000_FULL_SETUP.sql")

    if not os.path.exists(sql_file):
        print(f"Error: SQL file {sql_file} not found.")
        return False

    print(f"Connecting to Supabase PostgreSQL at {host}:{port}...")
    conn = None
    try:
        conn = psycopg2.connect(
            host=host,
            port=port,
            user=user,
            password=db_password,
            dbname=database,
            sslmode="require",
            connect_timeout=15,
        )
        with conn:
            with conn.cursor() as cursor:
                with open(sql_file, "r", encoding="utf-8") as f:
                    sql_content = f.read()
                print("Executing combined migration (000_FULL_SETUP.sql)...")
                cursor.execute(sql_content)
                cursor.execute(
                    "SELECT table_name FROM information_schema.tables "
                    "WHERE table_schema='public' ORDER BY table_name;"
                )
                tables = [row[0] for row in cursor.fetchall()]
                print(f"Deployed successfully. Found {len(tables)} active tables in public schema.")
        return True
    except Exception:
        print("Migration failed. Check connectivity and database permissions.")
        return False
    finally:
        if conn is not None:
            conn.close()


if __name__ == "__main__":
    pw = os.getenv("SUPABASE_DB_PASSWORD") or getpass.getpass("Enter Supabase DB password: ")
    run_migration(pw)
