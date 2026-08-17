# API

La API se sirve de forma estática desde GitHub Pages (sin backend, sin costos, sin límite de
tasa propio) a partir de los archivos generados en `dist/` por `scripts/build.mjs`. GitHub Pages
envía `Access-Control-Allow-Origin: *`, así que los endpoints se pueden consumir directamente
desde el navegador (fetch/XHR) sin problemas de CORS.

URL base (reemplaza `<usuario>` por el dueño del repo si haces un fork):

```
https://ericksonmc.github.io/bancos-de-venezuela/
```

## Endpoints

| Método | Ruta | Descripción |
|---|---|---|
| `GET` | `/api/v1/bancos.json` | Lista completa: `{ total, actualizado, fuente, bancos: [...] }` |
| `GET` | `/api/v1/bancos/{codigo}.json` | Un banco por su código de 4 dígitos, ej. `0102.json` |
| `GET` | `/api/v1/codigos.json` | Arreglo con todos los códigos disponibles |
| `GET` | `/api/v1/tipos.json` | Arreglo con los tipos de institución existentes |
| `GET` | `/api/v1/tipos/{tipo}.json` | Bancos filtrados por tipo (`universal`, `microfinanciero`, …) |
| `GET` | `/api/v1/naturaleza/{publico\|privado}.json` | Bancos filtrados por naturaleza |
| `GET` | `/api/v1/meta.json` | Versión de la API, total de registros, fecha de actualización y fuente oficial |

## Ejemplo de respuesta

`GET /api/v1/bancos/0102.json`

```json
{
  "codigo": "0102",
  "nombre": "BANCO DE VENEZUELA, S.A. BANCO UNIVERSAL",
  "nombre_corto": "Banco de Venezuela",
  "tipo": "universal",
  "naturaleza": "publico",
  "swift": null,
  "sitio_web": "https://www.bancodevenezuela.com",
  "activo": true
}
```

`swift: null` significa que ese código aún no ha sido verificado contra una fuente confiable.
Ver [CONTRIBUTING.md](../CONTRIBUTING.md) para aportar datos verificados.

## Actualización

Los endpoints se regeneran automáticamente en cada `push` a `main` mediante el workflow
`.github/workflows/pages.yml`. No es necesario ejecutar nada manualmente para que un cambio en
`data/bancos.json` se refleje en la API pública.
