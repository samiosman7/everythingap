export const AP_EXAM_SCHEDULE_URL = "https://apstudents.collegeboard.org/exam-dates";

// Regular 2027 exam dates published by College Board. Portfolio-only courses are omitted.
const examDays: Record<number, string[]> = {
  3: ["Human Geography", "Physics C: Mechanics", "Biology", "Italian Language and Culture"],
  4: ["Business with Personal Finance", "United States Government and Politics", "US Government and Politics", "European History", "Microeconomics"],
  5: ["Cybersecurity", "English Literature and Composition", "English Literature", "Physics 1: Algebra-Based", "Physics 1", "Physics C: Electricity and Magnetism"],
  6: ["French Language and Culture", "Physics 2: Algebra-Based", "Physics 2", "World History: Modern", "World History", "African American Studies", "Chemistry"],
  7: ["German Language and Culture", "United States History", "US History", "Macroeconomics", "Networking"],
  10: ["Calculus AB", "Calculus BC", "Music Theory", "Seminar"],
  11: ["Japanese Language and Culture", "Precalculus", "Statistics"],
  12: ["English Language and Composition", "English Language", "Art History", "Computer Science A"],
  13: ["Spanish Language and Culture", "Chinese Language and Culture", "Environmental Science"],
  14: ["Comparative Government and Politics", "Computer Science Principles", "Spanish Literature and Culture", "Latin", "Psychology"],
};

function normalize(name: string) {
  return name.toLowerCase().replace(/^ap\s+/, "").replace(/&/g, "and").replace(/[^a-z0-9]/g, "");
}

const daysByCourse = new Map(
  Object.entries(examDays).flatMap(([day, names]) => names.map(name => [normalize(name), Number(day)] as const))
);

export function getUpcomingExam(courseName: string, today: Date) {
  const day = daysByCourse.get(normalize(courseName));
  if (!day) return null;

  const date = new Date(Date.UTC(2027, 4, day));
  const localDay = Date.UTC(today.getFullYear(), today.getMonth(), today.getDate());
  const days = (date.getTime() - localDay) / 86_400_000;
  if (days < 0) return null;

  return {
    days,
    label: date.toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric", timeZone: "UTC" }),
    shortLabel: date.toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" }),
  };
}
