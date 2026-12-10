# Personal Task Manager

A small full-stack task manager built with React and the ABP Framework. Tasks are stored in a JSON file by the API, so they survive server restarts without requiring a database server.

## Requirements

- .NET 10 SDK
- Node.js 20 or newer and npm

## Run the backend

```sh
cd backend/TaskManager
dotnet run
```

The API listens at `http://localhost:5000`. Its ABP application service is available at `/api/app/tasks`. The JSON data file is written to `backend/TaskManager/App_Data/tasks.json`.

## Run the frontend

In another terminal:

```sh
cd frontend
npm install
npm run dev
```

Open the Vite URL shown in the terminal (usually `http://localhost:5173`). Vite proxies `/api` requests to the backend.

## Features

- Create, edit, complete, and delete personal tasks.
- Validate task titles and dates in the UI and API.
- Filter active and completed tasks, and search by title or notes.
- Keep task data across API restarts using local JSON persistence.

The API uses ABP's application-service and conventional-controller patterns. Start the backend before the frontend to use the app.
