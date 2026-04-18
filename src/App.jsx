import { useEffect, useMemo, useState } from 'react'
import {
  BrowserRouter,
  Link,
  NavLink,
  Navigate,
  Outlet,
  Route,
  Routes,
  useLocation,
  useNavigate,
  useParams,
} from 'react-router-dom'
import './App.css'

const categories = [
  {
    id: 'dsa-java',
    label: 'DSA Java',
    description: 'Interview-focused problem solving with Java-first explanations.',
  },
  {
    id: 'hld',
    label: 'HLD',
    description: 'Scalable architecture choices for large Java-based systems.',
  },
  {
    id: 'lld',
    label: 'LLD',
    description: 'Object modeling, patterns, and implementation detail breakdowns.',
  },
  {
    id: 'system-design',
    label: 'System Design',
    description: 'End-to-end product thinking for reliable customer-facing platforms.',
  },
]

const blogPosts = [
  {
    id: 'two-pointers-java',
    category: 'dsa-java',
    title: 'Two Pointers in Java Without Hand-Waving',
    level: 'Intermediate',
    readTime: '8 min read',
    audience: 'Interview prep',
    excerpt:
      'A practical guide to identifying sorted-array, pair-sum, and sliding-window signals quickly during interviews.',
    diagramTitle: 'Pointer movement on a sorted array',
    diagram: [
      'left -> [1] [3] [4] [7] [11] [15] <- right',
      'sum too small  => move left forward',
      'sum too large  => move right backward',
      'sum matches    => record answer, then move as needed',
    ],
    codeSnippet: `public static int[] twoSumSorted(int[] nums, int target) {
    int left = 0;
    int right = nums.length - 1;

    while (left < right) {
        int sum = nums[left] + nums[right];

        if (sum == target) {
            return new int[] { left, right };
        }

        if (sum < target) {
            left++;
        } else {
            right--;
        }
    }

    return new int[] { -1, -1 };
}`,
    sections: [
      {
        heading: 'When the pattern actually fits',
        content:
          'Two pointers are useful when the input has some directional structure. Sorted arrays, expanding windows, and partitioning tasks all benefit because each pointer movement removes a set of impossible answers. In Java, the pattern becomes especially clean when you treat indices as state transitions instead of trying to mutate collections.',
      },
      {
        heading: 'How to code it cleanly in Java',
        content:
          'Keep the loop narrow. Initialize left and right, define the invariant, and make each iteration change exactly one pointer or both. Avoid nested condition trees. If a pointer moves, the reason should be obvious from the comparison you just made. That keeps your explanation strong in interviews and your code easier to debug later.',
      },
      {
        heading: 'Mistakes that cost time',
        content:
          'Candidates often forget duplicate handling, overflow in sum comparisons, or the need to sort before applying the pattern. Another common mistake is using two pointers on unsorted data where a hash-based approach is clearer. Strong solutions come from naming the precondition before writing the loop.',
      },
    ],
    resources: [
      {
        label: 'Take U Forward: Two Pointer Pattern',
        url: 'https://www.youtube.com/results?search_query=take+u+forward+two+pointers+java',
      },
      {
        label: 'Coding with John: Java Arrays Practice',
        url: 'https://www.youtube.com/results?search_query=coding+with+john+java+arrays+two+pointers',
      },
    ],
  },
  {
    id: 'notification-platform-java',
    category: 'hld',
    title: 'Designing a Java Notification Platform for 10M Users',
    level: 'Advanced',
    readTime: '12 min read',
    audience: 'Backend engineers',
    excerpt:
      'Break down ingestion, fan-out, retries, rate limiting, and observability for a high-scale notification system.',
    diagramTitle: 'High-level event flow',
    diagram: [
      'Client API',
      '   |',
      '   v',
      'Notification Service -> Queue -> Worker Pool -> Email / SMS / Push Providers',
      '                             |',
      '                             v',
      '                        Retry + DLQ + Metrics',
    ],
    codeSnippet: `record NotificationEvent(String userId, String channel, String payload) {}

class NotificationPublisher {
    void publish(NotificationEvent event) {
        validate(event);
        queue.send(event);
        metrics.increment("notification.accepted");
    }

    private void validate(NotificationEvent event) {
        if (event.userId().isBlank() || event.channel().isBlank()) {
            throw new IllegalArgumentException("Invalid notification request");
        }
    }
}`,
    sections: [
      {
        heading: 'Start with clear traffic lanes',
        content:
          'Separate notification creation from delivery. An API tier validates requests and writes durable events. Downstream workers handle channel-specific delivery like email, push, or SMS. This prevents provider latency from contaminating your write path and gives you space to add retry and scheduling policies.',
      },
      {
        heading: 'Use queues to absorb spikes',
        content:
          'High-level design is mostly about controlled failure. Queues smooth bursts, worker pools isolate slow providers, and dead-letter handling gives operators a way to inspect broken payloads. In Java services, this usually maps well to dedicated modules for ingestion, orchestration, provider adapters, and telemetry.',
      },
      {
        heading: 'Measure what customers feel',
        content:
          'Track end-to-end delivery latency, per-channel success rate, retry depth, and template rendering errors. Pure throughput metrics are not enough. If a message takes six minutes to arrive, the system may look healthy internally while the customer experience is already broken.',
      },
    ],
    resources: [
      {
        label: 'Gaurav Sen: Notification System Design',
        url: 'https://www.youtube.com/results?search_query=gaurav+sen+notification+system+design',
      },
      {
        label: 'Concept and Coding: Queue-based System Design',
        url: 'https://www.youtube.com/results?search_query=concept+and+coding+queue+system+design',
      },
    ],
  },
  {
    id: 'parking-lot-lld-java',
    category: 'lld',
    title: 'Low-Level Design of a Parking Lot in Java',
    level: 'Beginner to Intermediate',
    readTime: '10 min read',
    audience: 'LLD learners',
    excerpt:
      'Model entities, responsibilities, and extension points without turning the class diagram into a mess.',
    diagramTitle: 'Entity responsibility map',
    diagram: [
      'ParkingLot',
      '  |- Floor',
      '  |   |- Spot',
      '  |   |- Spot',
      '  |- Ticket',
      '  |- PricingStrategy',
      'Vehicle -> enters -> Spot -> billed by -> PricingStrategy',
    ],
    codeSnippet: `interface PricingStrategy {
    double calculateFee(long minutesParked);
}

class FlatRatePricingStrategy implements PricingStrategy {
    public double calculateFee(long minutesParked) {
        return Math.max(20.0, minutesParked * 0.5);
    }
}

class ParkingTicket {
    private final String ticketId;
    private final String spotId;

    ParkingTicket(String ticketId, String spotId) {
        this.ticketId = ticketId;
        this.spotId = spotId;
    }
}`,
    sections: [
      {
        heading: 'Keep responsibilities boring and explicit',
        content:
          'A parking lot design gets messy when every class knows too much. A clean design usually includes a ParkingLot aggregate, Floor, Spot, Ticket, Vehicle hierarchy, and a fee strategy. Each piece should answer a narrow question. Spot allocation should not also calculate billing and print receipts.',
      },
      {
        heading: 'Design for extension, not fantasy',
        content:
          'Adding EV charging, reservations, or dynamic pricing becomes easier when the abstractions already reflect actual change points. Strategy interfaces for pricing and allocation work well. Overusing inheritance for every vehicle or spot type usually hurts more than it helps.',
      },
      {
        heading: 'What interviewers want to hear',
        content:
          'They want to see clear entities, sensible relationships, and an understanding of tradeoffs. Explain what you are optimizing for. If concurrency matters, say how spot allocation avoids double booking. If maintainability matters, show where configuration replaces hard-coded rules.',
      },
    ],
    resources: [
      {
        label: 'Concept and Coding: Parking Lot LLD',
        url: 'https://www.youtube.com/results?search_query=concept+and+coding+parking+lot+lld+java',
      },
      {
        label: 'Arpit Bhayani Style LLD Discussions',
        url: 'https://www.youtube.com/results?search_query=parking+lot+lld+java+design+youtube',
      },
    ],
  },
  {
    id: 'blog-platform-system-design',
    category: 'system-design',
    title: 'System Design for a Blog Platform Customers Actually Use',
    level: 'Intermediate',
    readTime: '11 min read',
    audience: 'Product-minded engineers',
    excerpt:
      'Think beyond CRUD: publishing workflows, search, reading analytics, personalization, and content delivery.',
    diagramTitle: 'Blog platform delivery path',
    diagram: [
      'Authoring UI -> Content Service -> Database',
      '                      |',
      '                      v',
      '                 Search Index',
      '                      |',
      'Reader App <- CDN <- Public API <- Cache Layer',
      '                      |',
      '                      v',
      '                Analytics Pipeline',
    ],
    codeSnippet: `class BlogPost {
    String slug;
    String title;
    String content;
    String status;
}

class PublishService {
    void publish(BlogPost post) {
        post.status = "PUBLISHED";
        repository.save(post);
        searchIndexer.index(post);
        analytics.trackPublish(post.slug);
    }
}`,
    sections: [
      {
        heading: 'Publishing is more than saving HTML',
        content:
          'Real blog platforms need drafts, review states, scheduled publishing, SEO metadata, slug history, and media storage. A good system design makes editorial work reliable while keeping content fetches fast for readers. Separate authoring concerns from public delivery concerns early.',
      },
      {
        heading: 'Readers care about speed and relevance',
        content:
          'Caching, search indexing, and topic tagging matter because readers arrive with intent. If someone wants Java LLD content, your system should surface it immediately. That means category-aware retrieval, lightweight personalization, and analytics that tell you where users drop off.',
      },
      {
        heading: 'Operational simplicity wins',
        content:
          'A design that looks impressive on a whiteboard but is hard to operate will fail in practice. Favor a small number of reliable services, clear ownership of content metadata, and asynchronous pipelines for analytics and notifications. Complexity should be earned by concrete scale requirements.',
      },
    ],
    resources: [
      {
        label: 'Gaurav Sen: System Design Basics',
        url: 'https://www.youtube.com/results?search_query=gaurav+sen+system+design+basics',
      },
      {
        label: 'ByteByteGo: Scaling Content Platforms',
        url: 'https://www.youtube.com/results?search_query=bytebytego+content+platform+system+design',
      },
    ],
  },
]

const defaultSession = {
  name: 'Code Monk Admin',
  email: 'admin@codemonk.dev',
}

const substackPublication = {
  name: 'Java Monk',
  author: 'Vishal Saxena',
  description:
    'Simplifying complex java tech concepts with practical coding guides, system design insights, and developer tips.',
  websiteUrl: 'https://javamonk.substack.com/',
  feedUrl: 'https://javamonk.substack.com/feed',
  subscribeUrl: 'https://javamonk.substack.com/',
}

const navItems = [
  { to: '/home', label: 'Home' },
  { to: '/category/dsa-java', label: 'DSA Java' },
  { to: '/category/hld', label: 'HLD' },
  { to: '/category/lld', label: 'LLD' },
  { to: '/category/system-design', label: 'System Design' },
  { to: '/substack', label: 'Substack' },
]

function App() {
  const [currentUser, setCurrentUser] = useState(null)
  const [authReady, setAuthReady] = useState(false)

  useEffect(() => {
    const storedUser = window.localStorage.getItem('codemonk-user')
    if (storedUser) {
      setCurrentUser(JSON.parse(storedUser))
    }
    setAuthReady(true)
  }, [])

  const handleAuth = (user) => {
    setCurrentUser(user)
    window.localStorage.setItem('codemonk-user', JSON.stringify(user))
  }

  const handleLogout = () => {
    setCurrentUser(null)
    window.localStorage.removeItem('codemonk-user')
  }

  if (!authReady) {
    return <div className="boot-screen">Loading CodeMonk...</div>
  }

  return (
    <BrowserRouter>
      <Routes>
        <Route
          path="/login"
          element={
            currentUser ? (
              <Navigate to="/home" replace />
            ) : (
              <LoginPage onAuthenticate={handleAuth} />
            )
          }
        />
        <Route
          path="/"
          element={
            <AuthGate currentUser={currentUser}>
              <AppLayout currentUser={currentUser} onLogout={handleLogout} />
            </AuthGate>
          }
        >
          <Route index element={<Navigate to="/home" replace />} />
          <Route path="home" element={<HomePage />} />
          <Route path="substack" element={<SubstackPage />} />
          <Route path="category/:categoryId" element={<CategoryPage />} />
          <Route path="post/:postId" element={<PostPage />} />
        </Route>
        <Route
          path="*"
          element={<Navigate to={currentUser ? '/home' : '/login'} replace />}
        />
      </Routes>
    </BrowserRouter>
  )
}

function AuthGate({ currentUser, children }) {
  const location = useLocation()

  if (!currentUser) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />
  }

  return children
}

function LoginPage({ onAuthenticate }) {
  const navigate = useNavigate()
  const location = useLocation()
  const [authMode, setAuthMode] = useState('login')
  const [authForm, setAuthForm] = useState(defaultSession)
  const redirectTo = location.state?.from || '/home'

  const handleSubmit = (event) => {
    event.preventDefault()
    const nextUser = {
      name: authForm.name.trim() || defaultSession.name,
      email: authForm.email.trim() || defaultSession.email,
    }

    onAuthenticate(nextUser)
    navigate(redirectTo, { replace: true })
  }

  return (
    <div className="login-shell">
      <section className="login-panel">
        <div className="login-copy">
          <p className="eyebrow">Java Blog Platform</p>
          <h1>CodeMonk</h1>
          <h2>Simple reading, better visuals, and practical Java explanations.</h2>
          <p className="hero-text">
            Login comes first. After that, readers move through dedicated pages,
            code snippets, diagrams, and external learning resources without losing
            the core blog flow.
          </p>
          <div className="feature-list">
            <span>Protected pages after login</span>
            <span>Code examples inside articles</span>
            <span>Diagrams for architecture thinking</span>
            <span>YouTube resources for deeper study</span>
          </div>
        </div>

        <section className="auth-panel">
          <div className="auth-tabs" role="tablist" aria-label="Authentication mode">
            <button
              type="button"
              className={authMode === 'login' ? 'active' : ''}
              onClick={() => setAuthMode('login')}
            >
              Login
            </button>
            <button
              type="button"
              className={authMode === 'signup' ? 'active' : ''}
              onClick={() => setAuthMode('signup')}
            >
              Sign Up
            </button>
          </div>

          <form className="auth-form" onSubmit={handleSubmit}>
            <h3>{authMode === 'login' ? 'Continue to your blog' : 'Create a reader profile'}</h3>
            <p>
              {authMode === 'login'
                ? 'No password required. Enter your details to unlock the site.'
                : 'Create a password-free account to access the routed blog pages.'}
            </p>

            <label htmlFor="name">Display name</label>
            <input
              id="name"
              type="text"
              value={authForm.name}
              onChange={(event) =>
                setAuthForm((current) => ({ ...current, name: event.target.value }))
              }
              placeholder="Code Monk Admin"
            />

            <label htmlFor="email">Email</label>
            <input
              id="email"
              type="email"
              value={authForm.email}
              onChange={(event) =>
                setAuthForm((current) => ({ ...current, email: event.target.value }))
              }
              placeholder="admin@codemonk.dev"
            />

            <button type="submit">
              {authMode === 'login' ? 'Login Without Password' : 'Sign Up Without Password'}
            </button>
          </form>
        </section>
      </section>
    </div>
  )
}

function AppLayout({ currentUser, onLogout }) {
  return (
    <div className="page-shell">
      <header className="site-header">
        <div>
          <p className="eyebrow">Java Blog Platform</p>
          <h1>CodeMonk</h1>
        </div>

        <nav className="site-nav" aria-label="Primary">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) => (isActive ? 'active' : '')}
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="auth-chip">
          <div>
            <strong>{currentUser.name}</strong>
            <span>{currentUser.email}</span>
          </div>
          <button type="button" onClick={onLogout}>
            Logout
          </button>
        </div>
      </header>

      <main className="content-shell">
        <Outlet />
      </main>
    </div>
  )
}

function HomePage() {
  return (
    <div className="home-grid">
      <section className="hero-panel">
        <p className="eyebrow">Built for readers and learners</p>
        <h2>Read Java blogs with examples, diagrams, and follow-up resources.</h2>
        <p className="hero-text">
          Each topic has its own route. Every article page now combines explanation,
          a simple diagram, a Java code example, and suggested video resources so
          readers understand faster instead of only reading text walls.
        </p>

        <div className="feature-list">
          <span>Home route for discovery</span>
          <span>Category routes for topic browsing</span>
          <span>Post routes for focused reading</span>
          <span>Visual learning blocks inside content</span>
        </div>
      </section>

      <section className="category-grid">
        {categories.map((category) => {
          const count = blogPosts.filter((post) => post.category === category.id).length
          return (
            <article key={category.id} className="category-card">
              <p className="eyebrow">Topic</p>
              <h3>{category.label}</h3>
              <p>{category.description}</p>
              <div className="topic-stats">
                <div>
                  <strong>{count}</strong>
                  <span>Articles</span>
                </div>
              </div>
              <Link to={`/category/${category.id}`} className="inline-link">
                Open page
              </Link>
            </article>
          )
        })}
      </section>

      <section className="substack-banner">
        <div>
          <p className="eyebrow">Newsletter</p>
          <h3>{substackPublication.name} on Substack</h3>
          <p>{substackPublication.description}</p>
        </div>
        <div className="substack-actions">
          <a
            href={substackPublication.websiteUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-link button-link"
          >
            Open Substack
          </a>
          <Link to="/substack" className="inline-link">
            View Substack Page
          </Link>
        </div>
      </section>
    </div>
  )
}

function SubstackPage() {
  return (
    <div className="substack-grid">
      <section className="hero-panel">
        <p className="eyebrow">Official Publication</p>
        <h2>{substackPublication.name}</h2>
        <p className="hero-text">{substackPublication.description}</p>
        <div className="feature-list">
          <span>Author: {substackPublication.author}</span>
          <span>Newsletter home linked</span>
          <span>RSS feed linked</span>
          <span>Readers can continue on Substack</span>
        </div>
      </section>

      <section className="section-grid">
        <aside className="sidebar-card">
          <div className="card-head">
            <p className="eyebrow">Publication Links</p>
            <h3>Java Monk URLs</h3>
          </div>
          <div className="link-stack">
            <a href={substackPublication.websiteUrl} target="_blank" rel="noreferrer">
              {substackPublication.websiteUrl}
            </a>
            <a href={substackPublication.feedUrl} target="_blank" rel="noreferrer">
              {substackPublication.feedUrl}
            </a>
          </div>
          <div className="topic-stats">
            <div>
              <strong>Live</strong>
              <span>Publication page</span>
            </div>
            <div>
              <strong>RSS</strong>
              <span>Feed available</span>
            </div>
          </div>
        </aside>

        <section className="feed-column">
          <div className="feed-toolbar">
            <div>
              <p className="eyebrow">Integrated Into Site</p>
              <h3>How readers will use it</h3>
            </div>
          </div>

          <div className="post-list">
            <article className="post-card">
              <h4>Read on your website first</h4>
              <p>
                Your routed blog remains the main learning experience with diagrams,
                Java snippets, and reading progress. The Substack page acts as the
                official newsletter hub.
              </p>
            </article>

            <article className="post-card">
              <h4>Send readers to your publication</h4>
              <p>
                Readers can click through to `Java Monk` on Substack to subscribe,
                read newsletter issues, and follow your publication directly.
              </p>
              <div className="substack-actions">
                <a
                  href={substackPublication.websiteUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-link button-link"
                >
                  Open Publication
                </a>
                <a
                  href={substackPublication.feedUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-link"
                >
                  Open RSS Feed
                </a>
              </div>
            </article>

            <article className="post-card">
              <h4>Next upgrade path</h4>
              <p>
                This version links your Substack cleanly. If you want full automatic
                content sync, the next step is adding a small backend endpoint that
                reads your RSS feed and renders the latest Substack posts as cards in
                this site.
              </p>
            </article>
          </div>
        </section>
      </section>
    </div>
  )
}

function CategoryPage() {
  const { categoryId } = useParams()
  const [searchTerm, setSearchTerm] = useState('')
  const category = categories.find((item) => item.id === categoryId)

  const posts = useMemo(() => {
    const normalized = searchTerm.trim().toLowerCase()
    return blogPosts.filter((post) => {
      if (post.category !== categoryId) {
        return false
      }

      if (!normalized) {
        return true
      }

      return (
        post.title.toLowerCase().includes(normalized) ||
        post.excerpt.toLowerCase().includes(normalized) ||
        post.audience.toLowerCase().includes(normalized)
      )
    })
  }, [categoryId, searchTerm])

  if (!category) {
    return <Navigate to="/home" replace />
  }

  return (
    <div className="section-grid">
      <aside className="sidebar-card">
        <div className="card-head">
          <p className="eyebrow">Section page</p>
          <h3>{category.label}</h3>
        </div>
        <p>{category.description}</p>
        <div className="topic-stats">
          <div>
            <strong>{posts.length}</strong>
            <span>Matching posts</span>
          </div>
          <div>
            <strong>{blogPosts.length}</strong>
            <span>Total posts</span>
          </div>
        </div>
      </aside>

      <section className="feed-column">
        <div className="feed-toolbar">
          <div>
            <p className="eyebrow">Category route</p>
            <h3>{category.label} Articles</h3>
          </div>

          <input
            type="search"
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
            placeholder="Search this section"
            aria-label="Search blog posts"
          />
        </div>

        <div className="post-list">
          {posts.map((post) => (
            <article key={post.id} className="post-card">
              <div className="post-meta">
                <span>{post.level}</span>
                <span>{post.readTime}</span>
                <span>{post.audience}</span>
              </div>
              <h4>{post.title}</h4>
              <p>{post.excerpt}</p>
              <div className="post-tags">
                <span>Java snippet</span>
                <span>Diagram</span>
                <span>Resources</span>
              </div>
              <Link to={`/post/${post.id}`} className="inline-link button-link">
                Read article
              </Link>
            </article>
          ))}

          {posts.length === 0 ? (
            <div className="empty-state">
              <h4>No blogs matched your search.</h4>
              <p>Try another keyword inside this section.</p>
            </div>
          ) : null}

          <article className="post-card substack-inline-card">
            <p className="eyebrow">Also On Substack</p>
            <h4>{substackPublication.name}</h4>
            <p>
              Continue reading or subscribe on your newsletter page:
              {' '}
              {substackPublication.websiteUrl}
            </p>
            <div className="substack-actions">
              <a
                href={substackPublication.websiteUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-link button-link"
              >
                Open Substack
              </a>
              <Link to="/substack" className="inline-link">
                Substack Details
              </Link>
            </div>
          </article>
        </div>
      </section>
    </div>
  )
}

function PostPage() {
  const { postId } = useParams()
  const post = blogPosts.find((item) => item.id === postId)
  const [readingProgress, setReadingProgress] = useState(0)

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [postId])

  useEffect(() => {
    const updateReadingProgress = () => {
      const article = document.getElementById('reader-content')
      if (!article) {
        setReadingProgress(0)
        return
      }

      const rect = article.getBoundingClientRect()
      const viewportHeight = window.innerHeight
      const articleHeight = article.offsetHeight
      const totalScrollable = Math.max(articleHeight - viewportHeight * 0.55, 1)
      const consumed = Math.min(
        Math.max(viewportHeight * 0.25 - rect.top, 0),
        totalScrollable,
      )

      setReadingProgress(
        Math.max(0, Math.min(Math.round((consumed / totalScrollable) * 100), 100)),
      )
    }

    updateReadingProgress()
    window.addEventListener('scroll', updateReadingProgress)
    window.addEventListener('resize', updateReadingProgress)

    return () => {
      window.removeEventListener('scroll', updateReadingProgress)
      window.removeEventListener('resize', updateReadingProgress)
    }
  }, [postId])

  if (!post) {
    return <Navigate to="/home" replace />
  }

  const category = categories.find((item) => item.id === post.category)

  return (
    <div className="reader-page">
      <div className="reading-progress" aria-hidden="true">
        <span style={{ width: `${readingProgress}%` }} />
      </div>

      <div className="reader-layout">
        <aside className="sidebar-card reader-side">
          <p className="eyebrow">Now reading</p>
          <h3>{category?.label}</h3>
          <div className="topic-stats">
            <div>
              <strong>{readingProgress}%</strong>
              <span>Read</span>
            </div>
            <div>
              <strong>{post.readTime}</strong>
              <span>Estimated time</span>
            </div>
          </div>
          <div className="reader-side-list">
            <span>Text explanation</span>
            <span>Java code snippet</span>
            <span>Diagram snapshot</span>
            <span>YouTube follow-up</span>
          </div>
          <Link to={`/category/${post.category}`} className="inline-link">
            Back to section
          </Link>
        </aside>

        <article className="reader-card" id="reader-content">
          <div className="reader-header">
            <p className="eyebrow">Article page</p>
            <h2>{post.title}</h2>
            <div className="reader-badges">
              <span>{post.level}</span>
              <span>{post.readTime}</span>
              <span>{post.audience}</span>
            </div>
          </div>

          <p className="reader-intro">{post.excerpt}</p>

          <section className="learning-grid">
            <div className="diagram-card">
              <p className="eyebrow">Diagram Snapshot</p>
              <h3>{post.diagramTitle}</h3>
              <pre>{post.diagram.join('\n')}</pre>
            </div>

            <div className="code-card">
              <p className="eyebrow">Java Snippet</p>
              <h3>Reference implementation</h3>
              <pre>
                <code>{post.codeSnippet}</code>
              </pre>
            </div>
          </section>

          {post.sections.map((section) => (
            <section key={section.heading} className="reader-section">
              <h3>{section.heading}</h3>
              <p>{section.content}</p>
            </section>
          ))}

          <section className="resource-card">
            <p className="eyebrow">YouTube Resources</p>
            <h3>Watch after reading</h3>
            <div className="resource-list">
              {post.resources.map((resource) => (
                <a
                  key={resource.url}
                  href={resource.url}
                  target="_blank"
                  rel="noreferrer"
                  className="resource-link"
                >
                  {resource.label}
                </a>
              ))}
            </div>
          </section>

          <section className="resource-card substack-resource-card">
            <p className="eyebrow">Java Monk Newsletter</p>
            <h3>Read more on Substack</h3>
            <p>
              This blog now links directly to your official Substack publication so
              readers can continue with newsletter content and subscribe from there.
            </p>
            <div className="resource-list">
              <a
                href={substackPublication.websiteUrl}
                target="_blank"
                rel="noreferrer"
                className="resource-link"
              >
                Open {substackPublication.name}
              </a>
              <a
                href={substackPublication.feedUrl}
                target="_blank"
                rel="noreferrer"
                className="resource-link"
              >
                Open RSS Feed
              </a>
              <Link to="/substack" className="resource-link">
                View Substack Page
              </Link>
            </div>
          </section>
        </article>
      </div>
    </div>
  )
}

export default App
