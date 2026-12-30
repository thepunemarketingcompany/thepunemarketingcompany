import { useState, useEffect, useRef } from "react";
import { api, photo, Site } from "./feed";
import { Post, sections, slug } from "./content";
import { ArrowRight, BarChart3, BookOpen, Eye, EyeOff, FileText, Home, Image, Lightbulb, LockKeyhole, Menu, MessageSquare, PenTool, TrendingUp, Users, X } from "lucide-react";
type Data = {
  site: Site;
  posts: Post[];
  images: string[];
  inbox: (Site & { type: string; id: string; status: string })[];
};
const modules = [
  "Overview",
  ...sections,
  "Categories",
  "Homepage Featured",
  "Ticker",
  "Promotions",
  "Submissions",
  "Inquiries",
  "Newsletter",
  "Media",
  "SEO",
  "Website",
];
const settings: Record<string, string[]> = {
  Categories: ["categories"],
  Promotions: ["banner", "instagramPost"],
  SEO: ["description", "verification", "ga"],
  Website: [
    "email",
    "phone",
    "whatsapp",
    "address",
    "Instagram",
    "Facebook",
    "LinkedIn",
    "YouTube",
    "team",
    "privacy",
    "terms",
  ],
};
const blank = (section: string): Post => ({
  section,
  id: "",
  title: "",
  summary: "",
  category: "",
  body: "",
  date: new Date().toISOString(),
  image: "",
  company: "",
  name: "",
  role: "",
  published: false,
  demo: false,
  featured: false,
  ticker: false,
  trending: false,
  views: 0,
});
export default function Admin() {
  const [data, set] = useState<Data>(),
    [tab, select] = useState("Overview"),
    [post, edit] = useState<Post>(),
    [original, key] = useState(""),
    [msg, say] = useState(""),
    [preview, show] = useState(""),
    [visiblePassword, togglePassword] = useState(false),
    [authenticating, setAuthenticating] = useState(false),
    [motionPaused, setMotionPaused] = useState(false),
    [pdfBusy, setPdfBusy] = useState(false),
    [articleOpen, setArticleOpen] = useState(false),
    [pdfFile, setPdfFile] = useState<File>(),
    [sidebarCollapsed, setSidebarCollapsed] = useState(() => localStorage.getItem("admin-sidebar-collapsed") === "true");
  const area = useRef<HTMLTextAreaElement>(null);
  async function load() {
    set(await api("admin"));
  }
  useEffect(() => {
    load().catch(() => {});
  }, []);
  async function run(work: () => Promise<void>) {
    say("Working…");
    try {
      await work();
      say("Saved");
    } catch (e) {
      say((e as Error).message);
    }
  }
  function save(kind: string, id: string | undefined, value: unknown) {
    if (!value && !confirm("Delete permanently?")) return;
    run(async () => {
      await api("admin/save", { kind, id, data: value });
      await load();
      edit(undefined);
    });
  }
  function start(p: Post) {
    key(p.id);
    edit(p);
    show("");
    say("");
    setArticleOpen(false);
    scrollTo(0, 0);
  }
  function insert(s: string) {
    const el = area.current;
    if (el && post) {
      edit({
        ...post,
        body: post.body.slice(0, el.selectionStart) + s + post.body.slice(el.selectionEnd),
      });
      el.focus();
    }
  }
  function upload(field: string) {
    return (
      <input
        type="file"
        accept="image/jpeg,image/webp,image/png"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file)
            run(async () => {
              const url = await api("admin/upload", { photo: await photo(file) });
              if (post)
                edit({
                  ...post,
                  [field]:
                    field === "gallery" ? [post.gallery, url].filter(Boolean).join(",") : url,
                });
              await load();
            });
        }}
      />
    );
  }
  function importPdf(file: File) {
    if (file.type !== "application/pdf") return say("Please choose a PDF file.");
    if (file.size > 12000000) return say("PDF must be smaller than 12 MB.");
    const reader = new FileReader();
    reader.onload = () => run(async () => {
      setPdfBusy(true);
      try {
        const result = await api("admin/case-study-pdf", { pdf: String(reader.result), filename: file.name });
        const generated = String(result.markdown || result.text || "").replace(/\r/g, "").replace(/\n{3,}/g, "\n\n").trim();
        if (post) { edit({ ...post, pdf: result.url, image: post.image || result.coverUrl || post.image, title: post.title || result.title, company: post.company || result.company, category: post.category || result.category, summary: post.summary || result.summary, body: generated || post.body, date: post.date || result.publishDate, id: post.id || result.slug, seo: post.seo || result.seoTitle, description: post.description || result.metaDescription, alt: post.alt || result.altText }); setArticleOpen(true); }
      } finally { setPdfBusy(false); }
    });
    reader.readAsDataURL(file);
  }
  if (!data)
    return (
      <div className="login-shell">
        <aside className="login-hero">
          <div className="login-hero-brand"><span className="login-hero-mark">P</span><span>THE PUNE MARKETING CO.</span></div>
          <div className="login-hero-copy">
            <p className="login-hero-kicker">Your private workspace</p>
            <div className={motionPaused ? "login-symbol-stage paused" : "login-symbol-stage"}>
              <h1>
                <span>Ideas.<i className="brand-symbol sparkle-symbol" aria-hidden="true"><svg viewBox="0 0 80 80"><path d="M40 4 48 32 76 40 48 48 40 76 32 48 4 40 32 32Z" /></svg></i></span>
                <span>Influence.<i className="brand-symbol ripple-symbol" aria-hidden="true"><svg viewBox="0 0 80 80"><circle cx="40" cy="40" r="5" /><circle cx="40" cy="40" r="15" /><circle cx="40" cy="40" r="27" /><circle cx="40" cy="40" r="38" /></svg></i></span>
                <span>Impact.<i className="brand-symbol arrow-symbol" aria-hidden="true"><svg viewBox="0 0 80 80"><path d="M16 61 61 16M35 16h26v26" /></svg></i></span>
              </h1>
              <button className="motion-toggle" type="button" onClick={() => setMotionPaused(!motionPaused)} aria-pressed={motionPaused}>{motionPaused ? "Play motion" : "Pause motion"}</button>
            </div>
            <p className="login-tagline">Building brands. Shaping conversations.</p>
            <div className="login-platform">
              <p className="login-platform-label">Your gateway to</p>
              <div className="login-platform-grid">
                <div><Lightbulb /><strong>Marketing Insights</strong><span>Discover what drives growth.</span></div>
                <div><BookOpen /><strong>Case Studies</strong><span>Stories behind success.</span></div>
                <div><TrendingUp /><strong>Business Intelligence</strong><span>Understand the market.</span></div>
                <div><PenTool /><strong>Editorial Workspace</strong><span>Create meaningful content.</span></div>
              </div>
            </div>
          </div>
          <div className="login-hero-footer">PUNE, MAHARASHTRA <span>·</span> INDIA</div>
        </aside>
        <form
          className="info form"
          onSubmit={(e) => {
            e.preventDefault();
            const form = new FormData(e.currentTarget);
            const username = form.get("username");
            const password = form.get("password");
            setAuthenticating(true);
            run(async () => {
              try {
                await api("login", { username, password });
                await load();
              } finally {
                setAuthenticating(false);
              }
            });
          }}
        >
        <a className="login-back" href="/">← Back to website</a>
        <div className="login-brand"><span className="login-mark">P</span></div>
        <h2>Welcome back</h2>
        <p className="login-copy">Sign in to manage your workspace.</p>
        <label htmlFor="admin-username">Username</label>
        <input id="admin-username" required aria-label="Admin username" name="username" type="text" placeholder="Enter your username" autoComplete="username" />
        <label htmlFor="admin-password">Admin password</label>
        <div className="password-field">
          <input id="admin-password" required aria-label="Admin password" name="password" type={visiblePassword ? "text" : "password"} placeholder="Enter your password" autoComplete="current-password" />
          <button type="button" className="password-toggle" aria-label={visiblePassword ? "Hide password" : "Show password"} onClick={() => togglePassword(!visiblePassword)}>{visiblePassword ? <EyeOff /> : <Eye />}</button>
        </div>
        <button className="btn login-submit" disabled={authenticating}>{authenticating ? "Signing in…" : <>Sign in to dashboard <ArrowRight /></>}</button>
        <output className={msg && msg !== "Working…" ? "login-error" : ""}>{msg}</output>
        <div className="login-secure"><LockKeyhole /> Secure access · Authorised personnel only</div>
        </form>
      </div>
    );
  const posts = data.posts.filter((p) =>
    tab === "Homepage Featured" ? p.featured : tab === "Ticker" ? p.ticker : tab === p.section,
  );
  const overviewStats = [
    ["Business Leaders", "users", Users],
    ["Case Studies", "case", BookOpen],
    ["Business News", "news", FileText],
    ["Startup Stories", "startup", TrendingUp],
    ["Interviews", "interviews", MessageSquare],
    ["Marketing Services", "services", BarChart3],
    ["Pending Messages", "inbox", MessageSquare],
  ] as const;
  const statCount = (label: string) => label === "Pending Messages"
    ? data.inbox.filter((r) => r.status === "Pending").length
    : data.posts.filter((p) => p.section === label).length;
  const categories = [
    ...new Set(
      [...(data.site["categories"] || "").split(","), ...data.posts.map((p) => p.category)]
        .map((s) => s.trim())
        .filter(Boolean),
    ),
  ];
  const isCaseStudy = post?.section === "Case Studies";
  return (
    <div className={sidebarCollapsed ? "admin admin-collapsed" : "admin"}>
      <div className="menu">
        <div className="admin-brand"><span>P</span><b>The Pune Marketing Co.</b></div>
        <button className="sidebar-toggle" aria-label="Toggle sidebar" onClick={() => { const next = !sidebarCollapsed; setSidebarCollapsed(next); localStorage.setItem("admin-sidebar-collapsed", String(next)); }}>{sidebarCollapsed ? <Menu /> : <X />}</button>
        <a href="/" title="View publication"><Home /><span>View Publication</span></a>
        {modules.map((m) => (
          <button
            key={m}
            aria-pressed={tab === m}
            onClick={() => {
              select(m);
              edit(undefined);
              say("");
            }}
          >
            {m}
          </button>
        ))}
        <button
          onClick={async () => {
            await api("logout", {});
            set(undefined);
          }}
        >
          Sign out
        </button>
      </div>
      <div>
        <div className="admin-topbar"><div><span>Workspace</span><b> / {tab}</b></div><a href="/" className="topbar-publication">View website ↗</a></div>
        <h2>{tab}</h2>
        <output role="status">{msg}</output>
        {tab === "Overview" && (
          <>
            <section className="command-banner">
              <div><small>YOUR COMMAND CENTRE</small><h3>Make an impact today.</h3><p>Manage your publication from one powerful workspace.</p></div>
              <button className="btn" onClick={() => { select("Business News"); edit({ ...blank("Business News") }); }}>+ Create Content</button>
            </section>
            <div className="stat-grid">
              {overviewStats.map(([label, key, Icon]) => <button className="stat-card" key={key} onClick={() => select(label === "Pending Messages" ? "Inquiries" : label)}><Icon /><span>{label}</span><strong>{statCount(label)}</strong><small>Open workspace →</small></button>)}
            </div>
            <div className="content-breakdown"><div><small>CONTENT BREAKDOWN</small><h3>Publication at a glance</h3></div><div className="breakdown-bars">{sections.map((s) => <div key={s}><span>{s}</span><i><b style={{ width: `${Math.min(100, statCount(s) * 5)}%` }} /></i><strong>{statCount(s)}</strong></div>)}</div></div>
          </>
        )}
        {settings[tab] && (
          <form
            className="form"
            key={tab}
            onSubmit={(e) => {
              e.preventDefault();
              save("site", "", {
                ...data.site,
                ...Object.fromEntries(new FormData(e.currentTarget)),
              });
            }}
          >
            {settings[tab].map((k) => (
              <label key={k}>
                {k}
                {k === "categories"
                  ? " · comma separated suggestions (edit assigned categories in articles)"
                  : k === "whatsapp"
                    ? " · country code and digits only"
                    : ""}
                <textarea name={k} defaultValue={data.site[k]} />
              </label>
            ))}
            <button className="btn">Save settings</button>
          </form>
        )}
        {tab === "Media" && (
          <>
            Upload public image {upload("image")}
            <div className="cards">
              {data.images.map((i) => (
                <label key={i}>
                  <img src={i} alt="Uploaded" />
                  <input readOnly value={i} onFocus={(e) => e.target.select()} />
                </label>
              ))}
            </div>
          </>
        )}
        {data.inbox
          .filter((r) => r.type === tab)
          .map((r) => (
            <div className="form" key={r.id}>
              {Object.entries(r).map(([k, v]) =>
                k === "photo" ? (
                  <img key={k} src={v} alt="Submission" />
                ) : (
                  <p key={k}>
                    {k} · {v}
                  </p>
                ),
              )}
              <div className="filters">
                {(tab === "Submissions" ? ["Approved", "Rejected"] : ["Handled"]).map((s) => (
                  <button key={s} onClick={() => save("inbox", r.id, s)}>
                    {s}
                  </button>
                ))}

                {tab === "Submissions" && r.status === "Approved" && (
                  <button
                    onClick={() => {
                      select("Startup Stories");
                      start({
                        ...blank("Startup Stories"),
                        title: r["company"] || "",
                        name: r["name"] || "",
                        role: r["role"] || "",
                        company: r["company"] || "",
                        category: r["industry"] || "",
                        body: r["message"] || "",
                      });
                    }}
                  >
                    Prepare draft
                  </button>
                )}
                <button onClick={() => save("inbox", r.id, null)}>Delete</button>
              </div>
            </div>
          ))}
        {!post ? (
          <>
            {sections.includes(tab) && (
              <button className="btn" onClick={() => start(blank(tab))}>
                New entry
              </button>
            )}
            {["Ticker", "Homepage Featured"].includes(tab) && (
              <p>Use the ticker or featured checkbox on an entry to add it here.</p>
            )}
            {posts.map((p) => (
              <div key={p.id} className="manage">
                <div>
                  {p.title}
                  <small>
                    {!p.published
                      ? "Draft"
                      : Date.parse(p.date) > Date.now()
                        ? "Scheduled"
                        : "Published"}{" "}
                    · {p.views} views
                  </small>
                </div>
                <button onClick={() => start(p)}>Edit</button>
                <button onClick={() => save("posts", p.id, null)}>Delete</button>
              </div>
            ))}
          </>
        ) : (
          <form
            className="form"
            onSubmit={(e) => {
              e.preventDefault();
              save("posts", original, { ...post, id: post.id || slug(post.title) });
            }}
          >
            <datalist id="categories">
              {categories.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </datalist>
            {isCaseStudy ? (
              <>
                <section className="cms-section"><h3>Basic Information</h3><div className="cms-grid">
                  <label>Case Study Title<input required value={post.title} onChange={(e) => edit({ ...post, title: e.target.value })} /></label>
                  <label>Company Name<input required value={post.company} onChange={(e) => edit({ ...post, company: e.target.value })} /></label>
                  <label>Category<select required value={post.category} onChange={(e) => edit({ ...post, category: e.target.value })}><option value="">Select category</option>{categories.map((c) => <option key={c}>{c}</option>)}</select></label>
                  <label className="span-2">Short Summary<textarea required rows={3} value={post.summary} onChange={(e) => edit({ ...post, summary: e.target.value })} /></label>
                </div></section>
                <section className="cms-section"><h3>Case Study Files</h3><div className="cms-grid">
                  <label>Cover Image<input type="file" accept="image/jpeg,image/webp,image/png" onChange={(e) => { const file = e.target.files?.[0]; if (file) run(async () => edit({ ...post, image: await api("admin/upload", { photo: await photo(file) }) })); }} />{post.image && <img className="cms-preview" src={post.image} alt="Cover preview" />}</label>
                  <label>PDF Document<input type="file" accept="application/pdf" onChange={(e) => { const file = e.target.files?.[0]; if (file) { setPdfFile(file); say(`${file.name} selected — click Import PDF & Generate Article`); } }} />{pdfFile && <small className="cms-file-name">{pdfFile.name}</small>}{post.pdf && <a className="cms-file" href={post.pdf} target="_blank" rel="noreferrer">Preview uploaded PDF ↗</a>}<button type="button" className="btn" disabled={pdfBusy || !pdfFile} onClick={() => pdfFile && importPdf(pdfFile)}>{pdfBusy ? "Importing PDF…" : "Import PDF & Generate Article"}</button></label>
                </div></section>
                <details className="cms-section" open={articleOpen} onToggle={(e) => setArticleOpen(e.currentTarget.open)}><summary>Article Content</summary><div className="filters cms-toolbar">{Object.entries({ Heading: "\n## Heading\n", Paragraph: "\n\nParagraph\n", Bold: "**text**", Quote: "\n> Quote\n", Link: "[label](https://)", Table: "\n|Column|Value|\n|---|---|\n|Item|Detail|\n" }).map(([k, v]) => <button type="button" key={k} onClick={() => insert(v)}>{k}</button>)}</div><textarea aria-label="Article Markdown" rows={18} required ref={area} value={post.body} onChange={(e) => edit({ ...post, body: e.target.value })} /><button type="button" onClick={() => run(async () => show(await api("admin/preview", { body: post.body })))}>Preview formatted article</button><div className="copy" dangerouslySetInnerHTML={{ __html: preview }} /></details>
                <section className="cms-section"><h3>Publishing Settings</h3><div className="cms-grid"><label>Publish Date<input required type="datetime-local" value={new Date(Date.parse(post.date) - new Date(post.date).getTimezoneOffset() * 60000).toISOString().slice(0, 16)} onChange={(e) => e.target.value && edit({ ...post, date: new Date(e.target.value).toISOString() })} /></label><label className="check"><input type="checkbox" checked={post.published} onChange={() => edit({ ...post, published: !post.published })} /> Published</label><label className="check"><input type="checkbox" checked={post.featured} onChange={() => edit({ ...post, featured: !post.featured })} /> Featured</label></div></section>
                <details className="cms-section"><summary>Advanced SEO Settings</summary><div className="cms-grid"><label>URL Slug<input value={post.id || slug(post.title)} onChange={(e) => edit({ ...post, id: e.target.value })} /></label><label>SEO Title<input value={post.seo || ""} onChange={(e) => edit({ ...post, seo: e.target.value })} /></label><label className="span-2">Meta Description<textarea rows={3} value={post.description || ""} onChange={(e) => edit({ ...post, description: e.target.value })} /></label><label>Image Alt Text<input value={post.alt || ""} onChange={(e) => edit({ ...post, alt: e.target.value })} /></label></div></details>
              </>
            ) : (
            <>{(
              [
                "title",
                "id",
                "summary",
                "category",
                "name",
                "company",
                "role",
                "tags",
                "image",
                "alt",
                "gallery",
                "media",
                "seo",
                "description",
                "headline",
              ] as const
            ).map((k) => (
              <label key={k}>
                {(
                  {
                    id: "URL slug · optional for English titles",
                    media: "YouTube or audio URL",
                    gallery: "Gallery · comma separated URLs",
                    seo: "SEO title",
                    description: "Meta description",
                    headline: "Ticker override",
                  } as Site
                )[k] || k}
                <input
                  required={["title", "summary", "category", "image"].includes(k)}
                  list={k === "category" ? "categories" : undefined}
                  value={post[k] || ""}
                  onChange={(e) => edit({ ...post, [k]: e.target.value })}
                />
                {(k === "image" || k === "gallery") && upload(k)}
              </label>
            ))}</>
            )}
            {!isCaseStudy && <>
            <label>
              Publish at · local time
              <input
                required
                type="datetime-local"
                value={new Date(
                  Date.parse(post.date) - new Date(post.date).getTimezoneOffset() * 60000,
                )
                  .toISOString()
                  .slice(0, 16)}
                onChange={(e) => {
                  if (e.target.value)
                    edit({ ...post, date: new Date(e.target.value).toISOString() });
                }}
              />
            </label>
            {(["demo", "published", "featured", "trending", "ticker"] as const).map((k) => (
              <label key={k}>
                <input
                  type="checkbox"
                  checked={post[k]}
                  onChange={() => edit({ ...post, [k]: !post[k] })}
                />{" "}
                {k}
              </label>
            ))}
            <div className="filters">
              {Object.entries({
                Heading: "\n## Heading\n",
                Paragraph: "\n\nParagraph\n",
                Bold: "**text**",
                Quote: "\n> Quote\n",
                Link: "[label](https://)",
                Image: "![description](/api/media/id)",
                Table: "\n|Column|Value|\n|---|---|\n|Item|Detail|\n",
              }).map(([k, v]) => (
                <button type="button" key={k} onClick={() => insert(v)}>
                  {k}
                </button>
              ))}
            </div>
            <textarea
              aria-label="Article Markdown"
              rows={18}
              required
              ref={area}
              value={post.body}
              onChange={(e) => edit({ ...post, body: e.target.value })}
            />
            <button
              type="button"
              onClick={() => run(async () => show(await api("admin/preview", { body: post.body })))}
            >
              Preview formatted text
            </button>
            <div className="copy" dangerouslySetInnerHTML={{ __html: preview }} />
            </>}
            <button className="btn">Save {post.published ? "publication" : "draft"}</button>
            <button type="button" onClick={() => edit(undefined)}>
              Cancel
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
