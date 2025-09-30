// Todo App JavaScript
class TodoApp {
    constructor() {
        this.todos = JSON.parse(localStorage.getItem('todos')) || [];
        this.currentFilter = 'all';
        this.init();
    }

    init() {
        this.bindEvents();
        this.render();
        this.updateStats();
    }

    bindEvents() {
        document.getElementById('addBtn').addEventListener('click', () => this.addTodo());
        document.getElementById('todoInput').addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.addTodo();
        });

        document.querySelectorAll('.filter-btn').forEach(btn => {
            btn.addEventListener('click', (e) => this.setFilter(e.target.dataset.filter));
        });

        document.getElementById('clearCompleted').addEventListener('click', () => this.clearCompleted());
    }

    addTodo() {
        const input = document.getElementById('todoInput');
        const text = input.value.trim();
        
        if (text === '') return;

        const todo = {
            id: Date.now(),
            text: text,
            completed: false,
            createdAt: new Date().toISOString()
        };

        this.todos.unshift(todo);
        this.saveTodos();
        this.render();
        this.updateStats();
        input.value = '';
        input.focus();
    }

    toggleTodo(id) {
        const todo = this.todos.find(t => t.id === id);
        if (todo) {
            todo.completed = !todo.completed;
            this.saveTodos();
            this.render();
            this.updateStats();
        }
    }

    deleteTodo(id) {
        this.todos = this.todos.filter(t => t.id !== id);
        this.saveTodos();
        this.render();
        this.updateStats();
    }

    setFilter(filter) {
        this.currentFilter = filter;
        
        document.querySelectorAll('.filter-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        document.querySelector([data-filter=\"\"]).classList.add('active');
        
        this.render();
    }

    clearCompleted() {
        this.todos = this.todos.filter(t => !t.completed);
        this.saveTodos();
        this.render();
        this.updateStats();
    }

    getFilteredTodos() {
        switch (this.currentFilter) {
            case 'active':
                return this.todos.filter(t => !t.completed);
            case 'completed':
                return this.todos.filter(t => t.completed);
            default:
                return this.todos;
        }
    }

    render() {
        const todoList = document.getElementById('todoList');
        const filteredTodos = this.getFilteredTodos();

        if (filteredTodos.length === 0) {
            todoList.innerHTML = this.getEmptyState();
            return;
        }

        todoList.innerHTML = filteredTodos.map(todo => 
            '<li class=\"todo-item ' + (todo.completed ? 'completed' : '') + '\" data-id=\"' + todo.id + '\">' +
                '<div class=\"todo-checkbox ' + (todo.completed ? 'checked' : '') + '\" onclick=\"todoApp.toggleTodo(' + todo.id + ')\"></div>' +
                '<span class=\"todo-text\">' + this.escapeHtml(todo.text) + '</span>' +
                '<button class=\"delete-btn\" onclick=\"todoApp.deleteTodo(' + todo.id + ')\" title=\"Delete\">Ã—</button>' +
            '</li>'
        ).join('');
    }

    getEmptyState() {
        const messages = {
            all: 'No todos yet. Add one above! ðŸš€',
            active: 'No active todos. Great job! ðŸŽ‰',
            completed: 'No completed todos yet. Keep going! ðŸ’ª'
        };
        
        return '<li class=\"empty-state\">' +
            '<div style=\"text-align: center; padding: 40px 20px; color: #6c757d;\">' +
                '<div style=\"font-size: 48px; margin-bottom: 20px;\">ðŸ“</div>' +
                '<div style=\"font-size: 16px;\">' + messages[this.currentFilter] + '</div>' +
            '</div>' +
        '</li>';
    }

    updateStats() {
        const activeTodos = this.todos.filter(t => !t.completed).length;
        const countElement = document.getElementById('todoCount');
        countElement.textContent = activeTodos + ' item' + (activeTodos !== 1 ? 's' : '') + ' left';
    }

    saveTodos() {
        localStorage.setItem('todos', JSON.stringify(this.todos));
    }

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
}

document.addEventListener('DOMContentLoaded', () => {
    window.todoApp = new TodoApp();
});

document.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        document.getElementById('todoInput').focus();
    }
    
    if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key === 'C') {
        e.preventDefault();
        todoApp.clearCompleted();
    }
});
