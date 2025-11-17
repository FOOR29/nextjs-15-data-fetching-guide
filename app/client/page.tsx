'use client'
import useSWR from 'swr'

const fetcher = (url: string) => fetch(url).then(r => r.json());

const ClientPokemon = () => {

    const { data, error, isLoading } = useSWR(
        'https://pokeapi.co/api/v2/pokemon',
        fetcher
    )

    if (isLoading) return <div>Loading...</div>;
    if (error) return <div>Error</div>;

    return (
        <div>{/* render data */}</div>
    )
}

export default ClientPokemon

// Este enfoque es útil para datos que necesitan actualizarse sin recargar la página