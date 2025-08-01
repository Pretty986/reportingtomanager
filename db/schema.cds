namespace my.db;

entity Entity1 {
    key psNumber     : String;
    PracticeBaseManager : String; // Added new field below psNumber
    KDM          : String;
    PeoplePartner: String;
    IRM          : String;
}

entity Entity2 {
    key psNumber     : String;
    PracticeBaseManager : String; 
    KDM          : String;
    PeoplePartner: String;
    IRM        : String;

}