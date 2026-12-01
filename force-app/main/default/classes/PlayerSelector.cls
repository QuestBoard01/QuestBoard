public with sharing class PlayerSelector extends C3C_AbstractSelector implements IPlayerSelector {
    public override Schema.SObjectType getSObjectType() {
        return Schema.Player__c.SObjectType;
    }

    public override List<Schema.SObjectField> getSObjectFieldList() {
        return new List<Schema.SObjectField>{
            Schema.Player__c.Id,
            Schema.Player__c.Name,
            Schema.Player__c.XP__c
        };
    }

    public List<Player__c> getPlayersByIds(Set<Id> playersIds) {
        fflib_QueryFactory query = newQueryFactory();

        query.setCondition('Id IN :playersIds');

        return Database.query(query.toSOQL());
    }
}