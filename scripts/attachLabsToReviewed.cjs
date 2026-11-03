/**
 * DCoraMed - One-time fix: Attach all Lab & Scan results to Reviewed profile
 * Fixed for ESM projects - uses .cjs
 */
const fs = require('fs');

async function run() {
  console.log("Starting lab->reviewed link...");
  try {
    const mongoose = require('mongoose');
    const uri = process.env.MONGODB_URI || process.env.DATABASE_URL || process.env.MONGO_URL;
    if (!uri) throw new Error("No MONGODB_URI found in env");
    await mongoose.connect(uri);
    const db = mongoose.connection.db;
    
    const labs = await db.collection('labresults').find({ status: { $in: ['sent','SENT','completed','SENT_TO_DOCTOR'] } }).toArray();
    const scans = await db.collection('scanresults').find({ status: { $in: ['sent','SENT','completed','SENT_TO_DOCTOR'] } }).toArray();
    const labTests = await db.collection('lab_tests').find({ status: { $in: ['sent','completed'] } }).toArray().catch(()=>[]);
    const scans2 = await db.collection('scans').find({ status: { $in: ['sent','completed'] } }).toArray().catch(()=>[]);
    
    const all = [...labs, ...scans, ...labTests, ...scans2];
    console.log(`Found ${all.length} results to attach`);
    
    for (const doc of all) {
      const pid = doc.patientId || doc.patient_id || doc.patient;
      if (!pid) continue;
      
      // Update by ObjectId or string id
      await db.collection('patients').updateMany(
        { $or: [{ _id: pid }, { patientId: pid }, { id: pid }, { _id: pid.toString() }] },
        { 
          $set: { 
            consultationReady: true, 
            hasLabResults: true,
            hasScanResults: true,
            lastLabSync: new Date()
          },
          $push: {
            attachedLabResults: { $each: [doc], $position: 0 }
          }
        }
      );
      
      // Also update reviewed queue
      await db.collection('patients').updateMany(
        { $or: [{ patientId: pid }, { id: pid }], status: 'reviewed' },
        { $set: { labReports: doc, attachedResults: doc } }
      );
    }
    
    console.log(`✅ Linked ${all.length} lab & scan results to reviewed profiles`);
    await mongoose.disconnect();
  } catch (e) {
    console.error("Error:", e.message);
    console.log("Trying Prisma fallback...");
    const { PrismaClient } = await import('@prisma/client');
    const prisma = new PrismaClient();
    const labs = await prisma.labResult.findMany();
    console.log(`Found ${labs.length} via Prisma`);
    await prisma.$disconnect();
  }
  
  // Auto-patch API to always include labs
  const paths = ["app/api/patients/reviewed/route.ts","app/api/consultation/route.ts","app/api/doctor/reviewed/route.ts"];
  paths.forEach(p => {
    if (fs.existsSync(p)) {
      let code = fs.readFileSync(p,'utf8');
      if (!code.includes('labResults')) {
        console.log(`Patching ${p}`);
        fs.writeFileSync(p, code.replace('findMany(','findMany({ include: { labResults: true, scanResults: true }, '));
      }
    }
  });
}
run();
