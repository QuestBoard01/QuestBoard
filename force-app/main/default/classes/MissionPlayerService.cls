public with sharing class MissionPlayerService { //* criar um metodo para a adicionar a missao no player
    @AuraEnabled
    public static MissionPlayer__c assignMissionToPlayer(Id player, Id missionId) {
        system.debug(missionId);
        
        List<Mission__c> queryPlayer = [SELECT Name, Id, Status__c FROM Mission__c WHERE Status__c = 'Pending' AND Id = :missionId LIMIT 1];
        
        if(queryPlayer.isEmpty()){
            throw new AuraHandledException('Missão não encontrada ou indisponível.');
        }
        
        MissionPlayer__c missions = new MissionPlayer__c(
            Mission__c = missionId,
            Player__c = player
            );
        
        insert missions;
        return missions;
    }

// %     @AuraEnabled
// % public static Id getPrimeiraMissaoId() {
// %     List<Mission__c> lista = [
// %         SELECT Id FROM Mission__c
// %         WHERE Name = 'O Primeiro Treino' AND Status__c = 'Pending'
// %         LIMIT 1
// %     ];
// %     return lista.isEmpty() ? null : lista[0].Id;
}

