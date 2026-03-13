@echo off
set PGPASSWORD=your_db_password
"C:\Program Files\PostgreSQL\18\bin\psql.exe" -U postgres -d portfolio_db -f migrate_v2.sql
echo.
echo Migration complete! Press any key to exit.
pause
