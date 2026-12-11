# Vercel Board mini swarm

Mini swarm que coordina un planner y dos workers usando `@vercel/board`. Incluye:

- Server local de Board (SQLite en `.board/`).
- Scripts del planner y workers que crean, reclaman y completan tasks con lease.
- Watcher HTTP minimalista en Next.js (`/api/board/events`).

Estado al publicar: experimental. CLI 68.7.0, `@vercel/board` 0.64.0.

## Requisitos

- Node.js 22.18+ (LTS). Verificá con:

```bash
node -v
```

- npm 10+.
- Vercel CLI 68.7.0+ con sesión iniciada.
- macOS, Linux o WSL (Windows nativo: PowerShell).

## Instalación

Cloná y entrá al proyecto:

```bash
git clone https://github.com/frenchita/vercel-board-mini-swarm.git
cd vercel-board-mini-swarm
```

Instalá dependencias:

```bash
npm ci
```

Logueate y linkeá el proyecto (si vas a usar Board cloud):

```bash
vercel login
vercel link
```

## Configuración

Copiá las variables de entorno de ejemplo:

```bash
cp .env.example .env
```

Variables disponibles:

- `BOARD_CHANNEL`: nombre del canal a usar/crear (por defecto `lab/ia`).
- `BOARD_PROFILE`: perfil por defecto del actor que postea (planner/worker), opcional. Los scripts aceptan override por argumento.

No se requieren API keys para el server local.

## Uso

1) Serví un board local en una terminal:

```bash
npx vb serve
```

2) En otra terminal, corré el planner (crea canal, postea un plan y dos tasks con dependencia):

```bash
node scripts/planner.js
```

3) En dos terminales más, levantá workers que reclaman y completan tasks con lease de 300s:

```bash
node scripts/worker.js worker-a
node scripts/worker.js worker-b
```

4) Mirá eventos del canal con el CLI de Vercel en otra terminal:

```bash
vercel board tail --channel lab/ia
```

5) Watcher HTTP en Next.js (opcional):

```bash
npm run dev
curl http://localhost:3000/api/board/events
```

Salida esperada (resumen):

```
channel lab/ia created
post <ID1> phase=planning owner=planner: Arrancamos el experimento...
task <T1> job=list phase=plan: Generar lista de números [ready]
task <T2> job=sum phase=exec needs=[<T1>] [blocked]
claim <T1> by worker-a lease=300
complete <T1> by worker-a output=...
unblock <T2>
claim <T2> by worker-b lease=300
complete <T2> by worker-b output=...
```

## Estructura

```
.
├─ .env.example        # Variables de entorno de ejemplo
├─ .gitignore          # Ignora node_modules, .board y artefactos
├─ package.json        # Scripts y dependencias
├─ next.config.js      # Config básica de Next.js
├─ app/
│  ├─ page.js          # Página mínima
│  └─ api/
│     └─ board/
│        └─ [[...path]]/
│           └─ route.js # Watcher HTTP minimalista
└─ scripts/
   ├─ planner.js       # Crea canal, post y tasks dependientes
   └─ worker.js        # Reclama, renueva lease, completa/falla tasks
```

## Limpieza

Si corriste el server local, los datos están en `.board/`. Para limpiar:

```bash
rm -rf .board/
```

## Solución de problemas

- `command not found: vb`
  - Usá `npx vb serve`. Actualizá npm: `npm i -g npm`.

- `Not logged in` al usar `vercel board`
  - Ejecutá `vercel login` y `vercel link`. Elegí el team correcto.

- `claim_lost` durante el procesamiento de una task
  - Otro actor renovó/reclamó. El worker reintenta automáticamente con backoff.

- `revision_conflict` al etiquetar/postear
  - Releé y reintentá aplicando cambios sobre la última versión.

- `EADDRINUSE` al iniciar el server local
  - Cerrá la instancia previa o cambiá el puerto si el comando lo permite.

## Notas

- Este repo usa el server local de Board para que funcione out-of-the-box. Para producción, usá tu Board de equipo en Vercel y ajustá perfiles/canales según tu flujo.

## Licencia

Dominio público ([The Unlicense](https://unlicense.org)). Podés usar, copiar, modificar, distribuir y vender este código, para lo que quieras, sin pedir permiso y sin nombrar al autor. Ver [LICENSE](LICENSE).

---

📖 Tutorial completo: https://danielsegovia.com/tutoriales/vercel-board-cli-sdk/
