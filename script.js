const tasks = [];
let currentFilter = 'all';

function render() {
    const list = document.getElementById('todo-list');
    if (!list) return;
    list.innerHTML = '';

    // Filtra tarefas conforme o filtro atual
    let visibleTasks = tasks;
    if (currentFilter === 'active') {
        visibleTasks = tasks.filter(task => !task.concluida);
    } else if (currentFilter === 'done') {
        visibleTasks = tasks.filter(task => task.concluida);
    }

    // Percorre o array de tarefas filtradas e cria elementos visuais
    for (const task of visibleTasks) {
        const li = document.createElement('li');

        const checkbox = document.createElement('input');
        checkbox.type = 'checkbox';
        checkbox.checked = !!task.concluida;
        checkbox.title = task.concluida ? 'Desmarcar tarefa' : 'Marcar como concluída';
        checkbox.setAttribute('aria-label', task.concluida ? 'Desmarcar tarefa' : 'Marcar tarefa como concluída');

        // Vincula o item visual ao id da tarefa e sincroniza ao mudar
        li.dataset.id = task.id;
        checkbox.addEventListener('change', () => {
            const id = li.dataset.id;
            const t = tasks.find(item => item.id === id);
            if (!t) return;
            t.concluida = checkbox.checked;
            saveTasks();
            render();
        });

        const span = document.createElement('span');
        span.textContent = task.texto;

        const btnRemove = document.createElement('button');
        btnRemove.type = 'button';
        btnRemove.textContent = 'Apagar';
        btnRemove.title = 'Remover esta tarefa';
        btnRemove.setAttribute('aria-label', 'Remover tarefa: ' + task.texto);

        const btnEdit = document.createElement('button');
        btnEdit.type = 'button';
        btnEdit.textContent = 'Editar';
        btnEdit.title = 'Editar esta tarefa';
        btnEdit.setAttribute('aria-label', 'Editar tarefa: ' + task.texto);

        const editInput = document.createElement('input');
        editInput.type = 'text';
        editInput.value = task.texto;
        editInput.style.display = 'none';
        editInput.addEventListener('input', () => {
            // Só remove o erro se o campo NÃO estiver vazio
            if (editInput.value.trim() !== '' && (editInput.style.borderColor === 'rgb(220, 53, 69)' || editInput.style.borderColor === '#dc3545')) {
                editInput.style.removeProperty('border-color');
                editInput.placeholder = '';
            }
        });
        // Criar botão Salvar
        const btnSave = document.createElement('button');
        btnSave.type = 'button';
        btnSave.textContent = 'Salvar';
        btnSave.style.display = 'none';
        btnSave.title = 'Salvar alterações (Enter)';
        btnSave.setAttribute('aria-label', 'Salvar alterações na tarefa');

        // Criar botão Cancelar
        const btnCancel = document.createElement('button');
        btnCancel.type = 'button';
        btnCancel.textContent = 'Cancelar';
        btnCancel.style.display = 'none';
        btnCancel.title = 'Cancelar edição (Esc)';
        btnCancel.setAttribute('aria-label', 'Cancelar edição da tarefa');

        // Aplica classe visual quando concluída
        if (task.concluida) {
            li.classList.add('completed');
        } else {
            li.classList.remove('completed');
        }

        li.appendChild(checkbox);
        li.appendChild(span);
        li.appendChild(btnRemove);
        li.appendChild(btnEdit);
        li.appendChild(editInput);
        li.appendChild(btnSave);
        li.appendChild(btnCancel);
        list.appendChild(li);

        btnRemove.addEventListener('click', () => {
            const id = li.dataset.id;
            const index = tasks.findIndex(task => task.id === id);
            if (index === -1) return;
            tasks.splice(index, 1);
            saveTasks();
            render();
        });

        // Listener do botão Editar - alterna para modo edição
        btnEdit.addEventListener('click', () => {
            // Esconder elementos de visualização
            span.style.display = 'none';
            btnEdit.style.display = 'none';

            // Mostrar elementos de edição
            editInput.style.display = 'inline-block';
            btnSave.style.display = 'inline-block';
            btnCancel.style.display = 'inline-block';

            // Focar no input e selecionar o texto
            editInput.focus();
            editInput.select();
        });

        // Listener do botão Salvar
        btnSave.addEventListener('click', () => {
            const newText = editInput.value.trim();

            if (!newText) {
                editInput.style.setProperty('border', '2px solid #dc3545', 'important');
                editInput.placeholder = 'Digite uma tarefa!';
                editInput.value = '';
                editInput.focus();
                return;
            }

            // Encontrar a tarefa no array
            const id = li.dataset.id;
            const t = tasks.find(item => item.id === id);
            if (!t) return;

            // Atualizar o texto
            t.texto = newText;
            saveTasks();

            // Voltar ao modo visualização
            span.style.display = 'inline';
            btnEdit.style.display = 'inline-block';
            editInput.style.display = 'none';
            btnSave.style.display = 'none';
            btnCancel.style.display = 'none';

            // Atualizar o texto do span
            span.textContent = newText;

            render();
        });

        // Listener do botão Cancelar
        btnCancel.addEventListener('click', () => {
            // Restaurar valor original (descartar mudanças)
            editInput.value = task.texto;

            // Voltar ao modo visualização
            span.style.display = 'inline';
            btnEdit.style.display = 'inline-block';
            editInput.style.display = 'none';
            btnSave.style.display = 'none';
            btnCancel.style.display = 'none';
        });

        // Suporte a Enter (salvar) e Esc (cancelar) no input de edição
        editInput.addEventListener('keydown', (event) => {
            if (event.key === 'Enter') {
                event.preventDefault();
                btnSave.click();
            } else if (event.key === 'Escape') {
                btnCancel.click();
            }
        });
    }

    // Atualiza o contador (total e concluídas)
    const total = tasks.length;
    const done = tasks.filter(t => t.concluida).length;
    const small = document.querySelector('.small');
    if (small && small.firstChild) {
        small.firstChild.nodeValue = `${done}/${total} concluídas `;
    }
}

function saveTasks() {
    const tasksJson = JSON.stringify(tasks);
    localStorage.setItem('todoTasks', tasksJson);
}

function loadTasks() {
    try {
        const saved = localStorage.getItem('todoTasks');
        if (saved) {
            const parsed = JSON.parse(saved);
            if (Array.isArray(parsed)) {
                tasks.length = 0;
                tasks.push(...parsed);
            }
        }
    } catch (error) {
        console.error('Erro ao carregar tarefas do localStorage:', error);
        localStorage.removeItem('todoTasks');
    }
}
loadTasks();
render();

const filterButtons = document.querySelectorAll('[data-filter]');
filterButtons.forEach((button) => {
    button.addEventListener('click', () => {
        const filter = button.dataset.filter || 'all';
        currentFilter = filter;
        // Remove destaque de todos os botões
        filterButtons.forEach(btn => {
            btn.classList.remove('active');
        });
        button.classList.add('active');
        render();
        button.blur();
    });
});

// Destacar o botão de filtro inicial (all) quando a página carrega
const initialFilterButton = Array.from(filterButtons).find(btn => btn.dataset.filter === 'all');
if (initialFilterButton) {
    initialFilterButton.classList.add('active');
}

// Configurar placeholder do input de nova tarefa se não existir
const newTodoInput = document.getElementById('new-todo');
if (newTodoInput && !newTodoInput.placeholder) {
    newTodoInput.placeholder = 'Adicionar nova tarefa...';
}

// Intercepta envio do formulário (impede comportamento padrão)
const form = document.getElementById('todo-form');
if (form) {
    form.addEventListener('submit', (event) => {
        event.preventDefault();
        // pegar valor do input, tratar espaços e validar
        const input = document.getElementById('new-todo');
        const rawValue = input ? input.value : '';
        const text = rawValue.trim();
        if (!text) {
            // Mostrar feedback visual ao usuário
            if (input) {
                const originalPlaceholder = input.placeholder || 'Adicionar nova tarefa...';
                input.placeholder = 'Por favor, digite uma tarefa!';
                input.style.borderColor = '#dc3545';
                input.focus();

                // Restaurar placeholder original após 2 segundos
                setTimeout(() => {
                    input.placeholder = originalPlaceholder;
                    input.style.borderColor = '';
                }, 2000);
            }
            return;
        }

        // criar id, montar tarefa, inserir no topo
        const id = Date.now().toString(16) + Math.random().toString(16).slice(2);
        const task = { id: id, texto: text, concluida: false };
        tasks.unshift(task);

        // limpar e focar input
        if (input) {
            input.value = '';
            input.focus();
        }

        saveTasks();
        render();
    });
}

// Atalho de teclado: tecla 'N' para focar no input de nova tarefa
document.addEventListener('keydown', (event) => {
    // Verificar se não está digitando em um input/textarea
    const isTyping = event.target.tagName === 'INPUT' || event.target.tagName === 'TEXTAREA';

    // Se estiver digitando, ignorar o atalho
    if (isTyping) {
        return;
    }

    // Verificar se a tecla pressionada é 'N' (case insensitive)
    if (event.key.toLowerCase() === 'n') {
        event.preventDefault();
        const input = document.getElementById('new-todo');
        if (input) {
            input.focus();
        }
    }
});

const btnClearDone = document.getElementById('clear-done');
if (btnClearDone) {
    btnClearDone.addEventListener('click', () => {
        // código para remover tarefas completas aqui
        const beforeLength = tasks.length;
        const filtered = tasks.filter(task => !task.concluida);
        tasks.length = 0;
        tasks.push(...filtered);
        const removedCount = beforeLength - tasks.length;
        saveTasks();
        render();
        btnClearDone.blur();
    });
}
