public class PokemonPokiAPI {
	public Integer count;
  	public List<Pok> results;
    
    public class Pok {
        public String id;
        public String name;
        
        public String url {
            get {
                return 'https://pokeapi.co/api/v2/pokemon/' + id + '/';
            }
            private set;
        }
    }
    
}