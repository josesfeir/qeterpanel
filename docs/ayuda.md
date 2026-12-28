# Ayuda de QeterPanel

## Recuperar la contraseña

Entra por SSH al servidor donde está el panel y ejecuta:

```bash
docker exec "$(docker ps -q -f name=dokploy.1)" node -r dotenv/config dist-server/reset-password.mjs
```

Muestra una contraseña nueva para el dueño del panel. Para otro usuario, agrega su correo al final del comando.

Si perdiste el segundo factor, usa `dist-server/reset-2fa.mjs` en el mismo comando.

## Servidores remotos

Para publicar en otro VPS desde el mismo panel, ese servidor necesita:

- Linux con acceso SSH por llave, como `root` o un usuario con `sudo` sin contraseña.
- Los puertos 80 y 443 libres.

Crea la llave en **Ajustes → Llaves SSH**, agrega el servidor en **Servidores remotos** y sigue los pasos de configuración.

## Limpieza de Docker

La limpieza automática borra imágenes y contenedores que ya no se usan. Si necesitas otro horario u otra regla, apágala y crea una tarea en **Tareas programadas** de tipo servidor, por ejemplo:

```bash
docker image prune --all --force --filter "until=168h"
```

## Apps en producción

Construir una app gasta mucha memoria y procesador. En un servidor pequeño eso puede dejar lentas las demás apps. Para evitarlo:

- Construye la imagen fuera (por ejemplo con GitHub Actions) y publícala en el panel como imagen de Docker.
- O usa un servidor aparte solo para construir.

## Actualizar el panel

El panel avisa cuando hay una versión nueva publicada en [releases](https://github.com/josesfeir/qeterpanel/releases). Haz una copia de seguridad antes de actualizar.
