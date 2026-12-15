const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');

const app = express();
app.use(cors());
app.use(express.json());

// Tera wala connect link — ye wala same rehne de jo abhi Connected dikha raha hai
mongoose.connect('mongodb+srv://Anshika:2 one ja 2@backend.swzah2d.mongodb.net/')
  .then(() => console.log("MongoDB Connected ✅"))
  .catch(err => console.log("MongoDB Error:", err));

// 1. Schema — MongoDB ko bataya kaisa task hoga
const taskSchema = new mongoose.Schema({
  title: String,
  priority: String,
  done: { type: Boolean, default: false }
});
const Task = mongoose.model('Task', taskSchema);

// 2. Saare tasks lana - GET
app.get('/api/tasks', async (req, res) => {
  const tasks = await Task.find();
  res.json(tasks);
});

// 3. Naya task banana - POST - AB YE MONGODB ME JAYEGA
app.post('/api/tasks', async (req, res) => {
  const newTask = new Task({ title: req.body.title, priority: req.body.priority });
  await newTask.save();
  res.json(newTask);
});

// 4. Task delete karna - DELETE
app.delete('/api/tasks/:id', async (req, res) => {
  await Task.findByIdAndDelete(req.params.id);
  res.json({ message: "Deleted" });
});

app.listen(5000, () => console.log("Backend running on 5000"));

// Task ko Done / Undone karna
app.put('/api/tasks/:id', async (req, res) => {
  const updatedTask = await Task.findByIdAndUpdate(
    req.params.id,
    { done: req.body.done },
    { new: true }
  );
  res.json(updatedTask);
});