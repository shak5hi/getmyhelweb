// The answers the form offers, so a correction is a tap and not typing
type Choice = { question: RegExp; options: string[]; many?: boolean };

const YES_NO = ["Yes", "No"];

const CHOICES: Choice[] = [
  { question: /^flat size/i, options: ["1BHK", "2BHK", "3BHK", "4BHK+", "Villa", "Don't know"] },
  { question: /^shift$/i, options: ["Morning", "Afternoon", "Evening", "Full day"], many: true },
  {
    question: /^services/i,
    options: [
      "Sweeping", "Mopping", "Utensils", "Washing clothes", "Ironing", "Dusting", "Bathroom cleaning",
      "Cooking", "Vegetable chopping", "Babysitting", "Elderly care", "Driving", "Car washing", "Other",
    ],
    many: true,
  },
  { question: /^payment mode/i, options: ["Cash", "UPI", "Bank transfer", "Mixed"] },
  { question: /^gender/i, options: ["Female", "Male", "Other"] },
  { question: /^age$/i, options: ["18–25", "26–35", "36–45", "46+"] },
  { question: /^police/i, options: ["Yes", "No", "In process", "Don't know"] },
  { question: /^(has aadhaar|do they work in any other)/i, options: YES_NO },
  { question: /^bank account/i, options: ["Bank account", "UPI (PhonePe / GPay / Paytm)", "Neither"], many: true },
  { question: /^type of work/i, options: ["Housemaid", "Cook", "Babysitter", "Elderly care", "Driver", "Other"], many: true },
  {
    question: /^work arrangement/i,
    options: ["Part-time – comes and goes, several houses", "Full-time – whole day in one house", "Live-in – stays in the house"],
  },
  { question: /^shifts/i, options: ["Morning only", "Evening only", "Both morning and evening", "Full day"] },
  { question: /^is pay usually/i, options: ["Always", "Sometimes late", "Often late"] },
  { question: /^do they want more/i, options: ["Yes", "No", "Maybe"] },
  { question: /^would they register/i, options: ["Yes", "No", "Want to know more"] },
];

export const choiceFor = (label: string) => CHOICES.find((c) => c.question.test(label));

// The hours that come up most, to tap instead of typing
export const TIME_SLOTS = ["6–7 AM", "7–8 AM", "8–9 AM", "9–10 AM", "10–11 AM", "11 AM–12 PM", "12–1 PM", "4–5 PM", "5–6 PM", "6–7 PM", "7–8 PM"];
