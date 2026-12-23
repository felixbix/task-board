const express = require("express");
const pool = require("../db");

const router = express.Router();

// CREATE TASK
router.post("/", async (req, res) => {
    const body = req.body ?? {};
    const title = typeof body.title === "string"
        ? body.title.trim()
        : "";
    const description = body.description ?? "";

    if (!title || title.length > 120) {
        return res.status(400).json({
            error: "Title is required and must be 120 characters or fewer."
        });
    }

    if (typeof description !== "string") {
        return res.status(400).json({
            error: "Description must be a string."
        });
    }

    try {
        const result = await pool.query(
            `INSERT INTO tasks (title, description)
             VALUES ($1, $2)
             RETURNING *`,
            [title, description]
        );

        res.status(201).json(result.rows[0]);

    } catch (error) {
        console.error("Create task error:", error.message);
        res.status(500).json({ error: "Internal server error" });
    }
});

// GET ALL TASKS
router.get("/", async (req, res) => {
    try {
        const result = await pool.query(
            "SELECT * FROM tasks ORDER BY created_at DESC, id DESC"
        );

        res.status(200).json(result.rows);

    } catch (error) {
        console.error("Get tasks error:", error.message);
        res.status(500).json({ error: "Internal server error" });
    }
});

// GET ONE TASK
router.get("/:id", async (req, res) => {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id < 1) {
        return res.status(400).json({ error: "Invalid task ID" });
    }

    try {
        const result = await pool.query(
            "SELECT * FROM tasks WHERE id = $1",
            [id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ error: "Task not found" });
        }

        res.status(200).json(result.rows[0]);

    } catch (error) {
        console.error("Get task error:", error.message);
        res.status(500).json({ error: "Internal server error" });
    }
});

// UPDATE TASK
router.patch("/:id", async (req, res) => {
    const id = Number(req.params.id);
    const body = req.body ?? {};

    if (!Number.isInteger(id) || id < 1) {
        return res.status(400).json({ error: "Invalid task ID" });
    }

    if (typeof body !== "object" || Array.isArray(body)) {
        return res.status(400).json({ error: "Invalid request body" });
    }

    const updates = {};

    if (Object.hasOwn(body, "title")) {
        if (
            typeof body.title !== "string" ||
            !body.title.trim() ||
            body.title.trim().length > 120
        ) {
            return res.status(400).json({ error: "Invalid title" });
        }

        updates.title = body.title.trim();
    }

    if (Object.hasOwn(body, "description")) {
        if (typeof body.description !== "string") {
            return res.status(400).json({
                error: "Description must be a string"
            });
        }

        updates.description = body.description;
    }

    if (Object.hasOwn(body, "completed")) {
        if (typeof body.completed !== "boolean") {
            return res.status(400).json({
                error: "Completed must be true or false"
            });
        }

        updates.completed = body.completed;
    }

    const fields = Object.keys(updates);

    if (fields.length === 0) {
        return res.status(400).json({
            error: "Provide at least one valid field to update"
        });
    }

    try {
        const values = fields.map(field => updates[field]);

        const assignments = fields.map(
            (field, index) => `${field} = $${index + 1}`
        );

        values.push(id);

        const result = await pool.query(
            `UPDATE tasks
             SET ${assignments.join(", ")},
                 updated_at = CURRENT_TIMESTAMP
             WHERE id = $${values.length}
             RETURNING *`,
            values
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ error: "Task not found" });
        }

        res.status(200).json(result.rows[0]);

    } catch (error) {
        console.error("Update task error:", error.message);
        res.status(500).json({ error: "Internal server error" });
    }
});

// DELETE TASK
router.delete("/:id", async (req, res) => {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id < 1) {
        return res.status(400).json({ error: "Invalid task ID" });
    }

    try {
        const result = await pool.query(
            "DELETE FROM tasks WHERE id = $1 RETURNING *",
            [id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ error: "Task not found" });
        }

        res.status(200).json({
            message: "Task deleted successfully",
            task: result.rows[0]
        });

    } catch (error) {
        console.error("Delete task error:", error.message);
        res.status(500).json({ error: "Internal server error" });
    }
});

module.exports = router;