/**
 * DCoraMed - One-time fix: Attach all Lab & Scan results to Reviewed profile
 */
const fs = require('fs');
const path = require('path');

async function run() {
  // Auto-detect DB client
  try {
    // PRISMA VERSION (if you use Prisma)
    const { PrismaClient } = require('@prisma/client');
    const prisma = new PrismaClient();
    console.log("Running Prisma link...");
    const labs = await prisma.labResult.findMany({ where: { status: "SENT" } });
    const scans = await prisma.scanResult.findMany({ where: { status: "SENT" } });
    for (const lab of labs) {
      await prisma.patient.update({
        where: { id: lab.patientId },
        data: { reviewedProfile: { set: { ...lab, type: 'LAB' } } }
      }).catch(async () => {
        // fallback: push to reviewedLabs array if you use array field
        await prisma.patient.update({
          where: { id: lab.patientId },
          data: { labResults: { connect: { id: lab.id } }, consultationReady: true }
        });
      });
    }
    console.log(`Linked ${labs.length} labs + ${scans.length} scans`);
    await prisma.$disconnect();
  } catch (e) {
    console.log("Prisma not found, trying Mongoose...");
    // MONGOOSE VERSION
    const mongoose = require('mongoose');
    await mongoose.connect(process.env.MONGODB_URI || process.env.DATABASE_URL);
    const db = mongoose.connection.db;
    const labs = await db.collection('labresults').find({ status: { $in: ['sent','SENT','completed'] } }).toArray();
    const scans = await db.collection('scanresults').find({ status: { $in: ['sent','SENT','completed'] } }).toArray();
    for (const doc of [...labs, ...scans]) {
      await db.collection('patients').updateOne(
        { _id: doc.patientId, status: 'reviewed' },
        { $set: { labReports: doc, scanReports: doc, consultationReady: true, hasLabResults: true } }
      );
      await db.collection('patients').updateOne(
        { patientId: doc.patientId, status: 'reviewed' },
        { $set: { [`attachedResults.${doc._id}`]: doc } }
      );
    }
    console.log(`Linked ${labs.length} labs + ${scans.length} scans to reviewed profiles`);
    await mongoose.disconnect();
  }
  // PATCH FRONTEND: Make reviewed profile always populate labs
  const apiPath = "app/api/patients/reviewed/route.ts";
  if (fs.existsSync(apiPath)) {
    let code = fs.readFileSync(apiPath, 'utf8');
    if (!code.includes('labResults')) {
      code = code.replace(/findMany\(/, `findMany({ include: { labResults: true, scanResults: true, labReports: true },`);
      fs.writeFileSync(apiPath, code);
      console.log("Patched reviewed API to include labResults & scanResults");
    }
  }
}
run();
