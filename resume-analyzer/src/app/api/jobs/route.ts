import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { calculateMatchScore } from '@/lib/matcher';

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const resumeId = searchParams.get('resumeId');

  try {
    const jobs = await prisma.job.findMany();

    if (!resumeId) {
      return NextResponse.json({ jobs });
    }

    const resume = await prisma.resume.findUnique({
      where: { id: resumeId }
    });

    if (!resume) {
      return NextResponse.json({ error: 'Resume not found' }, { status: 404 });
    }

    // Match resume against all jobs
    const matchedJobs = jobs.map(job => {
      const matchScore = calculateMatchScore(resume.skills || '', job.skillsReq);
      return {
        ...job,
        matchScore
      };
    });

    // Sort by match score descending
    matchedJobs.sort((a, b) => b.matchScore - a.matchScore);

    // Save recommendations (Top 5)
    const topJobs = matchedJobs.slice(0, 5);
    
    // We can clear previous recommendations for this resume and save new ones
    await prisma.recommendation.deleteMany({
      where: { resumeId: resume.id }
    });

    for (const j of topJobs) {
      await prisma.recommendation.create({
        data: {
          resumeId: resume.id,
          jobId: j.id,
          matchScore: j.matchScore
        }
      });
    }

    return NextResponse.json({ jobs: topJobs, resumeSkills: resume.skills });

  } catch (error) {
    console.error('Error fetching jobs:', error);
    return NextResponse.json({ error: 'Failed to fetch jobs' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { title, company, description, skillsReq, location } = body;

    if (!title || !company || !skillsReq) {
      return NextResponse.json({ error: 'Title, Company, and Required Skills are required' }, { status: 400 });
    }

    const job = await prisma.job.create({
      data: {
        title,
        company,
        description: description || 'No description provided.',
        skillsReq,
        location: location || 'Remote'
      }
    });

    return NextResponse.json({ success: true, job });
  } catch (error) {
    console.error('Error creating job:', error);
    return NextResponse.json({ error: 'Failed to create job' }, { status: 500 });
  }
}

