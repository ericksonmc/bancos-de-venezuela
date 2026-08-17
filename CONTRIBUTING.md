# Cómo contribuir

Gracias por tu interés en mejorar este dataset. La fuente de verdad es
[`data/bancos.json`](data/bancos.json); los demás archivos (`data/bancos.csv`,
`data/bancos.min.json`, todo `dist/`) se generan automáticamente y **no deben editarse a mano**.

## Reglas para editar `data/bancos.json`

- `codigo` y `nombre` deben coincidir exactamente con el listado oficial del BCV
  ([IBP activas en el SCCE](https://www.bcv.org.ve/system/files/documentos/ibp_activas_en_el_scce_2025.pdf)).
  Si el BCV publica una lista más reciente, actualiza también `fuente.url`, `fuente.anio` y
  `actualizado`.
- Los bancos deben quedar ordenados por `codigo` ascendente.
- `swift` y `sitio_web` son campos complementarios que **no** vienen del PDF del BCV. Si no puedes
  verificarlos contra una fuente confiable (el sitio oficial del banco, el directorio de
  SWIFT/ISO 9362, o la Superintendencia de las Instituciones del Sector Bancario), déjalos en
  `null`. No se aceptan valores adivinados o sin fuente.
- Al enviar un cambio, indica en la descripción del pull request de dónde sacaste el dato nuevo
  (enlace a la fuente).

## Flujo de trabajo

1. Edita `data/bancos.json`.
2. Ejecuta:
   ```bash
   node scripts/validate.mjs   # valida estructura y reglas del dataset
   node scripts/build.mjs      # regenera data/bancos.csv, data/bancos.min.json y dist/
   ```
3. Incluye en tu commit tanto `data/bancos.json` como los archivos regenerados en `data/`.
4. Abre un pull request. El workflow de CI vuelve a correr ambos scripts y falla si los
   archivos generados quedan desincronizados con la fuente.

## Reportar un error

Si encuentras un dato incorrecto, abre un issue con: el `codigo` del banco, el campo afectado,
el valor correcto y la fuente que lo respalda.
