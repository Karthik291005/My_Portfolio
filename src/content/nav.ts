export const nav = [
  { id: 'about', label: 'About' },
  { id: 'education', label: 'Education' },
  { id: 'experience', label: 'Experience' },
  { id: 'projects', label: 'Projects' },
  { id: 'skills', label: 'Skills' },
  { id: 'certifications', label: 'Certifications' },
  { id: 'achievements', label: 'Achievements' },
  { id: 'leadership', label: 'Leadership' },
  { id: 'services', label: 'Work with me' },
  { id: 'contact', label: 'Contact' },
]

/** Shown in the desktop header; the full list lives in the menu and the chapter rail. */
export const primaryNav = nav.filter((n) => ['about', 'experience', 'projects', 'skills', 'leadership'].includes(n.id))
