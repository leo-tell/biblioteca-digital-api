# Biblioteca Digital API

API REST para gerenciamento de uma biblioteca digital, permitindo cadastro de usuários, autores, livros, empréstimos e reservas, com autenticação JWT, validação de dados, documentação Swagger, testes automatizados e deploy em nuvem.

---

## Visão Geral

Funcionalidades principais:

- Autenticação com JWT e senhas com bcrypt
- CRUD completo de Autores e Livros
- Fluxos de empréstimo e reserva de livros
- Relacionamentos entre entidades no PostgreSQL via Sequelize
- Middlewares para autenticação, autorização, logs, validação e erros
- Documentação com Swagger (OpenAPI 3)
- Testes unitários e de integração com Jest e Supertest
- Deploy em produção (Render + NeonDB)

---

## Tecnologias Utilizadas

- Node.js + Express  
- PostgreSQL (NeonDB) + Sequelize  
- JSON Web Token (JWT) + bcrypt  
- express-validator  
- swagger-jsdoc + swagger-ui-express  
- Jest + Supertest  

---

## Arquitetura do Projeto

    biblioteca-digital-api/
      src/
        app.js                # Configuração do Express (middlewares e rotas)
        server.js             # Inicialização do servidor e sync do banco
        config/
          database.js         # Conexão Sequelize com PostgreSQL
          swagger.js          # Configuração Swagger/OpenAPI
        models/               # Modelos Sequelize (Usuario, Autor, Livro, Emprestimo, Reserva)
        controllers/          # Lógica de negócio por recurso
        routes/               # Arquivos de rotas Express
        middlewares/          # Autenticação, autorização, logs, validação, erros
      tests/
        auth.test.js          # Testes de integração de autenticação
        livros.test.js        # Testes de integração de livros
        authMiddleware.test.js# Teste unitário do middleware de autenticação
        utils/
          setupTestDB.js      # Setup/teardown do Sequelize para testes
      .env                    # Variáveis de ambiente (não versionado)
      .env.example            # Exemplo de variáveis de ambiente
      jest.config.js          # Configuração do Jest
      package.json
      package-lock.json
      README.md

---

## Entidades e Relacionamentos

### Usuário

- `id` (PK)  
- `nome`  
- `email`  
- `senhaHash`  
- `role` (`ADMIN` | `USER`)

### Autor

- `id` (PK)  
- `nome`  
- `bio`  
- `dataNascimento`

### Livro

- `id` (PK)  
- `titulo`  
- `descricao`  
- `anoPublicacao`  
- `isbn`  
- `status` (`DISPONIVEL` | `EMPRESTADO` | `RESERVADO`)  
- `autorId` (FK → Autor)

### Empréstimo

- `id` (PK)  
- `usuarioId` (FK → Usuário)  
- `livroId` (FK → Livro)  
- `dataEmprestimo`  
- `dataPrevistaDevolucao`  
- `dataDevolucaoReal`  
- `status` (`ATIVO` | `DEVOLVIDO` | `ATRASADO`)

### Reserva

- `id` (PK)  
- `usuarioId` (FK → Usuário)  
- `livroId` (FK → Livro)  
- `dataReserva`  
- `status` (`ATIVA` | `CANCELADA` | `ATENDIDA`)

### Relacionamentos

- Autor 1:N Livro  
- Livro 1:N Empréstimo  
- Usuário 1:N Empréstimo  
- Livro 1:N Reserva  
- Usuário 1:N Reserva  

---

## Variáveis de Ambiente

Arquivo `.env` (não versionado).  
Um exemplo de configuração está em `.env.example`.

    PORT=3000
    DATABASE_URL=postgres://usuario:senha@host:5432/banco
    JWT_SECRET=sua_chave_super_secreta
    JWT_EXPIRES_IN=1d

---

## Como Rodar o Projeto Localmente

1. Clonar repositório

    git clone https://github.com/leo-tell/biblioteca-digital-api
    cd biblioteca-digital-api

2. Instalar dependências

    npm install

3. Configurar `.env` a partir de `.env.example`

4. Rodar em modo desenvolvimento

    npm run dev

A API ficará disponível em:

- `http://localhost:3000`  
- Healthcheck: `http://localhost:3000/health`  
- Swagger: `http://localhost:3000/docs`  

---

## Testes Automatizados

Testes unitários e de integração:

- `tests/authMiddleware.test.js` – middleware `autenticarToken`
- `tests/auth.test.js` – fluxo de registro e login
- `tests/livros.test.js` – operações com livros + verificação de perfil ADMIN

Executar testes:

    npm test

---

## Documentação Swagger

A documentação segue OpenAPI 3 e é gerada com `swagger-jsdoc` a partir das anotações nas rotas.

- Ambiente local: `http://localhost:3000/docs`  
- Produção (Render): `https://biblioteca-digital-api.onrender.com/docs`  

Na interface é possível:

- Ver todas as rotas agrupadas por tags:
  - Autenticação
  - Autores
  - Livros
  - Empréstimos
  - Reservas
- Visualizar schemas das entidades
- Testar endpoints com o botão **“Try it out”**

---

## Fluxos de Negócio

### Autenticação

Registro – `POST /auth/register`:

    {
      "nome": "Usuário Exemplo",
      "email": "usuario@exemplo.com",
      "senha": "senha123"
    }

Login – `POST /auth/login`:

    {
      "email": "usuario@exemplo.com",
      "senha": "senha123"
    }

Resposta inclui token JWT. Envio padrão:

    Authorization: Bearer <token>

---

### Autores

- `GET /autores` – lista autores (auth necessária)  
- `GET /autores/{id}` – busca por ID  
- `POST /autores` – cria autor (**ADMIN**)  
- `PUT /autores/{id}` – atualiza autor (**ADMIN**)  
- `DELETE /autores/{id}` – remove autor (**ADMIN**)  

---

### Livros

- `GET /livros` – lista livros  
- `GET /livros/{id}` – busca por ID  
- `POST /livros` – cria livro (**ADMIN**)  
- `PUT /livros/{id}` – atualiza livro (**ADMIN**)  
- `DELETE /livros/{id}` – remove livro (**ADMIN**)  

O campo `status` do livro é controlado automaticamente pelos fluxos de empréstimo e reserva.

---

### Empréstimos

Criar empréstimo – `POST /emprestimos`:

    {
      "livroId": 1,
      "dataPrevistaDevolucao": "2025-12-31T23:59:59.000Z"
    }

Regras:

- Livro deve existir.  
- Livro não pode estar `EMPRESTADO`.  
- Se estiver `RESERVADO`, apenas o usuário com reserva ATENDIDA pode emprestar.  
- Não é permitido empréstimo ATIVO duplicado do mesmo livro para o mesmo usuário.  
- Ao emprestar, `livro.status` passa para `EMPRESTADO`.

Devolver empréstimo – `PATCH /emprestimos/{id}/devolver`:

- Atualiza `dataDevolucaoReal` e `status` (`DEVOLVIDO` ou `ATRASADO`).  
- Se existir reserva ATIVA para o livro:
  - a próxima da fila vira `ATENDIDA`;
  - `livro.status` passa para `RESERVADO`.
- Se não houver reserva:
  - `livro.status` volta para `DISPONIVEL`.

---

### Reservas

Criar reserva – `POST /reservas`:

    {
      "livroId": 1
    }

Regras:

- Livro deve existir.  
- Não é permitido reservar livro `DISPONIVEL` (usuário deve emprestar).  
- Usuário não pode ter empréstimo ATIVO do mesmo livro.  
- Usuário não pode ter outra reserva ATIVA do mesmo livro.

Cancelar reserva – `PATCH /reservas/{id}/cancelar`:

- Usuário pode cancelar a própria reserva.  
- Admin pode cancelar qualquer reserva.  
- Se a reserva cancelada estava `ATENDIDA`:
  - próxima reserva ATIVA vira `ATENDIDA`, ou
  - se não houver, `livro.status` volta para `DISPONIVEL` (se estiver `RESERVADO`).

---

## Deploy em Produção

A API está implantada usando:

- **Render** – hospedagem do backend Node.js  
- **NeonDB** – banco PostgreSQL gerenciado  

URLs principais:

- API base: `https://biblioteca-digital-api.onrender.com`  
- Healthcheck: `https://biblioteca-digital-api.onrender.com/health`  
- Swagger: `https://biblioteca-digital-api.onrender.com/docs`  

---

## Critérios Atendidos no Trabalho

- Autenticação e segurança → JWT + bcrypt, rotas protegidas.  
- CRUD das entidades → Autores e Livros com CRUD completo; Empréstimos e Reservas com operações específicas.  
- Relacionamentos entre entidades → mapeados em Sequelize com chaves estrangeiras.  
- Middlewares → autenticação, autorização, logs, validação, 404 e erro global (além de cors e express.json).  
- Validação e tratamento de erros → express-validator + try/catch + middleware de erro.  
- Testes automatizados → Jest + Supertest (unitário e integração).  
- Swagger / documentação → todos os endpoints documentados e acessíveis em `/docs`.  
- Deploy e README → API rodando na nuvem e documentação detalhada do projeto.
