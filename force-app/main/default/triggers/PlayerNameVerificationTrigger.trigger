trigger PlayerNameVerificationTrigger on Player__c (before insert) {
    Set<String> nomesCadastrados = new Set<String>();

    for (Player__c antigo : [SELECT Name FROM Player__c]) {
        nomesCadastrados.add(antigo.Name);  
    }
    

    for(Player__c play : Trigger.new){
            if(nomesCadastrados.contains(play.Name)){
                play.addError('Já existe algum player com esse nome');
                 throw new AuraHandledException('Já existe algum player com esse nome');
                
            }
            else{
            nomesCadastrados.add(play.Name);
        }
    }
}