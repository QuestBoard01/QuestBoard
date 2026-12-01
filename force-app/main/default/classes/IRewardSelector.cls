public interface IRewardSelector {
    List<Reward__c> getRewardsByPlayerId (Id playerId);
}