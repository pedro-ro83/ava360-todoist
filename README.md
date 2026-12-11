# ava360-todoist

> Práctica del curso de automatización — clase sobre creación de una aplicación To-Do.

Aplicación web ligera inspirada en Todoist para organizar tareas por proyectos, con colores, fechas límite y prioridades. Pensada como ejercicio didáctico: arquitectura mínima, código legible y sin dependencias de runtime.

## Objetivos didácticos de la clase

- Montar un proyecto web moderno con **Vite** desde cero.
- Trabajar con **JavaScript vanilla** (sin frameworks) usando ES modules.
- Gestionar estado y persistencia local con `localStorage`.
- Renderizar la UI de forma manual a partir de un objeto de estado único.
- Publicar el resultado en un repositorio Git público.

## Características

- Proyectos con **nombre y color** personalizables.
- Tareas con título, proyecto asignado, **fecha límite** y **prioridad** (baja / media / alta).
- Filtros: todas, hoy, próximas, vencidas, hechas.
- **Tema claro / oscuro**.
- Las tareas vencidas se marcan en rojo; las de hoy, en naranja.
- Todo se guarda automáticamente en el navegador.

## Requisitos

- [Node.js](https://nodejs.org) 18 o superior (recomendado 20 LTS).

## Instalación y ejecución

```bash
# 1. Clona el repositorio
git clone https://github.com/<tu-usuario>/ava360-todoist.git
cd ava360-todoist

# 2. Instala las dependencias
npm install

# 3. Arranca el servidor de desarrollo
npm run dev
```

El servidor abrirá automáticamente http://localhost:5173.

## Scripts disponibles

| Comando           | Qué hace                                               |
| ----------------- | ------------------------------------------------------ |
| `npm run dev`     | Servidor de desarrollo con recarga en caliente (HMR).  |
| `npm run build`   | Build de producción optimizada en `dist/`.             |
| `npm run preview` | Previsualiza la build local.                           |

## Estructura del proyecto

```
.
├── public/             Archivos estáticos (favicon, etc.)
├── src/
│   ├── main.js         Punto de entrada (carga estilos y app)
│   ├── app.js          Lógica: estado, proyectos, tareas, render
│   └── styles.css      Estilos + tema oscuro + responsive
├── index.html          HTML raíz (entry de Vite)
├── vite.config.js      Configuración de Vite
└── package.json
```

## Datos y privacidad

La aplicación es **100 % cliente**. No hay servidor ni base de datos: todo se guarda en `localStorage` del navegador bajo las claves `todo-app-v1` (tareas y proyectos) y `todo-app-theme` (tema).

Para borrar los datos: DevTools → Application → Local Storage → eliminar esas claves.

## Licencia

Material didáctico de uso libre dentro del curso.
