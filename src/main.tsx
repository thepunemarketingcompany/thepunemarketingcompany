import React, { useState, useEffect, lazy, Suspense } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { motion, MotionConfig, useScroll } from "framer-motion";
import {
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  MapPin,
  Search,
  Menu,
  X,
  ChevronLeft,
  ChevronRight,
  Feather,
  Clock3,
  Play,
  Share2,
  Link,
  Linkedin,
  MessageCircle,
  Instagram,
  Facebook,
  Users,
  Target,
  MousePointerClick,
  Video,
  PenTool,
  Palette,
  Lightbulb,
  Mic,
  Globe,
  ChartLine,
  Bookmark,
  TrendingUp,
  Pause,
} from "lucide-react";
import { Post, brand, caseStudyCategories, nav, sections, link, path } from "./content";
import { Social, Chat, Form } from "./shared";
import { Context, useFeed, api } from "./feed";
import "@fontsource-variable/playfair-display";
import "@fontsource-variable/dm-sans";
import "@fontsource/noto-serif-devanagari/400.css";
import "./press.css";
const Admin = lazy(() => import("./Admin"));
const [leaders, cases, updates, startups, talks, services] = sections as [
  string,
  string,
  string,
  string,
  string,
  string,
];
const feature = "Feature Your Business",
  tagline = "";
const date = (d: string) =>
  new Date(d).toLocaleDateString("en-IN", {
    timeZone: "Asia/Kolkata",
    day: "numeric",
    month: "short",
    year: "numeric",
  });
function ago(p: Post) {
  const m = Math.floor((Date.now() - Date.parse(p.date)) / 60000);
  return m < 1
    ? "Just now"
    : m < 60
      ? m + " min ago"
      : m < 1440
        ? Math.floor(m / 60) + "h ago"
        : m < 2880
          ? "Yesterday"
          : date(p.date);
}
const demo = (p: Post) => (p.demo ? " · Demo" : "");
const duration = (p: Post) => Math.ceil(p.body.split(/\s+/).length / 200) + " min read";
function Logo() {
  return (
    <a href="/" className="logo">
      <img src="/emblem.png" alt={brand} />
      <div>
        {brand}
        {tagline && <small>{tagline}</small>}
      </div>
    </a>
  );
}
function Header() {
  const [open, toggle] = useState(false),
    [offset, set] = useState(0),
    [paused, pause] = useState(false);
  const { posts } = useFeed(),
    items = posts.filter((p) => p.ticker),
    n = items.length;
  const order = Array.from({ length: n }, (_, j) => items[(((offset + j) % n) + n) % n]!);
  return (
    <>
      <div className="utility">
        <div className="wrap flex items-center justify-between">
          <span>
            <CalendarDays />
            {new Date().toLocaleDateString("en-US", {
              weekday: "long",
              month: "long",
              day: "numeric",
              year: "numeric",
              timeZone: "Asia/Kolkata",
            })}
          </span>
          <span>
            <MapPin />
            Pune, Maharashtra, India
          </span>
          <Social />
        </div>
      </div>
      <header className="wrap">
        <Logo />
        <a href="/search" aria-label="Search" className="find">
          <Search /> <span>Search</span>
        </a>
        <a className="btn" href={link(feature)}>
          <Feather />
          {feature}
        </a>
      </header>
      <nav>
        <div className="wrap">
          <button onClick={() => toggle(!open)} aria-expanded={open}>
            {open ? <X /> : <Menu />} Menu
          </button>
          <div className={open ? "links open" : "links"}>
            {nav.map((s) => (
              <div className="navitem" key={s}>
                <a
                  className={location.pathname.split("/")[1] === link(s).slice(1) ? "active" : ""}
                  href={link(s)}
                >
                  {s}
                </a>
                {(s === cases || s === updates || s === services) && (
                  <div className="dropdown">
                    {s === cases
                      ? caseStudyCategories.map((c) => (
                          <a key={c} href={link(s) + "?category=" + encodeURIComponent(c)}>
                            {c}
                          </a>
                        ))
                      : s === updates
                      ? [
                          ...new Set(
                            posts.filter((p) => p.section === updates).map((p) => p.category),
                          ),
                        ].map((c) => (
                          <a key={c} href={link(s) + "?category=" + encodeURIComponent(c)}>
                            {c}
                          </a>
                        ))
                      : posts
                          .filter((p) => p.section === services)
                          .map((p) => (
                            <a href={path(p)} key={p.id}>
                              {p.title}
                            </a>
                          ))}
                  </div>
                )}
              </div>
            ))}
            <a className="mobile" href={link(feature)}>
              {feature}
            </a>
          </div>
          <a className="mobile" href={link(feature)}>
            {feature}
            <ArrowUpRight />
          </a>
        </div>
      </nav>
      {n > 0 && (
        <div className="ticker">
          <div className="wrap">
            <strong>
              <i /> Latest Updates
            </strong>
            <div className="roll">
              <div
                key={offset}
                style={{
                  animationDuration: Math.max(18, n * 6) + "s",
                  animationPlayState: paused ? "paused" : undefined,
                }}
              >
                {[...order, ...order].map((p, i) => (
                  <a key={i} tabIndex={i >= n ? -1 : 0} href={path(p)}>
                    {p.headline || p.title}{" "}
                    <small>
                      {ago(p)}
                      {demo(p)}
                    </small>{" "}
                    ◆{" "}
                  </a>
                ))}
              </div>
            </div>
            <button aria-label="Previous update" onClick={() => set(offset - 1)}>
              <ChevronLeft />
            </button>
            <button aria-label={paused ? "Play" : "Pause"} onClick={() => pause(!paused)}>
              {paused ? <Play /> : <Pause />}
            </button>
            <button aria-label="Next update" onClick={() => set(offset + 1)}>
              <ChevronRight />
            </button>
          </div>
        </div>
      )}
    </>
  );
}
function Pic({ p, hero = false }: { p: Post; hero?: boolean }) {
  return (
    <div className="pic">
      <img
        loading={hero ? "eager" : "lazy"}
        src={p.image}
        alt={p.alt || (p.demo ? p.title : p.name || p.title)}
      />
      {p.section === talks && <b>{p.media ? <Play fill="currentColor" /> : <Mic />}</b>}
    </div>
  );
}
function Mini({ p }: { p: Post }) {
  return (
    <a href={path(p)} className="mini">
      <Pic p={p} />
      <div>
        <em>{p.section}</em>
        <h3>{p.title}</h3>
        <small>
          <Clock3 />
          {ago(p)}
          {demo(p)}
        </small>
      </div>
    </a>
  );
}
function Hero() {
  const { posts } = useFeed(),
    all = posts.filter((p) => p.section !== services),
    cover =
      all.find((p) => p.featured && p.section === leaders) || all.find((p) => p.featured) || all[0];
  if (!cover) return null;
  const picks = all
    .filter((p) => p !== cover && !(p.section === leaders && p.featured))
    .sort((a, b) => Number(b.featured) - Number(a.featured))
    .slice(0, 3);
  return (
    <section className="hero">
      <a href={path(cover)} className="cover">
        <Pic p={cover} hero />
        <strong>
          <Bookmark fill="currentColor" /> Cover Story
        </strong>
        <div className="caption">
          <em>
            {cover.section}
            {demo(cover)}
          </em>
          <h1>{cover.title}</h1>
          <p>{cover.summary}</p>
          <div>
            <b>
              Read Full Story <ArrowRight />
            </b>
            <span>{date(cover.date)}</span>
          </div>
        </div>
      </a>
      <div className="picks">
        <h2>
          <Feather /> Editor’s Picks
        </h2>
        {picks.map((p) => (
          <Mini p={p} key={p.id} />
        ))}
      </div>
    </section>
  );
}
const icons = [
  Users,
  Instagram,
  Facebook,
  Target,
  MousePointerClick,
  Video,
  PenTool,
  Palette,
  Lightbulb,
  Mic,
  Globe,
  Search,
  ChartLine,
];
function Side() {
  const { posts, site } = useFeed();
  return (
    <aside>
      <div className="stickyBox">
        <div className="promo">
          <em>Marketing Services</em>
          <h2>
            Build Your Brand.
            <br />
            Grow Your Business.
          </h2>
          {posts
            .filter((p) => p.section === services)
            .map((p, i) => {
              const Icon = icons[i % icons.length]!;
              return (
                <a key={p.id} className="offer" href={path(p)}>
                  <Icon />
                  <div>
                    {p.title}
                    <small>{p.summary}</small>
                  </div>
                </a>
              );
            })}
          <a className="btn" href={link(services)}>
            Explore Our Services <ArrowRight />
          </a>
          <a href="/contact-us">Get a Free Consultation ↗</a>
          <Chat />
        </div>
        <a href="/contact-us" className="banner">
          {site["banner"] || "Planning a campaign in Pune? Talk to our team ↗"}
        </a>
        <h3>Most read</h3>
        {posts
          .filter((p) => p.views && p.section !== services)
          .sort((a, b) => b.views - a.views)
          .slice(0, 3)
          .map((p) => (
            <Mini key={p.id} p={p} />
          ))}
        <h3>Latest on Instagram</h3>
        {site["instagramPost"]?.startsWith("https://www.instagram.com/") ? (
          <a href={site["instagramPost"]}>View latest post ↗</a>
        ) : (
          <p>Posts coming soon</p>
        )}
        <Social />
        <Form />
      </div>
    </aside>
  );
}
function Card({ p }: { p: Post }) {
  const leader = p.section === leaders,
    service = p.section === services;
  return (
    <motion.a
      initial={{ opacity: 0, y: 12 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      href={path(p)}
      className="card"
    >
      <Pic p={p} />
      <em>
        {p.category}
        {demo(p)}
      </em>
      <h3>{leader ? p.name : p.title}</h3>
      {(leader || p.section === cases) && (
        <b>
          {p.role} · {p.company}
        </b>
      )}
      <p>{p.summary}</p>
      {!service && (
        <small>
          {p.section === updates ? ago(p) : date(p.date)} · {duration(p)}
        </small>
      )}
      <strong>
        {leader
          ? "View Business Journey"
          : p.section === cases
            ? "Read Case Study"
            : service
              ? "Explore service"
              : "Read story"}{" "}
        <ArrowUpRight />
      </strong>
    </motion.a>
  );
}
function Listing({ section, home = false }: { section: string; home?: boolean }) {
  const { posts } = useFeed(),
    [q, query] = useState(""),
    [cat, filter] = useState(new URLSearchParams(location.search).get("category") || ""),
    [sort, sortBy] = useState("Latest"),
    [page, go] = useState(0);
  const all = posts.filter((p) => section === "Search" || p.section === section),
    categories =
      section === cases
        ? caseStudyCategories
        : [...new Set(all.map((p) => p.category))];
  const items = all.filter(
    (p) =>
      (!cat || p.category === cat) &&
      [p.title, p.company, p.name, p.summary, p.tags, p.category, p.body]
        .join(" ")
        .toLowerCase()
        .includes(q.toLowerCase()) &&
      (sort !== "Trending" || p.trending),
  );
  if (sort === "Oldest") items.reverse();
  if (sort === "Most read") items.sort((a, b) => b.views - a.views);
  const title =
    section === leaders
      ? "The Visionaries Shaping Pune"
      : home && section === cases
        ? "Latest Business Case Studies"
        : home && section === updates
          ? "Latest Business News"
          : section;
  return (
    <section className="listing">
      <div className="heading">
        <h2>{title}</h2>
        {home && (
          <a href={link(section)}>
            View all <ArrowRight />
          </a>
        )}
      </div>
      {!home && (
        <div className="controls">
          <input
            aria-label="Search"
            placeholder="Search stories, people, services…"
            value={q}
            onChange={(e) => {
              query(e.target.value);
              go(0);
            }}
          />
          <select
            aria-label="Sort"
            value={sort}
            onChange={(e) => {
              sortBy(e.target.value);
              go(0);
            }}
          >
            {["Latest", "Oldest", "Most read", "Trending"].map((v) => (
              <option key={v}>{v}</option>
            ))}
          </select>
        </div>
      )}
      {(!home || section === cases) && categories.length > 1 && (
        section === cases ? (
          <div className="category-select">
            <label htmlFor="case-study-category">Category</label>
            <select
              id="case-study-category"
              aria-label="Case study category"
              value={cat}
              onChange={(e) => {
                filter(e.target.value);
                go(0);
              }}
            >
              <option value="">All case studies</option>
              {categories.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
        ) : (
          <div className="filters">
            {["", ...categories].map((c) => (
              <button
                key={c}
                aria-pressed={cat === c}
                onClick={() => {
                  filter(c);
                  go(0);
                }}
              >
                {c || "All"}
              </button>
            ))}
          </div>
        )
      )}
      <div className="cards" key={cat + page + sort}>
        {items.slice(page * 6, page * 6 + (home ? 4 : 6)).map((p) => (
          <Card p={p} key={p.id} />
        ))}
      </div>
      {!items.length && <p>No matching stories. Try another category or keyword.</p>}
      {!home && items.length > 6 && (
        <div className="filters">
          {Array.from({ length: Math.ceil(items.length / 6) }, (_, i) => (
            <button
              key={i}
              aria-pressed={page === i}
              onClick={() => {
                go(i);
                window.scrollTo(0, 0);
              }}
            >
              {i + 1}
            </button>
          ))}
        </div>
      )}
    </section>
  );
}
function Feature() {
  return (
    <div className="feature">
      <h2>Every Business Has a Story. Let Pune Hear Yours.</h2>
      <a className="btn" href={link(feature)}>
        {feature}
        <ArrowUpRight />
      </a>
    </div>
  );
}
function Home() {
  const { posts } = useFeed();
  return (
    <>
      <Hero />
      <div className="layout">
        <div>
          <Listing home section={cases} />
          <a className="mobile banner" href={link(services)}>
            Build Your Brand. Grow Your Business. ↗
          </a>
          <Listing home section={leaders} />
          <Feature />
          <h2 className="trend">
            <TrendingUp /> Trending
          </h2>
          {posts
            .filter((p) => p.trending)
            .slice(0, 3)
            .map((p) => (
              <Mini p={p} key={p.id} />
            ))}
          {[updates, startups, talks].map((s) => (
            <Listing key={s} home section={s} />
          ))}
        </div>
        <Side />
      </div>
    </>
  );
}
function Article({ p }: { p: Post }) {
  const { posts } = useFeed(),
    { scrollYProgress } = useScroll(),
    service = p.section === services,
    caseStudy = p.section === cases,
    [activePart, setActivePart] = useState("part1");
  useEffect(() => {
    if (!import.meta.env.STATIC_EDITION) api("view", { id: p.id }).catch(() => {});
  }, [p.id]);
  const caseImages = caseStudy ? [...p.body.matchAll(/!\[[^\]]*\]\((\/api\/media\/[^)]+)\)/g)].map((m) => m[1]) : [],
    articleBody = caseImages.length ? p.body.replace(/\n*\n*!\[[^\]]*\]\(\/api\/media\/[^)]+\)\s*/g, "") : p.body,
    titles: string[] = [],
    html = articleBody.replace(caseStudy ? /<h1[^>]*>.*?<\/h1>/i : /$^/, "").replace(/<h2>(.*?)<\/h2>/g, (_, t) => {
      titles.push(t.replace(/<[^>]*>/g, ""));
      return '<h2 id="part' + titles.length + '">' + t + "</h2>";
    });
  const video = p.media?.match(
      /(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/))([\w-]{11})/,
    )?.[1],
    url = encodeURIComponent(location.href);
  const related = posts
    .filter((r) => r !== p && r.section === cases && r.published && !r.demo && Date.parse(r.date) <= Date.now())
    .sort((a, b) => Number(b.category === p.category) - Number(a.category === p.category) || Date.parse(b.date) - Date.parse(a.date))
    .slice(0, 4);
  useEffect(() => {
    if (!caseStudy || !titles.length) return;
    const observer = new IntersectionObserver(
      (entries) => entries.forEach((entry) => entry.isIntersecting && setActivePart(entry.target.id)),
      { rootMargin: "-18% 0px -68%", threshold: 0 },
    );
    titles.forEach((_, i) => { const heading = document.getElementById("part" + (i + 1)); if (heading) observer.observe(heading); });
    return () => observer.disconnect();
  }, [caseStudy, titles.length, p.id]);
  return (
    <div className={caseStudy ? "layout case-article" : "layout"}>
      <motion.div className="progress" style={{ scaleX: scrollYProgress }} />
      {caseStudy && <CaseStudySidebar titles={titles} activePart={activePart} pdf={p.pdf} post={p} related={related} progress={scrollYProgress} />}
      <article>
        <a href="/">Home</a> / <a href={link(p.section)}>{p.section}</a> / {p.category}
        {p.demo && (
          <p className="notice">Demonstration content · Illustrative imagery and sample copy</p>
        )}
        <h1>{p.title}</h1>
        {caseStudy && <div className="case-meta-row">{p.company && <span><small>Company</small><b>{p.company}</b></span>}{p.category && <span><small>Industry</small><b>{p.category}</b></span>}{p.date && <span><small>Published</small><b>{date(p.date)}</b></span>}{p.role && <span><small>Research Type</small><b>{p.role}</b></span>}</div>}
        <p>{p.summary}</p>
        {!service && !caseStudy && (
          <>
            <b>
              {p.name} · {p.role}, {p.company}
            </b>
            <small>
              By {brand} editorial desk · {date(p.date)} · {duration(p)}
            </small>
          </>
        )}
        <figure>
          <img src={p.image} alt={p.alt || p.title} />
          <figcaption>
            {p.alt || p.company}
            {demo(p)}
          </figcaption>
        </figure>
        {!caseStudy && <div className="share">
          <Share2 /> Share <a href={"https://wa.me/?text=" + url}>WhatsApp</a>
          <a href={"https://www.linkedin.com/sharing/share-offsite/?url=" + url}>LinkedIn</a>
        </div>}
        {caseStudy && p.pdf && (
          <p className="pdf-action">
            <a className="btn" href={p.pdf} target="_blank" rel="noreferrer">
              Open full case study PDF ↗
            </a>
            <a href={p.pdf} download>
              Download PDF
            </a>
          </p>
        )}
        {video ? (
          <iframe
            title={p.title}
            allowFullScreen
            src={"https://www.youtube-nocookie.com/embed/" + video}
          />
        ) : p.media?.startsWith("https://") ? (
          <audio controls src={p.media} />
        ) : null}
        {titles.length > 1 && (
          <details className="mobile-contents" open={false}>
            <summary>In this story</summary>
            {titles.map((t, i) => (
              <a key={i} href={"#part" + (i + 1)}>
                {t}
              </a>
            ))}
          </details>
        )}
        <div className="copy" dangerouslySetInnerHTML={{ __html: html }} />
        {(caseStudy ? caseImages.join(",") : (p.gallery || (p.demo && !service ? "/10.webp" : ""))) && <>
          {caseStudy && <h2 className="case-visuals-title">Case Study Visuals</h2>}
          <div className="cards">
          {(caseStudy ? caseImages.join(",") : (p.gallery || (p.demo && !service ? "/10.webp" : "")))
            .split(",")
            .filter(Boolean)
            .map((src) => (
              <img loading="lazy" key={src} src={src.trim()} alt={p.title + " gallery"} />
            ))}
          </div>
        </>}
        {service ? (
          <>
            <Chat />
            <Form service={p.title} />
          </>
        ) : caseStudy ? (
          <CaseStudyCTA />
        ) : (
          <Feature />
        )}
        <h2>Related {p.section}</h2>
        {posts
          .filter((r) => r !== p && (caseStudy ? r.section === cases && r.category === p.category : r.section === p.section || (!service && r.name === p.name)))
          .sort((a, b) => Number(b.category === p.category) - Number(a.category === p.category))
          .slice(0, caseStudy ? 3 : 4)
          .map((r) => (
            <Mini p={r} key={r.id} />
          ))}
      </article>
      {!caseStudy && <Side />}
    </div>
  );
}
function CaseStudySidebar({ titles, activePart, pdf, post, related, progress }: { titles: string[]; activePart: string; pdf?: string; post: Post; related: Post[]; progress: unknown }) {
  const [copied, setCopied] = useState(false);
  const copyLink = async () => {
    try { await navigator.clipboard.writeText(location.href); setCopied(true); window.setTimeout(() => setCopied(false), 2000); } catch { setCopied(false); }
  };
  return (
    <aside className="case-sidebar">
      {titles.length > 1 && <section className="case-contents"><p>In this case study</p><nav aria-label="Case study contents">{titles.map((title, i) => { const id = "part" + (i + 1); return <a className={activePart === id ? "active" : ""} href={"#" + id} key={id}>{title}</a>; })}</nav></section>}
      {pdf && <a className="case-contents-pdf" href={pdf} download>Download PDF ↓</a>}
      <section className="case-progress"><small>Reading progress</small><div><motion.i style={{ scaleX: progress }} /></div></section>
      {related.length > 0 && <section className="related-research"><p className="case-research-kicker">Related case studies</p>{related.map((item) => <a className="research-card" href={path(item)} key={item.id}><img src={item.image} alt={item.alt || item.title} /><span><small>{item.category}</small><strong>{item.title}</strong></span></a>)}<a className="view-all-research" href={link(cases)}>View all Case Studies →</a></section>}
      <div className="case-sidebar-share"><small>Share article</small><a className="share-whatsapp" aria-label="Share on WhatsApp" title="Share on WhatsApp" href={"https://wa.me/?text=" + encodeURIComponent(post.title + " " + location.href)} target="_blank" rel="noreferrer"><svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2.5a9.5 9.5 0 0 0-8.2 14.3L2.5 21.5l4.8-1.2A9.5 9.5 0 1 0 12 2.5Zm0 17a7.5 7.5 0 0 1-3.8-1l-.3-.2-2.8.7.7-2.7-.2-.3A7.5 7.5 0 1 1 12 19.5Zm4.1-5.6c-.2-.1-1.3-.6-1.5-.7-.2-.1-.4-.1-.5.1l-.7.8c-.1.1-.3.2-.5.1a6 6 0 0 1-1.8-1.1 6.8 6.8 0 0 1-1.2-1.5c-.1-.2 0-.3.1-.5l.4-.5c.1-.1.1-.3.2-.4 0-.1 0-.3-.1-.4l-.7-1.6c-.2-.4-.4-.4-.5-.4h-.4c-.2 0-.4.1-.6.3-.2.2-.8.8-.8 1.9s.8 2.2 1 2.4c.1.2 1.6 2.5 3.9 3.4 2.3.9 2.3.6 2.8.6.5 0 1.3-.5 1.5-1 .2-.5.2-.9.1-1-.1-.1-.3-.2-.5-.3Z"/></svg></a><a className="share-linkedin" aria-label="Share on LinkedIn" title="Share on LinkedIn" href={"https://www.linkedin.com/sharing/share-offsite/?url=" + encodeURIComponent(location.href)} target="_blank" rel="noreferrer"><svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M4 4.5A2.5 2.5 0 1 1 9 4.5a2.5 2.5 0 0 1-5 0ZM4.5 9h4v10.5h-4V9Zm6 0h3.8v1.4h.1c.5-.9 1.7-1.9 3.6-1.9 3.9 0 4.6 2.4 4.6 5.6v5.4h-4v-4.8c0-1.1 0-2.6-1.6-2.6s-1.8 1.2-1.8 2.5v4.9h-4V9Z"/></svg></a><button className="share-copy" type="button" aria-label="Copy article link" title="Copy article link" onClick={copyLink}>{copied ? <span className="copy-confirm">✓</span> : <Link aria-hidden="true" />}</button>{copied && <span className="copy-status">Link copied</span>}</div>
    </aside>
  );
}
function CaseStudyCTA() {
  return (
    <section className="case-cta">
      <h2>Build Your Own Success Story.</h2>
      <p>Discover how the right marketing strategy can transform your business.</p>
      <a className="btn" href="/contact-us">Discuss Your Marketing Strategy ↗</a>
    </section>
  );
}
function Fort() {
  return (
    <svg viewBox="0 0 600 108" className="fort" aria-hidden="true">
      <defs>
        <pattern id="wall" width="18" height="24" patternUnits="userSpaceOnUse">
          <path d="M1 24V8L5 2H13L17 8V24Z" fill="currentColor" />
        </pattern>
      </defs>
      <path
        fill="currentColor"
        d="M0 108V87H600V108M244 105V51H356V105M232 52L259 37H341L368 52M266 40V24H334V40M255 25L285 13H315L345 25M299 14V0L326 4L301 8V14"
      />
      <path fill="url(#wall)" d="M0 71H245V96H0ZM355 71H600V96H355Z" />
      {[65, 190, 410, 535].map((x) => (
        <path
          key={x}
          transform={"translate(" + x + " 0)"}
          fill="currentColor"
          d="M-22 108V63H22V108M-27 63L0 46L27 63"
        />
      ))}
      <path fill="var(--gate,#780805)" d="M280 108V79Q300 46 320 79V108" />
      {[276, 288, 300, 312, 324].map((x) => (
        <rect key={x} x={x - 3} width="6" y="28" height="10" fill="var(--gate,#780805)" />
      ))}
    </svg>
  );
}
function Info({ page }: { page: string }) {
  const { site } = useFeed();
  return (
    <div className="info">
      <h1>{page}</h1>
      {page === feature ? (
        <Form type="Submissions" />
      ) : page === "Contact Us" ? (
        <>
          <p>
            {site["email"] || "Email coming soon"} · {site["phone"] || "Phone coming soon"}
          </p>
          {site["address"] && (
            <a href={"https://maps.google.com/?q=" + encodeURIComponent(site["address"])}>
              {site["address"]} ↗
            </a>
          )}
          <Social />
          <Chat />
          <Form />
        </>
      ) : page === "About Us" ? (
        <>
          <Fort />
          <h2>About {brand}</h2>
          <p>
            We follow Pune’s business community from the workshops of Chakan to the design studios
            of the old city. We also help local teams plan campaigns, tell their stories and find
            customers.
          </p>
          <h3>Our vision</h3>
          <p>A public record of the people building Pune’s businesses, in their own words.</p>
          <h3>Our mission</h3>
          <p>Make everyday business decisions useful to the next founder facing them.</p>
          <h3>Our approach</h3>
          <p>
            Start with a conversation, walk through the work and check results before publication.
          </p>
          <h3>Why Pune businesses matter</h3>
          <p>
            A college lab, an industrial supplier and a family shop can be part of the same
            product’s journey. We trace those connections.
          </p>
          <h3>Our team</h3>
          <p>{site["team"] || "Editorial, design and marketing · Team profiles coming soon"}</p>
          <a className="btn" href="/contact-us">
            Contact Us ↗
          </a>
        </>
      ) : (
        <p>
          {page === "Privacy Policy"
            ? site["privacy"] ||
              "We store contact details, submissions and subscription requests for review and follow-up. Contact us to request removal. The admin area uses a session cookie."
            : site["terms"] ||
              "Demo stories are illustrative. Story submissions are reviewed and publication is not guaranteed. Only send material you have permission to share."}
        </p>
      )}
    </div>
  );
}
function Footer() {
  const { site, posts } = useFeed();
  return (
    <footer>
      <div className="wrap">
        <div className="foot">
          <div>
            <Logo />
            <p>
              Business journalism, founder conversations and digital marketing in Pune, Maharashtra.
            </p>
            <Social />
            {site["email"] || "Contact details coming soon"}
          </div>
          <div>
            {nav.map((n) => (
              <a key={n} href={link(n)}>
                {n}
              </a>
            ))}
          </div>
          <div>
            <h3>Business News</h3>
            {[...new Set(posts.filter((p) => p.section === updates).map((p) => p.category))].map(
              (n) => (
                <a key={n} href={"/business-news?category=" + encodeURIComponent(n)}>
                  {n}
                </a>
              ),
            )}
            <a href="/rss.xml">RSS feed</a>
          </div>
          <Form type="Newsletter" />
        </div>
        <Fort />
        <div className="legal">
          © {new Date().getFullYear()} {brand} <a href="/privacy-policy">Privacy Policy</a>
          <a href="/terms-and-conditions">Terms and Conditions</a>
        </div>
      </div>
    </footer>
  );
}
export function Public() {
  const [data, set] = useState<React.ContextType<typeof Context>>(),
    [failed, fail] = useState(false);
  useEffect(() => {
    const load = () =>
      api("feed")
        .then(set)
        .catch(() => fail(true));
    load();
    if (import.meta.env.STATIC_EDITION) return;
    const timer = setInterval(load, 60000);
    return () => clearInterval(timer);
  }, []);
  const ga = data?.site["ga"];
  useEffect(() => {
    if (!data || !import.meta.env.STATIC_EDITION) return;
    const title =
      data.posts.find((p) => path(p) === location.pathname)?.title ||
      nav.find((s) => link(s) === location.pathname);
    document.title = title ? title + " | " + brand : brand;
  }, [data]);
  useEffect(() => {
    if (ga && /^G-[A-Z0-9]+$/.test(ga)) {
      const script = document.createElement("script");
      script.src = "https://www.googletagmanager.com/gtag/js?id=" + ga;
      document.head.append(script);
      const w = window as Window & { dataLayer?: unknown[] };
      w.dataLayer = w.dataLayer || [];
      function track(...args: unknown[]) {
        // GA consumes the arguments object as a command queue entry.
        // eslint-disable-next-line prefer-rest-params
        w.dataLayer?.push(arguments);
      }
      track("js", new Date());
      track("config", ga);
    }
  }, [ga]);
  if (!data)
    return (
      <div className="skeleton">
        {failed ? <a href="">Unable to load. Retry</a> : "Loading the edition…"}
      </div>
    );
  return (
    <Context.Provider value={data}>
      <Header />
      <main className="wrap">
        <Routes>
          <Route path="/" element={<Home />} />
          {[...sections, "Search"].map((s) => (
            <Route key={s} path={link(s)} element={<Listing section={s} />} />
          ))}
          {data.posts.map((p) => (
            <Route key={p.id} path={path(p)} element={<Article p={p} />} />
          ))}
          {["About Us", "Contact Us", feature, "Privacy Policy", "Terms and Conditions"].map(
            (s) => (
              <Route key={s} path={link(s)} element={<Info page={s} />} />
            ),
          )}
          <Route path="*" element={<a href="/">Page unavailable · Return home</a>} />
        </Routes>
      </main>
      <Footer />
    </Context.Provider>
  );
}
createRoot(document.getElementById("root")!).render(
  <MotionConfig reducedMotion="user">
    <BrowserRouter>
      <Routes>
        <Route
          path="/admin"
          element={
            <Suspense fallback="Loading…">
              {import.meta.env.STATIC_EDITION ? (
                <div className="info">
                  Admin requires the connected editorial server. <a href="/">Return home</a>
                </div>
              ) : (
                <Admin />
              )}
            </Suspense>
          }
        />
        <Route path="*" element={<Public />} />
      </Routes>
    </BrowserRouter>
  </MotionConfig>,
);
