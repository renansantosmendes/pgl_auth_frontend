# pgl_auth_frontend

![HTML5](https://img.shields.io/badge/HTML5-E34F26?logo=html5&logoColor=white) ![CSS3](https://img.shields.io/badge/CSS3-1572B6?logo=css3&logoColor=white) ![Bootstrap](https://img.shields.io/badge/Bootstrap-5.3.3-7952B3?logo=bootstrap&logoColor=white) ![Alpine.js](https://img.shields.io/badge/Alpine.js-3.14.1-8BC0D0?logo=alpinedotjs&logoColor=white) ![Vercel](https://img.shields.io/badge/Vercel-deploy-000000?logo=vercel&logoColor=white)

Static frontend (no build step) for `pgl_auth`, the authentication of the course
students for the AI model proxy. Three pages:

| Page | Who uses it | What it does |
| --- | --- | --- |
| `index.html` | student | Sign-up: registration number, institutional e-mail and password. Sends the confirmation link. |
| `confirmar.html` | student | Opened from the e-mail link. Confirms the sign-up and creates the account. |
| `professor.html` | professor | Account CRUD: list, view every column, block, set password, delete and invite. |

The backend is [`pgl_auth_server`](https://github.com/renansantosmendes/pgl_auth_server).
This site does not access the database directly.

## Sign-up flow

```mermaid
sequenceDiagram
    autonumber
    participant A as Student
    participant F as index.html
    participant S as pgl_auth_server
    participant N as Neon (Postgres)
    participant M as Institutional e-mail
    A->>F: fills in registration number, e-mail and password
    F->>S: POST /api/register
    S->>N: stores the pending request (token as hash)
    S->>M: link valid for 10 minutes
    S-->>F: 202, instructions to open the link
    A->>M: opens the link
    M->>A: confirmar.html?token=...
    A->>S: POST /api/register/confirm (token)
    S->>N: creates the account in pgl_auth.students
    S-->>A: sign-up confirmed
```

## Configuration

- `assets/js/config.js`: API address (`apiBaseUrl`).
- On `pgl_auth_server`, set:
  - `FRONTEND_BASE_URL`: the address of this site. Confirmation links are built from it.
  - `ALLOWED_FRONTEND_ORIGINS`: the same address, otherwise the browser blocks the requests.

## Run locally

Serve the folder with any static server, for example:

```bash
python -m http.server 5500
```

Then open `http://localhost:5500`. To let the browser call the API, add
`http://localhost:5500` to `ALLOWED_FRONTEND_ORIGINS` on the server.

## Deploy (Vercel)

Static site. Import the repository in Vercel; `vercel.json` only enables URLs without `.html`.
No environment variable is needed in this project.

## Security

- The professor's token is kept only in the page's memory. Reloading the page requires logging in again.
- Password and registration number rules are checked in the browser only to guide the user.
  The server performs the definitive validation.
- Scripts are loaded from CDNs (Bootstrap and Alpine.js) with pinned versions.

## Notes

- Field names sent to the API (`senha`, `senha_confirmacao`, `new_senha`) follow the server contract.
- Error messages returned by the API are still in Portuguese, because they come from the server.
