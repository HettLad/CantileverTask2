@ -0,0 +1,177 @@
document.addEventListener('DOMContentLoaded', () => {
    // Selectors
    const taskForm = document.getElementById('add-task-form');
    const taskInput = document.getElementById('task-input');
    const dueDateInput = document.getElementById('due-date-input');
    const priorityInput = document.getElementById('priority-input');
    const taskList = document.getElementById('task-list');
    const filterBtns = document.querySelectorAll('.filter-btn');
    const themeToggleBtn = document.getElementById('theme-toggle');

    // State
    let tasks = JSON.parse(localStorage.getItem('tasks')) || [];
    let currentFilter = 'all';

    // === Functions ===

    // Save tasks to local storage
    const saveTasks = () => {
        localStorage.setItem('tasks', JSON.stringify(tasks));
    };

    // Render tasks based on the current filter
    const renderTasks = () => {
        taskList.innerHTML = '';
        const filteredTasks = tasks.filter(task => {
            if (currentFilter === 'active') return !task.completed;
            if (currentFilter === 'completed') return task.completed;
            return true; // 'all'
        });

        if (filteredTasks.length === 0) {
            taskList.innerHTML = '<p class="no-tasks-msg">No tasks here. Add one above! 🎉</p>';
            return;
        }

        filteredTasks.forEach(task => {
            const taskElement = document.createElement('li');
            taskElement.className = task-item ${task.completed ? 'completed' : ''} priority-${task.priority};
            taskElement.dataset.id = task.id;

            taskElement.innerHTML = `
                <div class="complete-checkbox" title="Mark as complete">
                    <i class="fas fa-check"></i>
                </div>
                <div class="task-text-container">
                    <span class="task-text">${task.text}</span>
                    ${task.dueDate ? <span class="due-date">Due: ${task.dueDate}</span> : ''}
                </div>
                <div class="task-actions">
                    <button class="edit-btn" title="Edit task"><i class="fas fa-edit"></i></button>
                    <button class="delete-btn" title="Delete task"><i class="fas fa-trash"></i></button>
                </div>
            `;
            taskList.appendChild(taskElement);
        });
    };

    // Add a new task
    const addTask = (e) => {
        e.preventDefault();
        const text = taskInput.value.trim();
        if (text === '') return;

        const newTask = {
            id: Date.now(),
            text: text,
            completed: false,
            priority: priorityInput.value,
            dueDate: dueDateInput.value
        };

        tasks.push(newTask);
        saveTasks();
        renderTasks();

        taskForm.reset();
        taskInput.focus();
    };
    
    // Handle clicks on task items (delete, edit, complete)
    const handleTaskClick = (e) => {
        const taskItem = e.target.closest('.task-item');
        if (!taskItem) return;
        const taskId = Number(taskItem.dataset.id);

        // Complete task
        if (e.target.closest('.complete-checkbox')) {
            const task = tasks.find(t => t.id === taskId);
            task.completed = !task.completed;
            saveTasks();
            renderTasks();
        }

        // Delete task
        if (e.target.closest('.delete-btn')) {
            tasks = tasks.filter(t => t.id !== taskId);
            saveTasks();
            renderTasks();
        }

        // Edit task
        if (e.target.closest('.edit-btn')) {
            editTask(taskItem, taskId);
        }
    };
    
    // Edit a task (inline)
    const editTask = (taskItem, taskId) => {
        const taskTextSpan = taskItem.querySelector('.task-text');
        const currentText = taskTextSpan.textContent;
        
        const input = document.createElement('input');
        input.type = 'text';
        input.value = currentText;
        input.className = 'edit-input';

        taskTextSpan.replaceWith(input);
        input.focus();

        const saveEdit = () => {
            const newText = input.value.trim();
            if (newText) {
                const task = tasks.find(t => t.id === taskId);
                task.text = newText;
                saveTasks();
            }
            renderTasks();
        };

        input.addEventListener('blur', saveEdit);
        input.addEventListener('keydown', e => {
            if (e.key === 'Enter') {
                input.blur(); // Triggers the blur event to save
            } else if (e.key === 'Escape') {
                renderTasks(); // Cancel edit
            }
        });
    };
    
    // Handle filter button clicks
    const handleFilterClick = (e) => {
        if (!e.target.matches('.filter-btn')) return;

        filterBtns.forEach(btn => btn.classList.remove('active'));
        e.target.classList.add('active');
        currentFilter = e.target.dataset.filter;
        renderTasks();
    };

    // Toggle dark/light theme
    const toggleTheme = () => {
        document.body.classList.toggle('dark-mode');
        const isDarkMode = document.body.classList.contains('dark-mode');
        themeToggleBtn.innerHTML = isDarkMode ? '<i class="fas fa-sun"></i>' : '<i class="fas fa-moon"></i>';
        localStorage.setItem('theme', isDarkMode ? 'dark' : 'light');
    };

    // Load theme from local storage
    const loadTheme = () => {
        const savedTheme = localStorage.getItem('theme');
        if (savedTheme === 'dark') {
            document.body.classList.add('dark-mode');
            themeToggleBtn.innerHTML = '<i class="fas fa-sun"></i>';
        }
    };


    // === Event Listeners ===
    taskForm.addEventListener('submit', addTask);
    taskList.addEventListener('click', handleTaskClick);
    document.querySelector('.filters').addEventListener('click', handleFilterClick);
    themeToggleBtn.addEventListener('click', toggleTheme);

    // Initial Load
    loadTheme();
    renderTasks();
});