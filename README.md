# To-Do List

Aplicação web simples, responsiva e minimalista para gerenciamento de tarefas diárias, desenvolvida com foco em abordagem Mobile First e tema escuro.

## Funcionalidades

- Adicionar novas tarefas (com validação para evitar tarefas vazias e remoção de espaços desnecessários).
- Marcar e desmarcar tarefas como concluídas.
- Editar o texto de tarefas existentes.
- Excluir tarefas mediante confirmação prévia.
- Filtrar tarefas entre **Todas**, **Pendentes** e **Concluídas**.
- Exibir contador automático de tarefas pendentes.
- Exibir mensagem informativa quando não houver tarefas.
- Salvar e recuperar tarefas automaticamente usando `localStorage`.

## Tecnologias utilizadas

- **HTML5**: estrutura semântica e acessível.
- **CSS3**: estilização com tema escuro em grafite, destaques em azul, layout responsivo Mobile First e zero dependências externas.
- **JavaScript (Vanilla JS)**: manipulação do DOM, controle de estado, geração de identificadores únicos e persistência local.

## Estrutura do projeto

```text
todo-list/
├── index.html
├── css/
│   └── style.css
├── js/
│   └── script.js
└── README.md
```

## Como executar localmente

1. Baixe ou clone este repositório.
2. Acesse a pasta `todo-list/`.
3. Abra o arquivo `index.html` diretamente no navegador de sua preferência (ou utilize uma extensão como o Live Server no VS Code).

Não é necessário instalar pacotes, dependências ou rodar servidor backend.

## Armazenamento com `localStorage`

Todas as tarefas são serializadas em formato JSON e armazenadas localmente no navegador por meio da API `localStorage` sob a chave `todo_list_tasks`.

- Cada alteração (adicionar, editar, concluir ou excluir uma tarefa) atualiza automaticamente os dados salvos.
- Ao atualizar a página ou fechar e reabrir o navegador, a aplicação lê os registros salvos e restaura a lista de tarefas exatamente como estava.
- Os dados ficam armazenados apenas no navegador utilizado, sem envio para servidores externos.
