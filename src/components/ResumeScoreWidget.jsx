import { useState } from 'react';

export default function ResumeScoreWidget() {
  const [file, setFile] = useState(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [scoreData, setScoreData] = useState(null);
  const [error, setError] = useState(null);

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile) {
      // 1. Allow PDF, DOC, and DOCX
      const allowedTypes = [
        'application/pdf',
        'application/msword',
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
      ];

      if (!allowedTypes.includes(selectedFile.type)) {
        setError('Please upload a PDF or Word document (.doc, .docx).');
        return;
      }
      setFile(selectedFile);
      setScoreData(null); 
      setError(null);
    }
  };

  const handleAnalyze = async () => {
    if (!file) return;
    
    setIsAnalyzing(true);
    setError(null);
    
    const formData = new FormData();
    formData.append('resume', file);

    try {
      const response = await fetch('http://localhost:5000/api/resume/analyze', {
        method: 'POST',
        body: formData, 
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || 'Failed to analyze resume');
      }

      setScoreData(result.data); 
      
    } catch (err) {
      console.error(err);
      setError(err.message);
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="w-full max-w-md p-4 mx-auto transition-all duration-300 border shadow-2xl rounded-3xl bg-white backdrop-blur-xl border-slate-200 hover:border-blue-300">
      
      <div className="flex items-center gap-3 mb-6">
        <div className="flex items-center justify-center w-10 h-10 text-blue-600 rounded-xl bg-blue-100">
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
          </svg>
        </div>
        <div>
          <h2 className="text-xl font-bold text-slate-900">Resume Score Analyzer</h2>
          <p className="text-sm text-slate-600">Upload your resume to get an AI-powered score and insights</p>
        </div>
      </div>

      {error && (
        <div className="px-4 py-3 mb-6 text-sm text-red-600 border bg-red-50 border-red-200 rounded-xl">
          {error}
        </div>
      )}

      {!scoreData ? (
        <div className="space-y-4">
          <div className="relative p-6 text-center transition-colors border-2 border-dashed rounded-xl border-blue-200 bg-blue-50 hover:bg-blue-100 hover:border-blue-400 group">
            <input 
              type="file" 
              id="resume-upload" 
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" 
              accept=".pdf,.doc,.docx"
              onChange={handleFileChange}
            />
            <div className="flex flex-col items-center pointer-events-none">
              <div className="flex items-center justify-center w-12 h-12 mb-3 text-blue-600 transition-transform duration-300 rounded-full shadow-sm bg-blue-100 group-hover:scale-110 group-hover:bg-blue-200">
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                </svg>
              </div>
              <span className="mb-1 font-semibold text-slate-700 text-sm">
                {file ? file.name : "Click to upload your resume"}
              </span>
              <span className="text-xs text-slate-500">PDF or Word files up to 5MB</span>
            </div>
          </div>

          <button
            onClick={handleAnalyze}
            disabled={!file || isAnalyzing}
            className="flex items-center justify-center w-full gap-2 py-3 text-sm font-bold text-white transition-all duration-300 rounded-lg bg-gradient-to-r from-blue-600 to-sky-600 hover:from-blue-500 hover:to-sky-500 shadow-lg shadow-blue-900/50 active:scale-[0.98] disabled:opacity-50 disabled:grayscale disabled:cursor-not-allowed"
          >
            {isAnalyzing ? (
              <>
                <span className="inline-block w-4 h-4 border-2 border-white rounded-full border-t-transparent animate-spin" />
                AI is reading your resume...
              </>
            ) : (
              'Analyze with SkillSync AI'
            )}
          </button>
        </div>
      ) : (
        <div className="duration-500 animate-in fade-in zoom-in-95">
          <div className="flex flex-col items-center gap-6 p-6 border shadow-inner bg-white rounded-2xl border-slate-200">
            
            <div className="relative flex items-center justify-center shrink-0">
              <svg className="transform -rotate-90 w-24 h-24">
                <circle cx="48" cy="48" r="40" stroke="currentColor" strokeWidth="10" fill="transparent" className="text-blue-100" />
                <circle 
                  cx="48" cy="48" r="40" 
                  stroke="currentColor" 
                  strokeWidth="10" 
                  fill="transparent" 
                  strokeDasharray="251.32" 
                  strokeDashoffset={251.32 - (251.32 * scoreData.score) / 100}
                  className={`${
                    scoreData.score >= 80 ? 'text-emerald-500' : 
                    scoreData.score >= 60 ? 'text-amber-500' : 'text-rose-500'
                  } transition-all duration-1000 ease-out`} 
                />
              </svg>
              <div className="absolute flex flex-col items-center justify-center">
                <span className="text-2xl font-bold text-slate-900">{scoreData.score}</span>
                <span className="text-[9px] font-bold text-slate-500 uppercase tracking-wider mt-1">Out of 100</span>
              </div>
            </div>

            <div className="flex-1 w-full space-y-4">
              <div>
                <h4 className="flex items-center gap-2 mb-2 text-xs font-bold tracking-wider uppercase text-emerald-600">
                  <div className="p-1 rounded-md bg-emerald-100">
                    <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                  </div>
                  Key Strengths
                </h4>
                <ul className="space-y-1 text-xs text-slate-700">
                  {scoreData.strengths?.map((item, i) => (
                    <li key={i} className="flex gap-2"><span className="text-emerald-600">•</span> {item}</li>
                  ))}
                </ul>
              </div>
              <div>
                <h4 className="flex items-center gap-2 mb-2 text-xs font-bold tracking-wider uppercase text-amber-600">
                  <div className="p-1 rounded-md bg-amber-100">
                    <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                    </svg>
                  </div>
                  Areas to Improve
                </h4>
                <ul className="space-y-1 text-xs text-slate-600">
                  {scoreData.improvements?.map((item, i) => (
                    <li key={i} className="flex gap-2"><span className="text-amber-500">•</span> {item}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
          
          <button
            onClick={() => { setScoreData(null); setFile(null); }}
            className="w-full py-3 mt-4 text-xs font-semibold transition-colors text-slate-400 hover:text-blue-600"
          >
            Upload a different resume
          </button>
        </div>
      )}
    </div>
  );
}