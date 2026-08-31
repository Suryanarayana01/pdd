import nlp from 'compromise';

// Large database of technical and soft skills to match against
const SKILLS_DB = [
  // Programming Languages
  'javascript', 'typescript', 'python', 'java', 'c++', 'c#', 'ruby', 'php', 'swift', 'go', 'golang', 'rust', 'kotlin', 'r', 'scala', 'perl', 'matlab', 'objective-c',
  // Frontend
  'html', 'html5', 'css', 'css3', 'react', 'react.js', 'angular', 'vue', 'vue.js', 'next.js', 'nuxt.js', 'svelte', 'solidjs', 'tailwind', 'tailwindcss', 'bootstrap', 'sass', 'less', 'jquery', 'redux', 'material ui', 'mui', 'figma', 'adobe xd', 'ui/ux',
  // Backend & Frameworks
  'node.js', 'nodejs', 'express', 'express.js', 'nestjs', 'django', 'flask', 'fastapi', 'spring', 'spring boot', 'laravel', 'rails', 'ruby on rails', 'asp.net', 'net core', 'graphql', 'rest api', 'apis', 'grpc',
  // Databases
  'sql', 'mysql', 'postgresql', 'postgres', 'mongodb', 'redis', 'sqlite', 'cassandra', 'elasticsearch', 'dynamodb', 'oracle', 'firebase', 'supabase',
  // Cloud & DevOps
  'aws', 'amazon web services', 'azure', 'gcp', 'google cloud', 'docker', 'kubernetes', 'terraform', 'ansible', 'jenkins', 'git', 'github', 'gitlab', 'ci/cd', 'circleci', 'github actions', 'linux', 'unix', 'nginx', 'apache',
  // AI, Data Science & ML
  'machine learning', 'ml', 'deep learning', 'nlp', 'natural language processing', 'tensorflow', 'pytorch', 'scikit-learn', 'pandas', 'numpy', 'opencv', 'keras', 'data science', 'data analysis', 'data visualization', 'tableau', 'power bi',
  // Methodologies & Soft Skills
  'agile', 'scrum', 'kanban', 'jira', 'leadership', 'communication', 'problem solving', 'teamwork', 'project management', 'time management', 'critical thinking', 'collaboration'
];

const EDUCATION_KEYWORDS = [
  'bachelor', 'master', 'phd', 'doctorate', 'associate', 'degree',
  'b.sc', 'm.sc', 'b.tech', 'm.tech', 'bca', 'mca', 'mba', 'bba', 'b.e', 'm.e',
  'university', 'college', 'school', 'institute', 'polytechnic'
];

// Noise words that frequently get incorrectly parsed as names by compromise
const NAME_NOISE_WORDS = [
  'resume', 'curriculum', 'vitae', 'cv', 'experience', 'education', 'skills', 
  'contact', 'profile', 'summary', 'about', 'developer', 'engineer', 'analyst',
  'manager', 'designer', 'work', 'history', 'projects', 'professional'
];

export function extractDetails(text: string) {
  const normalizedText = text.replace(/\r/g, '');
  const lines = normalizedText.split('\n').map(line => line.trim()).filter(line => line.length > 0);
  
  // 1. EXTRACT NAME
  let name = '';

  // Heuristic A: Look at the first 3 lines of text
  // The candidate's name is almost always at the very top of the resume.
  // We clean up and inspect the first few lines.
  for (let i = 0; i < Math.min(4, lines.length); i++) {
    const line = lines[i];
    
    // Ignore lines that contain contact info
    if (line.includes('@') || line.match(/\+?\d[\d\s.-]{8,15}\d/) || line.toLowerCase().includes('http') || line.toLowerCase().includes('github') || line.toLowerCase().includes('linkedin')) {
      continue;
    }

    // Ignore lines that contain heading words or noise words
    const lowerLine = line.toLowerCase();
    const hasNoise = NAME_NOISE_WORDS.some(word => {
      const regex = new RegExp(`\\b${word}\\b`, 'i');
      return regex.test(lowerLine);
    });

    if (hasNoise) {
      continue;
    }

    // Ensure length is reasonable for a name (between 3 and 30 characters) and has no special symbols
    if (line.length >= 3 && line.length <= 30 && /^[a-zA-Z\s.]+$/.test(line)) {
      name = line;
      break;
    }
  }

  // Heuristic B: Fallback to compromise NLP library
  if (!name) {
    const doc = nlp(text);
    const people = doc.people().out('array');
    if (people.length > 0) {
      // Filter out any known technical terms or noise words that compromise misidentified
      const filtered = people.filter(p => {
        const lowerP = p.toLowerCase();
        return p.length > 2 && 
               p.length < 30 &&
               !NAME_NOISE_WORDS.some(w => lowerP.includes(w)) &&
               !SKILLS_DB.some(s => lowerP === s);
      });
      if (filtered.length > 0) {
        name = filtered[0];
      }
    }
  }

  // Format Name: capitalize first letters
  if (name) {
    name = name
      .split(/\s+/)
      .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
      .join(' ');
  } else {
    name = 'Unknown Candidate';
  }

  // 2. EXTRACT EMAIL
  const emailMatch = text.match(/([a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,})/);
  const email = emailMatch ? emailMatch[0] : null;

  // 3. EXTRACT PHONE NUMBER
  // Matches formats like +91 9876543210, +1-123-456-7890, (123) 456-7890, 123.456.7890, etc.
  const phoneMatch = text.match(/(?:\+?\d{1,3}[-.\s]?)?\(?\d{3,4}\)?[-.\s]?\d{3,4}[-.\s]?\d{4}/);
  let phone = phoneMatch ? phoneMatch[0].trim() : null;
  // Basic validation: must have at least 7 digits to prevent matching years or page numbers
  if (phone) {
    const digits = phone.replace(/\D/g, '');
    if (digits.length < 7 || digits.length > 15) {
      phone = null;
    }
  }

  // 4. EXTRACT SKILLS
  const textLower = text.toLowerCase();
  const extractedSkills: string[] = [];
  
  // Set to avoid duplicates
  const uniqueSkillsSet = new Set<string>();

  SKILLS_DB.forEach(skill => {
    // Escape regex characters
    const escapedSkill = skill.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    // Word boundary check, allowing spaces or dashes in skills (like Node.js or Spring Boot)
    let regex: RegExp;
    if (skill.includes('.') || skill.includes('+') || skill.includes('#')) {
      // For skills with dots or symbols like C++ or .NET or C#, handle boundaries manually
      regex = new RegExp(`(?:^|\\s|\\b)${escapedSkill}(?:$|\\s|\\b)`, 'i');
    } else {
      regex = new RegExp(`\\b${escapedSkill}\\b`, 'i');
    }

    if (regex.test(textLower)) {
      // Standardize presentation
      let displayName = skill;
      if (skill === 'javascript') displayName = 'JavaScript';
      else if (skill === 'typescript') displayName = 'TypeScript';
      else if (skill === 'python') displayName = 'Python';
      else if (skill === 'java') displayName = 'Java';
      else if (skill === 'html' || skill === 'html5') displayName = 'HTML5';
      else if (skill === 'css' || skill === 'css3') displayName = 'CSS3';
      else if (skill === 'react' || skill === 'react.js') displayName = 'React';
      else if (skill === 'angular') displayName = 'Angular';
      else if (skill === 'vue' || skill === 'vue.js') displayName = 'Vue.js';
      else if (skill === 'next.js') displayName = 'Next.js';
      else if (skill === 'node.js' || skill === 'nodejs') displayName = 'Node.js';
      else if (skill === 'express' || skill === 'express.js') displayName = 'Express';
      else if (skill === 'nestjs') displayName = 'NestJS';
      else if (skill === 'django') displayName = 'Django';
      else if (skill === 'flask') displayName = 'Flask';
      else if (skill === 'fastapi') displayName = 'FastAPI';
      else if (skill === 'spring boot') displayName = 'Spring Boot';
      else if (skill === 'spring') displayName = 'Spring';
      else if (skill === 'sql') displayName = 'SQL';
      else if (skill === 'mysql') displayName = 'MySQL';
      else if (skill === 'postgresql' || skill === 'postgres') displayName = 'PostgreSQL';
      else if (skill === 'mongodb') displayName = 'MongoDB';
      else if (skill === 'sqlite') displayName = 'SQLite';
      else if (skill === 'redis') displayName = 'Redis';
      else if (skill === 'aws') displayName = 'AWS';
      else if (skill === 'azure') displayName = 'Azure';
      else if (skill === 'gcp') displayName = 'GCP';
      else if (skill === 'docker') displayName = 'Docker';
      else if (skill === 'kubernetes') displayName = 'Kubernetes';
      else if (skill === 'terraform') displayName = 'Terraform';
      else if (skill === 'jenkins') displayName = 'Jenkins';
      else if (skill === 'git') displayName = 'Git';
      else if (skill === 'github') displayName = 'GitHub';
      else if (skill === 'ci/cd') displayName = 'CI/CD';
      else if (skill === 'github actions') displayName = 'GitHub Actions';
      else if (skill === 'golang' || skill === 'go') displayName = 'Go';
      else if (skill === 'rust') displayName = 'Rust';
      else if (skill === 'kotlin') displayName = 'Kotlin';
      else if (skill === 'swift') displayName = 'Swift';
      else if (skill === 'ui/ux') displayName = 'UI/UX';
      else if (skill === 'nlp') displayName = 'NLP';
      else if (skill === 'machine learning' || skill === 'ml') displayName = 'Machine Learning';
      else if (skill === 'deep learning') displayName = 'Deep Learning';
      else if (skill === 'tensorflow') displayName = 'TensorFlow';
      else if (skill === 'pytorch') displayName = 'PyTorch';
      else if (skill === 'scikit-learn') displayName = 'Scikit-Learn';
      else if (skill === 'pandas') displayName = 'Pandas';
      else if (skill === 'numpy') displayName = 'NumPy';
      else if (skill === 'data science') displayName = 'Data Science';
      else if (skill === 'data analysis') displayName = 'Data Analysis';
      else if (skill === 'project management') displayName = 'Project Management';
      else if (skill === 'agile') displayName = 'Agile';
      else if (skill === 'scrum') displayName = 'Scrum';
      else {
        // Default capitalize first letter
        displayName = skill.split(' ').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
      }
      uniqueSkillsSet.add(displayName);
    }
  });

  const skillsList = Array.from(uniqueSkillsSet);

  // 5. EXTRACT EDUCATION
  const educationItems: string[] = [];
  for (const line of lines) {
    const lowerLine = line.toLowerCase();
    if (EDUCATION_KEYWORDS.some(keyword => lowerLine.includes(keyword))) {
      // Clean up the line and ensure it is not too long (under 100 characters)
      let cleanedLine = line.trim();
      // Remove trailing bullets, punctuation
      cleanedLine = cleanedLine.replace(/^[-*•\s]+/, '').replace(/[,;\s]+$/, '');
      if (cleanedLine.length > 5 && cleanedLine.length < 120) {
        educationItems.push(cleanedLine);
      }
    }
  }

  // Deduplicate and take top 3 education lines
  const uniqueEducation = Array.from(new Set(educationItems)).slice(0, 3);

  return {
    name,
    email,
    phone,
    skills: skillsList.length > 0 ? skillsList.join(', ') : 'None extracted',
    education: uniqueEducation.length > 0 ? uniqueEducation.join(' | ') : 'None extracted',
    rawText: text
  };
}

