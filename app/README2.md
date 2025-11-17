[Volver al README principal](../README.md)


# 1. Dashboard con Login - ¿Cuál usar?

**Para un dashboard con autenticación, NO debes usar generación estática (ni ISR). Debes usar renderizado dinámico (cache: 'no-store') porque:**

- Los datos del dashboard son específicos del usuario (no puedes cachear los datos de un usuario para otro)
- El contenido cambia según quién está logueado
- Necesitas verificar la sesión en cada request

```
// app/dashboard/page.tsx
import { getSession } from '@/lib/auth'; // Tu sistema de auth

export default async function DashboardPage() {
  // Verificar sesión
  const session = await getSession();
  
  if (!session) {
    redirect('/login');
  }

  // Datos DINÁMICOS del usuario (sin cache)
  const userData = await fetch(
    `https://api.example.com/users/${session.userId}`,
    { cache: 'no-store' } // IMPORTANTE: Sin cache
  );
  const data = await userData.json();

  return (
    <div>
      <h1>Bienvenido, {data.name}</h1>
      {/* Datos personalizados del usuario */}
    </div>
  );
}
```
> ISR solo se usa para contenido público que se actualiza periódicamente, NO para dashboards privados.​

## 2. Generación Estática con Rutas Dinámicas (El equivalente a getStaticPaths + getStaticProps)

**Ahora vamos con el ejemplo que pediste: una lista de productos y páginas individuales por ID. En Next.js 15, el equivalente a getStaticPaths se llama generateStaticParams.​**

## Estructura de carpetas
```
app/
├── products/
│   ├── page.tsx          // Lista de productos: /products
│   └── [id]/             // Ruta dinámica
│       └── page.tsx      // Detalle de producto: /products/123
```

## Paso 1: Página de Lista de Productos

```
// app/products/page.tsx
const ProdcutsPage = async () => {

    const res = await fetch('https://fakestoreapi.com/products', {
        cache: 'force-cache'
    })

    const products = await res.json();

    return (
        <div className="p-8">
            <h1 className="text-3xl font-bold mb-6">Productos</h1>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {products.slice(0, 9).map((product: any) => {
                    return (
                        <a
                            key={product.id}
                            href={`/products/${product.id}`}
                            className="border p-4 rounded hover:shadow-lg">
                            <img
                                src={product.image}
                                alt={product.title}
                                className="w-full h-48 object-contain"
                            />
                            <h2 className="text-lg font-semibold mt-2">
                                {product.title}
                            </h2>
                            <span className="text-green-600 text-2xl">
                                {product.price}
                            </span>
                        </a>
                    )
                })}
            </div>
        </div>
    )
}

export default ProdcutsPage
```

## Paso 2: Página de Detalle con generateStaticParams

**Aquí es donde usas generateStaticParams (el equivalente a getStaticPaths):​**

```
// app/products/[id]/page.tsx
import Link from "next/link";

// ========================================
// ESTO ES EL EQUIVALENTE A getStaticPaths
// ========================================
export async function generateStaticParams() {
    // Obtener todos los IDs de productos
    const res = await fetch('https://fakestoreapi.com/products');
    const products = await res.json();

    // Retornar array de objetos con los parámetros dinámicos
    // Esto le dice a Next.js: "genera estas páginas en build time"
    return products.map((product: any) => ({
        id: product.id.toString(), // el nombre debe coincide con [ID]
    }));
}

// ========================================
// ESTO ES EL EQUIVALENTE A getStaticProps
// ========================================
const ProductsDetailsPage = async ({ params, }: { params: Promise<{ id: string }> }) => {
    // En Next.js 15, params es una Promise
    const { id } = await params;
    // Obtener los datos del producto específico
    const res = await fetch(`https://fakestoreapi.com/products/${id}`,
        { cache: 'force-cache' }  // estatico
    )

    const product = await res.json();

    return (
        <div className="p-8 max-w-4xl mx-auto">
            <h1 className="text-3xl font-bold mb-4">{product.title}</h1>

            <div className="grid md:grid-cols-2 gap-6">
                <img
                    src={product.image}
                    alt={product.title}
                    className="w-full max-w-md object-contain"
                />
                <div className="space-y-3">
                    <p className="text-3xl text-green-600 font-bold">
                        ${product.price}
                    </p>
                    <p className="text-lg">
                        <strong>Categoría:</strong> {product.category}
                    </p>
                    <span className="text-lg">
                        <strong>Rating:</strong> ⭐ {product.rating.rate}/5
                        ({product.rating.count} reviews)
                    </span>
                    <p className="text-gray-700 mt-4">
                        {product.description}
                    </p>
                </div>
            </div>
            <Link
                href='/products'
                replace
                className="inline-block mt-6 bg-blue-500 text-white px-6 py-2 rounded">
                Volver
            </Link>
        </div>
    )
}

export default ProductsDetailsPage
```

## Cómo funciona

1. **generateStaticParams:**​

- Se ejecuta durante el build (npm run build)

- Retorna un array de objetos con los parámetros dinámicos

- En este caso, generará páginas como: /products/1, /products/2, etc.

- Es el equivalente exacto a

2. **El componente de página:**

- Se ejecuta una vez por cada parámetro retornado por generateStaticParams

- Obtiene los datos específicos del producto

- Es el equivalente exacto a getStaticProps

3. **Resultado: Next.js genera HTML estático para cada producto durante el build.​**

## Diferencias: Estático vs Dinámico vs ISR

### **Estático (force-cache)**

`fetch(url, { cache: 'force-cache' })`

- Se genera una vez en build time

- Nunca cambia hasta el próximo build

- Usa cuando: Contenido que no cambia (documentación, blog posts antiguos)

### **Dinámico (no-store)**

`fetch(url, { cache: 'no-store' })`

- Se genera en cada request

- Siempre está actualizado

- Usa cuando: Dashboards, datos de usuario, contenido en tiempo real
​
### **ISR (revalidate)**

`fetch(url, { next: { revalidate: 60 } })`

- Se genera en build time

- Se regenera automáticamente cada X segundos cuando alguien visita la página

- Usa cuando: Catálogos de productos, feeds de noticias, contenido que cambia periódicamente

## Ejemplo con ISR para Productos

**Si quieres que los productos se actualicen automáticamente cada hora sin hacer rebuild:**

```
// app/products/[id]/page.tsx

export async function generateStaticParams() {
  const res = await fetch('https://api.escuelajs.co/api/v1/products');
  const products = await res.json();
  
  return products.slice(0, 20).map((product: any) => ({
    id: product.id.toString(),
  }));
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const res = await fetch(
    `https://api.escuelajs.co/api/v1/products/${id}`,
    { 
      next: { revalidate: 3600 } // ISR: Se regenera cada hora
    }
  );
  
  const product = await res.json();

  return (
    <div>
      <h1>{product.title}</h1>
      <p>${product.price}</p>
    </div>
  );
}
```

## Con Base de Datos (Futuro)

**Cuando uses una base de datos, el patrón es exactamente igual:**

```
// app/products/[id]/page.tsx
import { db } from '@/lib/db'; // Prisma, Drizzle, etc.

export async function generateStaticParams() {
  // Obtener todos los IDs desde la DB
  const products = await db.product.findMany({
    select: { id: true }
  });

  return products.map((product) => ({
    id: product.id.toString(),
  }));
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  // Consulta a la DB
  const product = await db.product.findUnique({
    where: { id: parseInt(id) }
  });

  return <div>{product.name}</div>;
}
```

### Resumen

- Dashboard con login: Usa cache: 'no-store' (dinámico)

- Productos con rutas dinámicas: Usa generateStaticParams + cache: 'force-cache' (estático)

- Contenido que se actualiza periódicamente: Usa next: { revalidate: X } (ISR)

- generateStaticParams es el nuevo getStaticPaths

- El componente de página es el nuevo getStaticProps

**La estructura de carpetas que tienes (products/[id]/page.tsx) es correcta. Solo asegúrate de que estés usando el App Router (carpeta app/) y no el Pages Router (carpeta pages/).**