// Para Base de Datos Futura
// Cuando uses una base de datos (Prisma, Drizzle, etc.), el mismo principio aplica

const ProductsPage = () => {
    // consulta directa en el server components
    const products = await db.product.findMany({
        where: { active: true }
    })

    return (
        <div>
            {products.map(product => {
                return (
                    <div key={product.id}>{product.name}</div>
                )
            })}
        </div>
    )
}

export default ProductsPage

// Puedes controlar el caching usando unstable_cache de Next.js o las opciones de fetch para APIs externas