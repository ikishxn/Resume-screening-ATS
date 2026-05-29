function PipelineStage({ label, value }) {
  return (
    <div className="flex flex-col rounded-lg border border-slate-200 bg-white px-3 py-2 shadow-sm">
      <span className="text-xs font-medium text-slate-600">{label}</span>
      
      <span className="mt-1 text-lg font-semibold text-slate-900">
        {value}
      </span>
    </div>
  )
}

export default PipelineStage
