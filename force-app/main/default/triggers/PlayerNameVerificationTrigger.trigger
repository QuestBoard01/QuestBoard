trigger PlayerNameVerificationTrigger on Player__c (before update) {
    PlayerInfoService.PlayerInfoService();

    for(Player__c play : Trigger.new){
        if(playName = name){
            
        }
        
    }
}