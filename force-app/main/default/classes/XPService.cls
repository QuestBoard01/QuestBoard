public with sharing class XPService extends C3C_TriggerService{  //* define o xp de acordo com a dificuldade da missão
    public override void beforeInsert (C3C_TriggerParams triggerParams){
        this.defineMissionXP(triggerParams.newRecords);
    }
    private final Map<String, Decimal> difficultyXP = new Map<String, Decimal>{
        'Easy'       =>   500,
        'Medium'     =>   1000,
        'Hard'       =>   1500,
        'Super Hard' =>   2000
    };
    
    public void defineMissionXP(List<Mission__c> missions){
        for (Mission__c mission : missions){
            if (difficultyXP.containsKey(mission.Difficulty__c)){
                mission.XP__c = difficultyXP.get(mission.Difficulty__c);
            }
        }
    }
}