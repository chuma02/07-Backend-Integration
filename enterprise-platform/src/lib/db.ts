import bcrypt from "bcryptjs";
import { promises as fs } from "node:fs";
import path from "node:path";
import { PlatformStore, Product, User } from "@/lib/types";

const STORE_PATH = path.join(process.cwd(), "data", "store.json");

let cachedStore: PlatformStore | null = null;
let writeQueue: Promise<void> = Promise.resolve();

const seedAdmin: User = {
  id: crypto.randomUUID(),
  name: "Platform Admin",
  email: "admin@enterprise.local",
  passwordHash: bcrypt.hashSync("Admin123!", 10),
  role: "admin",
  createdAt: new Date().toISOString(),
};

const seedProducts: Product[] = [
  {
    id: crypto.randomUUID(),
    name: "Enterprise Laptop",
    description: "Secure business device with managed OS image",
    category: "hardware",
    price: 1499,
    stock: 24,
    status: "active",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: crypto.randomUUID(),
    name: "Team Collaboration License",
    description: "Annual SaaS license for collaboration workflows",
    category: "software",
    price: 299,
    stock: 500,
    status: "active",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
];

function createSeedStore(): PlatformStore {
  return {
    users: [seedAdmin],
    products: seedProducts,
    orders: [],
    inventoryEvents: [],
    auditLogs: [],
  };
}

async function ensureStore() {
  if (cachedStore) {
    return;
  }

  await fs.mkdir(path.dirname(STORE_PATH), { recursive: true });
  try {
    const raw = await fs.readFile(STORE_PATH, "utf8");
    cachedStore = JSON.parse(raw) as PlatformStore;
  } catch {
    cachedStore = createSeedStore();
    await fs.writeFile(STORE_PATH, JSON.stringify(cachedStore, null, 2));
  }
}

function cloneStore(store: PlatformStore): PlatformStore {
  return JSON.parse(JSON.stringify(store)) as PlatformStore;
}

export async function readStore(): Promise<PlatformStore> {
  await ensureStore();
  return cloneStore(cachedStore as PlatformStore);
}

export async function mutateStore(
  updater: (store: PlatformStore) => PlatformStore,
): Promise<PlatformStore> {
  await ensureStore();

  writeQueue = writeQueue.then(async () => {
    const next = updater(cloneStore(cachedStore as PlatformStore));
    cachedStore = next;
    await fs.writeFile(STORE_PATH, JSON.stringify(next, null, 2));
  });

  await writeQueue;
  return cloneStore(cachedStore as PlatformStore);
}
