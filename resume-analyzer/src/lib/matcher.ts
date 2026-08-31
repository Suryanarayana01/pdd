export function calculateMatchScore(resumeSkillsStr: string, jobSkillsReqStr: string): number {
  if (!resumeSkillsStr || !jobSkillsReqStr) return 0;

  const resumeSkills = resumeSkillsStr.toLowerCase().split(',').map(s => s.trim());
  const jobSkills = jobSkillsReqStr.toLowerCase().split(',').map(s => s.trim());

  if (jobSkills.length === 0) return 100;

  let matchCount = 0;
  for (const js of jobSkills) {
    if (resumeSkills.includes(js)) {
      matchCount++;
    }
  }

  return Math.round((matchCount / jobSkills.length) * 100);
}
