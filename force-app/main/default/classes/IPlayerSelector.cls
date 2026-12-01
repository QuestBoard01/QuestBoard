public interface IPlayerSelector {
    List<Player__c> getPlayersByIds (Set<Id> playersIds);
}