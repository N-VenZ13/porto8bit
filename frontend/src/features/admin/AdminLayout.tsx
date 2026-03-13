import { Navigate, Outlet, Link, useNavigate, useLocation } from 'react-router-dom';
import { Terminal, LogOut, Database, LayoutDashboard, Send, Settings as SettingsIcon } from 'lucide-react';
import { CRTWrapper } from '../../components/layout/CRTWrapper';

export function AdminLayout() {
    const navigate = useNavigate();
    const location = useLocation();
    const isAuthenticated = !!localStorage.getItem('admin_token');

    const handleLogout = () => {
        localStorage.removeItem('admin_token');
        navigate('/admin/login');
    };

    if (!isAuthenticated) {
        return <Navigate to="/admin/login" replace />;
    }

    const navLinks = [
        { name: 'Dashboard', path: '/admin', icon: <LayoutDashboard size={18} /> },
        { name: 'Quests', path: '/admin/quests', icon: <Database size={18} /> },
        { name: 'Skills', path: '/admin/skills', icon: <Database size={18} /> },
        { name: 'Messages', path: '/admin/messages', icon: <Send size={18} /> },
        { name: 'Settings', path: '/admin/settings', icon: <SettingsIcon size={18} /> },
    ];

    return (
        <CRTWrapper>
            <div className="flex h-screen overflow-hidden bg-dark-bg text-white font-sans">

                {/* Sidebar */}
                <aside className="w-64 border-r-2 border-dark-emerald bg-black/80 flex flex-col z-10">
                    <div className="h-20 flex items-center gap-3 px-6 border-b-2 border-dark-emerald">
                        <Terminal className="text-neon-green" />
                        <h1 className="font-pixel text-sm text-white drop-shadow-[0_2px_0_rgba(0,0,0,1)] uppercase">
                            Admin_Sys
                        </h1>
                    </div>

                    <nav className="flex-1 overflow-y-auto py-6 flex flex-col gap-2 px-4">
                        {navLinks.map((link) => {
                            const isActive = location.pathname === link.path;
                            return (
                                <Link
                                    key={link.path}
                                    to={link.path}
                                    className={`flex items-center gap-3 px-4 py-3 font-pixel text-[10px] md:text-xs uppercase transition-colors pixel-corners
                    ${isActive
                                            ? 'bg-neon-green text-black'
                                            : 'text-gray-400 hover:text-neon-green hover:bg-dark-emerald/30'}`}
                                >
                                    {link.icon}
                                    {link.name}
                                </Link>
                            );
                        })}
                    </nav>

                    <div className="p-4 border-t-2 border-dark-emerald mt-auto">
                        <button
                            onClick={handleLogout}
                            className="w-full flex items-center justify-center gap-2 font-pixel text-[10px] md:text-xs p-3 text-red-500 hover:bg-red-950/30 transition-colors uppercase pixel-corners border border-red-900/50"
                        >
                            <LogOut size={16} />
                            Disconnect
                        </button>
                    </div>
                </aside>

                {/* Main Content Area */}
                <main className="flex-1 flex flex-col relative overflow-hidden z-10">
                    {/* Topbar */}
                    <header className="h-20 border-b-2 border-dark-emerald bg-black/40 flex items-center justify-between px-8">
                        <div className="flex items-center gap-2">
                            <span className="w-2 h-2 bg-neon-green rounded-full animate-pulse"></span>
                            <span className="font-pixel text-[8px] text-neon-green uppercase tracking-widest">
                                System Active
                            </span>
                        </div>

                        <Link
                            to="/"
                            className="font-pixel text-[10px] text-gray-400 hover:text-white underline decoration-dashed underline-offset-4"
                            target="_blank"
                        >
                            View Public Site ↗
                        </Link>
                    </header>

                    {/* Page Content */}
                    <div className="flex-1 overflow-auto p-4 md:p-8">
                        <Outlet />
                    </div>
                </main>

            </div>
        </CRTWrapper>
    );
}
