import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { getToken, getUser } from "../utils/auth";
import "./styles/CreateTask.css";

function CreateTask() {
  const navigate = useNavigate();
  const user = getUser();

  const [workspaces, setWorkspaces] = useState([]);
  const [projects, setProjects] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    workspace_id: "",
    project_id: "",
    assigned_to: "",
    priority: "MEDIUM",
    due_date: ""
  });

  const [status, setStatus] = useState({ type: "", message: "" });

  useEffect(() => {
    fetchInitialData();
  }, []);

  const fetchInitialData = async () => {
    try {
      setLoading(true);
      // Fetch Workspaces
      const wsRes = await axios.get("http://localhost:4000/api/workspaces/my-workspaces", {
        headers: { Authorization: `Bearer ${getToken()}` }
      });
      setWorkspaces(wsRes.data.data);

      // Fetch Employees
      const userRes = await axios.get("http://localhost:4000/api/users", {
        headers: { Authorization: `Bearer ${getToken()}` }
      });
      setEmployees(userRes.data.data.filter(u => u.role === "EMPLOYEE"));

      setLoading(false);
    } catch (error) {
      console.error("Fetch Error:", error);
      setStatus({ type: "error", message: "Failed to load initial data" });
      setLoading(false);
    }
  };

  const fetchProjects = async (workspaceId) => {
    if (!workspaceId) {
      setProjects([]);
      return;
    }
    try {
      const res = await axios.get(`http://localhost:4000/api/projects/workspace/${workspaceId}`, {
        headers: { Authorization: `Bearer ${getToken()}` }
      });
      setProjects(res.data.data);
    } catch (error) {
      console.error("Fetch Projects Error:", error);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));

    if (name === "workspace_id") {
      fetchProjects(value);
      setFormData(prev => ({ ...prev, project_id: "" })); // Reset project
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus({ type: "loading", message: "Creating task..." });

    try {
      await axios.post("http://localhost:4000/api/tasks", formData, {
        headers: { Authorization: `Bearer ${getToken()}` }
      });

      setStatus({ type: "success", message: "Task created successfully!" });
      setTimeout(() => navigate("/dashboard"), 1500);
    } catch (error) {
      setStatus({ 
        type: "error", 
        message: error.response?.data?.message || "Failed to create task" 
      });
    }
  };

  if (loading) {
    return (
      <div className="create-task-container">
        <div className="loader"></div>
      </div>
    );
  }

  return (
    <div className="create-task-container">
      <div className="create-task-card">
        <div className="card-header">
          <div className="header-icon">📝</div>
          <div>
            <h1>Create New Task</h1>
            <p>Assign a new task to your team members</p>
          </div>
        </div>

        {status.message && (
          <div className={`status-alert ${status.type}`}>
            {status.message}
          </div>
        )}

        <form onSubmit={handleSubmit} className="task-form">
          <div className="form-grid">
            {/* Title */}
            <div className="form-group full-width">
              <label>Task Title</label>
              <input
                type="text"
                name="title"
                placeholder="What needs to be done?"
                value={formData.title}
                onChange={handleChange}
                required
              />
            </div>

            {/* Description */}
            <div className="form-group full-width">
              <label>Description (Optional)</label>
              <textarea
                name="description"
                placeholder="Provide more details about the task..."
                value={formData.description}
                onChange={handleChange}
                rows="4"
              ></textarea>
            </div>

            {/* Workspace & Project */}
            <div className="form-group">
              <label>Workspace</label>
              <select 
                name="workspace_id" 
                value={formData.workspace_id} 
                onChange={handleChange} 
                required
              >
                <option value="">Select Workspace</option>
                {workspaces.map(ws => (
                  <option key={ws.id} value={ws.id}>{ws.name}</option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label>Project</label>
              <select 
                name="project_id" 
                value={formData.project_id} 
                onChange={handleChange} 
                required
                disabled={!formData.workspace_id}
              >
                <option value="">{formData.workspace_id ? "Select Project" : "Select a workspace first"}</option>
                {projects.map(p => (
                  <option key={p.id} value={p.id}>{p.name}</option>
                ))}
              </select>
            </div>

            {/* Assignee & Priority */}
            <div className="form-group">
              <label>Assign To</label>
              <select 
                name="assigned_to" 
                value={formData.assigned_to} 
                onChange={handleChange}
              >
                <option value="">Unassigned</option>
                {employees.map(emp => (
                  <option key={emp.id} value={emp.id}>{emp.name}</option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label>Priority</label>
              <select 
                name="priority" 
                value={formData.priority} 
                onChange={handleChange}
              >
                <option value="LOW">Low</option>
                <option value="MEDIUM">Medium</option>
                <option value="HIGH">High</option>
              </select>
            </div>

            {/* Due Date */}
            <div className="form-group">
              <label>Due Date</label>
              <input
                type="date"
                name="due_date"
                value={formData.due_date}
                onChange={handleChange}
              />
            </div>
          </div>

          <div className="form-footer">
            <button type="button" className="btn-cancel" onClick={() => navigate(-1)}>
              Cancel
            </button>
            <button type="submit" className="btn-submit" disabled={status.type === "loading"}>
              {status.type === "loading" ? "Creating..." : "Create Task"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default CreateTask;
