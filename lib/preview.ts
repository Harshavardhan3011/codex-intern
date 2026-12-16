import domains from "./domains.json";

export const intern = {
  name: "Alex Rao",
  id: "CX-FSE-0042",
  domain: domains.find(({ code }) => code === "fse")!.name,
  batch: "January 2027",
  start: "4 Jan 2027",
  end: "28 Feb 2027",
  mentor: "Sam Rivera",
};

export const lessons = [
  { title: "Common Foundations", detail: "Git workflows, web fundamentals and developer tooling", status: "Completed" },
  { title: "TypeScript & React", detail: "Type-safe components, forms and application state", status: "In progress" },
  { title: "Next.js & Backend APIs", detail: "Routing, server rendering and application APIs", status: "Locked" },
  { title: "Database & Authentication", detail: "Relational models, data isolation and account workflows", status: "Locked" },
  { title: "Capstone & Deployment", detail: "Build, test and deploy a full-stack application", status: "Locked" },
];

export const classes = [
  { title: "Building with React hooks", detail: "28 Jan · 6:00 PM IST · 60 min · Sam Rivera", status: "Upcoming" },
  { title: "Component state and props", detail: "25 Jan · 6:00 PM IST · 60 min · Sam Rivera", status: "Completed" },
];

export const assignments = [
  { title: "Build a reusable React form", detail: "Due 30 Jan · TypeScript & React", status: "Open" },
  { title: "Git branching exercise", detail: "Submitted 19 Jan · Common Foundations", status: "Evaluated" },
];

export const projects = [
  { title: "Developer portfolio", detail: "Individual project · Next.js and TypeScript · 35% complete", status: "In development" },
];

export const attendance = [
  { title: "Component state and props", detail: "25 Jan 2027", status: "Present" },
  { title: "TypeScript fundamentals", detail: "22 Jan 2027", status: "Present" },
  { title: "Working with Git", detail: "20 Jan 2027", status: "Missed" },
];
