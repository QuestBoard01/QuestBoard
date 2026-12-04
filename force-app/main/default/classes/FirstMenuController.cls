public with sharing class FirstMenuController { //* Criar um player ao criar novo jogo e definir 3 pokemons para cada novo player
    
    @AuraEnabled
    public static List<Reward__c> newGame(String playerName) {
        Integer maximo = 450;
        Integer minimo = 1;
        
        Integer random = Math.floor(Math.random() * (maximo - minimo + 1)).intValue() + minimo;
        
        Http newHttp = new Http();
        HttpRequest newRequest = new HttpRequest();
        newRequest.setEndpoint('https://pokeapi.co/api/v2/pokemon?limit=3&offset=' + random);
        newRequest.setMethod('GET');
        
        HttpResponse response = newHttp.send(newRequest);
        PokemonPokiAPI data = (PokemonPokiAPI) JSON.deserialize(response.getBody(), PokemonPokiAPI.class);
            
        List<Reward__c> rewards = convertDataIntegrationInRewards(data);
        
        Player__c play = new Player__c(
            Name = playerName
        );

        insert play;

        for(Reward__c rew : rewards)    
        {
            rew.Player__c = play.Id;
        }

        system.debug(rewards);
        return rewards; // Necessário para compilar o método com retorno
    }
    
    
    public static Integer getNumber(String url){
        
        String semBarra = url.removeEnd('/');
        String idTexto = semBarra.substringAfterLast('/');
        Integer pokemonId = Integer.valueOf(idTexto);
        return pokemonId;
        
    }
    
    private static List<Reward__c> convertDataIntegrationInRewards(PokemonPokiAPI apiResponse)
    {
        List<Reward__c> rewards = new List<Reward__c>();
        
        
        for (PokemonPokiAPI.Pok pokemon : apiResponse.results)
        {
        
            Http newHttp = new Http();
            
            HttpRequest spriteRequest = new HttpRequest();
            spriteRequest.setEndpoint(pokemon.url);
            spriteRequest.setMethod('GET');
            
            HttpResponse spriteResponse = newHttp.send(spriteRequest);
            
            PokemonDetailResponse spriteDetailResponse = (PokemonDetailResponse) JSON.deserialize(spriteResponse.getBody(), PokemonDetailResponse.class);
            
            System.debug(spriteDetailResponse.sprites.other.showdown.front_default);
            
            Reward__c reward = new Reward__c(
                Name = pokemon.name,
                Number__c = getNumber(pokemon.url),
                Image__c = spriteDetailResponse.sprites.other.showdown.front_default
            );
            rewards.add(reward);
        }
        
        // System.debug(pokes);
        return rewards; // Necessário para compilar o método com retorno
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