trigger MissionPlayerTrigger on MissionPlayer__c (before insert, before update, before delete, after insert, after update, after delete, after undelete) {
    C3C_TriggerFactory.executeByTriggerConfigDeveloperName('MissionPlayerTrigger');
}