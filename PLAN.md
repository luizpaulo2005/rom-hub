# rom.hub — Plano v3

Plataforma para cadastrar devices, ROMs, projetos e releases com changelog,
com painel para admins e mantenedores e área pública.

## 1. Stack

- Next.js (App Router) + TypeScript + pnpm
- Drizzle + Postgres (driver `pg` padrão, sem nada específico de provedor)
- Better Auth com plugin `admin` (`createAccessControl`, cargos e permissões)
- shadcn/ui, base neutral, tokens padrão. Tema final virá do tweakcn
  (substitui só as variáveis CSS do `globals.css`)
- Geist + Geist Mono, `next-themes` (class, system)
- Changesets para versionar o hub
- Interface em inglês, sem i18n
- Convenções: arquivos kebab-case, arrow functions, export único no fim do
  arquivo (`type` explícito nos tipos), colunas Drizzle sem nome explícito

## 2. Infra

| Peça | Onde |
|---|---|
| App | servidor próprio, usuário dedicado sem sudo e sem grupo docker, pm2, `127.0.0.1:4900` |
| Banco | container Postgres subido pelo admin do servidor, `127.0.0.1:4902`, `restart: unless-stopped`. `compose.yml` no repo |
| Túnel | `cloudflared` → `127.0.0.1:4900`. Metrics em `127.0.0.1:4903` (`/ready`) |
| Domínio | provável `rom.hub.luizp.com.br` (a definir) |
| Acesso LAN/VPN | bloco no Caddy, porta 4900 |
| Código | GitHub `luizpaulo2005/rom-hub`, espelho no Gitea |
| Deploy | runner do Gitea como o usuário do app: `db:migrate` → `build` → `pm2 reload` |
| Futuro | Vercel + Postgres gerenciado (`pg_dump`/`restore` + troca de env) |

- Testar se o sync do espelho dispara o workflow. Plano B: `workflow_dispatch`
  ou `schedule` no mesmo arquivo.
- Usuário do banco do app: acesso só ao banco `romhub`, sem superuser.
- Runner e pm2 com PATH explícito (Node do nvm.fish + pnpm em
  `~/.local/share/pnpm/bin`).

## 3. Contas e cargos

- Cadastro controlado por `ALLOW_REGISTRATION` (e-mail/senha e GitHub).
- Conta nasce como `user`. Admin promove a `maintainer` ou `admin`.
- GitHub com o mesmo e-mail de uma conta existente não é vinculado sozinho
  (evita pre-account takeover): o usuário entra com a senha e conecta o GitHub
  no perfil.

| Cargo | Pode |
|---|---|
| admin | aprovar catálogo e pedidos; gerenciar cargos; editar catálogo aprovado; status de ROM; avisos |
| maintainer | sugerir itens do catálogo, CRUD dos próprios projects e releases |
| user | ver o público, pedir suporte a device |

## 4. Modelo de dados

### Catálogo (aprovação do admin)

| Tabela | Campos |
|---|---|
| brands | name, slug |
| devices | brand, marketName, codename (único), soc, releaseYear, launchAndroid, lastOfficialAndroid, specs (jsonb) |
| device_variants | device, model, region, notes |
| roms | name, slug, website, sourceRepo, status (active/paused/discontinued) |

- Todas: `approvalStatus` (pending/approved/rejected), `submittedBy`,
  `reviewedBy`, `reviewedAt`, `rejectionReason`.
- `specs`: lista ordenada `[{ group, label, value }]`. O formulário abre com o
  modelo padrão (constante no código), linhas podem ser apagadas e adicionadas.
  Na interface vira tabela agrupada por seção.
- Modelo padrão:
  - Platform: Chipset, CPU, GPU
  - Memory: RAM, Storage, Card slot
  - Display: Size, Resolution, Type, Refresh rate
  - Camera: Rear, Front
  - Connectivity: Network, Wi-Fi, Bluetooth, NFC, USB
  - Battery: Capacity, Charging
- Device não tem status salvo. "Supported" = tem project `public` com status
  `active` ou `beta`.

### Do mantenedor (sem aprovação)

| Tabela | Campos |
|---|---|
| projects | owner, device, rom, name, slug, repos, visibility (public/private), status (active/beta/paused/discontinued) |
| releases | project, versionTag, androidVersion, securityPatch, buildDate, channel (stable/beta), changelog (markdown), status (draft/published) |
| release_variants | release ↔ device_variants suportadas |
| release_files | release, url, sha256, size, mirror |
| release_checks | release, item, status (works/partial/broken/untested), notes |
| bugs | project, title, description, severity (low/medium/high), foundIn, fixedIn |

### Outros

| Tabela | Campos |
|---|---|
| device_requests | user, codename, model, message, status (pending/accepted/rejected) |
| notices | title, body (markdown), severity (info/maintenance/warning/critical), startsAt, endsAt, pinned, createdBy |

## 5. Regras de negócio

1. Project só aponta para device e rom aprovados (servidor valida).
2. Público = project `public` e release `published`, numa função de query única.
3. `versionTag` única dentro do project.
4. Release nova copia os checks da anterior, todos `untested`.
5. Bugs abertos e corrigidos na release calculados por `foundIn`/`fixedIn`.
6. Catálogo aprovado e status de ROM: só admin edita.
7. Project `discontinued`: aviso no topo, releases continuam visíveis.
8. Notices `warning`/`critical` ativos viram banner em todas as páginas.
9. Três eixos de status independentes: aprovação, visibilidade/publicação,
   ciclo de vida.

## 6. Status (`/status`)

| Componente | Mostra |
|---|---|
| Web | operational |
| Database | operational/down + latência (`select 1`) |
| Cloudflare Tunnel | operational/down (`/ready` do metrics do cloudflared) |
| Versão | versão do app (changesets) |

- Cache de ~30 s nas checagens.
- Sem dados do servidor (uptime, load, disco, host, porta).
- Checagens devolvem só ok/down. Erro real vai para o log do pm2.
- Primeiro aviso (info, fixado): rom.hub roda em servidor próprio via
  Cloudflare Tunnel, quedas de energia ou internet podem tirar o site do ar.
  Downloads ficam no SourceForge e continuam funcionando.
- Limite: se o servidor cair, o `/status` cai junto. Futuro: monitor externo.

## 7. Design (base: caixa.dev)

- Container `max-w-5xl px-4`, `main` com `py-10`
- Header `border-b`: logo `rom` + `.hub` em `text-muted-foreground` ·
  Brands · Devices · ROMs · Projects · tema ·
  menu do usuário (ou Sign in)
- Cards: `rounded-xl ring-1 ring-foreground/10 p-4`, ícone lucide `size-4`
  muted, título `font-medium`, descrição muted, grid `sm:2 / lg:3`
- Títulos: h1 `text-3xl font-semibold tracking-tight`; seção h2 `text-lg
  font-semibold` + subtítulo `text-sm` muted
- Rodapé `border-t`, uma linha muted + versão
- Codename e versionTag em `font-mono`

## 8. Páginas

### Públicas

- `/`: landing do rom.hub. Hero com "Browse devices" e "Become a maintainer",
  números reais (devices suportados, projects ativos, releases publicadas),
  Latest releases, Request support
- `/brands`, `/brands/[slug]`
- `/devices`, `/devices/[codename]`: specs, variantes, projects públicos
- `/roms`, `/roms/[slug]`: status da ROM e projects públicos
- `/projects`, `/projects/[slug]`: status e releases publicadas
- `/projects/[slug]/[tag]`: changelog, checks, bugs, arquivos
- `/status`
- `/changelog`: `CHANGELOG.md` do hub (opcional)
- `/sign-in`, `/sign-up` (sem `ALLOW_REGISTRATION`, `/sign-up` redireciona
  para `/sign-in`)
- `/choose-username`: login do GitHub inválido ou ocupado (exige sessão)
- `/registration-disabled`: GitHub sem conta com o cadastro desligado

### Menu do usuário

- Profile (dialog: nome editável, username, e-mail, cargo, data de cadastro,
  contas conectadas)
- My requests
- My projects, My releases, My submissions (maintainer e admin)
- Approvals, Users, Notices (admin)
- Sign out

## 9. Fases

1. Base: scaffold, changesets, Drizzle, Better Auth, cargos, login com GitHub
2. Layout: header, menu do usuário, tema, rodapé
3. Catálogo: CRUD + specs + fila de aprovação
4. Projects e releases: arquivos e variantes
5. Checks e bugs
6. Área pública + device_requests
7. Status e notices
8. Deploy: compose, pm2, espelho e runner, Caddy, túnel, `/security-audit`

Depois: co-mantenedores, seguir/notificar, monitor externo de uptime,
migração para Vercel.
