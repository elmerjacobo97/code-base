# Imágenes, fuentes y scripts

Referencia: https://codebase.elmerjacobo.dev/nextjs/produccion/imagenes-fuentes-y-scripts/

## Buenas prácticas

- **Escribe siempre `alt`** (obligatorio). Para imágenes decorativas, `alt=""`.
- **Marca con `preload` solo la imagen LCP** de cada página, no varias: precargar de más compite por ancho de banda.
- **Con `fill`, define `sizes`** para que el navegador elija el tamaño correcto del `srcset`; el padre debe tener `position` distinto de `static`.
- **Declara `remotePatterns` lo más específicos posible** (protocolo, host, ruta): un patrón amplio permite usar tu optimizador para servir imágenes ajenas.
- **Usa fuentes variables** y aplícalas en el layout raíz; evita enlazar Google Fonts a mano.
- **Carga scripts de terceros con `next/script`** y la estrategia menos agresiva que sirva; para analítica y mapas, `@next/third-parties` ya los optimiza.
- **Marca `unoptimized`** solo en imágenes que no se benefician (SVG, GIF animados, archivos muy pequeños).
- **Carga bajo demanda** lo pesado y raro con `next/dynamic`; `ssr: false` solo en Client Components.

## Seguridad y rendimiento

Valores por defecto que **cambiaron en Next.js 16** y pueden romper un proyecto que actualiza:

- `images.minimumCacheTTL` pasa de 60 s a **4 horas**.
- `images.qualities` pasa a **`[75]`**: una `quality` distinta se ajusta al valor más cercano, y las peticiones directas a `/_next/image` con otra `q` dan `400`.
- `imageSizes` ya **no incluye 16**.
- Las imágenes locales **con query string** exigen `images.localPatterns.search`.
- `images.maximumRedirects` pasa de ilimitado a **3**.
- `images.dangerouslyAllowLocalIP` es `false` por defecto (riesgo de SSRF): actívalo solo en redes privadas.
- `images.domains` y `next/legacy/image` están **obsoletos**.

Y además: **las imágenes LCP sin `preload`** retrasan el LCP; **las imágenes sin dimensiones** causan CLS; un script sin estrategia adecuada bloquea el hilo principal.

## Checklist de revisión

- [ ] ¿Se usa `<img>` o `priority` (obsoleto) en lugar de `next/image` con `preload`?
- [ ] ¿Las imágenes remotas tienen `remotePatterns` específicos, o se usa `domains`?
- [ ] ¿Las imágenes con `fill` declaran `sizes`?
- [ ] ¿Hay varias imágenes con `preload` en la misma página?
- [ ] ¿Las fuentes se cargan con `next/font` o con un `<link>` a Google Fonts?
- [ ] ¿Los scripts de terceros se cargan con `next/script` y una estrategia apropiada?
