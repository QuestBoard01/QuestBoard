public with sharing class MissionStatusService extends C3C_TriggerService { //* Dar xp ao player apos realizar uma missao
    private IPlayerSelector playerSelector = (IPlayerSelector) di_Injector.Org.getInstance('PlayerSelector');
    
    public override void afterUpdate (C3C_TriggerParams triggerParams){
        this.earnXP(triggerParams.newRecords, (Map<Id, MissionPlayer__c>)triggerParams.oldRecordsMap);
    }

    public void earnXP(List<MissionPlayer__c> missionPlayer, Map<Id, MissionPlayer__c> oldMission) {
                        
        Map<Id, Decimal> playersIds = new Map<Id, Decimal>();

        for(MissionPlayer__c mis : missionPlayer){
            MissionPlayer__c oldMis = oldMission.get(mis.Id);

            if(mis.Status__c == 'Completed' && mis.Status__c != oldMis.Status__c){
                if(!playersIds.containsKey(mis.Player__c)) {
                    playersIds.put(mis.Player__c, mis.MissionXP__c);
                } else {
                    playersIds.put(mis.Player__c, playersIds.get(mis.Player__c) + mis.MissionXP__c);
                }
            }
        }

        List<Player__c> players = this.playerSelector.getPlayersByIds(playersIds.keySet());  
        
        for(Player__c player : players) {
            Decimal misXP = playersIds.get(player.Id);
            player.XP__c += misXP;
        }

        update players;
    }

    

}