# Contribuir a MatChess

Workspace [Nx](https://nx.dev) con backend en NestJS (`apps/api`) y frontend en Angular (`apps/web`). Este documento define cómo trabajar en el monorepo.

## Índice

1. [Requisitos](#requisitos)
2. [Levantar el proyecto](#levantar-el-proyecto)
3. [Estructura del monorepo](#estructura-del-monorepo)
4. [Estrategia de ramas](#estrategia-de-ramas)
5. [Flujo de trabajo paso a paso](#flujo-de-trabajo-paso-a-paso)
6. [Convención de commits](#convención-de-commits)
7. [Pull Requests](#pull-requests)
8. [Estándares de código](#estándares-de-código)
9. [Errores comunes](#errores-comunes)

## Requisitos

- **Node.js LTS** (usa la versión soportada por Angular 22; verifica con `node -v`).
- **npm** (el repo fija `npm@10.9.0` en `packageManager`).
- **Git**.
- **Docker** con Docker Compose (Docker Desktop en Windows/macOS o Docker Engine en Linux): la base de datos y los servicios de infraestructura se levantan en contenedores.
- **PostgreSQL**: base de datos relacional del proyecto, ejecutada en Docker. La API accede a ella únicamente mediante un **ORM** (modelos/entidades y migraciones gestionadas por el ORM; nada de SQL crudo disperso en controladores o servicios).

## Levantar el proyecto

```bash
npm install
```

### Base de datos (PostgreSQL con Docker)

La base de datos local se levanta con Docker Compose:

```bash
docker compose up -d
```

- PostgreSQL queda disponible para la API con las credenciales definidas en el `docker-compose.yml`.
- La conexión desde la API se configura por variables de entorno (`.env`, que **no** se commitea) y se resuelve a través del ORM.
- Los cambios de esquema se hacen con migraciones del ORM; no se edita el esquema a mano en la base de datos.
- Para detener la base de datos: `docker compose down` (añade `-v` si quieres borrar los datos locales).

Scripts disponibles en `package.json`:

| Script | Comando subyacente | Descripción |
|---|---|---|
| `npm run start:api` | `nx serve api` | Levanta la API NestJS en modo desarrollo |
| `npm run start:web` | `nx serve web` | Levanta el frontend Angular en modo desarrollo |
| `npm run build:api` | `nx build api` | Compila la API |
| `npm run build:web` | `nx build web` | Compila el frontend |
| `npm run test:api` | `nx test api` | Ejecuta las pruebas de la API |
| `npm run test:web` | `nx test web` | Ejecuta las pruebas del frontend |

Por defecto, la API queda en `http://localhost:3000/api` y el frontend en `http://localhost:4200`.

## Estructura del monorepo

```
apps/
  api/        # Backend NestJS
  api-e2e/    # Pruebas e2e de la API
  web/        # Frontend Angular
contracts/    # Tipos y enums compartidos entre front y back
libs/
  shared/     # Código compartido de uso general
```

**Regla:** lo compartido entre front y back (tipos, enums, contratos de datos) va en `contracts/`. Ahí viven, por ejemplo, `TournamentStatus`, `GameResult` o `TiebreakCode`.

## Estrategia de ramas

- Ramas permanentes: `main` (código estable) y `develop` (integración).
- Las ramas de trabajo **siempre salen de `develop` y regresan a `develop`**.
- Está prohibido hacer push directo a `main` y a `develop`; todo entra por Pull Request.

| Prefijo | Uso | Ejemplo |
|---|---|---|
| `feature/` | Nueva funcionalidad | `feature/add-tournament-list` |
| `fix/` | Corrección de un bug | `fix/registration-bug` |
| `refactor/` | Mejora sin cambiar el comportamiento | `refactor/tournament-service` |
| `chore/` | Mantenimiento (deps, build, config) | `chore/update-dependencies` |
| `docs/` | Documentación | `docs/contributing-guide` |

Formato del nombre: `prefijo/descripcion-corta-con-guiones`.

Reglas:

- Una rama por propósito.
- Vida corta: se mergea y se elimina.
- No encadenar ramas (no crear una rama desde otra rama de trabajo).
- Borrar la rama al mergear el PR.

## Flujo de trabajo paso a paso

1. Actualizar `develop`:

   ```bash
   git switch develop
   git pull
   ```

2. Crear la rama desde `develop`:

   ```bash
   git switch -c feature/add-tournament-list
   ```

3. Commitear los cambios:

   ```bash
   git add .
   git commit -m "feat(api): add create tournament endpoint"
   ```

4. Mantener la rama al día con `develop`:

   ```bash
   git switch develop
   git pull
   git switch feature/add-tournament-list
   git merge origin/develop
   ```

5. Subir la rama:

   ```bash
   git push -u origin feature/add-tournament-list
   ```

6. Abrir el Pull Request hacia `develop` en GitHub y esperar la aprobación.

7. Limpiar después del merge:

   ```bash
   git switch develop
   git pull
   git branch -d feature/add-tournament-list
   ```

> **Conflictos en `package-lock.json`:** no se resuelven a mano. Se toma la versión de `develop` y se regenera:

```bash
git checkout origin/develop -- package-lock.json
npm install
```

## Convención de commits

Usamos [Conventional Commits](https://www.conventionalcommits.org/).

Formato:

```text
<type>(<scope>): <description>
```

| Tipo | Uso |
|---|---|
| `feat` | Nueva funcionalidad |
| `fix` | Corrección de un bug |
| `refactor` | Mejora sin cambiar el comportamiento |
| `chore` | Mantenimiento (dependencias, build, config) |
| `docs` | Documentación |
| `test` | Pruebas |
| `style` | Formato/estilo, sin cambios de lógica |

Alcances (`scope`): `api`, `web`, `contracts` y `deps`.

Los mensajes van **en inglés**, en **imperativo** y **sin punto final**.

Bien:

```text
feat(api): add create tournament endpoint
fix(web): handle empty tournament list
refactor(contracts): rename GameResult values
chore(deps): update Angular to 22.2
docs(api): document tournament service
test(web): add coverage for tournament list
```

Mal:

```text
feat(api): added create tournament endpoint.   # pasado + punto final
Add tournament endpoint                        # falta type y scope
fix(web): arregla la lista                     # no está en inglés
WIP                                            # no aporta información
```

## Pull Requests

- Destino: `develop`.
- Título con la misma convención de commits, por ejemplo `feat(api): add create tournament endpoint`.
- Requiere **al menos 1 aprobación**.

Checklist previo:

- [ ] Rama actualizada con `develop`
- [ ] Compila: `npm run build:api` y `npm run build:web`
- [ ] Pruebas pasan: `npm run test:api` y `npm run test:web`
- [ ] Lint sin errores: `npx nx lint api` y `npx nx lint web`
- [ ] Sin archivos basura (`.env`, `.angular`, `dist`, `node_modules`)

Plantilla de descripción:

```markdown
## Qué cambia

<!-- Describe los cambios realizados -->

## Por qué

<!-- Motivo del cambio -->

## Cómo probarlo

<!-- Pasos para reproducir o verificar el cambio -->

## Notas

<!-- Aclaraciones o pendientes -->
```

## Estándares de código

- Código en inglés: nombres, comentarios y mensajes.
- Lint antes de subir:

  ```bash
  npx nx lint api
  npx nx lint web
  ```

- Ejecuta las pruebas antes de abrir el PR:

  ```bash
  npm run test:api
  npm run test:web
  ```

- Acceso a datos: siempre a través del ORM sobre PostgreSQL (entidades y migraciones versionadas en el repo). No escribir SQL crudo fuera del ORM ni tocar el esquema a mano.
- Prohibido: código comentado y `console.log` en código final.

## Errores comunes

| Problema | Cómo evitarlo |
|---|---|
| `npm ci` falla por lockfile desincronizado | Commitear `package-lock.json` junto a `package.json`; regenerar con `npm install` |
| Conflictos en `package-lock.json` | No editar a mano: usar la versión de `develop` y correr `npm install` |
| Lint pasa local pero falla en CI | Correr `npx nx lint api` y `npx nx lint web` antes de subir |
| Push directo a `main` o `develop` rechazado | Crear una rama desde `develop` y abrir un PR |
| Archivos basura en el commit (`.env`, `.angular`) | Revisar `git status` antes de commitear |
| La API no conecta a PostgreSQL (`ECONNREFUSED`) | Verificar que los contenedores están arriba (`docker compose ps` / `docker compose up -d`) y que las variables de entorno del `.env` coinciden con las del `docker-compose.yml` |

Configuración recomendada en GitHub:

- Habilitar **"Automatically delete head branches"** para borrar ramas al mergear.
- Proteger `main` y `develop`: requerir Pull Request, al menos 1 aprobación y bloquear el push directo.
