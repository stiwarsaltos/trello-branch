# Trello Branch

Extensión para Cursor/VS Code que conecta tarjetas de Trello con ramas Git: empezar tarea, commit, push y PR.

## Quick path

1. Instala el `.vsix` (**Extensions: Install from VSIX…**).
2. Abre un repo con `package.json` (front) o `composer.json` (API).
3. Si la tarea toca API y cliente: en cada ventana usa **Trello: Configurar repo companion** (una vez por máquina; no va en `.vscode/settings.json`).
4. En la vista **Trello Branch**: inicia sesión en Trello y GitHub → tableros **BUGS** y **NUEVAS FUNCIONALIDADES** (puedes agregar más) → empieza una o varias tareas.
5. Trabaja los cambios en la rama actual (p. ej. `develop`), en API y/o cliente.
6. Al terminar: se listan este repo y el companion; marcas cuáles tienen cambios de esta tarea → rama + PR. La tarjeta avanza cuando algún repo cierra con PR. Si no se detectan cambios, la tarea se cierra y la tarjeta se queda en su lista.

## Qué hace

| Acción | Resultado |
|--------|-----------|
| Empezar tarea | Marca la tarjeta en curso y la mueve; no pisa otras tareas abiertas |
| Regresar tarea | Devuelve **esa** tarjeta a la lista de origen, sin tocar las demás |
| Rama ya existe | Si no tiene PR abierto, se borra y se crea de nuevo; si tiene PR abierto, pide otro nombre |
| Terminar tarea | Detecta cambios → rama + PR. Si no hay cambios, cierra la tarea y no mueve la tarjeta. Al pasar la tarjeta: comentario Pull en front/back y Comando si hay uno nuevo |
| Vista lateral | Cuenta, tareas en curso (varias a la vez), tableros y asignadas |

Puedes tener **varias tareas en curso** (módulos distintos). Terminar o regresar una no borra ni mueve las otras. Si dos tarjetas pedirían la misma rama, la nueva lleva sufijo `-2`. Al terminar una, el repo vuelve a `develop` para la siguiente. La vista de otra ventana (front/API) se actualiza sola al enfocarla o al cambiar las tareas.

El RUC se lee del campo **RUC EMPRESA** en Amazing Fields (Power-Up), descomprimiendo el `pluginData` de Trello. No va en el PR.

## Requisitos

- Cursor o VS Code
- Cuenta de Trello (login con token)
- Cuenta de GitHub en el editor (Cuentas → GitHub, permiso `repo`)
- Repo Git local con remote `origin` en GitHub

## Configuración

| Setting | Uso |
|---------|-----|
| `trelloBranch.developerName` | Prefijo de rama; si vacío, primer nombre del perfil Trello |
| `trelloBranch.baseBranch` | Rama base (default: `develop`) |

**Tableros:** por defecto **BUGS** y **NUEVAS FUNCIONALIDADES** (se vinculan por nombre al tablero de Trello). **Trello: Agregar tablero** suma otros. Las tareas asignadas salen de la primera lista de cada tablero.

**Repo companion (API + cliente):** comando **Trello: Configurar repo companion**. Se guarda en tu Cursor (globalState), asociado al repo abierto. Cada desarrollador configura su ruta local sin conflictos en git.

## Empaquetar

Al fusionar o pushear en `main`, GitHub Actions sube la versión según los commits desde el último tag, genera el `.vsix` y lo publica en un Release:

| Tipo de cambio | Ejemplo de commit | Versión |
|----------------|-------------------|---------|
| Breaking | `feat!: …` o `BREAKING CHANGE:` | `1.8.0` → `2.0.0` |
| Feature | `feat: …` | `1.8.0` → `1.9.0` |
| Fix u otro | `fix: …`, `docs: …`, `chore: …` | `1.8.0` → `1.8.1` |

Si `package.json` ya tiene una versión distinta al último tag, CI respeta esa versión manual. Si el tag ya existe, reemplaza el `.vsix`.

Descárgalo desde [Releases](https://github.com/stiwarsaltos/trello-branch/releases) e instálalo con **Extensions: Install from VSIX…**.

Para armarlo en local:

```bash
npm run package
npx @vscode/vsce package
```

## Notas

- El token de Trello se guarda en Secret Storage del editor (no en Settings).
- GitHub usa la sesión del editor (**GitHub: Iniciar sesión**, o Cuentas abajo a la izquierda). **Cerrar sesión de GitHub** cierra esa misma cuenta. No hay que pegar un PAT. Si la org restringe OAuth, autoriza la app de GitHub del editor.
- El **owner/repo** del PR se lee del remote `origin`; no hace falta configurarlo.
- El `git push` sigue usando tus credenciales de Git (SSH o credential helper), no el token de la extensión.
- Las imágenes de la tarea activa se pueden previsualizar desde el árbol.
- El **commit** usa el módulo de la tarjeta como scope (`feat(accounts-permissions): …`) y el asunto describe el diff, en inglés. El título de Trello no entra en el commit; sí va en el PR.
- El **PR** usa el nombre de la tarjeta como título. La descripción del PR no incluye imágenes, Ejemplo, RUC ni datos de empresa.
