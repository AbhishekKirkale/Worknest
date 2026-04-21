import { useEffect, useState } from "react";
import axios from "axios";
import { getToken, getUser } from "../utils/auth";
import "./styles/TasksPage.css";

function TasksPage() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState({
    status: 'ALL',
    priority: 'ALL',
    search: ''
  });

  const user = getUser();
  const isAdmin = ["ADMIN", "SUPER_ADMIN", "PROJECT_MANAGER"].includes(user?.role?.role_code);

  const fetchTasks = async () => {
    setLoading(true);
    try {
      const endpoint = isAdmin 
        ? "http://localhost:4000/api/tasks/company-tasks"
        : "http://localhost:4000/api/tasks/my-tasks";

      const res = await axios.get(endpoint, {
        headers: { Authorization: `Bearer ${getToken()}` }
      });
      setTasks(res.data.data || []);
    } catch (error) {
      console.error("Error fetching tasks:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTasks();
  }, [isAdmin]);

  const handleStatusChange = async (taskId, newStatus, currentPriority) => {
    try {
      await axios.patch(`http://localhost:4000/api/tasks/${taskId}`, 
        { status: newStatus, priority: currentPriority },
        { headers: { Authorization: `Bearer ${getToken()}` } }
      );
      fetchTasks();
    } catch (error) {
      console.error("Error updating task:", error);
    }
  };

  const filteredTasks = tasks.filter(task => {
    const matchStatus = filter.status === 'ALL' || task.status === filter.status;
    const matchPriority = filter.priority === 'ALL' || task.priority === filter.priority;
    const matchSearch = task.title.toLowerCase().includes(filter.search.toLowerCase()) || 
                       (task.project_name && task.project_name.toLowerCase().includes(filter.search.toLowerCase()));
    return matchStatus && matchPriority && matchSearch;
  });

  const getStatusColor = (status) => {
    switch(status) {
      case 'DONE': return 'var(--success)';
      case 'IN_PROGRESS': return 'var(--warning)';
      case 'TODO': return 'var(--info)';
      default: return 'var(--gray-400)';
    }
  };

  return (
    <div className="tasks-page">
      <div className="page-header">
        <div className="header-left">
          <h1 className="page-title">{isAdmin ? "Company Tasks" : "My Tasks"}</h1>
          <p className="page-subtitle">Manage and track progress of all tasks</p>
        </div>
        <button className="btn-primary" onClick={() => window.location.href='/dashboard/tasks/create'}>
          + Create New Task
        </button>
      </div>

      <div className="filters-container">
        <div className="search-box">
          <span className="search-icon">🔍</span>
          <input 
            type="text" 
            placeholder="Search tasks or projects..." 
            value={filter.search}
            onChange={(e) => setFilter({...filter, search: e.target.value})}
          />
        </div>
        
        <div className="filter-groups">
          <select 
            value={filter.status}
            onChange={(e) => setFilter({...filter, status: e.target.value})}
          >
            <option value="ALL">All Status</option>
            <option value="TODO">To Do</option>
            <option value="IN_PROGRESS">In Progress</option>
            <option value="DONE">Done</option>
          </select>

          <select 
            value={filter.priority}
            onChange={(e) => setFilter({...filter, priority: e.target.value})}
          >
            <option value="ALL">All Priority</option>
            <option value="HIGH">High</option>
            <option value="MEDIUM">Medium</option>
            <option value="LOW">Low</option>
          </select>
        </div>
      </div>

      {loading ? (
        <div className="tasks-grid skeleton">
          {[1,2,3,4,5,6].map(i => <div key={i} className="task-card-skeleton" />)}
        </div>
      ) : filteredTasks.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">📋</div>
          <h3>No tasks found</h3>
          <p>Try adjusting your search or filters</p>
        </div>
      ) : (
        <div className="tasks-list-full">
          <table>
            <thead>
              <tr>
                <th>Status</th>
                <th>Task Title</th>
                <th>Project</th>
                <th>Assigned To</th>
                <th>Priority</th>
                <th>Due Date</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredTasks.map(task => (
                <tr key={task.id}>
                  <td>
                    <div className="status-cell-wrapper">
                      <span 
                        className="status-dot" 
                        style={{ backgroundColor: getStatusColor(task.status) }}
                      />
                      {task.status.replace('_', ' ')}
                    </div>
                  </td>
                  <td className="task-title-cell">{task.title}</td>
                  <td>{task.project_name || "—"}</td>
                  <td>{task.assigned_name || "Unassigned"}</td>
                  <td>
                    <span className={`priority-tag ${task.priority.toLowerCase()}`}>
                      {task.priority}
                    </span>
                  </td>
                  <td>{task.due_date ? new Date(task.due_date).toLocaleDateString() : "No date"}</td>
                  <td>
                    <select
                      className="status-select-table"
                      value={task.status}
                      onChange={(e) => handleStatusChange(task.id, e.target.value, task.priority)}
                    >
                      <option value="TODO">To Do</option>
                      <option value="IN_PROGRESS">In Progress</option>
                      <option value="DONE">Done</option>
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default TasksPage;
