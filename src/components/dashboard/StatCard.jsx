import React from 'react'

function StatCard({ title, value, trend }) {
  return (
    <div className="relative flex flex-col p-6 overflow-hidden transition-all duration-300 bg-white border border-slate-200 shadow-sm rounded-2xl min-w-[200px] hover:shadow-lg hover:border-sky-300 hover:-translate-y-1 group">
      
      {/* Dynamic Top Accent Line - Lights up on hover */}
      <div className="absolute top-0 left-0 w-full h-1 transition-colors duration-300 bg-slate-100 group-hover:bg-sky-500"></div>

      {/* Card Title */}
      <h3 className="text-xs font-bold tracking-wider uppercase text-slate-500">
        {title}
      </h3>

      {/* Card Value - Made super dark, bold, and large so it pops */}
      <div className="flex items-baseline gap-2 mt-2">
        <span className="text-5xl font-black tracking-tight text-slate-900">
          {value}
        </span>
      </div>

      {/* Trend Footer */}
      {trend && (
        <div className="flex items-center pt-3 mt-5 border-t border-slate-100">
          <span className="inline-flex items-center px-2 py-1 text-[11px] font-semibold text-slate-600 bg-slate-100 rounded-md">
            {trend}
          </span>
        </div>
      )}
      
    </div>
  )
}

export default StatCard