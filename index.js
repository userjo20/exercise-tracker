const express = require('express');
const app = express();
const cors = require('cors');
const crypto = require('crypto');
require('dotenv').config();

app.use(cors());
app.use(express.static('public'));
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// In-memory storage
const users = [];
const exercises = [];

app.get('/', (req, res) => {
  res.sendFile(__dirname + '/views/index.html');
});

// Create a New User
app.post('/api/users', (req, res) => {
  const newUser = {
    username: req.body.username,
    _id: crypto.randomBytes(12).toString('hex')
  };
  users.push(newUser);
  res.json(newUser);
});

// Get All Users
app.get('/api/users', (req, res) => {
  res.json(users);
});

// Add Exercises
app.post('/api/users/:_id/exercises', (req, res) => {
  const user = users.find(u => u._id === req.params._id);
  if (!user) return res.status(404).json({ error: 'User not found' });

  const { description, duration, date } = req.body;
  const exerciseDate = date ? new Date(date.replace(/-/g, '/')) : new Date();

  const newExercise = {
    user_id: user._id,
    description: String(description),
    duration: Number(duration),
    dateObj: exerciseDate,
    date: exerciseDate.toDateString()
  };
  exercises.push(newExercise);

  res.json({
    _id: user._id,
    username: user.username,
    date: newExercise.date,
    duration: newExercise.duration,
    description: newExercise.description
  });
});

// Get User's Exercise Log
app.get('/api/users/:_id/logs', (req, res) => {
  const user = users.find(u => u._id === req.params._id);
  if (!user) return res.status(404).json({ error: 'User not found' });

  const { from, to, limit } = req.query;
  let userLogs = exercises.filter(e => e.user_id === user._id);

  if (from) {
    const fromDate = new Date(from.replace(/-/g, '/'));
    userLogs = userLogs.filter(e => e.dateObj >= fromDate);
  }
  if (to) {
    const toDate = new Date(to.replace(/-/g, '/'));
    userLogs = userLogs.filter(e => e.dateObj <= toDate);
  }
  if (limit) {
    userLogs = userLogs.slice(0, parseInt(limit));
  }

  const log = userLogs.map(({ description, duration, date }) => ({
    description,
    duration,
    date
  }));

  res.json({
    username: user.username,
    count: log.length,
    _id: user._id,
    log
  });
});

const listener = app.listen(process.env.PORT || 3000, () => {
  console.log('Your app is listening on port ' + listener.address().port);
});
