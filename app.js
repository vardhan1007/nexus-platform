document.addEventListener('DOMContentLoaded', () => {
  // Initialize Lucide Icons
  lucide.createIcons();

  // --- Initial Data ---
  let tasks = [
    { id: '1', title: 'Optimize PostgreSQL query indexes', status: 'in-progress', priority: 'high', duration: 2 },
    { id: '2', title: 'Setup GraphQL schema mutations', status: 'todo', priority: 'medium', duration: 1 },
    { id: '3', title: 'Integrate real-time notification sockets', status: 'todo', priority: 'high', duration: 3 },
    { id: '4', title: 'Write unit tests for auth logic', status: 'done', priority: 'low', duration: 1 },
    { id: '5', title: 'Design landing page dark theme', status: 'done', priority: 'medium', duration: 2 },
    { id: '6', title: 'Configure Docker orchestration configs', status: 'in-progress', priority: 'high', duration: 1 },
    { id: '7', title: 'Implement Redis caching layers', status: 'review', priority: 'medium', duration: 2 }
  ];

  // --- Tab System ---
  const navItems = document.querySelectorAll('.nav-item');
  const tabPanels = document.querySelectorAll('.tab-panel');

  navItems.forEach(item => {
    item.addEventListener('click', () => {
      const tabName = item.getAttribute('data-tab');
      
      navItems.forEach(i => i.classList.remove('active'));
      item.classList.add('active');

      tabPanels.forEach(panel => {
        panel.classList.remove('active');
        if (panel.id === `panel-${tabName}`) {
          panel.classList.add('active');
        }
      });
    });
  });

  // --- Modal Dialog ---
  const taskModal = document.getElementById('task-modal');
  const btnAddTask = document.getElementById('btn-add-task');
  const modalClose = document.getElementById('modal-close');
  const btnCancel = document.getElementById('btn-cancel');
  const taskForm = document.getElementById('task-form');
  
  // Form fields
  const taskIdField = document.getElementById('task-id');
  const taskTitleField = document.getElementById('task-title-input');
  const taskStatusField = document.getElementById('task-status-input');
  const taskPriorityField = document.getElementById('task-priority-input');
  const taskDurationField = document.getElementById('task-timeline-input');

  function openModal(editId = null) {
    if (editId) {
      const task = tasks.find(t => t.id === editId);
      if (task) {
        document.getElementById('modal-title').textContent = 'Edit Task';
        taskIdField.value = task.id;
        taskTitleField.value = task.title;
        taskStatusField.value = task.status;
        taskPriorityField.value = task.priority;
        taskDurationField.value = task.duration;
      }
    } else {
      document.getElementById('modal-title').textContent = 'Create New Task';
      taskForm.reset();
      taskIdField.value = '';
    }
    taskModal.classList.add('active');
  }

  function closeModal() {
    taskModal.classList.remove('active');
  }

  btnAddTask.addEventListener('click', () => openModal());
  modalClose.addEventListener('click', closeModal);
  btnCancel.addEventListener('click', closeModal);

  taskForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const id = taskIdField.value;
    const title = taskTitleField.value;
    const status = taskStatusField.value;
    const priority = taskPriorityField.value;
    const duration = parseInt(taskDurationField.value, 10);

    if (id) {
      // Edit
      const idx = tasks.findIndex(t => t.id === id);
      if (idx !== -1) {
        tasks[idx] = { id, title, status, priority, duration };
      }
    } else {
      // Create
      const newId = (Math.max(...tasks.map(t => parseInt(t.id, 10)), 0) + 1).toString();
      tasks.push({ id: newId, title, status, priority, duration });
    }

    closeModal();
    renderAll();
  });

  // --- Rendering Functions ---

  function renderMetrics() {
    const total = tasks.length;
    const inProgress = tasks.filter(t => t.status === 'in-progress').length;
    const review = tasks.filter(t => t.status === 'review').length;
    const done = tasks.filter(t => t.status === 'done').length;
    const todo = tasks.filter(t => t.status === 'todo').length;

    document.getElementById('count-total').textContent = total;
    document.getElementById('count-in-progress').textContent = inProgress;
    document.getElementById('count-done').textContent = done;

    // Badges
    document.getElementById('badge-todo').textContent = todo;
    document.getElementById('badge-in-progress').textContent = inProgress;
    document.getElementById('badge-review').textContent = review;
    document.getElementById('badge-done').textContent = done;

    // Completion percentage
    const progress = total > 0 ? Math.round((done / total) * 100) : 0;
    document.getElementById('metric-completion').textContent = `${progress}%`;

    // Analytics Ring
    const progressCircle = document.getElementById('progress-circle');
    const progressText = document.getElementById('progress-text');
    if (progressCircle && progressText) {
      progressText.textContent = `${progress}%`;
      const circumference = 2 * Math.PI * 80; // r=80 -> ~502.65
      const offset = circumference - (progress / 100) * circumference;
      progressCircle.style.strokeDashoffset = offset;
    }
  }

  function renderKanban() {
    const cols = {
      todo: document.getElementById('col-todo'),
      'in-progress': document.getElementById('col-in-progress'),
      review: document.getElementById('col-review'),
      done: document.getElementById('col-done')
    };

    // Clear all
    Object.values(cols).forEach(col => {
      if (col) col.innerHTML = '';
    });

    tasks.forEach(task => {
      const colEl = cols[task.status];
      if (!colEl) return;

      const card = document.createElement('div');
      card.className = 'task-card';
      card.draggable = true;
      card.setAttribute('data-id', task.id);
      
      card.innerHTML = `
        <h4>${task.title}</h4>
        <div class="task-meta">
          <span class="priority-tag ${task.priority}">${task.priority}</span>
          <div class="task-actions">
            <button class="task-act-btn edit-btn" title="Edit"><i data-lucide="edit-3"></i></button>
            <button class="task-act-btn delete-btn" title="Delete"><i data-lucide="trash-2"></i></button>
          </div>
        </div>
      `;

      // Event listeners for action buttons
      card.querySelector('.edit-btn').addEventListener('click', (e) => {
        e.stopPropagation();
        openModal(task.id);
      });

      card.querySelector('.delete-btn').addEventListener('click', (e) => {
        e.stopPropagation();
        if (confirm('Delete this task?')) {
          tasks = tasks.filter(t => t.id !== task.id);
          renderAll();
        }
      });

      // HTML5 Drag and Drop events
      card.addEventListener('dragstart', (e) => {
        e.dataTransfer.setData('text/plain', task.id);
        card.style.opacity = '0.5';
      });

      card.addEventListener('dragend', () => {
        card.style.opacity = '1';
      });

      colEl.appendChild(card);
    });

    lucide.createIcons();
  }

  function renderTimeline() {
    const timelineBody = document.getElementById('gantt-chart-rows');
    if (!timelineBody) return;
    timelineBody.innerHTML = '';

    tasks.forEach(task => {
      const row = document.createElement('div');
      row.className = 'gantt-row';
      
      // Determine bar width span (capped at 4 weeks)
      const span = Math.min(4, task.duration);
      
      row.innerHTML = `
        <div class="task-label" title="${task.title}">${task.title}</div>
        <div class="gantt-track-col">
          <div class="gantt-bar" style="grid-column: span ${span};">
            W1-${span} (${span}w)
          </div>
        </div>
      `;
      timelineBody.appendChild(row);
    });
  }

  // Set up drop zones for Kanban Columns
  const kanbanColumns = document.querySelectorAll('.kanban-col');
  kanbanColumns.forEach(col => {
    col.addEventListener('dragover', (e) => {
      e.preventDefault();
      col.classList.add('drag-over');
    });

    col.addEventListener('dragleave', () => {
      col.classList.remove('drag-over');
    });

    col.addEventListener('drop', (e) => {
      e.preventDefault();
      col.classList.remove('drag-over');
      const taskId = e.dataTransfer.getData('text/plain');
      const targetStatus = col.getAttribute('data-status');
      
      const task = tasks.find(t => t.id === taskId);
      if (task && task.status !== targetStatus) {
        task.status = targetStatus;
        renderAll();
      }
    });
  });

  function renderAll() {
    renderMetrics();
    renderKanban();
    renderTimeline();
  }

  // Initial draw
  renderAll();
});
