import React from 'react';
import { Clock, DollarSign, Cpu, ArrowRight, Layers, CheckCircle2 } from 'lucide-react';
import { Project } from '../types';

interface ProjectCardProps {
  project: Project;
  onSelect: (project: Project) => void;
}

export const ProjectCard: React.FC<ProjectCardProps> = ({ project, onSelect }) => {
  const difficultyColors = {
    Beginner: 'bg-emerald-100 text-emerald-800 border-emerald-200',
    Intermediate: 'bg-blue-100 text-blue-800 border-blue-200',
    Advanced: 'bg-amber-100 text-amber-800 border-amber-200',
    Expert: 'bg-rose-100 text-rose-800 border-rose-200',
  };

  return (
    <div
      onClick={() => onSelect(project)}
      className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-xs hover:shadow-md transition-all duration-200 cursor-pointer group flex flex-col justify-between"
    >
      <div>
        {/* Project Image Banner */}
        <div className="relative aspect-16/9 bg-slate-100 overflow-hidden border-b border-slate-100">
          <img
            src={project.demoImages[0]}
            alt={project.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            loading="lazy"
          />
          <div className="absolute top-2 left-2 flex items-center space-x-1.5">
            <span
              className={`text-[10px] font-mono px-2 py-0.5 rounded border font-semibold ${
                difficultyColors[project.difficulty] || 'bg-slate-100 text-slate-800'
              }`}
            >
              {project.difficulty}
            </span>
          </div>
          <div className="absolute top-2 right-2">
            <span className="bg-slate-900/90 text-amber-400 text-[10px] font-mono px-2 py-0.5 rounded font-bold border border-slate-800">
              {project.stages.length} Stages Available
            </span>
          </div>
        </div>

        {/* Info Content */}
        <div className="p-5">
          <div className="text-[11px] font-mono font-semibold text-blue-600 tracking-wider uppercase mb-1">
            {project.category}
          </div>
          <h3 className="text-base font-bold text-slate-900 group-hover:text-blue-600 transition-colors line-clamp-2 mb-2 leading-snug">
            {project.title}
          </h3>

          <p className="text-xs text-slate-600 line-clamp-2 mb-4 leading-relaxed">
            {project.abstract}
          </p>

          {/* Technology Chips */}
          <div className="flex flex-wrap gap-1 mb-4">
            {project.technology.slice(0, 4).map((tech) => (
              <span
                key={tech}
                className="text-[10px] font-mono bg-slate-100 text-slate-700 px-2 py-0.5 rounded border border-slate-200"
              >
                {tech}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Project Footer Metrics */}
      <div className="p-5 pt-0 border-t border-slate-100 mt-2">
        <div className="flex items-center justify-between text-xs font-mono text-slate-500 py-3">
          <div className="flex items-center space-x-1">
            <Clock className="w-3.5 h-3.5 text-slate-400" />
            <span>Est. {project.durationHours} hrs</span>
          </div>
          <div className="flex items-center space-x-1 text-slate-900 font-bold">
            <span>Est. Budget: ₹{project.estimatedBudget}</span>
          </div>
        </div>

        <button className="w-full bg-slate-900 group-hover:bg-blue-600 text-white text-xs font-semibold py-2.5 px-4 rounded-lg transition-colors flex items-center justify-center space-x-2">
          <Layers className="w-4 h-4 text-amber-400" />
          <span>Explore Project Stages</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};
