# Exam Seating & Room Finder

A beginner-friendly Java Full Stack web application built with **Spring Boot 3 (Java 17+)**, **MySQL / H2**, and **React (Vite) + Tailwind CSS** to help college students instantly look up their exam hall, floor, and seat number by entering their Register Number.

## Project Structure

```text
Hallticketgeneration/
├── backend/                 # Spring Boot 3 REST API (Maven)
│   ├── pom.xml
│   └── src/
├── frontend/                # React + Vite + Tailwind CSS UI
│   ├── package.json
│   └── src/
├── sample_seats.csv         # 10 ready-to-use dummy rows for CSV upload testing
└── README.md
```

## Database Configuration

By default, `backend/src/main/resources/application.properties` connects to local MySQL:
- Database: `exam_seating_db` (auto-created if it does not exist)
- Username: `root`
- Password: `root` (update this in `application.properties` to match your local MySQL password)

### Optional Quick-Test Mode (H2 In-Memory Database)
To run without installing or starting MySQL:
1. Open `backend/src/main/resources/application.properties`.
2. Comment out the 4 MySQL `spring.datasource.*` lines.
3. Uncomment the H2 lines under `OPTIONAL QUICK-TEST MODE`.

## Running Locally (Windows Command Prompt)

### 1. Start the Backend (Spring Boot)
```cmd
cd backend
mvn spring-boot:run
```
*(If Maven `mvn` is not in your system PATH, run using your Maven wrapper or full `mvn.cmd` path.)*

The backend API runs at `http://localhost:8080`.

### 2. Start the Frontend (React + Vite)
Open a second Command Prompt window:
```cmd
cd frontend
npm install
npm run dev
```
Open `http://localhost:5173` in your browser.

## Testing Quickly
1. Switch to the **Admin Panel** tab.
2. Upload `sample_seats.csv` from the project root folder (or use **Generate Seating by Range**).
3. Switch back to **Student Finder** and search for `721423205001`.
