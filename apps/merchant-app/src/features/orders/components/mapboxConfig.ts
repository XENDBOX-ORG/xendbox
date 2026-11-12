export const MAPBOX_ACCESS_TOKEN = (
  process.env.EXPO_PUBLIC_MAPBOX_ACCESS_TOKEN ?? ''
).trim();

export type MapboxStation = {
  label: string;
  lng: number;
  lat: number;
};

export const MAPBOX_STATIONS: MapboxStation[] = [
  {
    label: 'Lagos | Luxx wash',
    lng: 3.4516,
    lat: 6.4281,
  },
  {
    label: 'Abuja | Mallam Umar super store',
    lng: 7.325,
    lat: 9.148,
  },
  {
    label: 'Abuja | Ngozi’s provisions',
    lng: 7.489,
    lat: 9.057,
  },
];

export const MAPBOX_ADDRESS_CENTER = {
  lng: 7.3986,
  lat: 9.0765,
};
