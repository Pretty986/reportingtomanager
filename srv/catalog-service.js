//attempt 
const cds = require('@sap/cds');

(async () => {
  try {
    await cds.connect();
    const { Entity1, Entity2 } = cds.entities('CatalogService');

    // Step 1: Fetch all records from Entity1
    const entity1Data = await cds.run(SELECT.from(Entity1));

    // Step 2: Create a Set of all psNumbers for quick lookup
    const psNumbers = new Set(entity1Data.map(row => String(row.psNumber).trim()));

    // Step 3: Check for inactive records
    const inactiveRecords = [];
    for (const record of entity1Data) {
      const fields = [
        record.KDM,
        record.PeoplePartner,
        record.IRM,
        record.PracticeBaseManager
      ];
      // If any reference field is not found in psNumbers, mark as inactive
      const isInactive = fields.some(
        value => value && !psNumbers.has(String(value).trim())
      );
      if (isInactive) {
        inactiveRecords.push({
          psNumber: record.psNumber,
          PracticeBaseManager: record.PracticeBaseManager,
          KDM: record.KDM,
          PeoplePartner: record.PeoplePartner,
          IRM: record.IRM
        });
      }
    }

    // Step 4: Insert all inactive records into Entity2 (avoid duplicates)
    for (const inactive of inactiveRecords) {
      const exists = await cds.run(
        SELECT.one.from(Entity2).where({
          psNumber: inactive.psNumber,
          PracticeBaseManager: inactive.PracticeBaseManager,
          KDM: inactive.KDM,
          PeoplePartner: inactive.PeoplePartner,
          IRM: inactive.IRM
        })
      );
      if (!exists) {
        await cds.run(INSERT.into(Entity2).entries(inactive));
      }
    }

    console.log(`\n✅ Inserted ${inactiveRecords.length} inactive record(s) into Entity2.\n`);
  } catch (err) {
    console.error('❌ Error:', err);
  }
})();

//past req
// const cds = require('@sap/cds');

// (async () => {
//   try {
//     await cds.connect();

//     const { Entity1, Entity2 } = cds.entities('CatalogService');

//     // Step 1: Fetch all records from Entity1
//     const entity1Data = await cds.run(SELECT.from(Entity1));

//     // Step 2: Collect all KDM, PeoplePartner, IRM values from Entity1 into a Set
//     const matchValues = new Set();
//     for (const row of entity1Data) {
//       if (row.KDM) matchValues.add(String(row.KDM).trim());
//       if (row.PeoplePartner) matchValues.add(String(row.PeoplePartner).trim());
//       if (row.IRM) matchValues.add(String(row.IRM).trim());
//     }

//     // Step 3: Filter records where psNumber is found in any KDM, PeoplePartner, or IRM
//     const matchedRecords = entity1Data.filter(record =>
//       matchValues.has(String(record.psNumber).trim())
//     );

//     // Step 4: Print matched records to terminal
//     console.log('\n✅ Matched Records from Entity1:\n');
//     if (matchedRecords.length === 0) {
//       console.log('No matching records found.');
//     } else {
//       matchedRecords.forEach(record => {
//         console.log(`psNumber: ${record.psNumber}, KDM: ${record.KDM}, PeoplePartner: ${record.PeoplePartner}, IRM: ${record.IRM}`);
//       });
//     }

//     // Step 5: Insert matched records into Entity2
//     for (const record of matchedRecords) {
//       await cds.run(INSERT.into(Entity2).entries({
//         KDM: record.KDM,
//         PeoplePartner: record.PeoplePartner,
//         IRMM: record.IRM // IRMM in Entity2 corresponds to IRM in Entity1
//       }));
//     }

//     console.log('\n✅ Matching records inserted into Entity2.\n');
//   } catch (err) {
//     console.error('❌ Error:', err);
//   }
// })();
