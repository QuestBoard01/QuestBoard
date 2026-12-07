public with sharing class FirstMenuController { //* Criar um player ao criar novo jogo e definir 3 pokemons para cada novo player

    @AuraEnabled
    public static List<Reward__c> newGame(String playerName) {
        Integer maximo = 9;
        Integer minimo = 1;
        if (String.isBlank(playerName)) {
            throw new AuraHandledException('Informe o nome do jogador para iniciar.');
        }

        Integer random = Math.floor(Math.random() * (maximo - minimo + 1)).intValue() + minimo;
        

        // Http newHttp = new Http();
        // HttpRequest newRequest = new HttpRequest();
        // newRequest.setEndpoint('https://pokeapi.co/api/v2/pokemon?limit=3&offset=' + random);
        // newRequest.setMethod('GET');
        
        // HttpResponse response = newHttp.send(newRequest);
        // if (response.getStatusCode() != 200) {
        //     throw new AuraHandledException('Não foi possível buscar os Pokémon na PokéAPI.');
        // }

        // PokemonPokiAPI data = (PokemonPokiAPI) JSON.deserialize(response.getBody(), PokemonPokiAPI.class);

        PokemonPokiAPI data = PokeApiGraphQLService.getGenStartersRawJson(random);

        // Faz os callouts primeiro para não dar "uncommitted work pending" antes do insert
        List<Reward__c> rewards = convertDataIntegrationInRewards(data, new Http());

        Player__c play = new Player__c(
            Name = playerName.trim()
        );
        insert play;

        for (Reward__c rew : rewards) {
            rew.Player__c = play.Id;
        }

        System.debug(rewards);
        return rewards;
    }

    @AuraEnabled
    public static void saveStarter(Reward__c reward) {
        if (reward == null || reward.Player__c == null) {
            throw new AuraHandledException('Pokémon ou jogador inválido.');
        }

        insert reward;
    }

    public static Integer getNumber(String url) {
        if (String.isBlank(url)) {
            return null;
        }
        String semBarra = url.removeEnd('/');
        String idTexto = semBarra.substringAfterLast('/');
        return idTexto.isNumeric() ? Integer.valueOf(idTexto) : null;
    }

    private static List<Reward__c> convertDataIntegrationInRewards(PokemonPokiAPI apiResponse, Http newHttp) {
        List<Reward__c> rewards = new List<Reward__c>();
        if (apiResponse == null || apiResponse.results == null) {
            return rewards;
        }

        for (PokemonPokiAPI.Pok pokemon : apiResponse.results) {
            HttpRequest spriteRequest = new HttpRequest();
            spriteRequest.setEndpoint(pokemon.url);
            spriteRequest.setMethod('GET');

            HttpResponse spriteResponse = newHttp.send(spriteRequest);
            if (spriteResponse.getStatusCode() != 200) {
                continue;
            }

            PokemonDetailResponse spriteDetailResponse = (PokemonDetailResponse) JSON.deserialize(
                spriteResponse.getBody(),
                PokemonDetailResponse.class
            );

            String spriteUrl = spriteDetailResponse.sprites != null
                && spriteDetailResponse.sprites.other != null
                && spriteDetailResponse.sprites.other.showdown != null
                ? spriteDetailResponse.sprites.other.showdown.front_default
                : null;

            Reward__c reward = new Reward__c(
                Name = pokemon.name.capitalize(),
                Number__c = getNumber(pokemon.url),
                Image__c = spriteUrl
            );
            rewards.add(reward);
        }
        return rewards;
    }

    // SUB-Classes
    public class PokemonDetailResponse {
        public Sprite sprites;
    }

    public class Sprite {
        public Other other;
    }

    public class Other {
        public Showdown showdown;
    }

    public class Showdown {
        public String front_default;
    }
}