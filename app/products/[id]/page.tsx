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


