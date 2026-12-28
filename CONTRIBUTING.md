# Cómo colaborar con QeterPanel

Antes de trabajar en algo grande, abre un [issue](https://github.com/josesfeir/qeterpanel/issues) para conversarlo.

## Preparar el entorno

Necesitas Node 24.22.1, pnpm y [Docker](GUIDES.md#docker).

```bash
git clone https://github.com/josesfeir/qeterpanel.git
cd qeterpanel
pnpm install
cp apps/dokploy/.env.example apps/dokploy/.env
pnpm run dokploy:setup     # levanta Postgres y los archivos que necesita el panel
pnpm run server:script
pnpm run dokploy:dev       # abre http://localhost:3000
```

El formato del código lo maneja Biome: si tu editor usa Prettier, desactívalo para este proyecto.

## Antes de enviar cambios

- Escribe los mensajes de commit con el formato [Conventional Commits](https://www.conventionalcommits.org/es/v1.0.0/) (`feat:`, `fix:`, `docs:`…).
- Todo texto visible pasa por `t()` (`apps/dokploy/src/lib/i18n.ts`) y su traducción va en `apps/dokploy/src/locales/es.json`.
- Respeta el sistema de diseño de [apps/dokploy/DESIGN.md](apps/dokploy/DESIGN.md): una paleta por tema, nunca mezcladas.
- Comprueba que compila: `pnpm run dokploy:build`.

## Plantillas

Las plantillas de un clic viven en otro repositorio: [qeter-templates](https://github.com/josesfeir/qeter-templates).

## Lo que no se acepta

Cambios que activen o salten las funciones de las carpetas `/proprietary`, que tienen su propia licencia.

## Publicar una versión

1. Cambia `version` en `apps/dokploy/package.json` (por ejemplo `v1.1.0`) y súbelo a `main`.
2. Crea y sube la etiqueta con el mismo nombre: `git tag v1.1.0 && git push origin v1.1.0`.

GitHub construye las imágenes, las publica en `ghcr.io/josesfeir` y crea la versión. Los paneles instalados la ofrecen en **Servidor web → Buscar actualizaciones**. Las imágenes tienen que ser públicas en GitHub para que se puedan descargar.
