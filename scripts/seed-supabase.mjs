import pg from "pg";
import bcrypt from "bcrypt";

const { Client } = pg;
const client = new Client({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false },
});
await client.connect();

const hash = await bcrypt.hash("MaderArteAdrianDarian", 12);
await client.query(
  `INSERT INTO admins (email, password_hash, name) VALUES ($1, $2, $3) ON CONFLICT (email) DO UPDATE SET password_hash = EXCLUDED.password_hash, name = EXCLUDED.name`,
  ["MaderArteAD2026@gmail.com", hash, "Admin Mader_Arte"]
);
console.log("Admin seeded: MaderArteAD2026@gmail.com");

const cats = [
  ["Cocinas", "cocinas", "Muebles de cocina a medida", 0],
  ["Placares y Vestidores", "placares", "Organizadores de ropa", 1],
  ["Living y Comedor", "living", "Muebles para espacios sociales", 2],
  ["Oficina", "oficina", "Muebles para espacio de trabajo", 3],
  ["Baños", "banos", "Vanitorios y muebles de baño", 4],
];
for (const [name, slug, description, sortOrder] of cats) {
  await client.query(
    `INSERT INTO categories (name, slug, description, sort_order) VALUES ($1, $2, $3, $4) ON CONFLICT (slug) DO NOTHING`,
    [name, slug, description, sortOrder]
  );
}
console.log("Categories seeded");

const services = [
  ["Cocinas a Medida", "Cocinas integrales con materiales de primera calidad.", "kitchen", 0],
  ["Placares y Vestidores", "Organizadores de ropa a medida.", "wardrobe", 1],
  ["Living y Comedor", "Mesas, sillas y bibliotecas.", "living", 2],
  ["Espacios de Trabajo", "Escritorios y oficinas completas.", "office", 3],
  ["Baños y Vanitorios", "Vanitorios y gabinetes de baño.", "bathroom", 4],
  ["Proyectos Comerciales", "Locales y restaurantes.", "tool", 5],
];
for (const [title, description, icon, sortOrder] of services) {
  await client.query(
    `INSERT INTO services (title, description, icon, sort_order) VALUES ($1, $2, $3, $4) ON CONFLICT DO NOTHING`,
    [title, description, icon, sortOrder]
  );
}
console.log("Services seeded");

const existing = await client.query("SELECT COUNT(*) as count FROM products");
if (Number(existing.rows[0].count) === 0) {
  const products = [
    ["Cocina Moderna Integral", "Cocina completa con isla central.", "active", false, false, true, 10, 0],
    ["Mesa de Comedor Nogal", "Mesa de comedor en madera maciza de nogal.", "active", true, false, true, 1, 1],
    ["Biblioteca Modular Oak", "Biblioteca modular en melamina efecto roble.", "active", false, false, false, 5, 2],
    ["Escritorio Minimalista", "Escritorio en MDF laqueado blanco.", "active", false, false, false, 3, 3],
  ];
  for (const [name, description, status, isUnique, isSold, featured, stock, sortOrder] of products) {
    await client.query(
      `INSERT INTO products (name, description, status, is_unique, is_sold, featured, stock, sort_order) VALUES ($1, $2, $3, $4, $5, $6, $7, $8) ON CONFLICT DO NOTHING`,
      [name, description, status, isUnique, isSold, featured, stock, sortOrder]
    );
  }
  console.log("Products seeded");
}

await client.end();
console.log("Seed complete.");
