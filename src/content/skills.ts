export const skillGroups = [
  { name: 'Languages', skills: ['Java', 'Python', 'C', 'JavaScript'] },
  { name: 'Backend', skills: ['Spring', 'Spring Boot', 'Hibernate', 'Maven', 'WebSocket', 'STOMP'] },
  { name: 'Frontend', skills: ['HTML5', 'CSS3', 'JavaScript', 'Responsive design', 'PWA'] },
  { name: 'Databases', skills: ['MySQL', 'Oracle DB'] },
  { name: 'AI and ML', skills: ['PyTorch', 'PyTorch Geometric', 'scikit-learn', 'NumPy', 'Pandas', 'Matplotlib', 'ASE'] },
  { name: 'Tools', skills: ['Git', 'GitHub', 'VS Code', 'Google Colab'] },
]

/**
 * One skill per atom of the cubic ZrO₂ cell.
 * 0-7: corner metal sites, 8-13: face-centre metal sites, 14-21: oxygen sites.
 * Face centres carry the most bonds, so the most-used web and Java skills sit there.
 */
export const siteSkills = [
  'C', 'Spring', 'WebSocket', 'STOMP', 'PWA', 'MySQL', 'Oracle DB', 'Git',
  'Java', 'JavaScript', 'Spring Boot', 'Hibernate', 'HTML5', 'CSS3',
  'Python', 'PyTorch', 'PyTorch Geometric', 'scikit-learn', 'NumPy', 'Pandas', 'Matplotlib', 'ASE',
]

export const siteOf = (skill: string | null) => (skill ? siteSkills.indexOf(skill) : -1)
export const groupOf = (skill: string) => skillGroups.find((g) => g.skills.includes(skill))?.name ?? ''
