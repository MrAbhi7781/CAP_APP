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

  this.on('PATCH', Users, async (req) => {
    const { contactNumber } = req.data;
    const result = await UPDATE(Users).set(req.data).where({ contactNumber });
    return result;
  });


  this.on('exportCSV', async () => {
    const users = await SELECT.from(Users);
    const parser = new Parser();
    return parser.parse(users);
  });


  // READ filter logic for survey entity
  this.on('READ', Users, async (req) => {
     if (req.user.is('Admin')) {
      return SELECT.from(Users);
    }
    if (req.user.is('Admin1')) {
      return SELECT.from(Users).where({ location: ['Dhaka', 'Chattogram', 'Khulna', 'Sylhet'] }).and(`age BETWEEN 15 AND 40`);
    }
     if (req.user.is('Admin2')) {
      return SELECT.from(Users).where({ location: ['Rajshahi', 'Barisal', 'Rangpur', 'Other'] }).and(`age BETWEEN 40 AND 80`);
    }
      return req.reject(403, 'Only Admin1 or Admin2 can view registrations.');

  });
});






