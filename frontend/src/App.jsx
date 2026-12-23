import { useEffect, useMemo, useState } from "react";
import {
  Check,
  CheckCircle2,
  Circle,
  ClipboardList,
  Plus,
  Sparkles,
  Trash2,
  ListTodo,
  RefreshCw,
  AlertCircle
} from "lucide-react";
import "./App.css";

const API_URL = "/api/tasks";

async function apiRequest(url, options = {}) {
  const response = await fetch(url, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...options.headers
    }
  });

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(data?.error || `Request failed: ${response.status}`);
  }

  return data;
}

function formatDate(date) {
  if (!date) return "Just now";

  return new Intl.DateTimeFormat("en", {
    dateStyle: "medium"
  }).format(new Date(date));
}

function App() {
  const [tasks, setTasks] = useState([]);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [filter, setFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState("");

  // Load tasks from the backend
  async function loadTasks() {
    setLoading(true);
    setError("");

    try {
      const data = await apiRequest(API_URL);
      setTasks(data);
    } catch (err) {
      setError(err.message || "Unable to load tasks.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadTasks();
  }, []);

  // Create a new task
  async function handleCreateTask(event) {
    event.preventDefault();

    if (!title.trim()) return;

    setCreating(true);
    setError("");

    try {
      const newTask = await apiRequest(API_URL, {
        method: "POST",
        body: JSON.stringify({
          title: title.trim(),
          description: description.trim()
        })
      });

      setTasks(current => [newTask, ...current]);
      setTitle("");
      setDescription("");
    } catch (err) {
      setError(err.message || "Unable to create task.");
    } finally {
      setCreating(false);
    }
  }

  // Toggle task completion
  async function handleToggleTask(task) {
    setError("");

    try {
      const updatedTask = await apiRequest(`${API_URL}/${task.id}`, {
        method: "PATCH",
        body: JSON.stringify({
          completed: !task.completed
        })
      });

      setTasks(current =>
        current.map(item =>
          item.id === task.id ? updatedTask : item
        )
      );
    } catch (err) {
      setError(err.message || "Unable to update task.");
    }
  }

  // Delete a task
  async function handleDeleteTask(id) {
    setError("");

    try {
      await apiRequest(`${API_URL}/${id}`, {
        method: "DELETE"
      });

      setTasks(current => current.filter(task => task.id !== id));
    } catch (err) {
      setError(err.message || "Unable to delete task.");
    }
  }

  // Calculate dashboard statistics
  const stats = useMemo(() => {
    const completed = tasks.filter(task => task.completed).length;

    return {
      total: tasks.length,
      completed,
      active: tasks.length - completed
    };
  }, [tasks]);

  // Apply selected filter
  const filteredTasks = tasks.filter(task => {
    if (filter === "active") return !task.completed;
    if (filter === "completed") return task.completed;
    return true;
  });

  return (
    <main className="app-shell">
      <header className="topbar">
        <a className="brand" href="#">
          <span className="brand-icon">
            <ListTodo size={23} />
          </span>
          <span>Task<span className="brand-accent">Board</span></span>
        </a>

        <div className="topbar-right">
          <span className="system-status">
            <span className="status-dot" />
            API connected
          </span>
          <span className="avatar">TB</span>
        </div>
      </header>

      <section className="dashboard">
        <div className="welcome-section">
          <div>
            <span className="eyebrow">
              <Sparkles size={14} /> YOUR WORKSPACE
            </span>
            <h1>Stay focused.<br /><span>Get things done.</span></h1>
            <p className="welcome-description">
              A simple space to organise your work and keep moving forward.
            </p>
          </div>

          <div className="date-card">
            <span className="date-label">TODAY</span>
            <strong>
              {new Intl.DateTimeFormat("en", {
                weekday: "long",
                month: "short",
                day: "numeric"
              }).format(new Date())}
            </strong>
            <span className="date-subtitle">Make today count.</span>
          </div>
        </div>

        <section className="stats-grid">
          <div className="stat-card">
            <span className="stat-icon violet">
              <ClipboardList size={20} />
            </span>
            <span className="stat-label">Total tasks</span>
            <strong>{stats.total}</strong>
            <span className="stat-note">All your tasks</span>
          </div>

          <div className="stat-card">
            <span className="stat-icon blue">
              <Circle size={20} />
            </span>
            <span className="stat-label">In progress</span>
            <strong>{stats.active}</strong>
            <span className="stat-note">Still to complete</span>
          </div>

          <div className="stat-card">
            <span className="stat-icon green">
              <CheckCircle2 size={20} />
            </span>
            <span className="stat-label">Completed</span>
            <strong>{stats.completed}</strong>
            <span className="stat-note">Tasks accomplished</span>
          </div>
        </section>

        <div className="content-grid">
          <section className="task-section">
            <div className="section-heading">
              <div>
                <span className="eyebrow">YOUR TASKS</span>
                <h2>Task overview</h2>
              </div>

              <button
                className="refresh-button"
                onClick={loadTasks}
                disabled={loading}
                aria-label="Refresh tasks"
              >
                <RefreshCw size={16} className={loading ? "spinning" : ""} />
                Refresh
              </button>
            </div>

            <div className="filter-bar">
              {["all", "active", "completed"].map(option => (
                <button
                  key={option}
                  className={`filter-button ${filter === option ? "selected" : ""}`}
                  onClick={() => setFilter(option)}
                >
                  {option.charAt(0).toUpperCase() + option.slice(1)}
                  {option === "all" && <span>{stats.total}</span>}
                  {option === "active" && <span>{stats.active}</span>}
                  {option === "completed" && <span>{stats.completed}</span>}
                </button>
              ))}
            </div>

            {error && (
              <div className="error-message">
                <AlertCircle size={17} />
                <span>{error}</span>
              </div>
            )}

            <div className="task-list">
              {loading ? (
                <div className="empty-state">
                  <RefreshCw className="spinning" size={28} />
                  <p>Loading your tasks...</p>
                </div>
              ) : filteredTasks.length === 0 ? (
                <div className="empty-state">
                  <span className="empty-icon">
                    <ClipboardList size={28} />
                  </span>
                  <h3>
                    {tasks.length === 0
                      ? "Your task list is empty"
                      : "No tasks in this category"}
                  </h3>
                  <p>
                    {tasks.length === 0
                      ? "Create your first task to get started."
                      : "Try selecting another filter."}
                  </p>
                </div>
              ) : (
                filteredTasks.map(task => (
                  <article
                    className={`task-item ${task.completed ? "task-done" : ""}`}
                    key={task.id}
                  >
                    <button
                      className="complete-button"
                      onClick={() => handleToggleTask(task)}
                      aria-label={
                        task.completed ? "Mark as active" : "Mark as completed"
                      }
                      title="Toggle completion"
                    >
                      {task.completed
                        ? <CheckCircle2 size={22} />
                        : <Circle size={22} />}
                    </button>

                    <div className="task-information">
                      <h3>{task.title}</h3>
                      {task.description && (
                        <p>{task.description}</p>
                      )}
                      <span className="task-date">
                        Created {formatDate(task.created_at)}
                      </span>
                    </div>

                    <button
                      className="delete-button"
                      onClick={() => handleDeleteTask(task.id)}
                      aria-label={`Delete ${task.title}`}
                      title="Delete task"
                    >
                      <Trash2 size={18} />
                    </button>
                  </article>
                ))
              )}
            </div>
          </section>

          <aside className="create-section">
            <div className="create-heading">
              <span className="create-icon">
                <Plus size={22} />
              </span>
              <div>
                <h2>Create a task</h2>
                <p>Capture your next action.</p>
              </div>
            </div>

            <form onSubmit={handleCreateTask}>
              <label htmlFor="task-title">Task title</label>
              <input
                id="task-title"
                type="text"
                placeholder="What needs to be done?"
                value={title}
                onChange={event => setTitle(event.target.value)}
                maxLength={120}
                required
              />

              <label htmlFor="task-description">Description</label>
              <textarea
                id="task-description"
                placeholder="Add some details about this task..."
                value={description}
                onChange={event => setDescription(event.target.value)}
                rows={5}
              />

              <button
                type="submit"
                className="create-button"
                disabled={creating || !title.trim()}
              >
                {creating ? (
                  <>
                    <RefreshCw size={17} className="spinning" />
                    Creating...
                  </>
                ) : (
                  <>
                    <Plus size={18} />
                    Create task
                  </>
                )}
              </button>
            </form>

            <div className="create-tip">
              <Check size={16} />
              <span>Your tasks are saved to PostgreSQL.</span>
            </div>
          </aside>
        </div>

        <footer className="footer">
          <span>TaskBoard · Built with React, Express & PostgreSQL</span>
          <span>Powered by your own backend.</span>
        </footer>
      </section>
    </main>
  );
}

export default App;