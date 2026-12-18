CAMPUS NOTICE BOARD

Project files:
- index.html: application page
- style.css: page styling
- script.js: frontend logic and REST API calls
- api/db.php: MySQL connection
- api/notices.php: PHP REST API (GET, POST, PUT, DELETE)
- database.sql: database and table setup, with sample notices

RUN LOCALLY (XAMPP)
1. Extract this folder into your XAMPP htdocs directory.
2. Start Apache and MySQL from the XAMPP Control Panel.
3. Open phpMyAdmin and import database.sql (or run its SQL in the SQL tab).
4. If needed, edit api/db.php to match your MySQL host, database, username and password.
   Defaults: host 127.0.0.1, database campus_app, user root, blank password.
5. Open http://localhost/Campus-Notice-Board/ in your browser.

The app supports adding, listing, editing, deleting and refreshing notices.
It requires PHP with PDO MySQL enabled. Do not open index.html directly as a file;
use the local PHP web server so the API requests can run.
