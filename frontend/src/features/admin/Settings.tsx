import { useEffect, useState } from 'react';
import { PixelCard } from '../../components/ui/PixelCard';
import { PixelButton } from '../../components/ui/PixelButton';
import api from '../../utils/api';
import { Save, Upload } from 'lucide-react';

export function Settings() {
    const [settings, setSettings] = useState({ cv_link: '', profile_image: '' });
    const [isSaving, setIsSaving] = useState(false);
    const [isUploading, setIsUploading] = useState(false);

    useEffect(() => {
        const fetchSettings = async () => {
            try {
                const res = await api.get('/settings');
                setSettings({
                    cv_link: res.data.cv_link || '',
                    profile_image: res.data.profile_image || ''
                });
            } catch (err) {
                console.error(err);
            }
        };
        fetchSettings();
    }, []);

    const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        setIsUploading(true);
        const formData = new FormData();
        formData.append('file', file);

        try {
            const res = await api.post('/upload', formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });
            setSettings({ ...settings, profile_image: res.data.url });
            alert('Photo uploaded to local storage!');
        } catch (err) {
            console.error(err);
            alert('Failed to upload photo.');
        } finally {
            setIsUploading(false);
        }
    };

    const handleSave = async () => {
        setIsSaving(true);
        try {
            await api.post('/settings', settings);
            alert('Settings memory saved successfully!');
        } catch (err) {
            console.error(err);
            alert('Failed to save settings.');
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <div className="space-y-6 max-w-4xl mx-auto pb-20">
            <div className="flex justify-between items-center border-b-2 border-dark-emerald pb-4">
                <h2 className="font-pixel text-xl text-white uppercase">System Configuration</h2>
                <PixelButton onClick={handleSave} className="py-2 px-6" icon={<Save size={16} />}>
                    {isSaving ? 'Saving...' : 'Save Settings'}
                </PixelButton>
            </div>

            <PixelCard className="bg-black/40 border-dark-emerald space-y-6">
                <div>
                    <label className="text-xs text-neon-green font-pixel uppercase block mb-2">Profile Image</label>
                    <div className="flex flex-col md:flex-row gap-4 items-start">
                        {settings.profile_image && (
                            <div className="w-24 h-24 border-2 border-dark-emerald p-1 shrink-0">
                                <img src={settings.profile_image} alt="Preview" className="w-full h-full object-cover" />
                            </div>
                        )}
                        <div className="flex-1 space-y-3 w-full">
                            <input
                                type="text"
                                placeholder="https://..."
                                className="w-full bg-dark-bg border border-gray-700 p-3 text-white font-sans focus:outline-none focus:border-neon-green transition-colors"
                                value={settings.profile_image}
                                onChange={e => setSettings({ ...settings, profile_image: e.target.value })}
                            />
                            <div className="flex items-center gap-3">
                                <input
                                    type="file"
                                    id="avatar-upload"
                                    className="hidden"
                                    accept="image/*"
                                    onChange={handleFileUpload}
                                />
                                <label
                                    htmlFor="avatar-upload"
                                    className="cursor-pointer flex items-center gap-2 font-pixel text-[10px] bg-dark-emerald/30 hover:bg-dark-emerald/50 text-white px-4 py-2 border border-dark-emerald transition-colors"
                                >
                                    <Upload size={14} /> {isUploading ? 'Uploading...' : 'Upload from Local'}
                                </label>
                                <span className="text-gray-500 font-sans text-[10px]">Max 5MB (JPG/PNG)</span>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="pt-4 border-t border-gray-800">
                    <label className="text-xs text-neon-green font-pixel uppercase block mb-2">Download CV Link</label>
                    <input
                        type="text"
                        placeholder="https://drive.google.com/..."
                        className="w-full bg-dark-bg border border-gray-700 p-3 text-white font-sans focus:outline-none focus:border-neon-green transition-colors"
                        value={settings.cv_link}
                        onChange={e => setSettings({ ...settings, cv_link: e.target.value })}
                    />
                    <p className="text-gray-500 font-sans text-xs mt-2">Link for the "Download CV" button. e.g., Google Drive PDF link.</p>
                </div>
            </PixelCard>
        </div>
    );
}
