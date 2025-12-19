
import React, { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { X, FolderOpen, Trash2, Calendar, FileText, Loader } from 'lucide-react';

interface ProjectListModalProps {
    isOpen: boolean;
    onClose: () => void;
    onLoadProject: (project: any) => void;
    session: any;
}

export const ProjectListModal: React.FC<ProjectListModalProps> = ({ isOpen, onClose, onLoadProject, session }) => {
    const [projects, setProjects] = useState<any[]>([]);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (isOpen && session) {
            fetchProjects();
        }
    }, [isOpen, session]);

    const fetchProjects = async () => {
        setLoading(true);
        const { data, error } = await supabase
            .from('projects')
            .select('*')
            .order('updated_at', { ascending: false });

        if (error) {
            console.error("Error fetching projects:", error);
        } else {
            setProjects(data || []);
        }
        setLoading(false);
    };

    const handleDelete = async (id: string, e: React.MouseEvent) => {
        e.stopPropagation();
        if (!confirm("Tem certeza que deseja excluir este projeto?")) return;

        const { error } = await supabase
            .from('projects')
            .delete()
            .eq('id', id);

        if (!error) {
            setProjects(prev => prev.filter(p => p.id !== id));
        }
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
            <div className="bg-zinc-900 border border-zinc-700 w-full max-w-2xl h-[80vh] rounded-2xl shadow-2xl overflow-hidden flex flex-col animate-in zoom-in-95 duration-200">

                {/* Header */}
                <div className="flex items-center justify-between px-6 py-4 border-b border-zinc-800 bg-zinc-950/50 shrink-0">
                    <h2 className="text-lg font-bold text-white flex items-center gap-2">
                        <FolderOpen size={20} className="text-primary-500" />
                        Meus Projetos
                    </h2>
                    <button onClick={onClose} className="text-zinc-500 hover:text-white transition-colors">
                        <X size={20} />
                    </button>
                </div>

                {/* List */}
                <div className="flex-1 overflow-y-auto p-6">
                    {loading ? (
                        <div className="flex flex-col items-center justify-center h-full text-zinc-500 gap-2">
                            <Loader size={24} className="animate-spin" />
                            <span className="text-xs">Carregando projetos...</span>
                        </div>
                    ) : projects.length === 0 ? (
                        <div className="flex flex-col items-center justify-center h-full text-zinc-500 gap-4">
                            <FolderOpen size={48} className="opacity-20" />
                            <p className="text-sm">Nenhum projeto salvo ainda.</p>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {projects.map(project => (
                                <div
                                    key={project.id}
                                    onClick={() => onLoadProject(project)}
                                    className="group bg-zinc-950 border border-zinc-800 hover:border-primary-500/50 hover:bg-zinc-900 rounded-xl p-4 cursor-pointer transition-all relative"
                                >
                                    <div className="flex justify-between items-start mb-2">
                                        <div className="flex items-center gap-2 text-white font-medium">
                                            <FileText size={16} className="text-primary-500" />
                                            {project.name}
                                        </div>
                                        <button
                                            onClick={(e) => handleDelete(project.id, e)}
                                            className="p-1.5 rounded-lg text-zinc-600 hover:text-red-400 hover:bg-red-500/10 transition-colors opacity-0 group-hover:opacity-100"
                                            title="Excluir"
                                        >
                                            <Trash2 size={14} />
                                        </button>
                                    </div>

                                    <div className="text-xs text-zinc-500 flex items-center gap-4">
                                        <span className="flex items-center gap-1">
                                            <Calendar size={12} />
                                            {new Date(project.updated_at).toLocaleDateString()}
                                        </span>
                                        {/* Future: Size/Cost Badge */}
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

            </div>
        </div>
    );
};
