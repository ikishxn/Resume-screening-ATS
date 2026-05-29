function CandidateApplyForm({ onSubmit, loading }) {
  return (
    <form onSubmit={onSubmit} className="space-y-4 text-sm">
      <div className="space-y-2">
        <label
          htmlFor="resume"
          className="block font-semibold text-slate-700"
        >
          Upload Resume
        </label>

        <div className="relative">
          <input
            id="resume"
            type="file"
            name="resume"
            accept=".pdf,.doc,.docx"
            className="block w-full text-sm transition-all cursor-pointer text-slate-700 file:mr-4 file:rounded-lg file:border-0 file:bg-blue-100 file:px-4 file:py-2.5 file:text-sm file:font-semibold file:text-blue-700 hover:file:bg-blue-200 file:cursor-pointer file:transition-colors"
          />
          <div className="mt-1 text-xs text-slate-500">
            Supported formats: PDF, DOC, DOCX
          </div>
        </div>
      </div>

      <div className="space-y-2">
        <label
          htmlFor="skills"
          className="block font-semibold text-slate-700"
        >
          Skills
        </label>
        <div className="text-xs text-slate-500 mb-2">
          Optional – PDF resumes are auto-analyzed for skills
        </div>
        <input
          id="skills"
          type="text"
          name="skills"
          placeholder="react, node, mongodb, python, java"
          className="w-full px-4 py-3 text-sm border-2 rounded-lg bg-white border-slate-200 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
        />
      </div>

      <button
        type="submit"
        disabled={loading}
        className="w-full inline-flex items-center justify-center rounded-lg bg-blue-600
                   px-6 py-3 text-sm font-semibold text-white
                   shadow-lg hover:bg-blue-700 hover:shadow-xl transition-all duration-300 disabled:opacity-60 disabled:cursor-not-allowed transform hover:scale-[1.02] active:scale-[0.98]"
      >
        {loading ? (
          <>
            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
            Submitting Application…
          </>
        ) : (
          <>
            Submit Application
            <svg className="w-4 h-4 ml-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
            </svg>
          </>
        )}
      </button>
    </form>
  )
}

export default CandidateApplyForm