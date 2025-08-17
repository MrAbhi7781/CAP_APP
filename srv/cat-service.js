const cds = require('@sap/cds');
const { Parser } = require('json2csv');

module.exports = cds.service.impl(async function () {
  const { Users } = this.entities;
  
this.on('CREATE', Users, async (req) => {
  const { name, age, gender, location, contactNumber, skill, interests } = req.data;

  // Optional: validate data
  if (!name || !contactNumber) {
    return req.reject(400, "Name and ContactNumber are required.");
  }

  const result = await cds.run(INSERT.into(Users).entries(req.data));
  return result;
});
this.on('PATCH', 'Users', async (req) => {
  const { contactNumber } = req.data;
  const result = await UPDATE(Users).set(req.data).where({ contactNumber });
  return result;
});


  this.on('exportCSV', async () => {
    const users = await SELECT.from(Users);
    const parser = new Parser();
    return parser.parse(users);
  });
});



//   // READ filter logic for survey entity
//   this.before('READ', survey, async (req) => {
//     if (req.user.is('Admin1')) {
//       req.query.where({
//         ageGroup: { in: ['15to25', '25to35'] },
//         city: { in: ['Sylhet', 'Khulna'] }
//       });
//     } else if (req.user.is('Admin2')) {
//       req.query.where({
//         ageGroup: { in: ['35to45', '45to55'] },
//         city: { in: ['Chattogram', 'Dhaka'] }
//       });
//     } else {
//       return req.reject(403, 'Only Admin1 or Admin2 can view registrations.');
//     }
//   });
// });
