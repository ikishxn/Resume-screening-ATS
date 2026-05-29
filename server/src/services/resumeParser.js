import path from 'path'
import pdf from 'pdf-parse'
import fs from 'fs'
import mammoth from 'mammoth'

const KNOWN_SKILLS = [
  'react', 'next.js', 'angular', 'vue', 'javascript', 'typescript',
  'node', 'express', 'python', 'django', 'flask', 'java', 'spring',
  'c#', '.net', 'go', 'golang', 'mongodb', 'postgres', 'mysql',
  'redis', 'graphql', 'rest', 'html', 'css', 'tailwind', 'sass',
  'aws', 'docker', 'kubernetes', 'gcp', 'azure', 'ci/cd', 'git',
  'sql', 'nosql', 'agile', 'scrum', 'jira', 'figma', 'redux', 'jest',
  'testing', 'rest api', 'machine learning', 'machine-learning',
  'reactjs', 'nodejs',
]

const normalize = (s) => s.toLowerCase().trim()

export const extractSkillsFromText = (text) => {
  const t = text.toLowerCase()
  const found = new Set()
  for (const skill of KNOWN_SKILLS) {
    const pattern = new RegExp(`\\b${skill.replace(/[.*+?^${}()|[\\]\\\\]/g, '\\$&')}\\b`, 'i')
    if (pattern.test(t)) {
      found.add(normalize(skill))
    }
  }
  return Array.from(found)
}

export const parseResume = async (filePath) => {
  const ext = path.extname(filePath).toLowerCase()
  
  try {
    if (ext === '.pdf') {
      const buffer = fs.readFileSync(filePath)
      const data = await pdf(buffer)
      return extractSkillsFromText(data.text || '')
    } else if (ext === '.docx') {
      const data = await mammoth.extractRawText({ path: filePath })
      return extractSkillsFromText(data.value || '')
    }
    return []
  } catch (error) {
    console.error('Resume parsing error for file:', filePath, error)
    return []
  }
}