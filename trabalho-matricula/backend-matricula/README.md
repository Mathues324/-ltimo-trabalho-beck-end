# Sistema de Matrícula Escolar

> API REST desenvolvida para a disciplina de Backend do IFRS - Campus Rio Grande.
> A aplicação permite gerenciar turmas, alunos, responsáveis, disciplinas e matrículas (com notas)
> utilizando NestJS, Prisma ORM e PostgreSQL (Neon). Acompanha um frontend em React (bônus).

## Tecnologias utilizadas
- Node.js, NestJS, Prisma ORM 7.10.0, PostgreSQL (Neon)
- JWT (@nestjs/jwt), Bcrypt, class-validator
- Frontend: React + Vite

## Pré-requisitos
Node.js 20+, npm e conta no Neon.

## Instalação
```bash
cd backend-matricula
npm install
```

## Variáveis de ambiente
Crie um `.env` (modelo em `.env.example`; o `.env` não vai para o Git):
```env
DATABASE_URL="postgresql://usuario:senha@host/database?sslmode=require"
JWT_SECRET="troque_por_uma_chave_secreta"
PORT=3000
```

## Migrações
A migração inicial já está versionada em `prisma/migrations`. Para aplicá-la no banco e gerar o client:
```bash
npx prisma migrate deploy
npx prisma generate
```
(Durante o desenvolvimento, após alterar o `schema.prisma`, use `npx prisma migrate dev --name descricao`.)

## Executando
```bash
npm run start:dev
```
A API fica em `http://localhost:3000`.

## Frontend (bônus)
```bash
cd frontend-matricula
npm install
npm run dev
```
Abre em `http://localhost:5173` e consome a API (login, cadastro, CRUD de todas as entidades e relatório).
Se a API estiver em outra URL, crie um `.env` no frontend com `VITE_API_URL=...`.

## Estrutura do projeto
```
backend-matricula/
├── src/
│   ├── auth/          (module, controller, service, guard, decorator, dto)
│   ├── prisma/        (module, service, filtro de erros do Prisma)
│   ├── turmas/        (module, controller, service, dto)
│   ├── alunos/        (module, controller, service, dto)
│   ├── responsaveis/  (module, controller, service, dto)
│   ├── disciplinas/   (module, controller, service, dto)
│   ├── matriculas/    (module, controller, service, dto)
│   ├── relatorios/    (module, controller, service)
│   ├── app.module.ts
│   └── main.ts
├── prisma/
│   ├── schema.prisma
│   └── migrations/
└── prisma.config.ts
frontend-matricula/    (React + Vite)
```

## Modelagem
- `Turma` 1:N `Aluno`
- `Aluno` 1:1 `Responsavel` (`alunoId` único: cada aluno tem no máximo um responsável)
- `Aluno` N:N `Disciplina`, por meio da tabela de junção `Matricula` (guarda a nota)
- `Usuario` (autenticação)

## Autenticação
Fluxo: registrar → logar → receber o token → enviar `Authorization: Bearer SEU_TOKEN`.
O `AuthGuard` é global (`APP_GUARD`); somente rotas com `@Public()` ficam abertas.
Sem token (ou com token inválido/expirado) a API responde 401.

## Regras de negócio
- `POST /matriculas`: aluno e disciplina precisam existir (400); o aluno não pode se matricular duas vezes na mesma disciplina (409); a disciplina não pode ultrapassar o número de vagas (409); nota entre 0 e 10 (400).
- `POST /responsaveis`: o aluno precisa existir (400) e não pode ter dois responsáveis (409).
- `PATCH /disciplinas/:id`: as vagas não podem ser reduzidas abaixo do número de alunos já matriculados (400).
- `POST /alunos`: a turma informada precisa existir (400).

## Tratamento de erros
Validação com DTOs + `ValidationPipe` global (400), exceptions do Nest (401, 404, 409) e um filtro que converte erros do Prisma:
`P2002` (valor único repetido) → 409, `P2025` (registro inexistente) → 404, `P2003` (existem registros relacionados, ex.: excluir turma com alunos) → 409.

## Rotas da API
| Método | Rota | Descrição | Pública? |
|---|---|---|---|
| POST | /auth/register | Cadastro de usuário | Sim |
| POST | /auth/login | Login (retorna JWT) | Sim |
| GET | /turmas | Lista turmas | Não |
| GET | /turmas/:id | Busca turma | Não |
| POST | /turmas | Cria turma | Não |
| PATCH | /turmas/:id | Atualiza turma | Não |
| DELETE | /turmas/:id | Remove turma | Não |
| GET | /alunos | Lista alunos | Não |
| GET | /alunos/:id | Busca aluno (com turma, responsável e matrículas) | Não |
| POST | /alunos | Cria aluno | Não |
| PATCH | /alunos/:id | Atualiza aluno | Não |
| DELETE | /alunos/:id | Remove aluno | Não |
| GET | /responsaveis | Lista responsáveis | Não |
| GET | /responsaveis/:id | Busca responsável | Não |
| POST | /responsaveis | Cria responsável | Não |
| PATCH | /responsaveis/:id | Atualiza responsável | Não |
| DELETE | /responsaveis/:id | Remove responsável | Não |
| GET | /disciplinas | Lista disciplinas | Não |
| GET | /disciplinas/:id | Busca disciplina | Não |
| POST | /disciplinas | Cria disciplina | Não |
| PATCH | /disciplinas/:id | Atualiza disciplina | Não |
| DELETE | /disciplinas/:id | Remove disciplina | Não |
| GET | /matriculas | Lista matrículas | Não |
| GET | /matriculas/:id | Busca matrícula | Não |
| POST | /matriculas | Cria matrícula | Não |
| PATCH | /matriculas/:id | Atualiza a nota da matrícula | Não |
| DELETE | /matriculas/:id | Remove matrícula | Não |
| GET | /relatorios/matriculas-detalhadas | Matrículas com aluno, turma, responsável e disciplina | Não |
| GET | /relatorios/boletim/:alunoId | Boletim do aluno com média | Não |

## Consulta avançada
`GET /relatorios/matriculas-detalhadas` retorna as matrículas combinando 5 tabelas em uma única consulta (matrículas, alunos, turmas, responsáveis e disciplinas).

## Testando a API
Insomnia, Postman ou Thunder Client (VSCode):
1. `POST /auth/register` com `{ "nome": "Ana", "email": "ana@email.com", "senha": "123456" }`
2. `POST /auth/login` e copie o `access_token`
3. Nas demais rotas, envie `Authorization: Bearer SEU_TOKEN`
4. Sem token deve dar 401; com dados inválidos, 400.

## Integrantes
- Matheus Costa de Araújo

## Licença
Projeto desenvolvido exclusivamente para fins acadêmicos na disciplina de Backend do IFRS.
