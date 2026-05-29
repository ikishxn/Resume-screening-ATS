 import { useState } from 'react'

function RecruiterJobForm({ onSubmit, loading }) {
  const [isGenerating, setIsGenerating] = useState(false)
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    mustHaveSkills: '',
    goodToHaveSkills: ''
  })

  const handleInputChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: value
    }))
  }

  const handleAutoGenerate = async () => {
    if (!formData.title) {
      alert('Please enter a job title first')
      return
    }

    setIsGenerating(true)
    try {
      // Simulate AI generation - replace with actual API call
      await new Promise(resolve => setTimeout(resolve, 1500))
      
      const generatedDescription = `We are seeking a talented ${formData.title} to join our dynamic team. The ideal candidate will have strong technical skills, excellent problem-solving abilities, and a passion for innovation. You will work on cutting-edge projects, collaborate with cross-functional teams, and contribute to our company's growth. This role offers competitive compensation, flexible work arrangements, and opportunities for professional development.`
      
      setFormData(prev => ({
        ...prev,
        description: generatedDescription
      }))
    } catch (error) {
      console.error('Failed to generate description:', error)
    } finally {
      setIsGenerating(false)
    }
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    onSubmit(e)
    // Reset form after successful submission
    setFormData({
      title: '',
      description: '',
      mustHaveSkills: '',
      goodToHaveSkills: ''
    })
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="relative">
        <label className="block text-sm font-semibold text-slate-700 mb-2">
          Job Title
        </label>
        <div className="flex gap-3">
          <input
            type="text"
            name="title"
            value={formData.title}
            onChange={handleInputChange}
            required
            className="flex-1 px-4 py-3 text-sm border-2 rounded-lg bg-white border-slate-200 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-300"
            placeholder="e.g., Senior Frontend Engineer"
          />
          <button
            type="button"
            onClick={handleAutoGenerate}
            disabled={isGenerating || !formData.title}
            className="px-4 py-3 text-sm font-semibold text-white bg-gradient-to-r from-purple-600 to-pink-600 rounded-lg hover:from-purple-700 hover:to-pink-700 disabled:opacity-60 disabled:cursor-not-allowed transition-all duration-300 shadow-md hover:shadow-lg transform hover:scale-[1.02] active:scale-[0.98]"
            title="Auto-generate job description using AI"
          >
            {isGenerating ? (
              <>
                <div className="inline-block animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                Generating...
              </>
            ) : (
              <>
                <svg className="w-4 h-4 mr-2 inline" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
                AI Generate
              </>
            )}
          </button>
        </div>
      </div>
      
      <div>
        <label className="block text-sm font-semibold text-slate-700 mb-2">
          Job Description
        </label>
        <textarea
          name="description"
          value={formData.description}
          onChange={handleInputChange}
          required
          rows={4}
          className="w-full px-4 py-3 text-sm border-2 rounded-lg bg-white border-slate-200 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-300 resize-none"
          placeholder="Describe the role, responsibilities, and what makes it exciting..."
        />
        <div className="mt-1 text-xs text-slate-500">
          💡 Tip: Use the AI Generate button to create a professional description instantly
        </div>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-semibold text-slate-700 mb-2">
            Must-Have Skills
          </label>
          <input
            type="text"
            name="mustHaveSkills"
            value={formData.mustHaveSkills}
            onChange={handleInputChange}
            className="w-full px-4 py-3 text-sm border-2 rounded-lg bg-white border-slate-200 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-300"
            placeholder="react, node, mongodb, typescript"
          />
          <div className="mt-1 text-xs text-slate-500">
            Separate skills with commas
          </div>
        </div>
        
        <div>
          <label className="block text-sm font-semibold text-slate-700 mb-2">
            Good-to-Have Skills
          </label>
          <input
            type="text"
            name="goodToHaveSkills"
            value={formData.goodToHaveSkills}
            onChange={handleInputChange}
            className="w-full px-4 py-3 text-sm border-2 rounded-lg bg-white border-slate-200 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-300"
            placeholder="aws, docker, kubernetes, graphql"
          />
          <div className="mt-1 text-xs text-slate-500">
            Optional skills that are a plus
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between pt-4">
        <div className="text-xs text-slate-500">
          <div className="flex items-center gap-2">
            <svg className="w-4 h-4 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            Job will be posted immediately
          </div>
        </div>
        
        <button
          type="submit"
          disabled={loading || !formData.title || !formData.description}
          className="flex items-center px-6 py-3 text-sm font-semibold text-white bg-gradient-to-r from-blue-600 to-indigo-600 rounded-lg hover:from-blue-700 hover:to-indigo-700 disabled:opacity-60 disabled:cursor-not-allowed transition-all duration-300 shadow-lg hover:shadow-xl transform hover:scale-[1.02] active:scale-[0.98]"
        >
          {loading ? (
            <>
              <div className="inline-block animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
              Posting Job...
            </>
          ) : (
            <>
              <svg className="w-4 h-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              Post Job
            </>
          )}
        </button>
      </div>
    </form>
  )
}

export default RecruiterJobForm