import React, { useState } from 'react';
import {
  X,
  Layers,
  FileText,
  Download,
  ShoppingBag,
  MessageSquare,
  CheckCircle2,
  Cpu,
  Clock,
  ShieldAlert,
  Boxes,
  Code,
  Box,
  Check,
} from 'lucide-react';
import { Project, ProjectStage, CartItem } from '../types';

interface ProjectDetailModalProps {
  project: Project | null;
  onClose: () => void;
  onAddToCart: (item: CartItem) => void;
}

export const ProjectDetailModal: React.FC<ProjectDetailModalProps> = ({
  project,
  onClose,
  onAddToCart,
}) => {
  if (!project) return null;

  const [activeStageIndex, setActiveStageIndex] = useState(0);
  const [added, setAdded] = useState(false);

  const currentStage: ProjectStage = project.stages[activeStageIndex] || project.stages[0];

  const handleAddStageToCart = () => {
    const item: CartItem = {
      id: `${project.id}-${currentStage.id}`,
      type: 'project_stage',
      title: `${project.title} - ${currentStage.title}`,
      price: currentStage.price,
      gstPercent: 18,
      quantity: 1,
      image: project.demoImages[0],
      metadata: {
        projectId: project.id,
        stageNumber: currentStage.stageNumber,
      },
    };
    onAddToCart(item);
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  };

  const handleWhatsAppStageBuy = () => {
    const text = encodeURIComponent(
      `Hello KMC Commerce Team,\n\nI want to order Project Stage:\n*Project:* ${project.title}\n*Stage:* ${currentStage.title} (Stage ${currentStage.stageNumber})\n*Stage Price:* ₹${currentStage.price}\n\nPlease confirm downloads and hardware dispatch timelines.`
    );
    window.open(`https://wa.me/919876543210?text=${text}`, '_blank');
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl shadow-2xl max-w-5xl w-full border border-slate-200 overflow-hidden my-8">
        {/* Modal Top Header */}
        <div className="px-6 py-4 bg-slate-900 text-white flex items-center justify-between border-b border-slate-800">
          <div className="flex items-center space-x-3">
            <span className="bg-amber-500 text-slate-950 font-mono text-xs px-2.5 py-1 rounded font-bold uppercase tracking-wide">
              {project.category}
            </span>
            <span className="text-xs text-slate-400 font-mono">
              Difficulty: <strong className="text-white">{project.difficulty}</strong> | Est. {project.durationHours} hrs
            </span>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="p-6 max-h-[82vh] overflow-y-auto">
          {/* Main Title & Hero Banner */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
            <div className="md:col-span-2">
              <h1 className="text-2xl font-bold text-slate-900 mb-2 leading-snug">
                {project.title}
              </h1>
              <p className="text-sm text-slate-600 leading-relaxed mb-4">
                {project.description}
              </p>

              {/* Technologies & Required Skills */}
              <div className="flex flex-wrap items-center gap-2 mb-3">
                <span className="text-xs font-mono font-bold text-slate-400">Tech Stack:</span>
                {project.technology.map((t) => (
                  <span
                    key={t}
                    className="text-xs font-mono bg-blue-50 text-blue-700 px-2.5 py-0.5 rounded border border-blue-200 font-semibold"
                  >
                    {t}
                  </span>
                ))}
              </div>
            </div>

            <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 flex flex-col justify-between">
              <div>
                <div className="text-xs font-mono font-bold uppercase text-slate-400 mb-2">
                  Project Hardware Specs
                </div>
                <div className="space-y-2 text-xs font-mono">
                  <div className="flex justify-between">
                    <span className="text-slate-500">Est. Hardware Budget:</span>
                    <span className="font-bold text-slate-900">₹{project.estimatedBudget}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Required Skills:</span>
                    <span className="font-bold text-slate-900 truncate max-w-[120px]">
                      {project.requiredSkills.join(', ')}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Total Stages:</span>
                    <span className="font-bold text-amber-600">{project.stages.length} Stages</span>
                  </div>
                </div>
              </div>

              <div className="mt-4 pt-3 border-t border-slate-200">
                <div className="text-[11px] text-slate-500 font-mono">
                  Target Applications:
                </div>
                <ul className="list-disc list-inside text-xs text-slate-700 space-y-1 mt-1 font-mono">
                  {project.applications.slice(0, 2).map((app, i) => (
                    <li key={i} className="truncate">{app}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          {/* PROJECT STAGES NAVIGATION TABS */}
          <div className="mb-6">
            <div className="text-xs font-mono font-bold uppercase text-slate-400 mb-3 flex items-center justify-between">
              <span>Dynamic Engineering Project Stages</span>
              <span className="text-blue-600">Select Stage to View Assets & Pricing</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {project.stages.map((stage, idx) => (
                <button
                  key={stage.id}
                  onClick={() => setActiveStageIndex(idx)}
                  className={`p-3.5 rounded-xl border text-left transition-all relative ${
                    activeStageIndex === idx
                      ? 'bg-blue-600 text-white border-blue-600 shadow-md ring-2 ring-blue-200'
                      : 'bg-white text-slate-900 border-slate-200 hover:border-blue-300 hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span
                      className={`text-[10px] font-mono px-2 py-0.5 rounded font-bold uppercase ${
                        activeStageIndex === idx
                          ? 'bg-blue-800 text-white'
                          : 'bg-slate-100 text-slate-700'
                      }`}
                    >
                      Stage {stage.stageNumber}
                    </span>
                    <span
                      className={`text-xs font-mono font-bold ${
                        activeStageIndex === idx ? 'text-amber-300' : 'text-slate-900'
                      }`}
                    >
                      {stage.isFree ? 'FREE' : `₹${stage.price}`}
                    </span>
                  </div>
                  <div className="text-xs font-bold truncate mb-1">{stage.title}</div>
                  <div
                    className={`text-[11px] truncate ${
                      activeStageIndex === idx ? 'text-blue-100' : 'text-slate-500'
                    }`}
                  >
                    {stage.features.slice(0, 2).join(' • ')}
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* SELECTED STAGE DETAILS & DOWNLOADS */}
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-6 mb-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between border-b border-slate-200 pb-4 mb-4 gap-4">
              <div>
                <div className="flex items-center space-x-2">
                  <span className="bg-blue-600 text-white text-xs font-mono px-2.5 py-0.5 rounded font-bold">
                    Stage {currentStage.stageNumber}
                  </span>
                  <h3 className="text-lg font-bold text-slate-900">{currentStage.title}</h3>
                </div>
                <p className="text-xs text-slate-600 mt-1">{currentStage.description}</p>
              </div>

              <div className="flex items-center space-x-3">
                <div className="text-right">
                  <div className="text-xl font-bold font-mono text-slate-900">
                    {currentStage.isFree ? 'FREE ACCESS' : `₹${currentStage.price}`}
                  </div>
                  {!currentStage.isFree && (
                    <div className="text-[10px] text-slate-500 font-mono">+18% GST Applicable</div>
                  )}
                </div>

                {!currentStage.isFree && (
                  <button
                    onClick={handleAddStageToCart}
                    className="bg-slate-900 hover:bg-blue-600 text-white text-xs font-semibold px-4 py-2.5 rounded-lg transition-colors flex items-center space-x-1.5"
                  >
                    {added ? (
                      <>
                        <Check className="w-4 h-4 text-emerald-400" />
                        <span>Added</span>
                      </>
                    ) : (
                      <>
                        <ShoppingBag className="w-4 h-4" />
                        <span>Purchase Stage</span>
                      </>
                    )}
                  </button>
                )}
                {!currentStage.isFree && (
                  <button
                    onClick={handleWhatsAppStageBuy}
                    className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold px-4 py-2.5 rounded-lg transition-colors flex items-center space-x-1.5"
                  >
                    <MessageSquare className="w-4 h-4" />
                    <span>WhatsApp</span>
                  </button>
                )}
              </div>
            </div>

            {/* Stage Features Checklist */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-4">
              <div>
                <div className="text-xs font-mono font-bold uppercase text-slate-400 mb-2">
                  Included Deliverables & Deliveries
                </div>
                <div className="space-y-1.5">
                  {currentStage.features.map((feat, i) => (
                    <div key={i} className="flex items-center space-x-2 text-xs text-slate-800">
                      <CheckCircle2 className="w-4 h-4 text-emerald-500 flex-shrink-0" />
                      <span>{feat}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Downloadable Assets */}
              <div>
                <div className="text-xs font-mono font-bold uppercase text-slate-400 mb-2">
                  Downloadable Files & Assets
                </div>
                {currentStage.downloadableFiles && currentStage.downloadableFiles.length > 0 ? (
                  <div className="space-y-2">
                    {currentStage.downloadableFiles.map((file, i) => (
                      <a
                        key={i}
                        href={file.url}
                        target="_blank"
                        rel="noreferrer"
                        className="flex items-center justify-between p-2.5 bg-white border border-slate-200 rounded-lg hover:border-blue-400 text-xs font-medium text-slate-800 transition-colors"
                      >
                        <div className="flex items-center space-x-2">
                          <FileText className="w-4 h-4 text-blue-600" />
                          <span>{file.name}</span>
                          {file.size && (
                            <span className="text-[10px] font-mono text-slate-400">({file.size})</span>
                          )}
                        </div>
                        <span className="flex items-center space-x-1 text-[11px] font-mono bg-blue-50 text-blue-700 px-2 py-0.5 rounded font-bold">
                          <Download className="w-3 h-3" />
                          <span>Download</span>
                        </span>
                      </a>
                    ))}
                  </div>
                ) : (
                  <div className="text-xs text-slate-500 italic p-3 bg-white border border-slate-200 rounded-lg">
                    Downloads unlocked upon Stage Purchase or Hardware Dispatch.
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* BILL OF MATERIALS (BOM) HARDWARE BREAKDOWN */}
          <div>
            <div className="text-xs font-mono font-bold uppercase text-slate-400 mb-3 flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Boxes className="w-4 h-4 text-blue-600" />
                <span>Bill of Materials (BOM) Hardware Requirements</span>
              </div>
              <span className="text-slate-500">
                Total Est. Hardware Cost: <strong>₹{project.estimatedBudget}</strong>
              </span>
            </div>

            <div className="bg-white border border-slate-200 rounded-xl overflow-hidden divide-y divide-slate-100 text-xs font-mono">
              <div className="grid grid-cols-4 p-3 bg-slate-100 font-bold text-slate-600">
                <span>Component Name</span>
                <span className="text-center">Quantity</span>
                <span className="text-right">Est. Unit Price</span>
                <span className="text-right">Est. Subtotal</span>
              </div>
              {project.componentsRequired.map((comp, i) => (
                <div key={i} className="grid grid-cols-4 p-3 items-center">
                  <span className="font-semibold text-slate-900">{comp.name}</span>
                  <span className="text-center text-slate-600">x{comp.quantity}</span>
                  <span className="text-right text-slate-600">₹{comp.estimatedCost}</span>
                  <span className="text-right font-bold text-blue-600">
                    ₹{comp.estimatedCost * comp.quantity}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
