
const CharacterPage = async ({ params }: { params: { id: string } }) => {

    const res = await fetch(
        `https://rickandmortyapi.com/api/character/${params.id}`,
        {
            next: { revalidate: 60 } // se regenera cada 60s
        }
    );
    const characater = await res.json();

    return (
        <div>
            <h1>{characater.name}</h1>
            <p>Status: {characater.status}</p>
        </div>
    )
}

export default CharacterPage