import AsyncStorage from "@react-native-async-storage/async-storage";
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

export type Medicine = {
  id: string;
  name: string;
  barcode: string;
  price: number;
  quantity: number;
  expiration: string; // ISO yyyy-mm-dd
  supplier: string;
  lowStockThreshold: number;
};

export type InvoiceLine = {
  medicineId: string;
  name: string;
  unitPrice: number;
  quantity: number;
};

export type Invoice = {
  id: string;
  number: string;
  type: "normal" | "casnos";
  createdAt: string; // ISO
  lines: InvoiceLine[];
  total: number;
  // CASNOS-specific
  patientName?: string;
  socialSecurity?: string;
  doctorName?: string;
};

type DataContextValue = {
  medicines: Medicine[];
  invoices: Invoice[];
  ready: boolean;
  addMedicine: (m: Omit<Medicine, "id">) => Promise<Medicine>;
  updateMedicine: (id: string, m: Partial<Medicine>) => Promise<void>;
  deleteMedicine: (id: string) => Promise<void>;
  addInvoice: (i: Omit<Invoice, "id" | "number" | "createdAt">) => Promise<Invoice>;
  deleteInvoice: (id: string) => Promise<void>;
};

const DataContext = createContext<DataContextValue | null>(null);

const MEDS_KEY = "@chifanova/medicines";
const INV_KEY = "@chifanova/invoices";

function uid() {
  return Date.now().toString() + Math.random().toString(36).substr(2, 9);
}

function isoDaysFromNow(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}

const SEED_MEDICINES: Medicine[] = [
  {
    id: "m1",
    name: "Doliprane 1000mg",
    barcode: "6131234567890",
    price: 180,
    quantity: 48,
    expiration: isoDaysFromNow(420),
    supplier: "Saidal",
    lowStockThreshold: 10,
  },
  {
    id: "m2",
    name: "Amoxicilline 500mg",
    barcode: "6131111122223",
    price: 320,
    quantity: 6,
    expiration: isoDaysFromNow(95),
    supplier: "Biopharm",
    lowStockThreshold: 10,
  },
  {
    id: "m3",
    name: "Ventoline 100µg",
    barcode: "6132223334445",
    price: 540,
    quantity: 22,
    expiration: isoDaysFromNow(280),
    supplier: "GSK Algérie",
    lowStockThreshold: 8,
  },
  {
    id: "m4",
    name: "Spasfon 80mg",
    barcode: "6133334445556",
    price: 240,
    quantity: 3,
    expiration: isoDaysFromNow(45),
    supplier: "Saidal",
    lowStockThreshold: 10,
  },
  {
    id: "m5",
    name: "Insuline Lantus",
    barcode: "6134445556667",
    price: 1850,
    quantity: 14,
    expiration: isoDaysFromNow(180),
    supplier: "Sanofi",
    lowStockThreshold: 5,
  },
  {
    id: "m6",
    name: "Vitamine D3",
    barcode: "6135556667778",
    price: 420,
    quantity: 31,
    expiration: isoDaysFromNow(15),
    supplier: "Hikma",
    lowStockThreshold: 8,
  },
  {
    id: "m7",
    name: "Ibuprofène 400mg",
    barcode: "6136667778889",
    price: 210,
    quantity: 56,
    expiration: isoDaysFromNow(360),
    supplier: "Saidal",
    lowStockThreshold: 12,
  },
  {
    id: "m8",
    name: "Paracétamol Sirop",
    barcode: "6137778889990",
    price: 160,
    quantity: 18,
    expiration: isoDaysFromNow(-12),
    supplier: "Biopharm",
    lowStockThreshold: 10,
  },
];

function seedInvoices(meds: Medicine[]): Invoice[] {
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  return [
    {
      id: "i1",
      number: "F-2026-0421",
      type: "normal",
      createdAt: new Date(today.getTime() + 9 * 3600 * 1000).toISOString(),
      lines: [
        {
          medicineId: meds[0]!.id,
          name: meds[0]!.name,
          unitPrice: meds[0]!.price,
          quantity: 2,
        },
        {
          medicineId: meds[6]!.id,
          name: meds[6]!.name,
          unitPrice: meds[6]!.price,
          quantity: 1,
        },
      ],
      total: meds[0]!.price * 2 + meds[6]!.price * 1,
    },
    {
      id: "i2",
      number: "F-2026-0422",
      type: "casnos",
      createdAt: new Date(today.getTime() + 11 * 3600 * 1000).toISOString(),
      lines: [
        {
          medicineId: meds[4]!.id,
          name: meds[4]!.name,
          unitPrice: meds[4]!.price,
          quantity: 1,
        },
        {
          medicineId: meds[2]!.id,
          name: meds[2]!.name,
          unitPrice: meds[2]!.price,
          quantity: 2,
        },
      ],
      total: meds[4]!.price * 1 + meds[2]!.price * 2,
      patientName: "Mohamed Hadj",
      socialSecurity: "198506054300012",
      doctorName: "Dr. L. Bensalah",
    },
    {
      id: "i3",
      number: "F-2026-0423",
      type: "normal",
      createdAt: new Date(today.getTime() + 14 * 3600 * 1000).toISOString(),
      lines: [
        {
          medicineId: meds[5]!.id,
          name: meds[5]!.name,
          unitPrice: meds[5]!.price,
          quantity: 3,
        },
      ],
      total: meds[5]!.price * 3,
    },
  ];
}

export function DataProvider({ children }: { children: React.ReactNode }) {
  const [medicines, setMedicines] = useState<Medicine[]>([]);
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [ready, setReady] = useState<boolean>(false);

  useEffect(() => {
    (async () => {
      try {
        const rawMeds = await AsyncStorage.getItem(MEDS_KEY);
        let meds: Medicine[];
        if (!rawMeds) {
          meds = SEED_MEDICINES;
          await AsyncStorage.setItem(MEDS_KEY, JSON.stringify(meds));
        } else {
          meds = JSON.parse(rawMeds) as Medicine[];
        }
        setMedicines(meds);

        const rawInv = await AsyncStorage.getItem(INV_KEY);
        let inv: Invoice[];
        if (!rawInv) {
          inv = seedInvoices(meds);
          await AsyncStorage.setItem(INV_KEY, JSON.stringify(inv));
        } else {
          inv = JSON.parse(rawInv) as Invoice[];
        }
        setInvoices(inv);
      } finally {
        setReady(true);
      }
    })();
  }, []);

  const persistMeds = useCallback(async (next: Medicine[]) => {
    setMedicines(next);
    await AsyncStorage.setItem(MEDS_KEY, JSON.stringify(next));
  }, []);

  const persistInv = useCallback(async (next: Invoice[]) => {
    setInvoices(next);
    await AsyncStorage.setItem(INV_KEY, JSON.stringify(next));
  }, []);

  const addMedicine = useCallback(
    async (m: Omit<Medicine, "id">) => {
      const created: Medicine = { ...m, id: uid() };
      await persistMeds([created, ...medicines]);
      return created;
    },
    [medicines, persistMeds],
  );

  const updateMedicine = useCallback(
    async (id: string, patch: Partial<Medicine>) => {
      const next = medicines.map((m) => (m.id === id ? { ...m, ...patch } : m));
      await persistMeds(next);
    },
    [medicines, persistMeds],
  );

  const deleteMedicine = useCallback(
    async (id: string) => {
      await persistMeds(medicines.filter((m) => m.id !== id));
    },
    [medicines, persistMeds],
  );

  const addInvoice = useCallback(
    async (i: Omit<Invoice, "id" | "number" | "createdAt">) => {
      const now = new Date();
      const seq = (invoices.length + 1).toString().padStart(4, "0");
      const created: Invoice = {
        ...i,
        id: uid(),
        createdAt: now.toISOString(),
        number: `F-${now.getFullYear()}-${seq}`,
      };
      const next = [created, ...invoices];
      await persistInv(next);

      // decrement stock
      const updatedMeds = medicines.map((m) => {
        const line = i.lines.find((l) => l.medicineId === m.id);
        if (!line) return m;
        return { ...m, quantity: Math.max(0, m.quantity - line.quantity) };
      });
      await persistMeds(updatedMeds);
      return created;
    },
    [invoices, medicines, persistInv, persistMeds],
  );

  const deleteInvoice = useCallback(
    async (id: string) => {
      await persistInv(invoices.filter((i) => i.id !== id));
    },
    [invoices, persistInv],
  );

  const value = useMemo<DataContextValue>(
    () => ({
      medicines,
      invoices,
      ready,
      addMedicine,
      updateMedicine,
      deleteMedicine,
      addInvoice,
      deleteInvoice,
    }),
    [
      medicines,
      invoices,
      ready,
      addMedicine,
      updateMedicine,
      deleteMedicine,
      addInvoice,
      deleteInvoice,
    ],
  );

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
}

export function useData() {
  const ctx = useContext(DataContext);
  if (!ctx) throw new Error("useData must be used inside DataProvider");
  return ctx;
}

export function daysUntil(iso: string): number {
  const target = new Date(iso + "T00:00:00").getTime();
  const today = new Date();
  const t0 = new Date(
    today.getFullYear(),
    today.getMonth(),
    today.getDate(),
  ).getTime();
  return Math.round((target - t0) / (24 * 3600 * 1000));
}
