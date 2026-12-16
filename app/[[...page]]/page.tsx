import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowDownRight, ArrowRight, Bell, BookOpen, CalendarDays, ClipboardList,
  CodeXml, FolderKanban, GraduationCap, LayoutDashboard, Video,
} from "lucide-react";
import { assignments, attendance, classes, intern, lessons, projects } from "../../lib/preview";

export const dynamic = "force-dynamic";

const sections = [
  { label: "General", links: [
    { slug: "", title: "Overview", icon: LayoutDashboard },
    { slug: "internship", title: "My Internship", icon: GraduationCap },
  ] },
  { label: "Learning", links: [
    { slug: "roadmap", title: "Learning Roadmap", icon: BookOpen },
    { slug: "classes", title: "Live Classes", icon: Video },
    { slug: "attendance", title: "Attendance", icon: CalendarDays },
    { slug: "assignments", title: "Assignments", icon: ClipboardList },
  ] },
  { label: "Development", links: [
    { slug: "projects", title: "Projects", icon: FolderKanban },
    { slug: "announcements", title: "Announcements", icon: Bell },
  ] },
];

const announcements = [
  { title: "Capstone project briefing", detail: "Review the project milestone schedule with your mentor at the next class.", status: "Program update" },
];

const activity = { roadmap: lessons, classes, attendance, assignments, projects, announcements };
const details = [
  ["Intern ID", intern.id], ["Domain", intern.domain], ["Batch", intern.batch],
  ["Start date", intern.start], ["End date", intern.end], ["Mode", "Remote"],
  ["Mentor", intern.mentor], ["Status", "Active"],
];

function Brand() {
  return <Link className="brand" href="/">
    <Image src="/brand/codexa-logo.png" alt="" width={40} height={40} priority />
    <span>CODEXA <strong>INTERN</strong></span>
  </Link>;
}

function SectionLink({ href, children }: { href: string; children: React.ReactNode }) {
  return <Link className="text-link" href={href}>{children}<ArrowRight size={15} aria-hidden /></Link>;
}

function ActivityList({ items }: { items: typeof lessons }) {
  return <ul className="activity">{items.map(({ title, detail, status }) => (
    <li className="panel" key={title}>
      <div><h2>{title}</h2><p>{detail}</p></div>
      <span className="status">{status}</span>
    </li>
  ))}</ul>;
}

function Overview() {
  return <>
    <div className="hero panel">
      <div>
        <p className="eyebrow"><CodeXml size={16} aria-hidden /> {intern.domain}</p>
        <h1>Welcome back,<br /><em>{intern.name.split(" ")[0]}.</em></h1>
        <p>Pick up where you left off and see what’s coming up in your internship.</p>
        <Link className="primary" href="/roadmap">Open learning roadmap <ArrowRight size={16} aria-hidden /></Link>
      </div>
      <div className="progress-display">
        <div className="rings"><span>42%</span></div>
        <p>Learning progress</p>
      </div>
    </div>
    <div className="metrics">
      <section className="panel"><span><CalendarDays size={18} aria-hidden /> Attendance</span><strong>92%</strong><p>Across completed classes</p></section>
      <section className="panel"><span><ClipboardList size={18} aria-hidden /> Open assignments</span><strong>{assignments.filter(({ status }) => status === "Open").length}</strong><p>Next due 30 Jan</p></section>
      <section className="panel"><span><FolderKanban size={18} aria-hidden /> Active projects</span><strong>{projects.length}</strong><p>{projects[0].title}</p></section>
    </div>
    <h2 className="section-title">Coming up</h2>
    <div className="upcoming">
      <section className="panel summary"><div className="summary-icon"><Video size={19} aria-hidden /></div>
        <div><p>Next live class</p><h3>{classes[0].title}</h3><p>{classes[0].detail}</p><SectionLink href="/classes">View class schedule</SectionLink></div>
      </section>
      <section className="panel summary"><div className="summary-icon"><ClipboardList size={19} aria-hidden /></div>
        <div><p>Next assignment</p><h3>{assignments[0].title}</h3><p>{assignments[0].detail}</p><SectionLink href="/assignments">View assignments</SectionLink></div>
      </section>
    </div>
    <section className="panel summary notice"><div className="summary-icon"><Bell size={19} aria-hidden /></div>
      <div><p>Latest announcement</p><h3>{announcements[0].title}</h3><SectionLink href="/announcements">View announcements</SectionLink></div>
    </section>
  </>;
}

export default async function Page({ params }: { params: Promise<{ page?: string[] }> }) {
  const { page = [] } = await params;
  const slug = page[0] ?? "";
  const current = sections.flatMap(({ links }) => links).find((link) => link.slug === slug);
  if (page.length > 1 || !current) notFound();

  if (process.env.NODE_ENV !== "development") {
    if (slug) notFound();
    return <main className="access panel">
      <Brand />
      <h1>Intern access</h1>
      <p>Portal access is pending centralized CodeXa sign-in integration.</p>
      <a className="text-link" href="mailto:internship@codxa-agency.online">Contact internship support <ArrowRight size={16} aria-hidden /></a>
    </main>;
  }

  return <div className="workspace">
    <a className="skip" href="#content">Skip to content</a>
    <aside className="sidebar">
      <Brand />
      <nav aria-label="Intern workspace">{sections.map(({ label, links }) => (
        <div className="nav-group" key={label}>
          <p>{label}</p>
          {links.map(({ slug: href, title, icon: Icon }) => (
            <Link key={href} href={`/${href}`} aria-current={href === slug ? "page" : undefined}>
              <Icon size={18} aria-hidden /> {title}
            </Link>
          ))}
        </div>
      ))}</nav>
      <a className="ide" href="https://ide.codxa-agency.online">
        <CodeXml size={18} aria-hidden /> Open CodeXa IDE <ArrowDownRight size={15} aria-hidden />
      </a>
    </aside>
    <div className="main-column">
      <header className="topbar">
        <p>{current.title}</p>
        <div><span>Local preview · Sample data</span><span className="avatar" aria-label={intern.name}>AR</span></div>
      </header>
      <main id="content" className="content">
        {slug === "" ? <Overview /> : <>
          <h1 className="page-title">{current.title}</h1>
          {slug === "internship" ? <dl className="panel detail-list">
            {details.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
          </dl> : <ActivityList items={activity[slug as keyof typeof activity]} />}
        </>}
      </main>
    </div>
  </div>;
}
