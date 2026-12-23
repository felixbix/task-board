require("dotenv").config();

const request = require("supertest");
const app = require("../src/app");
const pool = require("../src/db");

describe("Task API Tests", () => {
    let createdTaskIds = [];

    afterEach(async () => {
        for (const id of createdTaskIds) {
            await pool.query(
                "DELETE FROM tasks WHERE id = $1",
                [id]
            );
        }

        createdTaskIds = [];
    });

    afterAll(async () => {
        await pool.end();
    });

    test("POST /tasks should create a task", async () => {
        const response = await request(app)
            .post("/tasks")
            .send({
                title: "Automated test task",
                description: "Created using Jest and Supertest"
            });

        expect(response.status).toBe(201);

        expect(response.body.title).toBe("Automated test task");

        expect(response.body.completed).toBe(false);

        createdTaskIds.push(response.body.id);
    });

    test("GET /tasks/:id should retrieve a task", async () => {
        const created = await request(app)
            .post("/tasks")
            .send({
                title: "Task retrieval test",
                description: "Testing database retrieval"
            });

        createdTaskIds.push(created.body.id);

        const response = await request(app)
            .get(`/tasks/${created.body.id}`);

        expect(response.status).toBe(200);

        expect(response.body.id).toBe(created.body.id);

        expect(response.body.title).toBe("Task retrieval test");
    });

    test("POST /tasks should reject an empty title", async () => {
        const response = await request(app)
            .post("/tasks")
            .send({
                title: "",
                description: "Invalid task"
            });

        expect(response.status).toBe(400);

        expect(response.body.error).toBeDefined();
    });
});