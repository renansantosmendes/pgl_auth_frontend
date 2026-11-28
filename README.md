# pgl_auth_frontend

![HTML5](https://img.shields.io/badge/HTML5-E34F26?logo=html5&logoColor=white) ![CSS3](https://img.shields.io/badge/CSS3-1572B6?logo=css3&logoColor=white) ![Bootstrap](https://img.shields.io/badge/Bootstrap-5.3.3-7952B3?logo=bootstrap&logoColor=white) ![Alpine.js](https://img.shields.io/badge/Alpine.js-3.14.1-8BC0D0?logo=alpinedotjs&logoColor=white) ![Vercel](https://img.shields.io/badge/Vercel-deploy-000000?logo=vercel&logoColor=white)

Frontend estático (sem build) do `pgl_auth`, a autenticação dos alunos do proxy de
modelos de IA da disciplina. Três páginas:

| Página | Quem usa | O que faz |
| --- | --- | --- |
| `index.html` | aluno | Cadastro: matrícula, e-mail institucional e senha. Envia o link de confirmação. |
| `confirmar.html` | aluno | Abre pelo link do e-mail, confirma o cadastro e cria a conta. |
| `professor.html` | professor | CRUD das contas: listar, ver todas as colunas, bloquear, redefinir senha, excluir e convidar. |

O backend é o [`pgl_auth_server`](https://github.com/renansantosmendes/pgl_auth_server).
Este site não acessa o banco diretamente.

## Fluxo do cadastro

```mermaid
sequenceDiagram
    autonumber
    participant A as Aluno
    participant F as index.html
    participant S as pgl_auth_server
    participant N as Neon (Postgres)
    participant M as E-mail institucional
    A->>F: preenche matrícula, e-mail e senha
    F->>S: POST /api/register
    S->>N: grava o pedido pendente (token em hash)
    S->>M: link com validade de 10 minutos
    S-->>F: 202, instrução para abrir o link
    A->>M: abre o link
    M->>A: confirmar.html?token=...
    A->>S: POST /api/register/confirm (token)
    S->>N: cria a conta em pgl_auth.students
    S-->>A: cadastro confirmado
```

## Configuração

- `assets/js/config.js`: endereço da API (`apiBaseUrl`).
- No `pgl_auth_server`, configure:
  - `FRONTEND_BASE_URL`: o endereço deste site. Os links de confirmação são montados com ele.
  - `ALLOWED_FRONTEND_ORIGINS`: o mesmo endereço, senão o navegador bloqueia as chamadas.

## Executar localmente

Sirva a pasta com qualquer servidor estático, por exemplo:

```bash
python -m http.server 5500
```

Depois abra `http://localhost:5500`. Para aceitar as chamadas do navegador, inclua
`http://localhost:5500` em `ALLOWED_FRONTEND_ORIGINS` no servidor.

## Deploy (Vercel)

Site estático. Importe o repositório na Vercel; `vercel.json` só habilita URLs sem `.html`.
Nenhuma variável de ambiente é necessária neste projeto.

## Segurança

- O token do professor fica só na memória da página. Ao recarregar, é preciso entrar de novo.
- As regras de senha e de matrícula são checadas no navegador só para orientar. O servidor
  faz a validação definitiva.
- Os scripts são carregados de CDNs (Bootstrap e Alpine.js) com versão fixa.
