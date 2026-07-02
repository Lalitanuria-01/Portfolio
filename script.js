/* =====================================================================
   script.js — Portfolio JavaScript
   Sections:
     1. Typing animation
     2. Mobile menu
     3. Scroll reveal (IntersectionObserver)
     4. Active nav highlight
     5. Contact form (Web3Forms)
     6. Smooth scroll
     7. Resume dropdown + Generate resume (new tab)
     8. Login & Document access (password-protected panel)
     9. Theme switcher
   ===================================================================== */


/* ── 1. TYPING ANIMATION ─────────────────────────────────────────── */
const typedEl = document.getElementById('typed-text');
const phrases = ['.NET Developer', 'C# Specialist', 'ASP.NET Expert', 'Full-Stack Engineer'];
let pi = 0, ci = 0, deleting = false, delay = 110;

function type() {
    const word = phrases[pi];
    typedEl.textContent = deleting
        ? word.slice(0, --ci)
        : word.slice(0, ++ci);
    delay = deleting ? 55 : 110;
    if (!deleting && ci === word.length) { deleting = true; delay = 2200; }
    else if (deleting && ci === 0) { deleting = false; pi = (pi + 1) % phrases.length; delay = 350; }
    setTimeout(type, delay);
}
type();


/* ── 2. MOBILE MENU ──────────────────────────────────────────────── */
const menuBtn    = document.getElementById('menu-btn');
const mobileMenu = document.getElementById('mobile-menu');
menuBtn.addEventListener('click', () => mobileMenu.classList.toggle('open'));
function closeMobileMenu() { mobileMenu.classList.remove('open'); }


/* ── 3. SCROLL REVEAL ────────────────────────────────────────────── */
const revealObserver = new IntersectionObserver(entries => {
    entries.forEach(e => { if (e.isIntersecting) e.target.classList.add('visible'); });
}, { threshold: 0.08 });
document.querySelectorAll('.section-reveal').forEach(el => revealObserver.observe(el));

/* ── 3b. ANIMATED STAT COUNTERS ──────────────────────────────────── */
const counterObserver = new IntersectionObserver(entries => {
    entries.forEach(e => {
        if (!e.isIntersecting) return;
        const el     = e.target;
        const target = parseInt(el.dataset.count, 10);
        const suffix = el.dataset.suffix || '';
        let startTime = null;
        const duration = 1400;
        const step = ts => {
            if (!startTime) startTime = ts;
            const progress = Math.min((ts - startTime) / duration, 1);
            const eased    = 1 - Math.pow(1 - progress, 3); // ease-out cubic
            el.textContent = Math.floor(eased * target) + suffix;
            if (progress < 1) requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
        counterObserver.unobserve(el);
    });
}, { threshold: 0.6 });
document.querySelectorAll('.stat-count').forEach(el => counterObserver.observe(el));


/* ── 4. ACTIVE NAV HIGHLIGHT + SCROLL-AWARE NAVBAR ──────────────── */
const sections = document.querySelectorAll('section[id]');
const navLinks  = document.querySelectorAll('nav .nav-link');
const mainNav   = document.getElementById('main-nav');

window.addEventListener('scroll', () => {
    const y = window.scrollY;

    // Active nav highlight
    let cur = '';
    sections.forEach(s => { if (y >= s.offsetTop - 120) cur = s.id; });
    navLinks.forEach(l => {
        const active = l.getAttribute('href') === `#${cur}`;
        l.classList.toggle('text-blue-400', active);
        l.classList.toggle('text-slate-300', !active);
    });

    // Scroll-aware navbar shrink
    mainNav.classList.toggle('nav-scrolled', y > 80);
}, { passive: true });


/* ── 5. CONTACT FORM (Web3Forms) ─────────────────────────────────── */
// ▼▼▼ REPLACE with your free access key from https://web3forms.com ▼▼▼
const WEB3FORMS_ACCESS_KEY = 'bb96b212-4612-4568-bd90-14252bd658a3';
// ▲▲▲ ─────────────────────────────────────────────────────────────── ▲▲▲

const sendBtnHTML = '<span>Send Message</span><svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8"/></svg>';
const successMsg  = document.getElementById('success-msg');

function showResult(message, ok) {
    successMsg.textContent = message;
    successMsg.classList.remove('hidden', 'bg-green-500/10', 'border-green-500/30', 'text-green-400',
                                          'bg-red-500/10',   'border-red-500/30',   'text-red-400');
    if (ok) successMsg.classList.add('bg-green-500/10', 'border-green-500/30', 'text-green-400');
    else    successMsg.classList.add('bg-red-500/10',   'border-red-500/30',   'text-red-400');
    setTimeout(() => successMsg.classList.add('hidden'), 6000);
}

document.getElementById('contact-form').addEventListener('submit', async e => {
    e.preventDefault();
    const name    = document.getElementById('name').value.trim();
    const email   = document.getElementById('email').value.trim();
    const subject = document.getElementById('subject').value.trim();
    const msg     = document.getElementById('message').value.trim();
    if (!name || !email || !msg) return;

    const btn = document.getElementById('submit-btn');
    btn.disabled = true;
    btn.innerHTML = '<svg class="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24"><circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle><path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"></path></svg><span>Sending…</span>';

    try {
        const res  = await fetch('https://api.web3forms.com/submit', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
            body: JSON.stringify({
                access_key: WEB3FORMS_ACCESS_KEY,
                name, email,
                subject: subject || `Portfolio message from ${name}`,
                message: msg,
                from_name: 'Portfolio Contact Form'
            })
        });
        const data = await res.json();
        if (data.success) {
            e.target.reset();
            showResult("Message sent! I'll get back to you soon.", true);
        } else {
            showResult(data.message || 'Something went wrong. Please email me directly.', false);
        }
    } catch (err) {
        showResult('Network error — please email me directly at Lalitanuria@gmail.com', false);
    } finally {
        btn.disabled = false;
        btn.innerHTML = sendBtnHTML;
    }
});


/* ── 6. SMOOTH SCROLL ────────────────────────────────────────────── */
document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', e => {
        const t = document.querySelector(a.getAttribute('href'));
        if (t) { e.preventDefault(); t.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
    });
});


/* ── 7. RESUME DROPDOWN + GENERATE RESUME ────────────────────────── */
const resumeDropdown = document.getElementById('resume-dropdown');
const resumeMenu     = document.getElementById('resume-menu');
const resumeChevron  = document.getElementById('resume-chevron');

document.getElementById('resume-btn').addEventListener('click', e => {
    e.stopPropagation();
    closeDocsNav(); // close My Documents if open
    const open = resumeMenu.classList.toggle('open');
    resumeChevron.style.transform = open ? 'rotate(180deg)' : '';
});

document.addEventListener('click', e => {
    if (!resumeDropdown.contains(e.target)) {
        resumeMenu.classList.remove('open');
        resumeChevron.style.transform = '';
    }
});

function generateResume() {
    resumeMenu.classList.remove('open');
    resumeChevron.style.transform = '';

    const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>Lalit Kumar – Resume</title>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap" rel="stylesheet">
<style>
  *{box-sizing:border-box;margin:0;padding:0}
  body{font-family:'Inter',Arial,sans-serif;color:#0f172a;background:#f8fafc;font-size:10.5pt;line-height:1.6}
  .bar{position:sticky;top:0;z-index:99;background:#1e293b;display:flex;align-items:center;justify-content:space-between;padding:10px 24px;box-shadow:0 4px 16px rgba(0,0,0,.3)}
  .bar-title{color:#94a3b8;font-size:13px}
  .bar-btn{background:#3b82f6;color:#fff;border:none;cursor:pointer;padding:8px 20px;border-radius:8px;font-size:13px;font-weight:600;font-family:inherit;transition:background .2s}
  .bar-btn:hover{background:#2563eb}
  .page{max-width:820px;margin:0 auto;padding:36px 50px 50px;background:#fff;min-height:100vh}
  h1{font-size:26pt;font-weight:800;color:#0f172a;margin-bottom:3px}
  .role{font-size:12pt;color:#1d4ed8;font-weight:600;margin-bottom:6px}
  .contact{display:flex;flex-wrap:wrap;gap:20px;font-size:9.5pt;color:#475569;border-bottom:2px solid #e2e8f0;padding-bottom:10px;margin-bottom:2px}
  .contact a{color:#475569;text-decoration:none}
  h2{font-size:8.5pt;font-weight:700;color:#1d4ed8;margin:16px 0 7px;border-bottom:1.5px solid #e2e8f0;padding-bottom:3px;text-transform:uppercase;letter-spacing:.07em}
  h3{font-size:10.5pt;font-weight:700;color:#0f172a}
  .sub{font-size:9.5pt;color:#475569;margin-top:1px}
  .date{font-size:9pt;color:#64748b;white-space:nowrap}
  .row{display:flex;justify-content:space-between;align-items:flex-start;gap:12px;margin-bottom:4px}
  ul{margin:4px 0 6px 16px}
  li{font-size:9.5pt;color:#334155;margin-bottom:2px}
  .tags{display:flex;flex-wrap:wrap;gap:4px;margin-top:5px}
  .tag{background:#eff6ff;color:#1d4ed8;font-size:8pt;font-weight:600;padding:1px 8px;border-radius:4px;border:1px solid #bfdbfe}
  .exp{padding-bottom:10px;margin-bottom:10px;border-bottom:1px solid #f1f5f9}
  .exp:last-child{border-bottom:none;margin-bottom:0}
  .two-col{display:grid;grid-template-columns:1.1fr .9fr;gap:0 30px}
  .sl{font-size:9.5pt;color:#334155;margin-bottom:3px}
  .sl strong{color:#0f172a}
  .summary{font-size:9.5pt;color:#334155;line-height:1.65}
  @media print{
    @page{margin:12mm 16mm}
    .bar{display:none!important}
    .page{padding:0;max-width:100%;min-height:0}
    body{background:#fff}
  }
</style>
</head>
<body>
<div class="bar">
  <span class="bar-title">Lalit Kumar &nbsp;&mdash;&nbsp; Resume Preview</span>
  <button class="bar-btn" onclick="window.print()">&#11015; Print / Save as PDF</button>
</div>
<div class="page">
  <h1>Lalit Kumar</h1>
  <div class="role">.NET Developer &nbsp;&middot;&nbsp; Deputy Manager</div>
  <div class="contact">
    <a href="mailto:Lalitanuria@gmail.com">Lalitanuria@gmail.com</a>
    <span>+91-9897737830</span>
    <a href="https://linkedin.com/in/lalit-anuria" target="_blank">linkedin.com/in/lalit-anuria</a>
    <span>Ghaziabad, Uttar Pradesh, India</span>
  </div>

  <h2>Professional Summary</h2>
  <p class="summary">Results-driven .NET Developer with 6+ years building enterprise-grade web applications across identity, fintech, and manufacturing sectors. Currently serving as Deputy Manager at HCL Tech, leading .NET development initiatives and translating complex BRDs into scalable, maintainable solutions. B.Tech (Electronics &amp; Communication) with strong systems-thinking and Agile delivery record.</p>

  <h2>Work Experience</h2>

  <div class="exp">
    <div class="row"><div><h3>Deputy Manager</h3><div class="sub">HCL Tech &middot; Noida Sector 126</div></div><div class="date">May 2026 &ndash; Present</div></div>
    <ul>
      <li>Lead .NET development initiatives, translating complex BRDs into scalable solutions using C#, .NET Core, and ASP.NET MVC</li>
      <li>Drive architecture decisions and code quality standards, mentoring developers while delivering maintainable, high-performance enterprise applications</li>
    </ul>
    <div class="tags"><span class="tag">C#</span><span class="tag">.NET Core</span><span class="tag">ASP.NET MVC</span><span class="tag">SQL Server</span><span class="tag">Team Leadership</span></div>
  </div>

  <div class="exp">
    <div class="row"><div><h3>Dot Net Developer</h3><div class="sub">Net Connect Global Pvt Ltd &middot; PwC India &middot; Noida Sector 125</div></div><div class="date">Aug 2025 &ndash; May 2026</div></div>
    <ul>
      <li>Developed new features by translating BRDs into scalable technical solutions using C#, .NET Core, and ASP.NET MVC</li>
      <li>Enhanced the application by refactoring server-side logic, delivering cleaner, more maintainable code that significantly reduced technical debt</li>
    </ul>
    <div class="tags"><span class="tag">C#</span><span class="tag">.NET Core</span><span class="tag">ASP.NET MVC</span><span class="tag">SQL Server</span><span class="tag">jQuery</span></div>
  </div>

  <div class="exp">
    <div class="row"><div><h3>Software Engineer</h3><div class="sub">IDEMIA &middot; Noida</div></div><div class="date">Jan 2021 &ndash; Jul 2025</div></div>
    <ul>
      <li>Delivered end-to-end features for SIMphony, Artwork BAP, and PETAL &mdash; mission-critical SIM production platforms for global telecoms</li>
      <li>Built high-performance .NET applications maintaining SLA compliance; designed microservices architecture for the PETAL packaging optimization system</li>
      <li>Maintained and enhanced the core SIMphony platform continuously over 4.5 years across Web Forms, MVC, and REST API layers</li>
    </ul>
    <div class="tags"><span class="tag">C#</span><span class="tag">ASP.NET MVC</span><span class="tag">Web API</span><span class="tag">Angular</span><span class="tag">Microservices</span><span class="tag">SQL Server</span><span class="tag">Telerik UI</span></div>
  </div>

  <div class="exp">
    <div class="row"><div><h3>Software Trainee</h3><div class="sub">ConQsys IT (P) Ltd</div></div><div class="date">Mar 2020 &ndash; Aug 2020</div></div>
    <ul>
      <li>Developed web applications using ASP.NET Web Forms and C#; identified and resolved software defects through systematic testing</li>
    </ul>
    <div class="tags"><span class="tag">ASP.NET Web Forms</span><span class="tag">C#</span><span class="tag">SQL Server</span></div>
  </div>

  <div class="two-col">
    <div>
      <h2>Skills</h2>
      <p class="sl"><strong>Backend:</strong> C#, .NET Core, .NET Framework, ASP.NET MVC, Web API, Microservices, Web Forms</p>
      <p class="sl"><strong>Frontend:</strong> HTML5, CSS3, JavaScript, jQuery, AJAX, Angular, TypeScript</p>
      <p class="sl"><strong>Database:</strong> SQL Server, ADO.NET, Dapper, Stored Procedures</p>
      <p class="sl"><strong>Tools:</strong> Postman, Fiddler, Bruno, TortoiseGit, TortoiseSVN</p>
      <p class="sl"><strong>Methodology:</strong> Agile/Scrum, Jira, SDLC, BRD Analysis, Code Review</p>

      <h2>Key Projects</h2>
      <p class="sl"><strong>PETAL</strong> &ndash; Microservices for SIM packaging optimization; barcode generation for supply chain (IDEMIA)</p>
      <p class="sl"><strong>SIMphony</strong> &ndash; Core IDEMIA platform for SIM product specification and manufacturing (4.5 yrs)</p>
      <p class="sl"><strong>Nomination</strong> &ndash; Candidate lifecycle management system at Net Connect Global</p>
      <p class="sl"><strong>Artwork BAP</strong> &ndash; Secure ingestion and verification of customer branding assets for SIM production</p>
    </div>
    <div>
      <h2>Education</h2>
      <p class="sl"><strong>B.Tech &ndash; Electronics &amp; Communication Engineering</strong></p>
      <p class="sl">ABES Engineering College, Ghaziabad &middot; 2015&ndash;2019 &middot; 68%</p>
      <br>
      <p class="sl"><strong>12th Grade</strong> &ndash; VIP Inter College, Pilkhuwa &middot; 2013&ndash;2014 &middot; 71%</p>
      <p class="sl"><strong>10th Grade</strong> &ndash; VIP Inter College, Pilkhuwa &middot; 2011&ndash;2012 &middot; 82%</p>

      <h2>Soft Skills</h2>
      <p class="sl">Problem Solving &middot; Cross-team Collaboration &middot; Attention to Detail &middot; Communication &middot; Mentoring</p>
    </div>
  </div>
</div>
</body>
</html>`;

    const win = window.open('', '_blank');
    if (win) { win.document.write(html); win.document.close(); }
}


/* ── 8. LOGIN & DOCUMENT ACCESS ──────────────────────────────────── */
// ▼▼▼ CHANGE THIS PASSWORD ▼▼▼
const DOCS_PASSWORD = 'LalitKumar@123';
// ▲▲▲ ───────────────────── ▲▲▲

// Three document categories — add files to each as needed
const DOCUMENT_CATEGORIES = [
    {
        id: 'company',
        label: 'Trainee Company',
        icon: '<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"/>',
        subMenus: [
            {
                id: 'internship',
                label: 'Internship',
                companies: [
                    {
                        id: 'vdt',
                        name: 'VDT Pipeline of Integrity',
                        docs: [
                            { name: 'Offer Letter',         file: 'documents/vdt-offer-letter.pdf'         },
                            { name: 'Bank Statement',       file: 'documents/vdt-bank-statement.pdf'       },
                            { name: 'Training Certificate', file: 'documents/vdt-training-certificate.pdf' },
                        ]
                    },
                    {
                        id: 'conqsys',
                        name: 'Conqsys IT Pvt Ltd',
                        docs: [
                            { name: 'Offer Letter',         file: 'documents/conqsys-offer-letter.pdf'         },
                            { name: 'Bank Statement',       file: 'documents/conqsys-bank-statement.pdf'       },
                            { name: 'Training Certificate', file: 'documents/conqsys-training-certificate.pdf' },
                            { name: 'Salary Slip',          file: 'documents/conqsys-salary-slip.pdf'          },
                        ]
                    }
                ]
            }
        ]
    },
    {
        id: 'company-details',
        label: 'Company Details',
        icon: '<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"/>',
        companies: [
            {
                id: 'idemia',
                name: 'IDEMIA',
                sections: [
                    { id: 'idemia-offer',       label: 'Offer Letter',       type: 'file',  file: 'documents/idemia-offer-letter.pdf'       },
                    { id: 'idemia-appoint',     label: 'Appointment Letter', type: 'file',  file: 'documents/idemia-appointment-letter.pdf'  },
                     { id: 'idemia-bank',        label: 'Bank Statement',     type: 'file',  file: 'documents/idemia-bank-statement.pdf'      },
                    {
                        id: 'idemia-salary', label: 'Salary Slip', type: 'group',
                        docs: [
                            { name: 'Salary Slip 1', file: 'documents/idemia-salary-slip-1.pdf' },
                            { name: 'Salary Slip 2', file: 'documents/idemia-salary-slip-2.pdf' },
                            { name: 'Salary Slip 3', file: 'documents/idemia-salary-slip-3.pdf' },
                        ]
                    },
                   
                    {
                        id: 'idemia-ff', label: 'F&F Detail', type: 'group',
                        docs: [
                            { name: 'Relieving Letter',      file: 'documents/idemia-relieving-letter.pdf'  },
                            { name: 'F&F Statement',         file: 'documents/idemia-ff-statement.pdf'       },
                            { name: 'Tax Computation Sheet', file: 'documents/idemia-tax-computation.pdf'   },
                        ]
                    },
                    {
                        id: 'idemia-form16', label: 'Form-16', type: 'group',
                        docs: [
                            { name: '2025 – 2026', file: 'documents/idemia-form16-2025-26.pdf' },
                            { name: '2026 – 2027', file: 'documents/idemia-form16-2026-27.pdf' },
                        ]
                    }
                ]
            },
            {
                id: 'ncg',
                name: 'Net Connect Global (NCG)',
                sections: [
                    { id: 'ncg-offer',       label: 'Offer Letter',       type: 'file',  file: 'documents/ncg-offer-letter.pdf'       },
                    { id: 'ncg-experience',  label: 'Experience Letter',  type: 'file',  file: 'documents/ncg-experience-letter.pdf'  },
                    { id: 'ncg-relieving',   label: 'Relieving Letter',   type: 'file',  file: 'documents/ncg-relieving-letter.pdf'   },
                    {
                        id: 'ncg-salary', label: 'Salary Slip – Last 3 Months', type: 'group',
                        docs: [
                            { name: 'Salary Slip 1', file: 'documents/ncg-salary-slip-1.pdf' },
                            { name: 'Salary Slip 2', file: 'documents/ncg-salary-slip-2.pdf' },
                            { name: 'Salary Slip 3', file: 'documents/ncg-salary-slip-3.pdf' },
                        ]
                    },
                    {
                        id: 'ncg-form16', label: 'Form-16', type: 'group',
                        docs: [
                            { name: '2026 – 2027(Part-A)', file: 'documents/ncg-form16-2026-27-part-a.pdf' },
                            { name: '2026 – 2027(Part-B)', file: 'documents/ncg-form16-2026-27-part-b.pdf' },
                        ]
                    }
                ]
            },
            {
                id: 'hcltech',
                name: 'HCL Tech',
                sections: [
                    { id: 'hcl-offer', label: 'Offer Letter', type: 'file', file: 'documents/hcl-offer-letter.pdf' },
                    { id: 'hcl-offer-revised', label: 'Offer Letter (Revised)', type: 'file', file: 'documents/hcl-offer-letter-revised.pdf' },
                ]
            },
            {
                id: 'other-offers',
                name: 'Rejected Offer Letters',
                sections: [
                    { id: 'ibm-offer',   label: 'IBM Offer Letter (2026)',          type: 'file', file: 'documents/ibm-offer-letter-2026.pdf'          },
                    { id: 'magic-offer', label: 'Magic EdTech Offer Letter (2025)', type: 'file', file: 'documents/magic-edtech-offer-letter-2025.pdf' },
                ]
            }
        ]
    },
    {
        id: 'education',
        label: 'Education Document',
        icon: '<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"/>',
        docs: [
            { name: 'High School Certificate',         file: 'documents/high-school-certificate.pdf'         },
            { name: 'Intermediate Certificate (10+2)',  file: 'documents/intermediate-certificate.pdf'        },
            { sectionLabel: 'College Certificate' },
            { name: 'Provisional Certificate',         file: 'documents/college-provisional-certificate.pdf' },
            { name: 'Marksheet',                       file: 'documents/college-marksheet.pdf'               },
        ]
    },
    {
        id: 'personal',
        label: 'Personal Document',
        icon: '<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"/>',
        docs: [
            { name: 'Aadhar Card',     file: 'documents/aadhar-card.pdf'      },
            { name: 'Masked Aadhar Card',     file: 'documents/masked-aadhar-card.pdf'      },
            { name: 'PAN Card',        file: 'documents/pan-card.pdf'          },
            { name: 'Passport',        file: 'documents/passport.pdf'          },
            { name: 'Driving Licence', file: 'documents/driving-licence.pdf'   },
        ]
    },
    {
        id: 'project-download',
        label: 'Download',
        icon: '<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"/>',
        downloads: [
            {
                label:    'Project Download As ZIP',
                subtitle: 'Source code + all documents'
            }
        ]
    }
];

const DL_ICON = '<svg class="w-3.5 h-3.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"/></svg>';

const CHEV = `<svg class="w-3 h-3 ml-auto transition-transform duration-200" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M19 9l-7 7-7-7"/></svg>`;

function buildCatHTML(cat) {
    let innerHTML;

    if (cat.subMenus) {
        // ── Nested structure: Previous Company ──
        innerHTML = cat.subMenus.map(sub => `
            <div class="docs-submenu-group">
                <button class="docs-submenu-header" onclick="toggleSubMenu('${sub.id}')">
                    <svg class="w-3.5 h-3.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z"/></svg>
                    <span>${sub.label}</span>
                    <svg class="docs-submenu-chevron w-3 h-3 ml-auto transition-transform duration-200" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M19 9l-7 7-7-7"/></svg>
                </button>
                <div class="docs-submenu-items" id="docs-sub-${sub.id}">
                    ${sub.companies.map(co => `
                        <div class="docs-company-group">
                            <button class="docs-company-header" onclick="toggleCompany('${co.id}')">
                                <svg class="w-3.5 h-3.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"/></svg>
                                <span>${co.name}</span>
                                <svg class="docs-company-chevron w-3 h-3 ml-auto transition-transform duration-200" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M19 9l-7 7-7-7"/></svg>
                            </button>
                            <div class="docs-company-items" id="docs-co-${co.id}">
                                ${co.docs.map(d => `<a href="${d.file}" download target="_blank" class="docs-cat-item docs-cat-item-deep">${DL_ICON}<span>${d.name}</span></a>`).join('')}
                                <button onclick="downloadCompanyDocs('company','${co.id}','Lalit-Kumar-${co.name.replace(/\s+/g,'-')}.zip')"
                                    class="docs-cat-dl-all docs-dl-trigger" style="padding-left:44px">
                                    <svg class="w-3.5 h-3.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"/></svg>
                                    <span>Download All as ZIP</span>
                                    <span class="resume-dropdown-badge">ZIP</span>
                                </button>
                            </div>
                        </div>`).join('')}
                </div>
            </div>`).join('');

    } else if (cat.companies) {
        // ── Company Details structure: Company → Section → Files ──
        innerHTML = cat.companies.map(co => `
            <div class="docs-submenu-group">
                <button class="docs-submenu-header" onclick="toggleSubMenu('${co.id}')">
                    <svg class="w-3.5 h-3.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"/></svg>
                    <span>${co.name}</span>
                    <svg class="docs-submenu-chevron w-3 h-3 ml-auto transition-transform duration-200" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M19 9l-7 7-7-7"/></svg>
                </button>
                <div class="docs-submenu-items" id="docs-sub-${co.id}">
                    ${co.sections.map(sec =>
                        sec.type === 'file'
                            ? `<a href="${sec.file}" download target="_blank" class="docs-section-file">${DL_ICON}<span>${sec.label}</span></a>`
                            : `<div class="docs-company-group">
                                   <button class="docs-company-header" onclick="toggleCompany('${sec.id}')">
                                       <svg class="w-3.5 h-3.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z"/></svg>
                                       <span>${sec.label}</span>
                                       <svg class="docs-company-chevron w-3 h-3 ml-auto transition-transform duration-200" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M19 9l-7 7-7-7"/></svg>
                                   </button>
                                   <div class="docs-company-items" id="docs-co-${sec.id}">
                                       ${sec.docs.map(d => `<a href="${d.file}" download target="_blank" class="docs-cat-item docs-cat-item-deep">${DL_ICON}<span>${d.name}</span></a>`).join('')}
                                   </div>
                               </div>`
                    ).join('')}
                    <button onclick="downloadCompanyDocs('company-details','${co.id}','Lalit-Kumar-${co.name.replace(/\s+/g,'-')}-Documents.zip')"
                        class="docs-cat-dl-all docs-dl-trigger">
                        <svg class="w-3.5 h-3.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"/></svg>
                        <span>Download All as ZIP</span>
                        <span class="resume-dropdown-badge">ZIP</span>
                    </button>
                </div>
            </div>`).join('');

    } else if (cat.downloads) {
        // ── Download action category ──
        innerHTML = `
            <button onclick="downloadProjectFull()" class="docs-dl-project docs-dl-trigger">
                <svg class="w-5 h-5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"/>
                </svg>
                <div class="flex flex-col items-start gap-0.5">
                    <span>${cat.downloads[0].label}</span>
                    <span class="docs-dl-project-sub">${cat.downloads[0].subtitle}</span>
                </div>
                <span class="resume-dropdown-badge ml-auto flex-shrink-0">ZIP</span>
            </button>`;

    } else {
        // ── Flat structure: Education, Personal ──
        const hasFiles = cat.docs && cat.docs.some(d => d.file);
        const fileLinks = hasFiles
            ? cat.docs.map(d =>
                d.sectionLabel
                    ? `<div class="docs-sub-label">${d.sectionLabel}</div>`
                    : `<a href="${d.file}" download target="_blank" class="docs-cat-item">${DL_ICON}<span>${d.name}</span></a>`
              ).join('')
            : '<div class="docs-cat-empty">No documents yet</div>';

        const dlAllBtn = (cat.id === 'personal' || cat.id === 'education') && hasFiles
            ? `<button onclick="downloadAllDocs('${cat.id}')" class="docs-cat-dl-all docs-dl-trigger">
                   <svg class="w-3.5 h-3.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"/></svg>
                   <span>Download All as ZIP</span>
                   <span class="resume-dropdown-badge">ZIP</span>
               </button>`
            : '';

        innerHTML = fileLinks + dlAllBtn;
    }

    return `
        <div class="docs-category-group">
            <button class="docs-cat-header" onclick="toggleDocCategory('${cat.id}')">
                <svg class="w-4 h-4 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">${cat.icon}</svg>
                <span>${cat.label}</span>
                ${CHEV}
            </button>
            <div class="docs-cat-items" id="docs-cat-${cat.id}">${innerHTML}</div>
        </div>`;
}

function renderDocsNav() {
    // Desktop dropdown
    document.getElementById('docs-nav-menu').innerHTML =
        DOCUMENT_CATEGORIES.map(buildCatHTML).join('') +
        `<div class="docs-logout-row">
            <button onclick="logoutDocs()" class="docs-cat-header docs-logout-btn">
                <svg class="w-4 h-4 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"/></svg>
                <span>Logout</span>
            </button>
         </div>`;

    // Mobile accordion
    document.getElementById('docs-mobile-list').innerHTML =
        DOCUMENT_CATEGORIES.map(cat => {
            let inner;
            if (cat.companies) {
                inner = cat.companies.map(co => `
                    <div>
                        <button onclick="toggleMobileSubMenu('${co.id}')"
                            class="flex items-center gap-2 text-blue-400/80 hover:text-blue-300 py-1.5 text-xs font-bold uppercase tracking-widest transition-colors w-full">
                            ${co.name}
                            <svg class="mob-sub-chev-${co.id} w-3 h-3 ml-auto transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M19 9l-7 7-7-7"/></svg>
                        </button>
                        <div id="docs-mob-sub-${co.id}" class="hidden pl-2 space-y-0.5">
                            ${co.sections.map(sec =>
                                sec.type === 'file'
                                    ? `<a href="${sec.file}" download target="_blank" onclick="closeMobileMenu()"
                                           class="flex items-center gap-2 text-slate-400 hover:text-blue-400 py-1.5 text-sm transition-colors">${DL_ICON}<span>${sec.label}</span></a>`
                                    : `<div>
                                           <button onclick="toggleMobileCompany('${sec.id}')"
                                               class="flex items-center gap-2 text-slate-300 hover:text-white py-1.5 text-sm transition-colors w-full font-medium">
                                               <svg class="w-3.5 h-3.5 text-slate-500 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z"/></svg>
                                               ${sec.label}
                                               <svg class="mob-co-chev-${sec.id} w-3 h-3 ml-auto transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M19 9l-7 7-7-7"/></svg>
                                           </button>
                                           <div id="docs-mob-co-${sec.id}" class="hidden pl-4 space-y-0.5 pb-1">
                                               ${sec.docs.map(d => `<a href="${d.file}" download target="_blank" onclick="closeMobileMenu()"
                                                   class="flex items-center gap-2 text-slate-400 hover:text-blue-400 py-1.5 text-sm transition-colors">${DL_ICON}<span>${d.name}</span></a>`).join('')}
                                           </div>
                                       </div>`
                            ).join('')}
                            <button onclick="downloadCompanyDocs('company-details','${co.id}','Lalit-Kumar-${co.name.replace(/\s+/g,'-')}-Documents.zip')"
                                class="docs-dl-trigger flex items-center gap-2 text-blue-400 hover:text-blue-300 py-1.5 text-sm transition-colors w-full mt-1 border-t border-slate-700/50 pt-2">
                                ${DL_ICON}<span>Download All as ZIP</span><span class="text-xs bg-blue-600/20 border border-blue-500/30 px-1.5 py-0.5 rounded ml-auto">ZIP</span>
                            </button>
                        </div>
                    </div>`).join('');
            } else if (cat.subMenus) {
                inner = cat.subMenus.map(sub => `
                    <div>
                        <button onclick="toggleMobileSubMenu('${sub.id}')"
                            class="flex items-center gap-2 text-blue-400/80 hover:text-blue-300 py-1.5 text-xs font-bold uppercase tracking-widest transition-colors w-full">
                            ${sub.label}
                            <svg class="mob-sub-chev-${sub.id} w-3 h-3 ml-auto transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M19 9l-7 7-7-7"/></svg>
                        </button>
                        <div id="docs-mob-sub-${sub.id}" class="hidden pl-2 space-y-0.5">
                            ${sub.companies.map(co => `
                                <div>
                                    <button onclick="toggleMobileCompany('${co.id}')"
                                        class="flex items-center gap-2 text-slate-300 hover:text-white py-1.5 text-sm transition-colors w-full font-medium">
                                        <svg class="w-3.5 h-3.5 text-slate-500 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"/></svg>
                                        ${co.name}
                                        <svg class="mob-co-chev-${co.id} w-3 h-3 ml-auto transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M19 9l-7 7-7-7"/></svg>
                                    </button>
                                    <div id="docs-mob-co-${co.id}" class="hidden pl-4 space-y-0.5 pb-1">
                                        ${co.docs.map(d => `<a href="${d.file}" download target="_blank" onclick="closeMobileMenu()"
                                            class="flex items-center gap-2 text-slate-400 hover:text-blue-400 py-1.5 text-sm transition-colors">${DL_ICON}<span>${d.name}</span></a>`).join('')}
                                        <button onclick="downloadCompanyDocs('company','${co.id}','Lalit-Kumar-${co.name.replace(/\s+/g,'-')}.zip')"
                                            class="docs-dl-trigger flex items-center gap-2 text-blue-400 hover:text-blue-300 py-1.5 text-sm transition-colors w-full mt-1 border-t border-slate-700/50 pt-2">
                                            ${DL_ICON}<span>Download All as ZIP</span><span class="text-xs bg-blue-600/20 border border-blue-500/30 px-1.5 py-0.5 rounded ml-auto">ZIP</span>
                                        </button>
                                    </div>
                                </div>`).join('')}
                        </div>
                    </div>`).join('');
            } else if (cat.downloads) {
                inner = `
                    <button onclick="downloadProjectFull()" class="docs-dl-trigger flex items-center gap-3 text-blue-400 hover:text-blue-300 py-2 text-sm transition-colors w-full">
                        <svg class="w-4 h-4 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"/></svg>
                        <div class="flex flex-col items-start">
                            <span>${cat.downloads[0].label}</span>
                            <span class="text-xs text-slate-500 mt-0.5">${cat.downloads[0].subtitle}</span>
                        </div>
                        <span class="text-xs bg-blue-600/20 border border-blue-500/30 px-1.5 py-0.5 rounded ml-auto flex-shrink-0">ZIP</span>
                    </button>`;
            } else {
                const hasFiles = cat.docs && cat.docs.some(d => d.file);
                inner = hasFiles
                    ? cat.docs.map(d =>
                        d.sectionLabel
                            ? `<div class="text-xs font-semibold text-slate-500 uppercase tracking-widest pt-1.5 pb-0.5">${d.sectionLabel}</div>`
                            : `<a href="${d.file}" download target="_blank" onclick="closeMobileMenu()"
                                class="flex items-center gap-2 text-slate-400 hover:text-blue-400 py-1.5 text-sm transition-colors">${DL_ICON}<span>${d.name}</span></a>`
                      ).join('')
                      + ((cat.id === 'personal' || cat.id === 'education')
                            ? `<button onclick="downloadAllDocs('${cat.id}')" class="docs-dl-trigger flex items-center gap-2 text-blue-400 hover:text-blue-300 py-1.5 text-sm transition-colors w-full mt-1 border-t border-slate-700/50 pt-2">
                                   ${DL_ICON}<span>Download All as ZIP</span>
                                   <span class="text-xs bg-blue-600/20 border border-blue-500/30 px-1.5 py-0.5 rounded ml-auto">ZIP</span>
                               </button>`
                            : '')
                    : '<div class="text-slate-500 text-xs py-1 italic">No documents yet</div>';
            }
            return `
                <div>
                    <button onclick="toggleMobileDocCat('${cat.id}')"
                        class="flex items-center gap-2 text-slate-300 hover:text-white py-2 text-sm transition-colors w-full font-medium">
                        <svg class="w-4 h-4 text-blue-400 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">${cat.icon}</svg>
                        ${cat.label}
                        <svg class="mob-chev-${cat.id} w-3 h-3 ml-auto transition-transform duration-200" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M19 9l-7 7-7-7"/></svg>
                    </button>
                    <div id="docs-mob-cat-${cat.id}" class="hidden pl-4 space-y-0.5 pb-1">${inner}</div>
                </div>`;
        }).join('');
}

function toggleDocCategory(catId) {
    const items = document.getElementById(`docs-cat-${catId}`);
    // Close all other open categories
    document.querySelectorAll('.docs-cat-items.open').forEach(el => {
        if (el !== items) {
            el.classList.remove('open');
            const chev = el.previousElementSibling.querySelector('.docs-cat-chevron');
            if (chev) chev.style.transform = '';
        }
    });
    const isOpen = items.classList.toggle('open');
    const chevron = items.previousElementSibling.querySelector('.docs-cat-chevron');
    if (chevron) chevron.style.transform = isOpen ? 'rotate(180deg)' : '';
}

function toggleSubMenu(id) {
    const el = document.getElementById(`docs-sub-${id}`);
    // Close sibling sub-menus in the same parent category
    el.parentElement.parentElement.querySelectorAll('.docs-submenu-items.open').forEach(sib => {
        if (sib !== el) {
            sib.classList.remove('open');
            const chev = sib.previousElementSibling.querySelector('.docs-submenu-chevron');
            if (chev) chev.style.transform = '';
        }
    });
    const isOpen = el.classList.toggle('open');
    const chevron = el.previousElementSibling.querySelector('.docs-submenu-chevron');
    if (chevron) chevron.style.transform = isOpen ? 'rotate(180deg)' : '';
}

function toggleCompany(id) {
    const el = document.getElementById(`docs-co-${id}`);
    // Close sibling company items in the same parent sub-menu
    el.parentElement.parentElement.querySelectorAll('.docs-company-items.open').forEach(sib => {
        if (sib !== el) {
            sib.classList.remove('open');
            const chev = sib.previousElementSibling.querySelector('.docs-company-chevron');
            if (chev) chev.style.transform = '';
        }
    });
    const isOpen = el.classList.toggle('open');
    const chevron = el.previousElementSibling.querySelector('.docs-company-chevron');
    if (chevron) chevron.style.transform = isOpen ? 'rotate(180deg)' : '';
}

function toggleMobileSubMenu(id) {
    const el = document.getElementById(`docs-mob-sub-${id}`);
    el.classList.toggle('hidden');
    const chev = document.querySelector(`.mob-sub-chev-${id}`);
    if (chev) chev.style.transform = el.classList.contains('hidden') ? '' : 'rotate(180deg)';
}

function toggleMobileCompany(id) {
    const el = document.getElementById(`docs-mob-co-${id}`);
    el.classList.toggle('hidden');
    const chev = document.querySelector(`.mob-co-chev-${id}`);
    if (chev) chev.style.transform = el.classList.contains('hidden') ? '' : 'rotate(180deg)';
}

function toggleMobileDocCat(catId) {
    const el = document.getElementById(`docs-mob-cat-${catId}`);
    el.classList.toggle('hidden');
    const chev = document.querySelector(`.mob-chev-${catId}`);
    if (chev) chev.style.transform = el.classList.contains('hidden') ? '' : 'rotate(180deg)';
}

const SESSION_KEY = 'portfolio-docs-auth';
function isAuthenticated() { return sessionStorage.getItem(SESSION_KEY) === '1'; }

function showDocsNav() {
    document.getElementById('docs-lock-btn').style.display = 'none';
    document.getElementById('docs-nav-dropdown').style.display = '';
    document.getElementById('docs-lock-btn-mobile').style.display = 'none';
    document.getElementById('docs-mobile-section').style.display = '';
    renderDocsNav();
}

function hideDocsNav() {
    document.getElementById('docs-lock-btn').style.display = '';
    document.getElementById('docs-nav-dropdown').style.display = 'none';
    document.getElementById('docs-lock-btn-mobile').style.display = '';
    document.getElementById('docs-mobile-section').style.display = 'none';
    closeDocsNav();
}

function openLoginModal() {
    document.getElementById('login-modal').classList.add('open');
    document.getElementById('login-password').value = '';
    document.getElementById('login-error').classList.add('hidden');
    setTimeout(() => document.getElementById('login-password').focus(), 150);
}
function closeLoginModal() { document.getElementById('login-modal').classList.remove('open'); }

function togglePassword() {
    const pw = document.getElementById('login-password');
    pw.type = pw.type === 'password' ? 'text' : 'password';
}

function attemptLogin() {
    const pw    = document.getElementById('login-password').value;
    const errEl = document.getElementById('login-error');
    if (pw === DOCS_PASSWORD) {
        sessionStorage.setItem(SESSION_KEY, '1');
        closeLoginModal();
        setTimeout(showDocsNav, 120);
    } else {
        errEl.textContent = 'Incorrect password. Please try again.';
        errEl.classList.remove('hidden');
        document.getElementById('login-password').value = '';
        document.getElementById('login-password').focus();
    }
}

function logoutDocs() {
    sessionStorage.removeItem(SESSION_KEY);
    hideDocsNav();
}

// Docs nav dropdown toggle
const docsNavDropdown = document.getElementById('docs-nav-dropdown');
const docsNavMenu     = document.getElementById('docs-nav-menu');
const docsNavChevron  = document.getElementById('docs-nav-chevron');

document.getElementById('docs-nav-btn').addEventListener('click', e => {
    e.stopPropagation();
    resumeMenu.classList.remove('open'); // close Resume if open
    resumeChevron.style.transform = '';
    const open = docsNavMenu.classList.toggle('open');
    docsNavChevron.style.transform = open ? 'rotate(180deg)' : '';
});

function closeDocsNav() {
    docsNavMenu.classList.remove('open');
    docsNavChevron.style.transform = '';
}

document.addEventListener('click', e => {
    if (docsNavDropdown && !docsNavDropdown.contains(e.target)) closeDocsNav();
});

document.getElementById('login-modal').addEventListener('click', e => {
    if (e.target === document.getElementById('login-modal')) closeLoginModal();
});
document.getElementById('dl-overlay').addEventListener('click', e => {
    if (e.target === document.getElementById('dl-overlay')) closeDlOverlay();
});

document.addEventListener('keydown', e => {
    if (e.key !== 'Escape') return;
    closeLoginModal();
    closeDlOverlay();
    closeDocsNav();
    resumeMenu.classList.remove('open');
    resumeChevron.style.transform = '';
});

// Restore auth state on page load
if (isAuthenticated()) showDocsNav();


/* ── 8b. DOWNLOAD AS ZIP ─────────────────────────────────────────── */
let dlAllBusy = false;

const DL_SPIN_ICON = `<svg class="w-8 h-8 text-blue-400 animate-spin" fill="none" viewBox="0 0 24 24"><circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"/><path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"/></svg>`;
const DL_OK_ICON   = `<svg class="w-8 h-8 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>`;
const DL_ERR_ICON  = `<svg class="w-8 h-8 text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"/></svg>`;

function openDlOverlay(icon, title, msg, showClose = false) {
    document.getElementById('dl-overlay-icon').innerHTML    = icon;
    document.getElementById('dl-overlay-title').textContent = title;
    document.getElementById('dl-overlay-msg').innerHTML     = msg;
    document.getElementById('dl-overlay-close').classList.toggle('hidden', !showClose);
    document.getElementById('dl-overlay').classList.add('open');
}
function closeDlOverlay() {
    document.getElementById('dl-overlay').classList.remove('open');
    dlAllBusy = false;
}

// ── Core: fetch fileDocs and bundle into a named ZIP ──
async function downloadFilesAsZip(fileDocs, zipName) {
    if (dlAllBusy) return;
    dlAllBusy = true;
    openDlOverlay(DL_SPIN_ICON, 'Preparing ZIP…', 'Fetching documents, please wait.');

    if (location.protocol === 'file:') {
        openDlOverlay(DL_ERR_ICON, 'Server Required',
            'ZIP download needs the site served over HTTP.<br><br>' +
            'Run: <code style="background:rgba(0,0,0,.3);padding:4px 10px;border-radius:6px;font-size:.8rem;display:inline-block;margin-top:6px">python -m http.server 8080</code><br><br>' +
            'Then open <strong>http://localhost:8080</strong> or use the live Vercel site.', true);
        return;
    }
    if (typeof JSZip === 'undefined') {
        openDlOverlay(DL_ERR_ICON, 'Library Not Ready', 'Please refresh the page and try again.', true);
        return;
    }
    try {
        const base    = window.location.origin + '/';
        const zip     = new JSZip();
        const results = await Promise.allSettled(
            fileDocs.map(async doc => {
                const res = await fetch(base + doc.file);
                if (!res.ok) throw new Error(`${doc.name}: HTTP ${res.status}`);
                zip.file(doc.file.split('/').pop(), await res.blob());
                return doc.name;
            })
        );
        const succeeded = results.filter(r => r.status === 'fulfilled').length;
        const failed    = results.filter(r => r.status === 'rejected').map(r => r.reason.message);

        if (succeeded === 0) {
            openDlOverlay(DL_ERR_ICON, 'No Files Found',
                'Could not load any documents. Ensure PDFs exist in the <strong>documents/</strong> folder.', true);
            return;
        }
        const blob = await zip.generateAsync({ type: 'blob' });
        triggerZipDownload(blob, zipName);

        if (failed.length) console.warn('Skipped:', failed);
        openDlOverlay(DL_OK_ICON, 'Download Started!',
            `Your ZIP with ${succeeded} file${succeeded > 1 ? 's' : ''} is downloading.`);
        setTimeout(closeDlOverlay, 2200);
    } catch (err) {
        console.error('ZIP failed:', err);
        openDlOverlay(DL_ERR_ICON, 'Download Failed', 'Something went wrong. Please try again.', true);
    } finally {
        if (!document.getElementById('dl-overlay').classList.contains('open')) dlAllBusy = false;
    }
}

// ── For Education / Personal flat categories ──
function downloadAllDocs(catId) {
    const cat      = DOCUMENT_CATEGORIES.find(c => c.id === catId);
    const fileDocs = cat ? cat.docs.filter(d => d.file) : [];
    if (!fileDocs.length) return;
    downloadFilesAsZip(fileDocs, `Lalit-Kumar-${cat.label.replace(/\s+/g, '-')}.zip`);
}

// ── For Company Details / Trainee companies ──
function getCompanyFiles(catId, companyId) {
    const cat = DOCUMENT_CATEGORIES.find(c => c.id === catId);
    if (!cat) return [];
    if (cat.companies) {
        const co = cat.companies.find(c => c.id === companyId);
        if (!co) return [];
        return co.sections.flatMap(sec =>
            sec.type === 'file' ? [{ name: sec.label, file: sec.file }] : (sec.docs || [])
        );
    }
    if (cat.subMenus) {
        for (const sub of cat.subMenus) {
            const co = (sub.companies || []).find(c => c.id === companyId);
            if (co) return co.docs || [];
        }
    }
    return [];
}

function downloadCompanyDocs(catId, companyId, zipName) {
    const files = getCompanyFiles(catId, companyId);
    if (!files.length) return;
    downloadFilesAsZip(files, zipName);
}


/* ── 8c. PROJECT FULL DOWNLOAD ───────────────────────────────────── */
const SOURCE_FILES = ['index.html', 'styles.css', 'script.js', 'profile.jpg', 'resume.pdf', 'CLAUDE.md'];

function getAllDocumentFiles() {
    const files = [];
    for (const cat of DOCUMENT_CATEGORIES) {
        if (cat.docs) {
            cat.docs.filter(d => d.file).forEach(d => files.push(d.file));
        } else if (cat.companies) {
            for (const co of cat.companies) {
                for (const sec of co.sections) {
                    if (sec.type === 'file') files.push(sec.file);
                    else if (sec.docs) sec.docs.forEach(d => files.push(d.file));
                }
            }
        } else if (cat.subMenus) {
            for (const sub of cat.subMenus) {
                for (const co of (sub.companies || [])) {
                    (co.docs || []).forEach(d => files.push(d.file));
                }
            }
        }
    }
    return [...new Set(files)];
}

function triggerZipDownload(blob, filename) {
    const url = URL.createObjectURL(blob);
    const a   = document.createElement('a');
    a.href     = url;
    a.download = filename;
    a.style.display = 'none';
    document.body.appendChild(a);
    a.click();
    // Keep anchor alive — remove only after browser has started the download
    setTimeout(() => { document.body.removeChild(a); URL.revokeObjectURL(url); }, 10000);
}

async function downloadProjectFull() {
    if (dlAllBusy) return;
    dlAllBusy = true;

    openDlOverlay(DL_SPIN_ICON, 'Packaging Project…',
        'Bundling source files + all documents. This may take a moment…');

    if (location.protocol === 'file:') {
        openDlOverlay(DL_ERR_ICON, 'Server Required',
            'Project download needs HTTP.<br><br>' +
            'Run: <code style="background:rgba(0,0,0,.3);padding:4px 10px;border-radius:6px;font-size:.8rem;display:inline-block;margin-top:6px">python -m http.server 8080</code><br><br>' +
            'Then open <strong>http://localhost:8080</strong> or use the live Vercel site.', true);
        return;
    }
    if (typeof JSZip === 'undefined') {
        openDlOverlay(DL_ERR_ICON, 'Library Not Ready', 'Please refresh the page and try again.', true);
        return;
    }

    try {
        const base       = window.location.origin + '/';
        const zip        = new JSZip();
        const root       = zip.folder('lalit-portfolio');
        const docsFolder = root.folder('documents');

        // Fetch source files with absolute URLs
        const srcResults = await Promise.allSettled(
            SOURCE_FILES.map(async f => {
                const res = await fetch(base + f);
                if (!res.ok) return null;
                root.file(f, await res.blob());
                return f;
            })
        );

        // Fetch all document files with absolute URLs
        const allDocs    = getAllDocumentFiles();
        const docResults = await Promise.allSettled(
            allDocs.map(async path => {
                const res = await fetch(base + path);
                if (!res.ok) return null;
                docsFolder.file(path.split('/').pop(), await res.blob());
                return path;
            })
        );

        const srcAdded  = srcResults.filter(r => r.status === 'fulfilled' && r.value).length;
        const docsAdded = docResults.filter(r => r.status === 'fulfilled' && r.value).length;

        if (srcAdded === 0 && docsAdded === 0) {
            openDlOverlay(DL_ERR_ICON, 'No Files Found',
                'Could not fetch any files. Make sure the site is running on HTTP.', true);
            return;
        }

        openDlOverlay(DL_SPIN_ICON, 'Creating ZIP…',
            `Compressing ${srcAdded + docsAdded} files…`);

        const blob = await zip.generateAsync({ type: 'blob', compression: 'DEFLATE' });
        triggerZipDownload(blob, 'lalit-portfolio-project.zip');

        openDlOverlay(DL_OK_ICON, 'Download Started!',
            `<strong>${srcAdded} source files</strong> + <strong>${docsAdded} documents</strong><br>` +
            `bundled into <strong>lalit-portfolio-project.zip</strong>`);
        setTimeout(closeDlOverlay, 3000);
    } catch (err) {
        console.error('Project download failed:', err);
        openDlOverlay(DL_ERR_ICON, 'Download Failed', err.message || 'Something went wrong. Please try again.', true);
    } finally {
        if (!document.getElementById('dl-overlay').classList.contains('open')) dlAllBusy = false;
    }
}


/* ── 9. THEME SWITCHER ───────────────────────────────────────────── */
const THEMES = [
    { id: 'ocean',   name: 'Ocean',   color: '#3b82f6' },
    { id: 'emerald', name: 'Emerald', color: '#10b981' },
    { id: 'violet',  name: 'Violet',  color: '#8b5cf6' },
    { id: 'sunset',  name: 'Sunset',  color: '#f97316' },
    { id: 'rose',    name: 'Rose',    color: '#f43f5e' },
    { id: 'light',   name: 'Light',   color: '#e2e8f0' },
];

const themePanel = document.getElementById('theme-panel');
const themeFab   = document.getElementById('theme-fab');
const themeWrap  = document.getElementById('theme-options');

function currentTheme() {
    return document.documentElement.getAttribute('data-theme') || 'ocean';
}

function renderThemes() {
    const active = currentTheme();
    themeWrap.innerHTML = '';
    THEMES.forEach(t => {
        const btn = document.createElement('button');
        btn.setAttribute('data-id', t.id);
        btn.className = 'flex flex-col items-center gap-2 group focus:outline-none';
        const isActive = t.id === active;
        btn.innerHTML = `
            <span class="w-9 h-9 rounded-full transition-transform group-hover:scale-110"
                  style="background:${t.color};${t.id === 'light' ? 'border:1px solid #cbd5e1;' : ''}
                  ${isActive ? 'box-shadow:0 0 0 2px rgb(var(--c-surface)),0 0 0 4px ' + t.color + ';' : ''}"></span>
            <span class="text-[10px] ${isActive ? 'text-blue-400 font-semibold' : 'text-slate-400'}">${t.name}</span>`;
        btn.addEventListener('click', () => applyTheme(t.id));
        themeWrap.appendChild(btn);
    });
}

function applyTheme(id) {
    document.documentElement.setAttribute('data-theme', id);
    try { localStorage.setItem('portfolio-theme', id); } catch (e) {}
    renderThemes();
}

themeFab.addEventListener('click', e => {
    e.stopPropagation();
    themePanel.classList.toggle('hidden');
});

document.addEventListener('click', e => {
    if (!themePanel.classList.contains('hidden') &&
        !themePanel.contains(e.target) && !themeFab.contains(e.target)) {
        themePanel.classList.add('hidden');
    }
});

renderThemes();
