import type { Field, Visit } from "./types";

const PHOTO = `data:image/svg+xml,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96" fill="#5a2ca0"><circle cx="48" cy="36" r="18"/><path d="M14 96c0-22 15-36 34-36s34 14 34 36z"/></svg>',
)}`;

// Made-up people in Gulmohur Greens, shown in development until a CSV is uploaded
export function samples(): Visit[] {
  const helpers: Field[][] = [
    ["Female", "26–35", "6", "Housemaid", "Part-time – comes and goes, several houses", "Both morning and evening"],
    ["Female", "36–45", "12", "Cook", "Part-time – comes and goes, several houses", "Morning only"],
    ["Male", "18–25", "2", "Driver", "Full-time – whole day in one house", "Full day"],
  ].map(([gender, age, years, work, arrangement, shifts], i) => [
    ["Helper's name", `Sample helper ${i + 1}`],
    ["Helper's photo", PHOTO],
    ["Phone number", "0000000000"],
    ["Gender", gender],
    ["Age", age],
    ["Address – where they live", "Sample address, Ghaziabad"],
    ["Years doing this work", years],
    ["Police verification done by the society?", i ? "No" : "Yes"],
    ["Type of work", work],
    ["Work arrangement", arrangement],
    ["Shifts", shifts],
    ["Total number of houses they work in", String(4 - i)],
    ["Do they work in any other society?", "No"],
    ["If yes, which societies?", ""],
  ]);

  // flat and tower, helper, flat size, shift, time, services, pay
  const homes: [string, number, string, string, string, string, string][] = [
    ["116A", 0, "2BHK", "Morning", "7–8 am", "Sweeping, Mopping, Utensils", "2500"],
    ["208B", 1, "3BHK", "Morning", "8–9 am", "Cooking, Vegetable chopping", "4000"],
    ["310B", 0, "2BHK", "Evening", "5–6 pm", "Utensils, Dusting", "1500"],
    ["310B", 1, "2BHK", "Morning", "9–10 am", "Cooking", "3000"],
    ["1108", 2, "4BHK+", "Full day", "9 am–6 pm", "Driving, Car washing", "14000"],
    ["516C", 0, "3BHK", "Morning", "9–10 am", "Sweeping, Mopping, Bathroom cleaning", "3000"],
  ];

  return homes.map(([flat, helper, size, shift, time, services, pay], i) => ({
    id: `sample-${i}`,
    response: `sample-helper-${helper}`,
    helper: helpers[helper],
    house: [
      ["Resident's name", `Sample resident ${i + 1}`],
      ["Flat & tower number", flat],
      ["Society", "Gulmohur Greens"],
      ["Flat size", size],
      ["Shift", shift],
      ["Time slot(s)", time],
      ["Services provided", services],
      ["Monthly pay ₹", pay],
    ],
    saved: null,
  }));
}
