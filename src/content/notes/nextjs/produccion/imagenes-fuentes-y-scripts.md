---
title: Imágenes, fuentes y scripts
description: Cómo usar next/image, next/font y next/script para evitar saltos de diseño y bloqueos, qué cambió en los valores por defecto de imágenes en Next.js 16 y cómo cargar bajo demanda.
level: intermedio
tags: [next-image, next-font, next-script, lcp, cls, rendimiento]
updatedOn: 2026-12-21
order: 2
---

## Qué es

Next.js trae tres componentes que resuelven los problemas de carga más habituales:

- **`next/image`**: redimensiona, sirve formatos modernos (WebP, AVIF), reserva el espacio y carga en diferido.
- **`next/font`**: autoaloja las fuentes en tu dominio, sin peticiones externas y **sin saltos de diseño**.
- **`next/script`**: carga scripts de terceros sin bloquear el hilo principal.

## Cómo funciona

- **Imágenes locales** importadas estáticamente: Next.js conoce su `width`, `height` y puede generar un _blur placeholder_. **Imágenes remotas**: debes indicar `width` y `height` (o `fill`) y declarar los orígenes permitidos en `images.remotePatterns`.
- La carga es **perezosa por defecto** (`loading="lazy"`). Para la imagen más grande visible al cargar (el candidato a LCP) usa **`preload`**: en Next.js 16 la propiedad `priority` quedó **obsoleta**.
- **Fuentes**: `next/font/google` y `next/font/local` descargan los archivos en el build y los sirven como recursos estáticos. Se aplican por componente; para toda la app, en el layout raíz.
- **Scripts**: `strategy` controla cuándo se carga: `beforeInteractive`, `afterInteractive` (por defecto), `lazyOnload` y `worker` (experimental, no funciona aún con el App Router).

## Uso correcto

```tsx
import Image from 'next/image';
import hero from './hero.jpg'; // static import: width, height and blur are known

export function Hero() {
	return <Image src={hero} alt="Equipo trabajando en la oficina" preload placeholder="blur" sizes="100vw" />;
}
```

```tsx
// Remote image: dimensions are required
<Image src="https://s3.amazonaws.com/my-bucket/profile.png" alt="Foto de la autora" width={500} height={500} />
```

```ts
// next.config.ts: be as specific as possible
import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
	images: {
		remotePatterns: [
			{ protocol: 'https', hostname: 's3.amazonaws.com', pathname: '/my-bucket/**' },
		],
	},
};

export default nextConfig;
```

```tsx
// app/layout.tsx
import { Geist } from 'next/font/google';

const geist = Geist({ subsets: ['latin'] });

export default function RootLayout({ children }: { children: React.ReactNode }) {
	return (
		<html lang="es" className={geist.className}>
			<body>{children}</body>
		</html>
	);
}
```

## Ejemplo real

Una galería con imágenes que ocupan el ancho del contenedor (`fill` + `sizes`) y un script de analítica cargado en diferido:

```tsx
import Image from 'next/image';
import Script from 'next/script';

export function GalleryItem({ src, alt }: { src: string; alt: string }) {
	return (
		<div style={{ position: 'relative', aspectRatio: '4 / 3' }}>
			<Image src={src} alt={alt} fill sizes="(min-width: 1024px) 33vw, 100vw" />
		</div>
	);
}

export function AnalyticsScript() {
	return <Script src="https://analytics.example.com/script.js" strategy="lazyOnload" />;
}
```

## Buenas prácticas

- **Escribe siempre `alt`** (obligatorio). Para imágenes decorativas, `alt=""`.
- **Marca con `preload` solo la imagen LCP** de cada página, no varias: precargar de más compite por ancho de banda.
- **Con `fill`, define `sizes`** para que el navegador elija el tamaño correcto del `srcset`; el padre debe tener `position` distinto de `static`.
- **Declara `remotePatterns` lo más específicos posible** (protocolo, host, ruta): un patrón amplio permite usar tu optimizador para servir imágenes ajenas.
- **Usa fuentes variables** y aplícalas en el layout raíz; evita enlazar Google Fonts a mano.
- **Carga scripts de terceros con `next/script`** y la estrategia menos agresiva que sirva; para analítica y mapas, `@next/third-parties` ya los optimiza.
- **Marca `unoptimized`** solo en imágenes que no se benefician (SVG, GIF animados, archivos muy pequeños).
- **Carga bajo demanda** lo pesado y raro con `next/dynamic`; `ssr: false` solo en Client Components.

## Errores comunes

```tsx
// Bad: deprecated in Next.js 16
<Image src={hero} alt="Hero" priority />

// Good
<Image src={hero} alt="Hero" preload />
```

```tsx
// Bad: a plain <img> for a content image, no resizing, no lazy loading, layout shift
<img src="/team.jpg" />

// Good
<Image src="/team.jpg" alt="Equipo" width={1200} height={800} />
```

```ts
// Bad: deprecated and too permissive
images: { domains: ['example.com'] }

// Good
images: { remotePatterns: [{ protocol: 'https', hostname: 'example.com', pathname: '/uploads/**' }] }
```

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

## Al revisar código de IA

- [ ] ¿Se usa `<img>` o `priority` (obsoleto) en lugar de `next/image` con `preload`?
- [ ] ¿Las imágenes remotas tienen `remotePatterns` específicos, o se usa `domains`?
- [ ] ¿Las imágenes con `fill` declaran `sizes`?
- [ ] ¿Hay varias imágenes con `preload` en la misma página?
- [ ] ¿Las fuentes se cargan con `next/font` o con un `<link>` a Google Fonts?
- [ ] ¿Los scripts de terceros se cargan con `next/script` y una estrategia apropiada?

## Referencias

- [Image optimization](https://nextjs.org/docs/app/getting-started/images)
- [Image component](https://nextjs.org/docs/app/api-reference/components/image)
- [Font optimization](https://nextjs.org/docs/app/getting-started/fonts)
- [Scripts](https://nextjs.org/docs/app/guides/scripts)
- [Lazy loading](https://nextjs.org/docs/app/guides/lazy-loading)
- [Upgrading to version 16](https://nextjs.org/docs/app/guides/upgrading/version-16)
