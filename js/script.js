(() => {
  "use strict";

  const STORAGE_KEY = "todo_list_tasks";

  const taskForm = document.getElementById("task-form");
  const taskInput = document.getElementById("task-input");
  const formFeedback = document.getElementById("form-feedback");
  const pendingCounter = document.getElementById("pending-counter");
  const filterButtons = document.querySelectorAll(".filter-btn");
  const taskList = document.getElementById("task-list");
  const emptyMessage = document.getElementById("empty-message");

  const confirmDialog = document.getElementById("confirm-dialog");
  const dialogMessage = document.getElementById("dialog-message");
  const cancelDeleteBtn = document.getElementById("cancel-delete-btn");
  const confirmDeleteBtn = document.getElementById("confirm-delete-btn");

  let tasks = loadTasks();
  let currentFilter = "all";
  let editingTaskId = null;
  let pendingDeleteId = null;

  /**
   * Gera um identificador único para cada tarefa.
   * Usa crypto.randomUUID quando disponível e fallback seguro em outros contextos.
   */
  function generateId() {
    if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
      return crypto.randomUUID();
    }
    return `task-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
  }

  /**
   * Remove espaços no início, no fim e múltiplos espaços consecutivos.
   */
  function sanitizeText(text) {
    return text.trim().replace(/\s+/g, " ");
  }

  /**
   * Carrega as tarefas salvas no localStorage com validação básica.
   */
  function loadTasks() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        return [];
      }

      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) {
        return [];
      }

      return parsed.filter(
        (item) =>
          item &&
          typeof item.id === "string" &&
          typeof item.text === "string" &&
          typeof item.completed === "boolean"
      );
    } catch {
      return [];
    }
  }

  /**
   * Persiste a lista de tarefas no localStorage.
   */
  function saveTasks() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
    } catch {
      showFeedback("Não foi possível salvar no armazenamento local.");
    }
  }

  function showFeedback(message) {
    formFeedback.textContent = message;
  }

  function clearFeedback() {
    if (formFeedback.textContent !== "") {
      formFeedback.textContent = "";
    }
  }

  function getFilteredTasks() {
    if (currentFilter === "pending") {
      return tasks.filter((task) => !task.completed);
    }
    if (currentFilter === "completed") {
      return tasks.filter((task) => task.completed);
    }
    return tasks;
  }

  function updateCounter() {
    const pendingCount = tasks.filter((task) => !task.completed).length;
    const label = pendingCount === 1 ? "tarefa pendente" : "tarefas pendentes";
    pendingCounter.textContent = `${pendingCount} ${label}`;
  }

  function updateEmptyState(visibleTasksCount) {
    if (visibleTasksCount > 0) {
      emptyMessage.hidden = true;
      emptyMessage.textContent = "";
      return;
    }

    if (tasks.length === 0) {
      emptyMessage.textContent = "Nenhuma tarefa cadastrada. Adicione uma tarefa acima.";
    } else if (currentFilter === "pending") {
      emptyMessage.textContent = "Nenhuma tarefa pendente no momento.";
    } else if (currentFilter === "completed") {
      emptyMessage.textContent = "Nenhuma tarefa concluída no momento.";
    } else {
      emptyMessage.textContent = "Nenhuma tarefa encontrada.";
    }

    emptyMessage.hidden = false;
  }

  function createTaskElement(task) {
    const listItem = document.createElement("li");
    listItem.className = "task-item";
    if (task.completed) {
      listItem.classList.add("is-completed");
    }

    if (editingTaskId === task.id) {
      const editForm = document.createElement("form");
      editForm.className = "task-edit-form";

      const editInput = document.createElement("input");
      editInput.type = "text";
      editInput.className = "task-edit-input";
      editInput.value = task.text;
      editInput.maxLength = 200;
      editInput.setAttribute("aria-label", "Editar texto da tarefa");

      const editActions = document.createElement("div");
      editActions.className = "task-edit-actions";

      const saveBtn = document.createElement("button");
      saveBtn.type = "submit";
      saveBtn.className = "task-action-btn task-action-btn--save";
      saveBtn.textContent = "Salvar";

      const cancelBtn = document.createElement("button");
      cancelBtn.type = "button";
      cancelBtn.className = "task-action-btn";
      cancelBtn.textContent = "Cancelar";
      cancelBtn.addEventListener("click", () => {
        editingTaskId = null;
        render();
      });

      editInput.addEventListener("keydown", (event) => {
        if (event.key === "Escape") {
          editingTaskId = null;
          render();
        }
      });

      editForm.addEventListener("submit", (event) => {
        event.preventDefault();
        const updatedText = sanitizeText(editInput.value);
        if (!updatedText) {
          editInput.value = "";
          editInput.placeholder = "A tarefa não pode ficar vazia";
          editInput.focus();
          return;
        }
        updateTaskText(task.id, updatedText);
      });

      editActions.append(saveBtn, cancelBtn);
      editForm.append(editInput, editActions);
      listItem.appendChild(editForm);

      requestAnimationFrame(() => {
        editInput.focus();
        const length = editInput.value.length;
        editInput.setSelectionRange(length, length);
      });

      return listItem;
    }

    const mainContainer = document.createElement("div");
    mainContainer.className = "task-main";

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.className = "task-checkbox";
    checkbox.checked = task.completed;
    checkbox.setAttribute(
      "aria-label",
      task.completed
        ? `Marcar "${task.text}" como pendente`
        : `Marcar "${task.text}" como concluída`
    );
    checkbox.addEventListener("change", () => {
      toggleTask(task.id);
    });

    const textSpan = document.createElement("span");
    textSpan.className = "task-text";
    textSpan.textContent = task.text;

    mainContainer.append(checkbox, textSpan);

    const actions = document.createElement("div");
    actions.className = "task-actions";

    const editBtn = document.createElement("button");
    editBtn.type = "button";
    editBtn.className = "task-action-btn task-action-btn--edit";
    editBtn.textContent = "Editar";
    editBtn.addEventListener("click", () => {
      editingTaskId = task.id;
      render();
    });

    const deleteBtn = document.createElement("button");
    deleteBtn.type = "button";
    deleteBtn.className = "task-action-btn task-action-btn--delete";
    deleteBtn.textContent = "Excluir";
    deleteBtn.addEventListener("click", () => {
      requestDeleteTask(task);
    });

    actions.append(editBtn, deleteBtn);
    listItem.append(mainContainer, actions);

    return listItem;
  }

  function render() {
    const filteredTasks = getFilteredTasks();
    taskList.innerHTML = "";

    const fragment = document.createDocumentFragment();
    filteredTasks.forEach((task) => {
      fragment.appendChild(createTaskElement(task));
    });
    taskList.appendChild(fragment);

    updateCounter();
    updateEmptyState(filteredTasks.length);
  }

  function addTask(rawText) {
    const text = sanitizeText(rawText);
    if (!text) {
      showFeedback("Digite uma tarefa válida antes de adicionar.");
      taskInput.focus();
      return;
    }

    clearFeedback();
    const newTask = {
      id: generateId(),
      text,
      completed: false
    };

    tasks.unshift(newTask);
    saveTasks();
    taskInput.value = "";
    taskInput.focus();
    render();
  }

  function toggleTask(taskId) {
    tasks = tasks.map((task) =>
      task.id === taskId ? { ...task, completed: !task.completed } : task
    );
    saveTasks();
    render();
  }

  function updateTaskText(taskId, newText) {
    tasks = tasks.map((task) =>
      task.id === taskId ? { ...task, text: newText } : task
    );
    editingTaskId = null;
    saveTasks();
    render();
  }

  function deleteTask(taskId) {
    tasks = tasks.filter((task) => task.id !== taskId);
    if (editingTaskId === taskId) {
      editingTaskId = null;
    }
    saveTasks();
    render();
  }

  function requestDeleteTask(task) {
    if (typeof confirmDialog.showModal === "function") {
      pendingDeleteId = task.id;
      dialogMessage.textContent = `Tem certeza de que deseja excluir "${task.text}"?`;
      confirmDialog.showModal();
      cancelDeleteBtn.focus();
      return;
    }

    if (window.confirm(`Tem certeza de que deseja excluir "${task.text}"?`)) {
      deleteTask(task.id);
    }
  }

  function setFilter(filter) {
    currentFilter = filter;
    editingTaskId = null;

    filterButtons.forEach((button) => {
      const isSelected = button.dataset.filter === filter;
      button.classList.toggle("is-active", isSelected);
      button.setAttribute("aria-pressed", String(isSelected));
    });

    render();
  }

  taskForm.addEventListener("submit", (event) => {
    event.preventDefault();
    addTask(taskInput.value);
  });

  taskInput.addEventListener("input", () => {
    clearFeedback();
  });

  filterButtons.forEach((button) => {
    button.addEventListener("click", () => {
      setFilter(button.dataset.filter);
    });
  });

  cancelDeleteBtn.addEventListener("click", () => {
    pendingDeleteId = null;
    confirmDialog.close();
  });

  confirmDeleteBtn.addEventListener("click", () => {
    if (pendingDeleteId) {
      deleteTask(pendingDeleteId);
      pendingDeleteId = null;
    }
    confirmDialog.close();
  });

  confirmDialog.addEventListener("close", () => {
    pendingDeleteId = null;
  });

  render();
})();
