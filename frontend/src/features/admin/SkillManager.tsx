import { useEffect, useState } from 'react';
import { PixelCard } from '../../components/ui/PixelCard';
import { PixelButton } from '../../components/ui/PixelButton';
import { ProgressBar } from '../../components/ui/ProgressBar';
import api from '../../utils/api';
import { Plus, Edit2, Trash2 } from 'lucide-react';

export function SkillManager() {
    const [skills, setSkills] = useState<any[]>([]);
    const [isEditing, setIsEditing] = useState<number | null>(null);
    const [formData, setFormData] = useState<any>({});

    const fetchSkills = async () => {
        try {
            const res = await api.get('/skills');
            setSkills(res.data);
        } catch (err) {
            console.error(err);
        }
    };

    useEffect(() => {
        fetchSkills();
    }, []);

    const handleEdit = (skill: any) => {
        setIsEditing(skill.id);
        setFormData({ ...skill });
    };

    const handleSave = async (id: number) => {
        try {
            if (id === 0) {
                await api.post('/skills', formData);
            } else {
                await api.put(`/skills/${id}`, formData);
            }
            setIsEditing(null);
            fetchSkills();
        } catch (err) {
            console.error(err);
            alert('Failed to save skill.');
        }
    };

    const handleDelete = async (id: number) => {
        if (!window.confirm('Delete this skill?')) return;
        try {
            await api.delete(`/skills/${id}`);
            fetchSkills();
        } catch (err) {
            console.error(err);
        }
    };

    const handeAddNew = () => {
        const newSkill = { id: 0, category: 'Frontend', label: 'New Skill', value: 50, order_idx: 0 };
        setSkills([newSkill, ...skills]);
        handleEdit(newSkill);
    };

    const groupedSkills = skills.reduce((acc, skill) => {
        if (!acc[skill.category]) acc[skill.category] = [];
        acc[skill.category].push(skill);
        return acc;
    }, {} as Record<string, any[]>);

    return (
        <div className="space-y-6 max-w-5xl mx-auto pb-20">
            <div className="flex justify-between items-center border-b-2 border-dark-emerald pb-4">
                <h2 className="font-pixel text-xl text-white uppercase">Skill Progression</h2>
                <PixelButton onClick={handeAddNew} className="py-2 px-4" icon={<Plus size={16} />}>
                    Add Skill
                </PixelButton>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {(Object.entries(groupedSkills) as [string, any[]][]).map(([category, catSkills]) => (
                    <PixelCard key={category} className="bg-black/40">
                        <h3 className="font-pixel text-lg text-neon-green mb-6 border-b border-dark-emerald pb-2 uppercase">{category}</h3>

                        <div className="space-y-6">
                            {catSkills.map((skill: any) => (
                                <div key={skill.id} className="relative group p-2 hover:bg-dark-emerald/20 transition-colors">
                                    {isEditing === skill.id ? (
                                        <div className="space-y-3 p-3 bg-dark-bg border border-gray-700 pixel-corners z-10 relative">
                                            <select className="w-full bg-black border border-gray-700 p-1 text-white font-sans text-sm appearance-none focus:outline-none focus:border-neon-green" value={formData.category} onChange={e => setFormData({ ...formData, category: e.target.value })}>
                                                <option value="Frontend">Frontend</option>
                                                <option value="Backend">Backend</option>
                                                <option value="Tools">Tools</option>
                                            </select>
                                            <input className="w-full bg-black border border-gray-700 p-1 text-white font-sans text-sm" value={formData.label} onChange={e => setFormData({ ...formData, label: e.target.value })} placeholder="Skill Label" />
                                            <div className="flex items-center gap-2">
                                                <input type="range" min="0" max="100" className="flex-1" value={formData.value} onChange={e => setFormData({ ...formData, value: parseInt(e.target.value) })} />
                                                <span className="font-pixel text-[10px] text-neon-green w-8">{formData.value}</span>
                                            </div>
                                            <div className="flex gap-2 justify-end pt-2 border-t border-gray-800">
                                                <button onClick={() => { setIsEditing(null); fetchSkills(); }} className="text-gray-400 font-pixel text-[8px] uppercase px-2">Cancel</button>
                                                <button onClick={() => handleSave(skill.id)} className="text-neon-green font-pixel text-[8px] uppercase bg-green-900/30 px-3 py-1 pixel-corners">Save</button>
                                            </div>
                                        </div>
                                    ) : (
                                        <div className="flex items-center gap-4">
                                            <div className="flex-1">
                                                <ProgressBar label={skill.label} value={skill.value} color="green" />
                                            </div>
                                            <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                                <button onClick={() => handleEdit(skill)} className="text-blue-400 hover:text-blue-300 p-1 bg-blue-900/20 pixel-corners"><Edit2 size={12} /></button>
                                                <button onClick={() => handleDelete(skill.id)} className="text-red-500 hover:text-red-400 p-1 bg-red-900/20 pixel-corners"><Trash2 size={12} /></button>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                    </PixelCard>
                ))}
            </div>
        </div>
    );
}
