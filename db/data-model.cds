// db/schema.cds
namespace upskill;


entity Users {
  ID               : UUID;
  name             : String;              // fullName
  dob              : String;               // dob
  age              : Integer;               // Age
  gender           : String;              // gender
  location         : String;              // address with PIN
  key contactNumber: String;              // contact
  email            : String;              // email
  idProof          : String;              // idProof
  maritalStatus    : String;              // maritalStatus
  familyMembers    : Integer;             // number of family members
  occupation       : String;              // occupation
  income           : Decimal(10,2);       // monthly income
  education        : String;              // education level
  joiningAs        : String;              // joiningAs
  supportNeeded    : String;              // supportNeeded (textarea)
  languages        : String;              // languages known
  skills           : String;              // skills
  availability     : String;              // availability
  emergencyName    : String;              // emergency contact name
  emergencyRelation: String;              // relationship
  emergencyContact : String;              // emergency contact number
  interests        : String;              // optional: inferred from supportNeeded or hobbies
  NOG              : String;              //  NGO Name
  createdAt        : Timestamp;
}



