// app/characters/page.tsx - Lista con ISR

const CharacterMorty = async () => {

    const res = await fetch(
        'https://rickandmortyapi.com/api/character',
        { next: { revalidate: 3600 } } // Regenera cada hora
    )
    const data = await res.json();

    return (
        <div>
            <h1>Rick and Morty Characters</h1>
            <div>
                {data.results.map((char: any) => {
                    return (
                        <div key={char.id}>
                            <h2>{char.name}</h2>
                            <p>{char.species}</p>
                        </div>
                    )
                })}
            </div>
        </div>
    )
}

export default CharacterMorty