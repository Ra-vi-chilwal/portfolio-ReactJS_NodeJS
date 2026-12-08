// Single source of truth for the portfolio content.
// The API serves this; the client keeps a copy as an offline fallback.

const GH = 'https://github.com/Ra-vi-chilwal';

export const profile = {
  name: 'Ravindar Singh Chilwal',
  role: 'Full-stack AI engineer',
  location: 'Gurugram, India',
  email: 'work.ravindarchilwal@gmail.com',
  github: GH,
  linkedin: 'https://www.linkedin.com/in/ravindar-singh-chilwal30',
  resume: '/Ravindar-Chilwal-Resume.pdf',
  assistant: 'https://personal-assistant-s9yz.onrender.com/',
};

export const projects = [
  { slug: 'pr-summary', name: 'PR Summary', where: 'Own product', kind: 'ai', featured: true, status: 'Live',
    stack: ['FastAPI', 'React', 'Vite', 'GitHub App', 'Vercel'], href: `${GH}/pr-summary`,
    line: 'Summarises every pull request and flags the risky lines first.' },
  { slug: 'tailorcv', name: 'TailorCV', where: 'Own product', kind: 'ai', featured: true, status: 'Live',
    stack: ['React', 'Python', 'LangChain', 'LangGraph', 'Render'], href: 'https://resume-builder-fjdz.onrender.com',
    line: 'Scores a résumé against a JD, then rewrites it for that one company.' },
  { slug: 'whiteboard-hour', name: 'Whiteboard Hour', where: 'Own product', kind: 'ai', featured: true, status: 'Live',
    stack: ['React', 'TypeScript', 'FastAPI', 'RAG', 'Langfuse', 'Postgres'], href: 'https://white-hours-app.vercel.app/',
    line: 'System-design mock interviews built from 212 real engineering-blog articles. You answer, it pushes back.' },
  { slug: 'personal-assistant', name: 'Personal Assistant', where: 'Own product', kind: 'ai', status: 'Live',
    stack: ['RAG', 'Render'], href: 'https://personal-assistant-s9yz.onrender.com/',
    line: 'My résumé as a chat that answers recruiters.' },
  { slug: 'insights-chatbot', name: 'Business Insights Chatbot', where: 'Adglobal360', kind: 'ai',
    stack: ['LangChain', 'FastAPI', 'pgvector'], href: '/about',
    line: 'Plain-English analytics for each client over their location data.' },
  { slug: 'review-auto-reply', name: 'Review Auto-Reply', where: 'Adglobal360', kind: 'ai',
    stack: ['NLP', 'Node.js'], href: '/about',
    line: 'Reads Google review sentiment and posts a reply that fits.' },
  { slug: '360datacraft', name: '360DataCraft', where: '360degreeCloud', kind: 'platform', status: 'Live',
    stack: ['Salesforce', 'n8n', 'AWS S3', 'Glue', 'Athena'], href: 'https://app.360datacraft.com/',
    line: 'Archives and backs up old Salesforce data to S3, still queryable through Athena and Glue, so it stops eating Salesforce storage.' },
  { slug: 'gmb-platform', name: 'GMB Automation Platform', where: 'Adglobal360', kind: 'platform',
    stack: ['React', 'Node.js', 'MongoDB', 'Redis', 'AWS'], href: '/about',
    line: 'Posts, media and analytics for many locations. 40% faster loads.' },
  { slug: 'regulatory-data', name: 'Regulatory Data Management', where: 'Adglobal360', kind: 'platform',
    stack: ['React', 'Node.js', 'SQL'], href: '/about',
    line: 'Two systems for regulatory data, built to ISO 27001.' },
  { slug: 'pharma-crm', name: 'Pharma CRM (LC Vitalic)', where: 'DDReg Pharma', kind: 'platform', status: 'Live',
    stack: ['React', 'Material UI', 'Node.js', 'MongoDB'], href: 'https://dkt-lc.vitalicglobal.com/',
    line: 'A CRM for a pharma regulatory firm and its international clients. Every screen hand-built in React and Material UI, no AI.' },
  { slug: 'hrms', name: 'HRMS', where: 'DDReg Pharma', kind: 'platform',
    stack: ['React', 'Node.js', 'MongoDB'], href: '/about',
    line: 'Onboarding, attendance, payroll, leave and reviews in one place.' },
  { slug: 'starstake', name: 'StarStake', where: 'Web3', kind: 'web',
    stack: ['React', 'Netlify'], href: 'https://starstake.netlify.app/#/GetBucks',
    line: 'A marketplace for NFT collectibles, GetBucks flow included.' },
  { slug: 'nrgy', name: 'NRGY', where: 'Web3', kind: 'web',
    stack: ['React'], href: null,
    line: 'Marketing site for a DeFi platform.' },
  { slug: 'solis-sites', name: 'Client sites and dashboards', where: 'Solis Technologies', kind: 'web',
    stack: ['Node.js', 'PHP', 'Front-end'], href: '/about',
    line: 'Five builds for international clients, with a small team I led.' },
];

export const experience = [
  { from: 'Aug 2026', to: 'Oct 2026', role: 'Senior Full Stack Developer', company: '360degreeCloud, Noida',
    note: 'Built 360DataCraft, which archives old Salesforce data to S3 and queries it with Athena and Glue. Docker microservices on ECR and EC2, and agentic AI workflows.' },
  { from: 'Apr 2024', to: 'Aug 2026', role: 'Full Stack Developer', company: 'Adglobal360, Gurugram',
    note: 'A GMB automation and analytics platform for multi-location businesses. Pages load 40% faster; duplicate posts under heavy traffic are gone.' },
  { from: 'Apr 2023', to: 'Mar 2024', role: 'Software Engineer, Team Lead', company: 'Solis Technologies, Gurugram',
    note: 'Led a small team through five client websites and dashboards for international clients.' },
  { from: 'Mar 2022', to: 'Apr 2023', role: 'Full Stack Developer', company: 'DDReg Pharma, Gurugram',
    note: 'Built an HRMS and a CRM for international pharma clients.' },
  { from: 'Feb 2021', to: 'Jan 2022', role: 'Front-end Engineer', company: 'Verts Pvt. Ltd., Noida',
    note: 'New site features that lifted user engagement 30%.' },
];

export const stack = {
  ai: ['LangChain', 'LangGraph', 'RAG', 'Embeddings', 'Eval sets', 'Langfuse', 'pgvector', 'Pinecone'],
  other: ['Python', 'FastAPI', 'Node.js', 'Express', 'RabbitMQ', 'GitHub Apps', 'React', 'TypeScript', 'Material UI', 'Vite', 'Cypress',
    'MongoDB', 'PostgreSQL', 'Redis', 'Docker', 'Vercel', 'Render', 'n8n', 'AWS', 'Kafka', 'Nginx', 'Bull', 'Salesforce', 'Athena', 'Glue'],
};
