
export type Shelter = {
  id: string;
  name: string;
  area: string;
  address: string;
  capacity: number;
  occupied: number;
  facilities: string[];
  description: string;
  verificationStatus: "verified" | "pending";
};

export const shelters: Shelter[] = [
  {
    id: "1",
    name: "ResQLink Demo Shelter - Agrabad",
    area: "Agrabad",
    address: "Demo location, Agrabad, Chattogram",
    capacity: 120,
    occupied: 82,
    facilities: [
      "Drinking Water",
      "Medical Support",
      "Electricity",
      "Sanitation",
    ],
    description:
      "A demonstration shelter record for testing the ResQLink shelter discovery interface.",
    verificationStatus: "verified",
  },
  {
    id: "2",
    name: "ResQLink Demo Shelter - Panchlaish",
    area: "Panchlaish",
    address: "Demo location, Panchlaish, Chattogram",
    capacity: 80,
    occupied: 80,
    facilities: [
      "Drinking Water",
      "Electricity",
      "Sanitation",
    ],
    description:
      "A demonstration shelter that currently has no available beds.",
    verificationStatus: "verified",
  },
  {
    id: "3",
    name: "ResQLink Demo Shelter - Halishahar",
    area: "Halishahar",
    address: "Demo location, Halishahar, Chattogram",
    capacity: 60,
    occupied: 21,
    facilities: [
      "Drinking Water",
      "Medical Support",
      "Food",
      "Sanitation",
    ],
    description:
      "A demonstration shelter with available accommodation.",
    verificationStatus: "verified",
  },
];
