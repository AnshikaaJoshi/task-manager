import { useState, useEffect } from 'react';

function App() {
  const [tasks, setTasks] = useState(() => {
  const saved = localStorage.getItem("myTasks");
  return saved ? JSON.parse(saved) : [];
});
// Jab bhi tasks badle, usko dabbe me save kar do
useEffect(() => {
  localStorage.setItem("myTasks", JSON.stringify(tasks));
}, [tasks]);
  const [title, setTitle] = useState("");
  const [priority, setPriority] = useState("Medium");
  const [mood, setMood] = useState("");

  useEffect(() => {
    fetch('http://localhost:5000/api/tasks')
      .then(res => res.json())
      .then(data => setTasks(data));
  }, []);

  const addTask = async () => {
  if (!title) return;
  const newTask = { id: Date.now(), title, priority, done: false };
  setTasks([...tasks, newTask]);
  setTitle("");
  // Backend ho to usko bhi bhej do, na ho to koi baat nahi
  try {
    await fetch('http://localhost:5000/api/tasks', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title, priority })
    });
  } catch (e) { console.log("Backend off hai, par task local me save ho gaya"); }
};

  const deleteTask = async (id) => {
  await fetch(`http://localhost:5000/api/tasks/${id}`, {
    method: 'DELETE'
  });
  setTasks(tasks.filter(t => t._id !== id));
}

  const toggleDone = async (id, currentDone) => {
  const res = await fetch(`http://localhost:5000/api/tasks/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ done: !currentDone })
  });
  const updated = await res.json();
  setTasks(tasks.map(t => t._id === id ? updated : t));
}

  const getColor = (p) => p === "High" ? "#ff4d4d" : p === "Medium" ? "#ffaa00" : "#00c853";
  const doneCount = tasks.filter(t => t.done).length;
  const progress = tasks.length === 0 ? 0 : Math.round((doneCount / tasks.length) * 100);

  return (
    <div style={{ minHeight: "100vh", background: "#eef1ff", display: "flex", justifyContent: "center", alignItems: "center", padding: 20, fontFamily: "sans-serif" }}>
      <div style={{ width: "100%", maxWidth: 750, minHeight: 550, background: "white", padding: 40, borderRadius: 20, boxShadow: "0 10px 30px rgba(0,0,0,0.1)" }}>
        <h1 style={{ textAlign: "center", color: "#4a3aff", fontSize: 38 }}>Task Manager</h1>
        <p style={{ textAlign: "center", color: "#888", marginTop: 5 }}>By Anshika Joshi </p>

        <div style={{ display: "flex", gap: 10, marginTop: 25 }}>
          <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="What do you want to do today?..." style={{ flex: 1, padding: 15, fontSize: 16, borderRadius: 12, border: "1px solid #ddd", outline: "none" }} />
          <select value={priority} onChange={(e) => setPriority(e.target.value)} style={{ padding: 15, borderRadius: 12, border: "1px solid #ddd" }}>
            <option>High</option>
            <option>Medium</option>
            <option>Low</option>
          </select>
          <button onClick={addTask} style={{ padding: "15px 22px", background: "#4a3aff", color: "white", border: "none", borderRadius: 12, cursor: "pointer", fontWeight: "bold" }}>+ Add Task</button>
        </div>

        <div style={{ background: "#fff7e6", padding: 18, borderRadius: 12, marginTop: 18, textAlign: "center" }}>
          <h3 style={{ margin: 0 }}>How are you feeling today?</h3>
          <div style={{ display: "flex", justifyContent: "center", gap: 10, marginTop: 10 }}>
            <button onClick={() => setMood("Full Energy")} style={{ padding: "8px 14px", borderRadius: 20, border: "1px solid #ffaa00", cursor: "pointer", background: "white" }}>🔥 Full Energy</button>
            <button onClick={() => setMood("A Little Tired")} style={{ padding: "8px 14px", borderRadius: 20, border: "1px solid #ffaa00", cursor: "pointer", background: "white" }}>😴 A Little Tired</button>
            <button onClick={() => setMood("Stressed")} style={{ padding: "8px 14px", borderRadius: 20, border: "1px solid #ffaa00", cursor: "pointer", background: "white" }}>😰 Stressed</button>
          </div>
          <p style={{ marginTop: 10, fontWeight: "bold" }}>
            {mood === "Full Energy" && "Your mood: Full Energy - Great! Start with your hardest High Priority task."}
            {mood === "A Little Tired" && "Your mood: A Little Tired - Start with an easy Low Priority task."}
            {mood === "Stressed" && "Your mood: Stressed - Take a deep breath. Do just one small task first."}
            {!mood && "Select your mood to get a smart suggestion."}
          </p>
          <div style={{ background: "#eee", height: 12, borderRadius: 10, marginTop: 12, overflow: "hidden" }}>
            <div style={{ width: `${progress}%`, background: "#4a3aff", height: "100%", transition: "0.5s" }}></div>
          </div>
          <p style={{ fontSize: 13, color: "#666", marginTop: 5 }}>Today's Progress: {progress}% Completed • {doneCount} / {tasks.length} Tasks Done</p>
        </div>

        <p style={{ marginTop: 20, color: "#666" }}>Total Tasks: {tasks.length} • Completed: {doneCount}</p>
        {tasks.map(task => (
          <div key={task.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", background: task.done ? "#e8f5e9" : "#f9f9ff", padding: 20, borderRadius: 12, marginTop: 10, borderLeft: `5px solid ${getColor(task.priority)}` }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <input type="checkbox" checked={task.done || false} onChange={() => toggleDone(task._id, task.done)} style={{ width: 18, height: 18 }} />
              <div>
                <div style={{ textDecoration: task.done ? "line-through" : "none", fontWeight: "bold", fontSize: 16 }}>{task.title}</div>
                <span style={{ fontSize: 12, background: getColor(task.priority), color: "white", padding: "2px 8px", borderRadius: 20 }}>{task.priority} Priority</span>
              </div>
            </div>
            <button onClick={() => deleteTask(task._id)} style={{ background: "#ffebee", color: "#d32f2f", border: "none", padding: "8px 12px", borderRadius: 8, cursor: "pointer" }}>Delete</button>
          </div>
        ))}
        {tasks.length === 0 && <p style={{ textAlign: "center", color: "#aaa", marginTop: 20 }}>No tasks yet. Add your first task to get started.</p>}
      </div>
    </div>
  );
}
export default App;