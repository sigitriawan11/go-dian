import * as dotenv from "dotenv";
dotenv.config();

import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Seeding database...");

  // Seed admin user
  const hashedPassword = await bcrypt.hash("admin123", 12);
  const admin = await prisma.user.upsert({
    where: { email: "admin@godian.com" },
    update: {},
    create: {
      email: "admin@godian.com",
      password: hashedPassword,
      name: "Admin",
    },
  });
  console.log("✅ Admin user created:", admin.email);

  // Seed employees
  const employees = await Promise.all([
    prisma.employee.upsert({
      where: { email: "andi@team.com" },
      update: {},
      create: { name: "Andi Saputra", email: "andi@team.com", phone: "081234567890", balance: 150000 },
    }),
    prisma.employee.upsert({
      where: { email: "budi@team.com" },
      update: {},
      create: { name: "Budi Raharjo", email: "budi@team.com", phone: "081234567891", balance: 8000 },
    }),
    prisma.employee.upsert({
      where: { email: "citra@team.com" },
      update: {},
      create: { name: "Citra Wulandari", email: "citra@team.com", phone: "081234567892", balance: 0 },
    }),
    prisma.employee.upsert({
      where: { email: "dian@team.com" },
      update: {},
      create: { name: "Dian Hermawan", email: "dian@team.com", phone: "081234567893", balance: 75000 },
    }),
    prisma.employee.upsert({
      where: { email: "eko@team.com" },
      update: {},
      create: { name: "Eko Prasetyo", email: "eko@team.com", phone: "081234567894", balance: 200000 },
    }),
  ]);
  console.log(`✅ ${employees.length} employees created`);

  const employeePassword = await bcrypt.hash("karyawan123", 12);
  await Promise.all([
    prisma.user.upsert({
      where: { email: "andi@team.com" },
      update: {},
      create: { email: "andi@team.com", password: employeePassword, name: "Andi Saputra", role: "EMPLOYEE", employeeId: employees[0].id },
    }),
    prisma.user.upsert({
      where: { email: "budi@team.com" },
      update: {},
      create: { email: "budi@team.com", password: employeePassword, name: "Budi Raharjo", role: "EMPLOYEE", employeeId: employees[1].id },
    }),
    prisma.user.upsert({
      where: { email: "citra@team.com" },
      update: {},
      create: { email: "citra@team.com", password: employeePassword, name: "Citra Wulandari", role: "EMPLOYEE", employeeId: employees[2].id },
    }),
    prisma.user.upsert({
      where: { email: "dian@team.com" },
      update: {},
      create: { email: "dian@team.com", password: employeePassword, name: "Dian Hermawan", role: "EMPLOYEE", employeeId: employees[3].id },
    }),
    prisma.user.upsert({
      where: { email: "eko@team.com" },
      update: {},
      create: { email: "eko@team.com", password: employeePassword, name: "Eko Prasetyo", role: "EMPLOYEE", employeeId: employees[4].id },
    }),
  ]);
  console.log("✅ 5 employee user accounts created");

  // Seed vendors
  const vendors = await Promise.all([
    prisma.vendor.upsert({
      where: { name_location: { name: "Warteg Bu Sari", location: "Jakarta Selatan" } },
      update: {},
      create: { name: "Warteg Bu Sari", location: "Jakarta Selatan", phone: "021-1234567", address: "Jl. Melawai Raya No. 15, Jakarta Selatan" },
    }),
    prisma.vendor.upsert({
      where: { name_location: { name: "Warteg Bu Sari", location: "Depok" } },
      update: {},
      create: { name: "Warteg Bu Sari", location: "Depok", phone: "021-7654321", address: "Jl. Margonda Raya No. 88, Depok" },
    }),
    prisma.vendor.upsert({
      where: { name_location: { name: "Padang Maju", location: "Bandung" } },
      update: {},
      create: { name: "Padang Maju", location: "Bandung", phone: "022-1234567", address: "Jl. Dago No. 45, Bandung" },
    }),
    prisma.vendor.upsert({
      where: { name_location: { name: "Bakso Solo", location: "Surabaya" } },
      update: {},
      create: { name: "Bakso Solo", location: "Surabaya", phone: "031-9876543", address: "Jl. Pemuda No. 12, Surabaya" },
    }),
    prisma.vendor.upsert({
      where: { name_location: { name: "Ayam Geprek Juara", location: "Jakarta Pusat" } },
      update: {},
      create: { name: "Ayam Geprek Juara", location: "Jakarta Pusat", phone: "021-5556789", address: "Jl. Thamrin No. 5, Jakarta Pusat" },
    }),
  ]);
  console.log(`✅ ${vendors.length} vendors created`);

  // Helper: find by index
  const [andi, budi, citra, dian, eko] = employees;
  const [wartegJaksel, wartegDepok, padangBandung, baksoSby, ayamGeprek] = vendors;

  // Create orders
  console.log("📦 Creating orders...");

  // 4 COMPLETED + PAID (balance was sufficient)
  const order1 = await prisma.order.create({
    data: {
      employeeId: andi.id,
      vendorId: wartegJaksel.id,
      items: "Nasi goreng + es teh manis",
      price: 25000,
      status: "COMPLETED",
      paymentStatus: "PAID",
      notes: "No spicy",
      orderedAt: new Date(Date.now() - 6 * 24 * 60 * 60 * 1000),
    },
  });

  const order2 = await prisma.order.create({
    data: {
      employeeId: dian.id,
      vendorId: padangBandung.id,
      items: "Rendang + nasi putih + es jeruk",
      price: 35000,
      status: "COMPLETED",
      paymentStatus: "PAID",
      orderedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
    },
  });

  const order3 = await prisma.order.create({
    data: {
      employeeId: eko.id,
      vendorId: ayamGeprek.id,
      items: "Ayam geprek level 3 + nasi",
      price: 28000,
      status: "COMPLETED",
      paymentStatus: "PAID",
      orderedAt: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000),
    },
  });

  const order4 = await prisma.order.create({
    data: {
      employeeId: andi.id,
      vendorId: baksoSby.id,
      items: "Bakso jumbo 2 porsi",
      price: 30000,
      status: "COMPLETED",
      paymentStatus: "PAID",
      orderedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
    },
  });

  // 3 COMPLETED + UNPAID (balance insufficient)
  const order5 = await prisma.order.create({
    data: {
      employeeId: budi.id,
      vendorId: wartegJaksel.id,
      items: "Nasi pecel + tempe goreng",
      price: 20000,
      status: "COMPLETED",
      paymentStatus: "UNPAID",
      orderedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
    },
  });

  const order6 = await prisma.order.create({
    data: {
      employeeId: citra.id,
      vendorId: padangBandung.id,
      items: "Soto ayam + kerupuk + es teh",
      price: 22000,
      status: "COMPLETED",
      paymentStatus: "UNPAID",
      orderedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
    },
  });

  const order7 = await prisma.order.create({
    data: {
      employeeId: budi.id,
      vendorId: ayamGeprek.id,
      items: "Ayam geprek level 1",
      price: 18000,
      status: "COMPLETED",
      paymentStatus: "UNPAID",
      orderedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
    },
  });

  // 2 PENDING
  await prisma.order.create({
    data: {
      employeeId: dian.id,
      vendorId: wartegDepok.id,
      items: "Nasi kuning + opor ayam",
      status: "PENDING",
      paymentStatus: "UNPAID",
      orderedAt: new Date(Date.now() - 2 * 60 * 60 * 1000),
    },
  });

  await prisma.order.create({
    data: {
      employeeId: eko.id,
      vendorId: baksoSby.id,
      items: "Bakso malang spesial",
      status: "PENDING",
      paymentStatus: "UNPAID",
      orderedAt: new Date(Date.now() - 1 * 60 * 60 * 1000),
    },
  });

  // 1 CANCELLED
  await prisma.order.create({
    data: {
      employeeId: citra.id,
      vendorId: wartegJaksel.id,
      items: "Gado-gado",
      price: 15000,
      status: "CANCELLED",
      paymentStatus: "UNPAID",
      notes: "Vendor closed",
      orderedAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
    },
  });

  console.log("✅ 10 orders created");

  // Create payment records for unpaid completed orders
  // order5: Budi — proof uploaded (PENDING verification)
  await prisma.payment.create({
    data: {
      orderId: order5.id,
      amount: 20000,
      status: "PENDING",
      proofUrl: null, // No proof uploaded yet initially
    },
  });

  // order6: Citra — proof uploaded (PENDING verification)
  await prisma.payment.create({
    data: {
      orderId: order6.id,
      amount: 22000,
      status: "PENDING",
      proofUrl: null,
    },
  });

  // order7: Budi — no proof yet
  await prisma.payment.create({
    data: {
      orderId: order7.id,
      amount: 18000,
      status: "PENDING",
      proofUrl: null,
    },
  });

  console.log("✅ 3 payment records created");
  console.log("\n🎉 Database seeding completed!");
  console.log("\n📝 Login credentials:");
  console.log("   Email:    admin@godian.com");
  console.log("   Password: admin123");
  console.log("   Employee login (e.g.): andi@team.com / karyawan123");

  // Suppress unused variable warnings
  void order1; void order2; void order3; void order4;
}

main()
  .catch((e) => {
    console.error("❌ Seeding failed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
