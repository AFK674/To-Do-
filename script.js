let tasks = JSON.parse(localStorage.getItem("tasks")) || [];
let filter = "all";

// ADD TASK
function addTask() {
  let text = document.getElementById("taskInput").value;
  let date = document.getElementById("dateInput").value;
  let start = document.getElementById("startTime").value;
  let end = document.getElementById("endTime").value;
  let priority = document.getElementById("priorityInput").value;

  if (!text.trim()) return;

  tasks.push({
    text,
    date,
    start,
    end,
    priority,
    done: false,
    running: false,
    remaining: null,
    interval: null,
    paused: true
  });

  save();
}

// TOGGLE TIMER (START / PAUSE / RESUME)
function toggleTimer(i) {
  let task = tasks[i];

  if (task.remaining === null) {
    let [sh, sm] = task.start.split(":");
    let [eh, em] = task.end.split(":");
    task.remaining = ((eh * 60 + +em) - (sh * 60 + +sm)) * 60;
  }

  if (task.running) {
    clearInterval(task.interval);
    task.interval = null;
    task.running = false;
    task.paused = true;
    save();
    return;
  }

  task.running = true;
  task.paused = false;

  task.interval = setInterval(() => {
    if (task.remaining > 0) {
      task.remaining--;
      render();
    } else {
      clearInterval(task.interval);
      task.running = false;
      task.interval = null;
      alert("⏰ Time finished: " + task.text);
      save();
    }
  }, 1000);

  save();
}

// ✏️ EDIT TASK (ADDED BACK)
function editTask(i) {
  let newText = prompt("Edit your task:", tasks[i].text);

  if (newText !== null && newText.trim() !== "") {
    tasks[i].text = newText;
    save();
  }
}

// DELETE TASK
function deleteTask(i) {
  clearInterval(tasks[i].interval);
  tasks.splice(i, 1);
  save();
}

// FILTER
function setFilter(type) {
  filter = type;
  render();
}

// CLEAR DONE
function clearDone() {
  tasks = tasks.filter(t => !t.done);
  save();
}

// RENDER UI
function render() {
  let list = document.getElementById("taskList");
  list.innerHTML = "";

  let filtered = tasks.filter(t => {
    if (filter === "active") return !t.done;
    if (filter === "done") return t.done;
    return true;
  });

  filtered.forEach((task, i) => {

    let li = document.createElement("li");

    let mins = task.remaining ? Math.floor(task.remaining / 60) : 0;
    let secs = task.remaining ? task.remaining % 60 : 0;

    let icon = task.running ? "⏸" : "▶";

    li.innerHTML = `
      <div>
        <b class="${task.done ? 'done' : ''}">${task.text}</b><br>
        📅 ${task.date || "-"}<br>
        ⏰ ${task.start || "-"} → ${task.end || "-"}<br>
        <span class="badge ${task.priority}">${task.priority}</span><br>
        <span class="timer">
          ⏱ ${task.remaining ? `${mins}:${secs.toString().padStart(2,'0')}` : ""}
        </span>
      </div>

      <div>
        <button onclick="toggleTimer(${i})">${icon}</button>
        <button onclick="editTask(${i})">✏</button>
        <button onclick="deleteTask(${i})">❌</button>
      </div>
    `;

    list.appendChild(li);
  });
}

// SAVE
function save(renderAgain = true) {
  localStorage.setItem("tasks", JSON.stringify(tasks));
  if (renderAgain) render();
}

// INIT
render();