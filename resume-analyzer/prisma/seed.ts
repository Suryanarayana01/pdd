import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding initial job data...');

  const jobs = [
    {
      title: 'Frontend Developer',
      company: 'Tech Solutions Inc.',
      description: 'We are looking for a skilled Frontend Developer proficient in React, CSS, and modern web technologies.',
      skillsReq: 'React, JavaScript, HTML, CSS, TypeScript, Next.js',
      location: 'New York, NY',
    },
    {
      title: 'Backend Engineer',
      company: 'DataFlow Systems',
      description: 'Join our backend team to build scalable APIs using Node.js, Express, and PostgreSQL.',
      skillsReq: 'Node.js, Express, PostgreSQL, API Design, JavaScript, Python',
      location: 'San Francisco, CA',
    },
    {
      title: 'Data Scientist',
      company: 'AI Innovations',
      description: 'Looking for a Data Scientist to build NLP models and recommendation systems.',
      skillsReq: 'Python, Machine Learning, NLP, TensorFlow, SQL, Pandas',
      location: 'Remote',
    },
    {
      title: 'Full Stack Web Developer',
      company: 'Startup Hub',
      description: 'Versatile developer needed to handle both frontend and backend tasks.',
      skillsReq: 'React, Node.js, MongoDB, Express, JavaScript, TypeScript, Tailwind',
      location: 'Austin, TX',
    },
    {
      title: 'DevOps Engineer',
      company: 'CloudWorks',
      description: 'Seeking a DevOps engineer to manage our cloud infrastructure.',
      skillsReq: 'AWS, Docker, Kubernetes, CI/CD, Linux, Python',
      location: 'Seattle, WA',
    }
  ];

  for (const job of jobs) {
    await prisma.job.create({
      data: job
    });
  }

  console.log('Database seeded with sample jobs.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
