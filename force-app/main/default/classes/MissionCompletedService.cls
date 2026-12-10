public with sharing class MissionCompletedService {
    @AuraEnabled
    public static void completarMission(Id playerId, String missionId) {
        if (playerId == null || String.isBlank(missionId)) {
            throw new AuraHandledException('Jogador ou missão inválidos.');
        }

        List<MissionPlayer__c> missoesCompletas = [
            SELECT Id, Status__c
            FROM MissionPlayer__c
            WHERE Player__c = :playerId
              AND Mission__c = :missionId
            LIMIT 1
        ];

        if (missoesCompletas.isEmpty()) {
            throw new AuraHandledException('Registro de missão do jogador não encontrado.');
        }

        MissionPlayer__c mp = missoesCompletas[0];
        if (mp.Status__c != 'Completed') {
            mp.Status__c = 'Completed';
            update mp; // Dispara o afterUpdate do MissionStatusService
        }
    }
}