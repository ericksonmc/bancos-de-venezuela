# Bancos de Venezuela

Dataset abierto y API JSON de las instituciones bancarias que participan en el Sistema de
Compensación de Cámara Electrónica (SCCE), según el listado oficial del
[Banco Central de Venezuela (BCV)](https://www.bcv.org.ve/system/files/documentos/ibp_activas_en_el_scce_2025.pdf).

Pensado para usarse desde cualquier lenguaje, sin dependencias: como archivo estático
(`data/bancos.json`, `.csv`) o como API JSON servida desde GitHub Pages.

**API en vivo:** https://ericksonmc.github.io/bancos-de-venezuela/
**Página de consulta:** https://ericksonmc.github.io/bancos-de-venezuela/

## Contenido

- [`data/bancos.json`](data/bancos.json) — fuente de verdad del dataset.
- [`data/bancos.csv`](data/bancos.csv) — mismo contenido en CSV.
- [`data/bancos.min.json`](data/bancos.min.json) — versión minificada.
- [`schema/banco.schema.json`](schema/banco.schema.json) — JSON Schema de cada registro.
- [`docs/API.md`](docs/API.md) — documentación completa de los endpoints.

## Campos

| Campo | Descripción | Fuente |
|---|---|---|
| `codigo` | Código de 4 dígitos del BCV (el que se usa en pago móvil y transferencias) | PDF del BCV |
| `nombre` | Razón social oficial | PDF del BCV |
| `nombre_corto` | Nombre comercial de uso común | Complementario |
| `tipo` | `central`, `universal`, `comercial`, `microfinanciero` o `instituto_municipal` | Complementario |
| `naturaleza` | `publico` o `privado` | Complementario |
| `swift` | Código SWIFT/BIC, o `null` si aún no está verificado | Complementario |
| `sitio_web` | Sitio oficial del banco, o `null` si aún no está verificado | Complementario |
| `activo` | Si sigue apareciendo en el listado vigente del BCV | Derivado del PDF |

> Los campos marcados como "Complementario" **no** provienen del PDF del BCV — fueron agregados
> para hacer el dataset más útil, y se dejan en `null` cuando no se pudieron verificar contra una
> fuente confiable, en vez de arriesgar un dato incorrecto. Ver [CONTRIBUTING.md](CONTRIBUTING.md)
> si quieres ayudar a completarlos.

## Instituciones incluidas

| Código | Institución | Tipo |
|---|---|---|
| 0001 | Banco Central de Venezuela | central |
| 0102 | Banco de Venezuela | universal |
| 0104 | Banco Venezolano de Crédito | universal |
| 0105 | Banco Mercantil | universal |
| 0108 | Banco Provincial | universal |
| 0114 | Banco del Caribe (Bancaribe) | universal |
| 0115 | Banco Exterior | universal |
| 0128 | Banco Caroní | universal |
| 0134 | Banesco Banco Universal | universal |
| 0137 | Banco Sofitasa | universal |
| 0138 | Banco Plaza | universal |
| 0146 | Banco de la Gente Emprendedora (Bangente) | microfinanciero |
| 0151 | Banco Fondo Común | universal |
| 0156 | 100% Banco | comercial |
| 0157 | DelSur Banco Universal | universal |
| 0163 | Banco del Tesoro | universal |
| 0166 | Banco Agrícola de Venezuela | universal |
| 0168 | Bancrecer | microfinanciero |
| 0169 | R4 Banco Microfinanciero | microfinanciero |
| 0171 | Banco Activo | universal |
| 0172 | Bancamiga Banco Universal | universal |
| 0173 | Banco Internacional de Desarrollo | universal |
| 0174 | Banplus Banco Universal | universal |
| 0175 | Banco Digital de los Trabajadores (Bancotrabajo) | universal |
| 0177 | Banco de la Fuerza Armada Nacional Bolivariana (BANFANB) | universal |
| 0178 | N58 Banco Digital | microfinanciero |
| 0191 | Banco Nacional de Crédito (BNC) | universal |
| 0601 | Instituto Municipal de Crédito Popular | instituto_municipal |

## Uso

### Vía archivo estático (cualquier lenguaje)

Puedes consumir el archivo directamente desde `raw.githubusercontent.com` o desde un CDN como
jsDelivr, sin pasar por la API:

```
https://raw.githubusercontent.com/ericksonmc/bancos-de-venezuela/main/data/bancos.json
https://cdn.jsdelivr.net/gh/ericksonmc/bancos-de-venezuela@main/data/bancos.json
```

### Vía API (GitHub Pages)

```bash
curl https://ericksonmc.github.io/bancos-de-venezuela/api/v1/bancos.json
curl https://ericksonmc.github.io/bancos-de-venezuela/api/v1/bancos/0102.json
```

Ver todos los endpoints en [`docs/API.md`](docs/API.md).

### JavaScript

```js
const res = await fetch('https://ericksonmc.github.io/bancos-de-venezuela/api/v1/bancos.json');
const { bancos } = await res.json();
console.log(bancos.find((b) => b.codigo === '0102').nombre_corto);
```

### Python

```python
import requests

data = requests.get(
    "https://ericksonmc.github.io/bancos-de-venezuela/api/v1/bancos.json"
).json()
banco = next(b for b in data["bancos"] if b["codigo"] == "0102")
print(banco["nombre_corto"])
```

### PHP

```php
$data = json_decode(file_get_contents(
    'https://ericksonmc.github.io/bancos-de-venezuela/api/v1/bancos.json'
), true);
echo $data['bancos'][0]['nombre_corto'];
```

### Go

```go
resp, _ := http.Get("https://ericksonmc.github.io/bancos-de-venezuela/api/v1/bancos.json")
defer resp.Body.Close()
var data struct {
    Bancos []struct {
        Codigo      string `json:"codigo"`
        NombreCorto string `json:"nombre_corto"`
    } `json:"bancos"`
}
json.NewDecoder(resp.Body).Decode(&data)
```

### Ruby

```ruby
require "net/http"
require "json"

data = JSON.parse(Net::HTTP.get(URI("https://ericksonmc.github.io/bancos-de-venezuela/api/v1/bancos.json")))
puts data["bancos"].first["nombre_corto"]
```

### cURL

```bash
curl -s https://ericksonmc.github.io/bancos-de-venezuela/api/v1/bancos/0134.json | jq .
```

## Actualizar el dataset

Cuando el BCV publique una lista nueva, edita `data/bancos.json` siguiendo las reglas de
[CONTRIBUTING.md](CONTRIBUTING.md) y corre:

```bash
node scripts/validate.mjs
node scripts/build.mjs
```

El deploy a GitHub Pages es automático en cada push a `main`.

## Licencia

Código bajo licencia MIT. Los datos base (`codigo`, `nombre`) provienen de una fuente pública
oficial del Estado venezolano. Ver [LICENSE](LICENSE) para más detalle.
