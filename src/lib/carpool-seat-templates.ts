export type CarpoolSeatLayout = {
  rows: number;
  columns: number;
  layout: (string | null)[][];
};

export type CarpoolSeatTemplate = CarpoolSeatLayout & {
  id: string;
  label: string;
  description: string;
  totalSeats: number;
  type: "compact" | "sedan" | "suv" | "mpv" | "sienna";
};

const DRIVER = "D";

export const CARPOOL_SEAT_TEMPLATES: CarpoolSeatTemplate[] = [
  {
    id: "compact_3",
    type: "compact",
    label: "Compact 3 seats",
    description: "Front passenger + two rear seats",
    rows: 2,
    columns: 3,
    totalSeats: 3,
    layout: [
      [DRIVER, null, "1"],
      ["2", null, "3"],
    ],
  },
  {
    id: "sedan_4",
    type: "sedan",
    label: "Sedan 4 seats",
    description: "Front passenger + three rear seats",
    rows: 2,
    columns: 3,
    totalSeats: 4,
    layout: [
      [DRIVER, null, "1"],
      ["2", "3", "4"],
    ],
  },
  {
    id: "suv_5",
    type: "suv",
    label: "SUV 5 seats",
    description: "Front passenger + two rear rows",
    rows: 3,
    columns: 3,
    totalSeats: 5,
    layout: [
      [DRIVER, null, "1"],
      ["2", null, "3"],
      ["4", null, "5"],
    ],
  },
  {
    id: "mpv_6",
    type: "mpv",
    label: "MPV 6 seats",
    description: "Captain seats + rear bench",
    rows: 3,
    columns: 3,
    totalSeats: 6,
    layout: [
      [DRIVER, null, "1"],
      ["2", null, "3"],
      ["4", "5", "6"],
    ],
  },
  {
    id: "sienna_7",
    type: "sienna",
    label: "Sienna 7 seats",
    description: "Two middle seats + three rear seats",
    rows: 4,
    columns: 3,
    totalSeats: 7,
    layout: [
      [DRIVER, null, "1"],
      ["2", null, "3"],
      ["4", null, "5"],
      ["6", null, "7"],
    ],
  },
];
