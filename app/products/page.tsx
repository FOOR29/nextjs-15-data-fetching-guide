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