// app pokemon

const Pokemon = async () => {

    const res = await fetch('https://pokeapi.co/api/v2/pokemon?limit=20')
    const data = await res.json();

    return (
        <div>
            <h1>Pokemon List</h1>
            <ul>
                {data.results.map((pokemon: any) => {
                    return (
                        <li key={pokemon.name}>{pokemon.name}</li>
                    )
                })}
            </ul>
        </div>
    )
}

export default Pokemon

// Este componente es estático por defecto (similar a getStaticProps)

// Opciones de cache en fetch
// Para controlar el comportamiento (estático vs dinámico):


// Comportamiento estático (como getStaticProps)
// const res = await fetch('https://api.com/data', {
//     cache: 'force-cache' // cachea indefinidamente
// });

// Comportamiento dinámico (como getServerSideProps)
// const res = await fetch('https://api.com/data', {
//     cache: 'no-store' // sin cache, siempre fresh
// });
