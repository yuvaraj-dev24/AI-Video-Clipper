import React, { useState } from 'react';
import { 
  Video, 
  Search, 
  Download, 
  Play, 
  Share2, 
  Filter, 
  Plus, 
  Check, 
  Sparkles,
  Calendar,
  X,
  Trash2
} from 'lucide-react';

interface ProjectsPageProps {
  setActiveTab: (tab: string) => void;
}

export const ProjectsPage: React.FC<ProjectsPageProps> = ({ setActiveTab }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedPlatform, setSelectedPlatform] = useState<string>('all');
  const [activePreviewClip, setActivePreviewClip] = useState<any | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const [projectsList, setProjectsList] = useState<any[]>([]);

  const filteredProjects = projectsList.filter(item => {
    const matchesSearch = item.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          item.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesPlatform = selectedPlatform === 'all' || item.platform.toLowerCase() === selectedPlatform.toLowerCase();
    return matchesSearch && matchesPlatform;
  });

  const handleDelete = (id: string) => {
    if (confirm('Are you sure you want to remove this saved clip project?')) {
      setProjectsList(prev => prev.filter(p => p.id !== id));
      if (activePreviewClip?.id === id) setActivePreviewClip(null);
    }
  };

  const handleCopyShare = (id: string) => {
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-xl">
        <div>
          <span className="text-[11px] font-bold text-indigo-400 bg-indigo-950 border border-indigo-800 px-3 py-1 rounded-full uppercase tracking-wider inline-block mb-2">
            My Clip Library
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">Your Saved Projects</h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">Manage, preview, and export all your generated short video clips.</p>
        </div>

        <button
          onClick={() => setActiveTab('generate')}
          className="px-6 py-3.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-2xl text-xs flex items-center gap-2 shadow-lg shadow-indigo-600/30 transition-all shrink-0"
        >
          <Plus className="w-4 h-4" /> Generate New Clips
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 bg-slate-900 border border-slate-800 p-4 rounded-2xl">
        {/* Search Input */}
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-3.5" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search projects by title or description..."
            className="w-full pl-10 pr-4 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white placeholder-slate-600 focus:outline-none focus:border-indigo-500 font-medium"
          />
        </div>

        {/* Platform Filter Buttons */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
          {['all', 'TikTok', 'Reels', 'YouTube Shorts'].map((platform) => (
            <button
              key={platform}
              onClick={() => setSelectedPlatform(platform)}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all shrink-0 ${
                selectedPlatform === platform
                  ? 'bg-indigo-600 text-white shadow-md'
                  : 'bg-slate-950 border border-slate-800 text-slate-400 hover:text-white'
              }`}
            >
              {platform === 'all' ? 'All Platforms' : platform}
            </button>
          ))}
        </div>
      </div>

      {/* Projects Grid */}
      {filteredProjects.length === 0 ? (
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-12 text-center space-y-4">
          <div className="w-12 h-12 rounded-2xl bg-slate-950 border border-slate-800 flex items-center justify-center text-slate-500 mx-auto">
            <Video className="w-6 h-6" />
          </div>
          <h3 className="text-base font-bold text-white">No projects found</h3>
          <p className="text-xs text-slate-400 max-w-sm mx-auto">
            No clips match your search filters. Try clearing your search query or start a new project.
          </p>
          <button
            onClick={() => setActiveTab('generate')}
            className="px-5 py-2.5 bg-indigo-600 text-white font-bold text-xs rounded-xl shadow-md inline-flex items-center gap-2"
          >
            <Plus className="w-4 h-4" /> Create First Clip
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {filteredProjects.map((project) => (
            <div
              key={project.id}
              className="bg-slate-900 border border-slate-800 hover:border-indigo-500/50 rounded-2xl overflow-hidden shadow-xl transition-all group flex flex-col justify-between"
            >
              <div>
                <div 
                  onClick={() => setActivePreviewClip(project)}
                  className="relative aspect-video bg-slate-950 cursor-pointer overflow-hidden"
                >
                  <img src={project.thumbnail} alt={project.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                  <div className="absolute inset-0 bg-slate-950/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                    <button className="w-10 h-10 rounded-full bg-indigo-600 text-white flex items-center justify-center shadow-lg">
                      <Play className="w-5 h-5 fill-current ml-0.5" />
                    </button>
                  </div>
                  <span className="absolute bottom-2 right-2 bg-slate-950/90 text-white text-[10px] font-bold px-2 py-0.5 rounded-md">
                    {project.duration}
                  </span>
                  <span className="absolute top-2 left-2 bg-indigo-600 text-white text-[10px] font-bold px-2 py-0.5 rounded-md">
                    {project.platform}
                  </span>
                </div>

                <div className="p-4 space-y-2">
                  <h3 className="text-xs font-bold text-white line-clamp-1">{project.title}</h3>
                  <p className="text-[11px] text-slate-400 line-clamp-2 leading-relaxed">{project.description}</p>
                </div>
              </div>

              <div className="p-4 pt-2 border-t border-slate-800/80 flex items-center justify-between">
                <span className="text-[10px] text-slate-500 font-mono flex items-center gap-1">
                  <Calendar className="w-3 h-3" /> {project.createdAt}
                </span>

                <div className="flex items-center gap-1">
                  <button
                    onClick={() => handleCopyShare(project.id)}
                    className="p-1.5 text-slate-400 hover:text-indigo-400 transition-colors"
                    title="Share Link"
                  >
                    <Share2 className="w-3.5 h-3.5" />
                  </button>

                  <button
                    onClick={() => alert(`Downloading "${project.title}" (MP4)...`)}
                    className="p-1.5 text-slate-400 hover:text-emerald-400 transition-colors"
                    title="Download MP4"
                  >
                    <Download className="w-3.5 h-3.5" />
                  </button>

                  <button
                    onClick={() => handleDelete(project.id)}
                    className="p-1.5 text-slate-400 hover:text-red-400 transition-colors"
                    title="Delete Project"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Preview Clip Modal */}
      {activePreviewClip && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-2xl w-full p-6 space-y-6 shadow-2xl relative animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between border-b border-slate-800 pb-4">
              <h3 className="text-base font-bold text-white truncate max-w-md">{activePreviewClip.title}</h3>
              <button onClick={() => setActivePreviewClip(null)} className="p-1 text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="aspect-[9/16] bg-slate-950 rounded-2xl overflow-hidden relative border border-slate-800 shadow-2xl max-h-[380px] mx-auto">
              <img src={activePreviewClip.thumbnail} alt={activePreviewClip.title} className="w-full h-full object-cover" />
              <div className="absolute inset-0 bg-slate-950/30 flex items-center justify-center">
                <button className="w-14 h-14 rounded-full bg-indigo-600 text-white flex items-center justify-center shadow-2xl hover:scale-105 transition-transform">
                  <Play className="w-7 h-7 fill-current ml-1" />
                </button>
              </div>
              <span className="absolute bottom-3 right-3 bg-slate-950/90 text-white text-xs font-bold px-2.5 py-1 rounded-lg">
                {activePreviewClip.duration}
              </span>
            </div>

            <div className="flex justify-end gap-3 pt-2 border-t border-slate-800">
              <button
                onClick={() => alert(`Downloading "${activePreviewClip.title}"...`)}
                className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl text-xs flex items-center gap-2 shadow-md"
              >
                <Download className="w-4 h-4" /> Download MP4
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
