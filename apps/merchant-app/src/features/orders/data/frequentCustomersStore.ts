import { create } from 'zustand';
import {
  createJSONStorage,
  persist,
  type StateStorage,
} from 'zustand/middleware';

export type FrequentCustomer = {
  id: string;
  name: string;
  phone: string;
  address: string;
};

export type FrequentCustomerInput = {
  name: string;
  phone: string;
  address?: string;
};

type FrequentCustomersState = {
  customers: FrequentCustomer[];
  saveCustomer: (input: FrequentCustomerInput) => void;
  removeCustomer: (id: string) => void;
};

const SEED_CUSTOMERS: FrequentCustomer[] = [
  {
    id: 'c1',
    name: 'Ashraf Gambo',
    phone: '+234 810 888 5678',
    address: '17 lala plaza, Wuse II, Abuja',
  },
  {
    id: 'c2',
    name: 'Emeka Johnson',
    phone: '+234 903 768 1117',
    address: '1B Augustine emeasoba street, Chikakore, Abuja',
  },
];

type WebStorage = {
  getItem: (key: string) => string | null;
  setItem: (key: string, value: string) => void;
  removeItem: (key: string) => void;
};

const memoryStorage = new Map<string, string>();

function getWebStorage(): WebStorage | undefined {
  try {
    if (typeof globalThis === 'undefined') return undefined;
    return (
      globalThis as typeof globalThis & { localStorage?: WebStorage }
    ).localStorage;
  } catch {
    return undefined;
  }
}

/**
 * Uses browser storage on web and an in-memory store on native. Native persistence
 * will move to AsyncStorage when the next development client is built.
 */
const customerStorage: StateStorage = {
  getItem: (name) => {
    const webStorage = getWebStorage();
    if (webStorage) {
      try {
        return webStorage.getItem(name);
      } catch {
        // Fall through to memory when storage is unavailable or blocked.
      }
    }
    return memoryStorage.get(name) ?? null;
  },
  setItem: (name, value) => {
    const webStorage = getWebStorage();
    if (webStorage) {
      try {
        webStorage.setItem(name, value);
        return;
      } catch {
        // Fall through to memory when storage is unavailable or full.
      }
    }
    memoryStorage.set(name, value);
  },
  removeItem: (name) => {
    const webStorage = getWebStorage();
    if (webStorage) {
      try {
        webStorage.removeItem(name);
      } catch {
        // Ignore storage failures and clear the in-memory fallback too.
      }
    }
    memoryStorage.delete(name);
  },
};

function phoneKey(phone: string) {
  return phone.replace(/\D/g, '');
}

function createCustomerId() {
  return `customer-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export const useFrequentCustomersStore = create<FrequentCustomersState>()(
  persist(
    (set) => ({
      customers: SEED_CUSTOMERS,
      saveCustomer: (input) => {
        const name = input.name.trim();
        const phone = input.phone.trim();
        const address = input.address?.trim() ?? '';

        if (!name || !phone) return;

        set((state) => {
          const key = phoneKey(phone);
          const existing = state.customers.find(
            (customer) => phoneKey(customer.phone) === key
          );

          if (existing) {
            return {
              customers: state.customers.map((customer) =>
                customer.id === existing.id
                  ? {
                      ...customer,
                      name,
                      phone,
                      address: address || customer.address,
                    }
                  : customer
              ),
            };
          }

          return {
            customers: [
              {
                id: createCustomerId(),
                name,
                phone,
                address,
              },
              ...state.customers,
            ],
          };
        });
      },
      removeCustomer: (id) =>
        set((state) => ({
          customers: state.customers.filter((customer) => customer.id !== id),
        })),
    }),
    {
      name: 'xendbox-frequent-customers-v1',
      storage: createJSONStorage(() => customerStorage),
      version: 1,
    }
  )
);
