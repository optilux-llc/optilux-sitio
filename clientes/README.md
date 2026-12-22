# Sitios de clientes

Una carpeta por cliente. Cada una es un sitio estático (HTML, CSS y JS, sin build) y se publica en su propio proyecto de Vercel, no dentro de la web de Optilux (en la web, `/clientes/...` redirige a la portada; ver `vercel.json`). No pongas `clientes` en `.vercelignore`: Vercel lo aplica también a los proyectos de cada cliente y quedan vacíos.

| Cliente | Carpeta | Proyecto Vercel |
|---|---|---|
| Maydelin Aguilar · Agente de seguros (FL y TX) | [`maydelin/`](maydelin/) | `cliente-maydelin` |
| YudaPro Cleaning (Tampa) | [`yudapro/`](yudapro/) | `cliente-yudapro` |
| EyshaKv · Manteca de hibisco (Dallas) | [`eyshakv/`](eyshakv/) | `cliente-eyshakv` |

## Por qué aquí y no en optilux-crm
optilux-crm es privado y pertenece a la organización optilux-llc. El plan Hobby de Vercel no despliega repos privados de organizaciones, así que las páginas de clientes viven en este repo público.

## Publicar un cliente nuevo
En Vercel, crear un proyecto desde `optilux-llc/optilux-sitio` con **Root Directory** = `clientes/<cliente>` y framework **Other** (sin comando de build).

## Ver un sitio en local
```
cd clientes/<cliente>
python3 -m http.server 8080
```
