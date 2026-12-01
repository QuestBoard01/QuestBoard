public with sharing class RewardSelector extends C3C_AbstractSelector implements IRewardSelector{
    public override Schema.SObjectType getSObjectType(){
        return Schema.Reward__c.SObjectType;
    }

    public override List<Schema.SObjectField> getSObjectFieldList(){
        return new List<Schema.SObjectField>{
            Schema.Reward__c.Number__c
        };
    }

    public List<Reward__c> getRewardsByPlayerId(Id playerId){
        fflib_QueryFactory query = newQueryfactory();

        query.setCondition('Player__c=:player.Id');

        return Database.query(query.toSOQL());  
    }
}
