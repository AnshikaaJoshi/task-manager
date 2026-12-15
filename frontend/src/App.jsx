import { useState, useEffect } from 'react';
import './App.css';

const API = "https://task-manager-dgm0.onrender.com";

function App() {
  const [tasks, setTasks] = useState([]);
  const [title, setTitle] = useState("");
  const [priority, setPriority] = useState("Medium");
  const [mood, setMood] = useState("");

  useEffect(() => {
    fetch(`${API}/api/tasks`)
      .then(res => res.json())
      .then(data => setTasks(data))
      .catch(() => {});
  }, []);

  const addTask = async () => {
    if (!title) return;
    try {
      const res = await fetch(`${API}/api/tasks`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title, priority })
      });
      const saved = await res.json();
      setTasks([...tasks, saved]);
    } catch (e) {
      setTasks([...tasks, { _id: Date.now(), title, priority, done: false }]);
    }
    setTitle("");
  };

  const deleteTask = async (id) => {
    try { await fetch(`${API}/api/tasks/${id}`, { method: 'DELETE' }); } catch(e){}
    setTasks(tasks.filter(t => t._id !== id));
  };

  const toggleDone = async (id, currentDone) => {
    try {
      const res = await fetch(`${API}/api/tasks/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ done: !currentDone })
      });
      const updated = await res.json();
      setTasks(tasks.map(t => t._id === id ? updated : t));
    } catch(e){}
  };

  const getColor = (p) => p === "High" ? "#ff4d4d" : p === "Medium" ? "#ffaa00" : "#00c853";
  const doneCount = tasks.filter(t => t.done).length;
  const progress = tasks.length === 0 ? 0 : Math.round((doneCount / tasks.length) * 100);

  return (
    <div className="page">
      <div className="card-main">
        <h1>Task Manager</h1>
        <p className="by">By Anshika Joshi</p>

        <div className="input-row">
          <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="What do you want to do today?..." />
          <select value={priority} onChange={(e) => setPriority(e.target.value)}>
            <option>High</option><option>Medium</option><option>Low</option>
          </select>
          <button onClick={addTask} className="add-btn">+ Add Task</button>
        </div>

        <div className="mood-box">
          <h3>How are you feeling today?</h3>
          <div className="mood-row">
            <button onClick={() => setMood("Full Energy")}>🔥 Full Energy</button>
            <button onClick={() => setMood("A Little Tired")}>😴 A Little Tired</button>
            <button onClick={() => setMood("Stressed")}>😰 Stressed</button>
          </div>
          <p className="mood-text">
            {mood === "Full Energy" && "Your mood: Full Energy - Great! Start with your hardest High Priority task."}
            {mood === "A Little Tired" && "Your mood: A Little Tired - Start with an easy Low Priority task."}
            {mood === "Stressed" && "Your mood: Stressed - Take a deep breath. Do just one small task first."}
            {!mood && "Select your mood to get a smart suggestion."}
          </p>
          <div className="progress-bg"><div className="progress-fill" style={{ width: `${progress}%` }}></div></div>
          <p className="progress-text">Today's Progress: {progress}% Completed • {doneCount} / {tasks.length} Tasks Done</p>
        </div>

        <p className="total">Total Tasks: {tasks.length} • Completed: {doneCount}</p>
        {tasks.map(task => (
          <div key={task._id} className="task-item" style={{ borderLeft: `5px solid ${getColor(task.priority)}`, background: task.done ? "#e8f5e9" : "#f9f9ff" }}>
            <div className="task-left">
              <input type="checkbox" checked={task.done || false} onChange={() => toggleDone(task._id, task.done)} />
              <div>
                <div className={task.done ? "task-title done" : "task-title"}>{task.title}</div>
                <span className="priority-badge" style={{ background: getColor(task.priority) }}>{task.priority} Priority</span>
              </div>
            </div>
            <button onClick={() => deleteTask(task._id)} className="del-btn">Delete</button>
          </div>
        ))}
        {tasks.length === 0 && <p className="empty">No tasks yet. Add your first task to get started.</p>}
      </div>
    </div>
  );
}
export default App;