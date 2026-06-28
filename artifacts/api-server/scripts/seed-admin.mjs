import bcrypt from "bcrypt";
import pg from "pg";

const { Client } = pg;
const client = new Client({ connectionString: process.env.DATABASE_URL });
await client.connect();

// Primary admin — MaderArteAD2026@gmail.com
const hash1 = await bcrypt.hash("MaderArteAdrianDarian", 12);
await client.query(
  `INSERT INTO admins (email, password_hash, name) VALUES ($1, $2, $3) ON CONFLICT (email) DO UPDATE SET password_hash = EXCLUDED.password_hash, name = EXCLUDED.name`,
  ["MaderArteAD2026@gmail.com", hash1, "Admin Mader_Arte"]
);
console.log("Admin seeded: MaderArteAD2026@gmail.com / MaderArteAdrianDarian");

// Categories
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

// Services
const services = [
  ["Cocinas a Medida", "Cocinas integrales con materiales de primera calidad. Alacenas, muebles bajos, islas y más adaptados a tu espacio.", "kitchen", 0],
  ["Placares y Vestidores", "Organizadores de ropa a medida con cajones soft-close, iluminación y divisores personalizados.", "wardrobe", 1],
  ["Living y Comedor", "Mesas, sillas, bibliotecas y muebles de living diseñados para complementar tu estilo.", "living", 2],
  ["Espacios de Trabajo", "Escritorios, estanterías y oficinas completas para mejorar tu productividad.", "office", 3],
  ["Baños y Vanitorios", "Vanitorios y gabinetes de baño en diferentes materiales y acabados.", "bathroom", 4],
  ["Proyectos Comerciales", "Locales, restaurantes y oficinas. Proyectos de cualquier escala con eficiencia y calidad premium.", "tool", 5],
];
for (const [title, description, icon, sortOrder] of services) {
  await client.query(
    `INSERT INTO services (title, description, icon, sort_order) VALUES ($1, $2, $3, $4) ON CONFLICT DO NOTHING`,
    [title, description, icon, sortOrder]
  );
}
console.log("Services seeded");

// Products (only if empty)
const existing = await client.query(`SELECT COUNT(*) as count FROM products`);
if (Number(existing.rows[0].count) === 0) {
  const products = [
    ["Cocina Moderna Integral", "Cocina completa con isla central, alacenas superiores y cajones soft-close.", "active", false, false, true, 10, 0],
    ["Mesa de Comedor Nogal", "Mesa de comedor en madera maciza de nogal. Medidas 200x90cm. Capacidad 8 personas.", "active", true, false, true, 1, 1],
    ["Biblioteca Modular Oak", "Biblioteca modular en melamina efecto roble. 5 estantes, 3 módulos. Altura 220cm.", "active", false, false, false, 5, 2],
    ["Escritorio Minimalista", "Escritorio en MDF laqueado blanco con estructura de acero. Medidas 150x70cm.", "active", false, false, false, 3, 3],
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
