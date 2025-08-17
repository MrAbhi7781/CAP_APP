using {upskill as db} from '../db/data-model';

service UpskillService {

  entity Users as projection on db.Users;

  annotate Users with @restrict: [
    {
      grant: 'READ',
      to   : 'Admin1'
    },
    {
      grant: 'READ',
      to   : 'Admin2'
    },
    {
      grant: '*',
      to   : 'Admin'
    },
    {
      grant: 'WRITE',
      to   : 'writer'
    }
  ];

}