public with sharing class PlayerInfoService {
    
    public class PlayerData {
        @AuraEnabled public Player__c player;
        @AuraEnabled public List<Reward__c> pokemons;
    }
    
    @AuraEnabled
    public static PlayerData getPlayerInfo(String playerName) {
        if (String.isBlank(playerName)) {
            throw new AuraHandledException('Digite um nome.');
        }
        
        List<Player__c> player = [SELECT Name, XP__c, Level__c FROM Player__c WHERE Name = :playerName LIMIT 1];
        
        if (player.isEmpty()) {
            throw new AuraHandledException('Jogador não encontrado.');
        }
        
        PlayerData data = new PlayerData();
        data.player = player[0];
        data.pokemons = [SELECT Id, Name, Number__c FROM Reward__c WHERE Player__c = :player[0].Id];
        
        return data;
    }
}