import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './App.css';

function App() {
  const [projects, setProjects] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [selectedProject, setSelectedProject] = useState(null);
  const [newProject, setNewProject] = useState({ name: '', description: '' });
  const [newTask, setNewTask] = useState({ title: '', assignedTo: '', deadline: '', status: 'Pending' });

  // Fetch projects
  useEffect(() => {
    fetchProjects();
  }, []);

  const fetchProjects = async () => {
    const res = await axios.get('/api/projects');
    setProjects(res.data);
  };

  // Fetch tasks for selected project
  useEffect(() => {
    if (selectedProject) {
      fetchTasks();
    }
  }, [selectedProject]);

  const fetchTasks = async () => {
    const res = await axios.get(`/api/tasks/${selectedProject}`);
    setTasks(res.data);
  };

  const handleCreateProject = async () => {
    await axios.post('/api/projects', newProject);
    setNewProject({ name: '', description: '' });
    fetchProjects();
  };

  const handleCreateTask = async () => {
    await axios.post('/api/tasks', {
      ...newTask,
      projectId: selectedProject,
      deadline: new Date(newTask.deadline)
    });
    setNewTask({ title: '', assignedTo: '', deadline: '', status: 'Pending' });
    fetchTasks();
  };

  const handleUpdateTask = async (taskId, status) => {
    await axios.put(`/api/tasks/${taskId}`, { status });
    fetchTasks();
  };

  const handleDeleteProject = async (projectId) => {
    await axios.delete(`/api/projects/${projectId}`);
    if (selectedProject === projectId) setSelectedProject(null);
    fetchProjects();
  };

  const handleDeleteTask = async (taskId) => {
    await axios.delete(`/api/tasks/${taskId}`);
    fetchTasks();
  };

  return (
    <div className="container">
      <header className="header">
        <h1>Project Management Tool</h1>
      </header>

      <div className="main-content">
        {/* Projects Section */}
        <div className="projects-section">
          <h2>Projects</h2>
          <div className="project-form">
            <input
              type="text"
              placeholder="Project Name"
              value={newProject.name}
              onChange={(e) => setNewProject({ ...newProject, name: e.target.value })}
            />
            <input
              type="text"
              placeholder="Description"
              value={newProject.description}
              onChange={(e) => setNewProject({ ...newProject, description: e.target.value })}
            />
            <button onClick={handleCreateProject}>Create Project</button>
          </div>

          <div className="project-list">
            {projects.map((project) => (
              <div
                key={project._id}
                className={`project-card ${selectedProject === project._id ? 'selected' : ''}`}
                onClick={() => setSelectedProject(project._id)}
              >
                <h3>{project.name}</h3>
                <p>{project.description}</p>
                <button
                  className="delete-btn"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleDeleteProject(project._id);
                  }}
                >
                  Delete
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Tasks Section */}
        {selectedProject && (
          <div className="tasks-section">
            <h2>Tasks</h2>
            <div className="task-form">
              <input
                type="text"
                placeholder="Task Title"
                value={newTask.title}
                onChange={(e) => setNewTask({ ...newTask, title: e.target.value })}
              />
              <input
                type="text"
                placeholder="Assigned To"
                value={newTask.assignedTo}
                onChange={(e) => setNewTask({ ...newTask, assignedTo: e.target.value })}
              />
              <input
                type="date"
                value={newTask.deadline}
                onChange={(e) => setNewTask({ ...newTask, deadline: e.target.value })}
              />
              <button onClick={handleCreateTask}>Add Task</button>
            </div>

            <div className="task-list">
              {tasks.map((task) => (
                <div key={task._id} className="task-card">
                  <div>
                    <h3>{task.title}</h3>
                    <p><strong>Assigned:</strong> {task.assignedTo}</p>
                    <p><strong>Deadline:</strong> {new Date(task.deadline).toLocaleDateString()}</p>
                  </div>
                  <div className="task-actions">
                    <select
                      value={task.status}
                      onChange={(e) => handleUpdateTask(task._id, e.target.value)}
                    >
                      <option value="Pending">Pending</option>
                      <option value="In Progress">In Progress</option>
                      <option value="Completed">Completed</option>
                    </select>
                    <button
                      className="delete-btn"
                      onClick={() => handleDeleteTask(task._id)}
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default App;