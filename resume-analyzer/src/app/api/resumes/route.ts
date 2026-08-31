import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET() {
  try {
    const resumes = await prisma.resume.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        recommendations: {
          include: { job: true },
          orderBy: { matchScore: 'desc' },
          take: 3
        }
      }
    });
    return NextResponse.json({ resumes });
  } catch (error) {
    console.error('Error fetching resumes:', error);
    return NextResponse.json({ error: 'Failed to fetch resumes' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { fileName, name, email, phone, skills, education, rawText } = body;

    if (!fileName) {
      return NextResponse.json({ error: 'File name is required' }, { status: 400 });
    }

    const resume = await prisma.resume.create({
      data: {
        fileName,
        name: name || 'Unknown Candidate',
        email,
        phone,
        skills,
        education,
        rawText
      }
    });

    return NextResponse.json({ success: true, resume });
  } catch (error) {
    console.error('Error creating resume:', error);
    return NextResponse.json({ error: 'Failed to store resume details' }, { status: 500 });
  }
}

