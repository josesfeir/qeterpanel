<div align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset=".github/logo-dark.svg">
    <img src=".github/logo-light.svg" alt="QeterPanel" width="96">
  </picture>

  <h1>QeterPanel</h1>

  <p><strong>Tus proyectos, en tus servidores, sin límites.</strong><br>
  <em>Your projects, on your servers, with no limits.</em></p>
</div>

QeterPanel es un panel para publicar y administrar aplicaciones, bases de datos y servidores en tu propio VPS. Lo instalas una vez y desde el navegador creas proyectos, conectas tu código de GitHub, levantas bases de datos y les pones dominio con candado de seguridad, sin escribir comandos.

Está en español y en inglés: toma el idioma de tu navegador y se puede cambiar con un clic.

## Qué puedes hacer

- **Publicar apps** desde GitHub, GitLab, Bitbucket, Gitea, cualquier repositorio Git, una imagen de Docker o un Dockerfile. Se vuelven a publicar solas cuando subes cambios.
- **Más de 800 plantillas listas** (n8n, WordPress, Plausible, Supabase, Ghost…) desde el catálogo propio [qeter-templates](https://github.com/josesfeir/qeter-templates).
- **Bases de datos** PostgreSQL, MySQL, MariaDB, MongoDB, Redis y libSQL, con respaldos programados a almacenamiento compatible con S3.
- **Dominios y HTTPS** automáticos con Let's Encrypt.
- **Proyectos y entornos** (producción, pruebas…) para ordenar tus servicios.
- **Variables de entorno** compartidas y cifradas.
- **Docker Compose** para apps de varias piezas.
- **Monitoreo** de CPU, memoria, disco y red, y registros en vivo de cada servicio.
- **Varios servidores:** publica en otros VPS desde el mismo panel.
- **Avisos** de despliegues y respaldos por Telegram, Discord, Slack, correo y otros.
- **Asistente con IA** que arma la configuración a partir de lo que describes, usando tu propio proveedor de IA.
- **API** con llaves de acceso, para automatizar todo desde scripts o agentes.

## Instalación

El instalador de un solo comando está en preparación. Por ahora QeterPanel se construye desde el código en el mismo servidor:

```bash
git clone https://github.com/josesfeir/qeterpanel.git
cd qeterpanel
docker build -t qeterpanel:latest .
```

Requisitos del servidor: Linux con Docker, al menos 2 GB de memoria y 30 GB de disco.

## Desarrollo

Necesitas Node 24 y pnpm. Las instrucciones están en [CONTRIBUTING.md](CONTRIBUTING.md).

## Origen y licencia

QeterPanel es una versión derivada de [Dokploy](https://github.com/Dokploy/dokploy), con diseño, nombre, idiomas y catálogo de plantillas propios. Se distribuye bajo la licencia Apache 2.0, igual que el original; los detalles están en [LICENSE.MD](LICENSE.MD). Lo que está dentro de las carpetas `/proprietary` sigue con su propia licencia ([LICENSE_PROPRIETARY.md](LICENSE_PROPRIETARY.md)) y QeterPanel no lo activa.

---

**English:** QeterPanel is a self-hosted panel to deploy and manage apps, databases and servers on your own VPS, available in Spanish and English. It is a derivative of [Dokploy](https://github.com/Dokploy/dokploy) under the Apache 2.0 license, with its own design, name and template catalog. Issues: [github.com/josesfeir/qeterpanel/issues](https://github.com/josesfeir/qeterpanel/issues).
