public with sharing class PokeApiGraphQLService {
    private static final String ENDPOINT = 'https://graphql.pokeapi.co/v1beta2';

    private static final Map<Integer, List<String>> STARTERS_BY_GEN = new Map<Integer, List<String>>{
        1 => new List<String>{ 'bulbasaur', 'charmander', 'squirtle' },
        2 => new List<String>{ 'chikorita', 'cyndaquil', 'totodile' },
        3 => new List<String>{ 'treecko', 'torchic', 'mudkip' },
        4 => new List<String>{ 'turtwig', 'chimchar', 'piplup' },
        5 => new List<String>{ 'snivy', 'tepig', 'oshawott' },
        6 => new List<String>{ 'chespin', 'fennekin', 'froakie' },
        7 => new List<String>{ 'rowlet', 'litten', 'popplio' },
        8 => new List<String>{ 'grookey', 'scorbunny', 'sobble' },
        9 => new List<String>{ 'sprigatito', 'fuecoco', 'quaxly' }
    };

    private static final String STARTERS_QUERY =
        'query GetStarters($names: [String!]) {' +
        '  pokemon(where: { name: { _in: $names } }) {' +
        '    id' +
        '    name' +
        '    height' +
        '    weight' +
        '    pokemontypes {' +
        '      type {' +
        '        id' +
        '        name' +
        '      }' +
        '    }' +
        '    pokemonstats {' +
        '      base_stat' +
        '      stat {' +
        '        id' +
        '        name' +
        '      }' +
        '    }' +
        '  }' +
        '}';



    public static PokemonPokiAPI getGenStartersRawJson(Integer gen) {
        List<String> names = STARTERS_BY_GEN.get(gen);
        if (names == null || names.isEmpty()) {
            throw new IllegalArgumentException('Geração inválida: ' + gen);
        }

        Map<String, Object> variables = new Map<String, Object>{
            'names' => names
        };

        Map<String, Object> payload = new Map<String, Object>{
            'query' => STARTERS_QUERY,
            'variables' => variables
        };

        HttpRequest req = new HttpRequest();
        req.setEndpoint(ENDPOINT);
        req.setMethod('POST');
        req.setHeader('Content-Type', 'application/json');
        req.setTimeout(15000);
        req.setBody(JSON.serialize(payload));

        Http http = new Http();
        HttpResponse res = http.send(req);

        if (res.getStatusCode() != 200) {
            throw new CalloutException(
                'Falha no callout GraphQL. Status: ' + res.getStatusCode() + ' | Body: ' + res.getBody()
            );
        }

        return fromGraphQLJson(res.getBody());
    }

    public static PokemonPokiAPI fromGraphQlJson(String jsonBody) {
        PokemonPokiAPI dto = new PokemonPokiAPI();
        dto.results = new List<PokemonPokiAPI.Pok>();

        if (String.isBlank(jsonBody)) {
            dto.count = 0;
            return dto;
        }

        Map<String, Object> root = (Map<String, Object>) JSON.deserializeUntyped(jsonBody);
        Map<String, Object> data = root != null ? (Map<String, Object>) root.get('data') : null;
        List<Object> pokemonList = data != null ? (List<Object>) data.get('pokemon') : null;

        if (pokemonList != null) {
            for (Object itemObj : pokemonList) {
                Map<String, Object> pMap = (Map<String, Object>) itemObj;
                if (pMap == null) continue;

                PokemonPokiAPI.Pok pok = new PokemonPokiAPI.Pok();
                pok.id = pMap.get('id') != null ? String.valueOf(pMap.get('id')) : null;
                pok.name = (String) pMap.get('name');
                dto.results.add(pok);
            }
        }

        dto.count = dto.results.size();
        return dto;
    }
}