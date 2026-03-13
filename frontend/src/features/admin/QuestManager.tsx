import { useEffect, useState } from 'react';
import { PixelCard } from '../../components/ui/PixelCard';
import { PixelButton } from '../../components/ui/PixelButton';
import api from '../../utils/api';
import { Plus, Edit2, Trash2, Save, X } from 'lucide-react';

export function QuestManager() {
    const [quests, setQuests] = useState<any[]>([]);
    const [isEditing, setIsEditing] = useState<number | null>(null);
    const [formData, setFormData] = useState<any>({});

    const fetchQuests = async () => {
        try {
            const res = await api.get('/quests');
            setQuests(res.data);
        } catch (err) {
            console.error(err);
        }
    };

    useEffect(() => {
        fetchQuests();
    }, []);

    const handleEdit = (quest: any) => {
        setIsEditing(quest.id);
        setFormData({ ...quest, tags: quest.tags?.join(', ') || '' });
    };

    const handleSave = async (id: number) => {
        try {
            const dataToSave = {
                ...formData,
                tags: formData.tags.split(',').map((t: string) => t.trim()).filter(Boolean),
            };

            if (id === 0) {
                await api.post('/quests', dataToSave);
            } else {
                await api.put(`/quests/${id}`, dataToSave);
            }

            setIsEditing(null);
            fetchQuests();
        } catch (err) {
            console.error(err);
            alert('Failed to save quest.');
        }
    };

    const handleDelete = async (id: number) => {
        if (!window.confirm('Erase this quest from memory?')) return;
        try {
            await api.delete(`/quests/${id}`);
            fetchQuests();
        } catch (err) {
            console.error(err);
        }
    };

    const handleAddNew = () => {
        const newQuest = {
            id: 0,
            title: 'New Quest',
            status: 'IN PROGRESS',
            year: '2024',
            xp: '1000',
            description: '',
            tags: [],
            image: '',
            inspect_link: '',
            repo_link: '',
            icon: 'Star',
            locked: false
        };
        setQuests([newQuest, ...quests]);
        handleEdit(newQuest);
    };

    return (
        <div className="space-y-6 max-w-6xl mx-auto pb-20">
            <div className="flex justify-between items-center border-b-2 border-dark-emerald pb-4">
                <h2 className="font-pixel text-xl text-white uppercase">Quest Database</h2>
                <PixelButton onClick={handleAddNew} className="py-2 px-4" icon={<Plus size={16} />}>
                    New Quest
                </PixelButton>
            </div>

            <div className="grid gap-6">
                {quests.map((quest) => (
                    <PixelCard key={quest.id} className="p-6 bg-black/60 border-dark-emerald">
                        {isEditing === quest.id ? (
                            <div className="space-y-4">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div>
                                        <label className="text-[10px] text-neon-green font-pixel uppercase">Title</label>
                                        <input className="w-full bg-dark-bg border border-gray-700 p-2 text-white font-sans mt-1" value={formData.title} onChange={e => setFormData({ ...formData, title: e.target.value })} />
                                    </div>
                                    <div>
                                        <label className="text-[10px] text-neon-green font-pixel uppercase">Status</label>
                                        <select className="w-full bg-dark-bg border border-gray-700 p-2 text-white font-sans mt-1 appearance-none focus:outline-none focus:border-neon-green" value={formData.status} onChange={e => setFormData({ ...formData, status: e.target.value })}>
                                            <option value="IN PROGRESS">IN PROGRESS</option>
                                            <option value="MISSION COMPLETE">MISSION COMPLETE</option>
                                            <option value="ABANDONED">ABANDONED</option>
                                        </select>
                                    </div>
                                    <div>
                                        <label className="text-[10px] text-neon-green font-pixel uppercase">Year</label>
                                        <input className="w-full bg-dark-bg border border-gray-700 p-2 text-white font-sans mt-1" value={formData.year} onChange={e => setFormData({ ...formData, year: e.target.value })} />
                                    </div>
                                    <div>
                                        <label className="text-[10px] text-neon-green font-pixel uppercase">XP / Reward</label>
                                        <input className="w-full bg-dark-bg border border-gray-700 p-2 text-white font-sans mt-1" value={formData.xp} onChange={e => setFormData({ ...formData, xp: e.target.value })} />
                                    </div>
                                    <div className="md:col-span-2">
                                        <label className="text-[10px] text-neon-green font-pixel uppercase">Image URL</label>
                                        <input className="w-full bg-dark-bg border border-gray-700 p-2 text-white font-sans mt-1" value={formData.image} onChange={e => setFormData({ ...formData, image: e.target.value })} />
                                    </div>
                                    <div className="md:col-span-2">
                                        <label className="text-[10px] text-neon-green font-pixel uppercase">Tags (comma separated)</label>
                                        <input className="w-full bg-dark-bg border border-gray-700 p-2 text-white font-sans mt-1" value={formData.tags} onChange={e => setFormData({ ...formData, tags: e.target.value })} />
                                    </div>
                                    <div>
                                        <label className="text-[10px] text-neon-green font-pixel uppercase">Inspect Link (URL)</label>
                                        <input className="w-full bg-dark-bg border border-gray-700 p-2 text-white font-sans mt-1" value={formData.inspect_link} onChange={e => setFormData({ ...formData, inspect_link: e.target.value })} placeholder="https://..." />
                                    </div>
                                    <div>
                                        <label className="text-[10px] text-neon-green font-pixel uppercase">Repo Link (URL)</label>
                                        <input className="w-full bg-dark-bg border border-gray-700 p-2 text-white font-sans mt-1" value={formData.repo_link} onChange={e => setFormData({ ...formData, repo_link: e.target.value })} placeholder="https://github.com/..." />
                                    </div>
                                    <div className="md:col-span-2">
                                        <label className="text-[10px] text-neon-green font-pixel uppercase">Description</label>
                                        <textarea className="w-full bg-dark-bg border border-gray-700 p-2 text-white font-sans mt-1 h-32" value={formData.description} onChange={e => setFormData({ ...formData, description: e.target.value })} />
                                    </div>
                                </div>

                                <div className="flex justify-end gap-4 pt-4 border-t border-gray-800">
                                    <button onClick={() => { setIsEditing(null); fetchQuests(); }} className="flex items-center gap-2 text-gray-400 hover:text-white font-pixel text-[10px] uppercase">
                                        <X size={14} /> Cancel
                                    </button>
                                    <PixelButton onClick={() => handleSave(quest.id)} variant="primary" className="py-2 px-4" icon={<Save size={14} />}>
                                        Save Data
                                    </PixelButton>
                                </div>
                            </div>
                        ) : (
                            <div className="flex flex-col md:flex-row justify-between gap-6">
                                <div>
                                    <h3 className="font-pixel text-xl text-white mb-2">{quest.title}</h3>
                                    <div className="font-vt323 text-neon-green text-lg mb-4">[{quest.status}] | {quest.year} | {quest.xp}</div>
                                    <p className="font-sans text-gray-400 text-sm max-w-3xl">{quest.description}</p>
                                    <div className="mt-4 flex gap-2 flex-wrap">
                                        {quest.tags?.map((tag: string) => (
                                            <span key={tag} className="text-[10px] font-pixel text-gray-500 bg-gray-900 border border-gray-800 px-2 py-1">{tag}</span>
                                        ))}
                                    </div>
                                </div>
                                <div className="flex flex-row md:flex-col gap-3 shrink-0">
                                    <button onClick={() => handleEdit(quest)} className="flex items-center gap-2 text-blue-400 hover:text-blue-300 font-pixel text-[10px] uppercase bg-blue-900/20 p-2 border border-blue-900/50 pixel-corners">
                                        <Edit2 size={14} /> Edit
                                    </button>
                                    <button onClick={() => handleDelete(quest.id)} className="flex items-center gap-2 text-red-500 hover:text-red-400 font-pixel text-[10px] uppercase bg-red-900/20 p-2 border border-red-900/50 pixel-corners">
                                        <Trash2 size={14} /> Delete
                                    </button>
                                </div>
                            </div>
                        )}
                    </PixelCard>
                ))}
                {quests.length === 0 && (
                    <div className="text-center py-12 text-gray-500 font-pixel text-sm uppercase">DATABASE EMPTY</div>
                )}
            </div>
        </div>
    );
}
