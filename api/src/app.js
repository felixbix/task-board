const express = require("express");
const taskRoutes = require("./routes/taskRoutes");

const app = express();

// Parse incoming JSON requests
app.use(express.json());

// Health check
app.get("/health", (req, res) => {
    res.status(200).json({
        status: "healthy",
        service: "task-board-api"
    });
});

// Register task routes
app.use("/tasks", taskRoutes);

// Handle unknown routes
app.use((req, res) => {
    res.status(404).json({
        error: "Route not found"
    });
});

module.exports = app;