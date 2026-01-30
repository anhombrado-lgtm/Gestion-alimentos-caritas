
import React, { useState, useEffect, useRef, useMemo } from 'react';
import { Users, Package, ClipboardList, FileText, Menu, Heart, BarChart2, Download, Upload, LayoutDashboard, ShieldCheck, ArrowRight, Monitor, ExternalLink, Info, Copy, CheckCircle2 } from 'lucide-react';
import { AppView, Participant, FoodItem, DistributionRecord, UnitType, StockEntry } from './types.ts';
import { Participants } from './components/Participants.tsx';
import { Inventory } from './components/Inventory.tsx';
import { Distribution } from './components/Distribution.tsx';
import { Documents } from './components/Documents.tsx';
import { Reports } from './components/Reports.tsx';
import { Chatbot } from './components/Chatbot.tsx';

const MOCK_PARTICIPANTS: Participant[] = [
    { id: 'p1', nombre: 'Juan', apellidos: 'García Pérez', sicce: '10254', parroquia: 'San Pedro', dni: '12345678X', unidadFamiliar: 4, telefono: '600111222', mayores: 2, menores: 2, notas: 'Alergia al gluten.' },
    { id: 'p2', nombre: 'María', apellidos: 'López Rodríguez', sicce: '10289', parroquia: 'Santa María', dni: '87654321Y', unidadFamiliar: 1, telefono: '611222333', mayores: 1, menores: 0, notas: 'Persona mayor dependiente.' }
];

const MOCK_INVENTORY: FoodItem[] = [
    { id: 'i1', nombre: 'Arroz Blanco Extra', categoria: 'Cereales', cantidad: 150, unidad: UnitType.KG, precio: 1.25 },
    { id: 'i2', nombre: 'Leche Entera', categoria: 'Lácteos', cantidad: 200, unidad: UnitType.LITROS, precio: 0.95 }
];

const App: React.FC = () => {
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [view, setView] = useState<AppView>(AppView.DASHBOARD);
    const [copied, setCopied] = useState(false);

    // --- PERSISTENCIA DE DATOS CORREGIDA ---
    const [participants, setParticipants] = useState<Participant[]>(() => {
        const saved = localStorage.getItem('participants');
        return saved ? JSON.parse(saved) : MOCK_PARTICIPANTS;
    });
    const [inventory, setInventory] = useState<FoodItem[]>(() => {
        const saved = localStorage.getItem('inventory');
        return saved ? JSON.parse(saved) : MOCK_INVENTORY;
    });
    const [records, setRecords] = useState<DistributionRecord[]>(() => {
        const saved = localStorage.getItem('records');
        return saved ? JSON.parse(saved) : [];
    });
    const [stockEntries, setStockEntries] = useState<StockEntry[]>(() => {
        const saved = localStorage.getItem('stockEntries');
        return saved ? JSON.parse(saved) : [];
    });

    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
    const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
    const [pwaStatus, setPwaStatus] = useState({
        iframe: window.self !== window.top,
        https: window.location.protocol === 'https:' || window.location.hostname === 'localhost'
    });

    useEffect(() => {
        const handleBeforeInstall = (e: any) => {
            e.preventDefault();
            setDeferredPrompt(e);
        };
        window.addEventListener('beforeinstallprompt', handleBeforeInstall);
        return () => window.removeEventListener('beforeinstallprompt', handleBeforeInstall);
    }, []);

    // Sincronizar localStorage cada vez que los datos cambien
    useEffect(() => { localStorage.setItem('participants', JSON.stringify(participants)); }, [participants]);
    useEffect(() => { localStorage.setItem('inventory', JSON.stringify(inventory)); }, [inventory]);
    useEffect(() => { localStorage.setItem('records', JSON.stringify(records)); }, [records]);
    useEffect(() => { localStorage.setItem('stockEntries', JSON.stringify(stockEntries)); }, [stockEntries]);

    const handleInstall = async () => {
        if (!deferredPrompt) return;
        deferredPrompt.prompt();
        await deferredPrompt.userChoice;
        setDeferredPrompt(null);
    };

    const handleCopyUrl = () => {
        navigator.clipboard.writeText(window.location.href);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    const handleExportBackup = () => {
        const backup = {
            version: '1.0',
            date: new Date().toISOString(),
            data: { participants, inventory, records, stockEntries }
        };
        const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `backup_caritas_${new Date().toISOString().split('T')[0]}.json`;
        a.click();
    };

    const handleImportBackup = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = (ev) => {
            try {
                const imported = JSON.parse(ev.target?.result as string);
                if (imported.data) {
                    setParticipants(imported.data.participants || []);
                    setInventory(imported.data.inventory || []);
                    setRecords(imported.data.records || []);
                    setStockEntries(imported.data.stockEntries || []);
                    alert("Copia de seguridad restaurada con éxito.");
                }
            } catch (err) {
                alert("Error al importar el archivo.");
            }
        };
        reader.readAsText(file);
    };

    const totalWarehouseValue = useMemo(() => {
        return inventory.reduce((acc, item) => acc + (item.cantidad * (item.precio || 0)), 0);
    }, [inventory]);

    return (
        <div className="min-h-screen flex flex-col md:flex-row bg-gray-50">
            {/* Sidebar */}
            <aside className={`fixed inset-y-0 left-0 z-50 w-64 bg-primary text-white p-6 shadow-2xl transition-transform md:relative md:translate-x-0 ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full'}`}>
                <div className="mb-8 flex flex-col items-center">
                    <div className="bg-white p-3 rounded-2xl mb-3 shadow-xl"><Heart className="text-caritas-red w-10 h-10" fill="currentColor" /></div>
                    <h1 className="text-lg font-black uppercase text-center leading-tight">Cáritas Alimentos</h1>
                </div>

                <nav className="space-y-2 flex-1 overflow-y-auto custom-scroll pr-1">
                    {[
                        { id: AppView.DASHBOARD, label: 'Panel Inicio', icon: LayoutDashboard },
                        { id: AppView.PARTICIPANTS, label: 'Participantes', icon: Users },
                        { id: AppView.INVENTORY, label: 'Almacén', icon: Package },
                        { id: AppView.DISTRIBUTION, label: 'Nuevo Reparto', icon: ClipboardList },
                        { id: AppView.DOCUMENTS, label: 'Documentos', icon: FileText },
                        { id: AppView.REPORTS, label: 'Estadísticas', icon: BarChart2 },
                    ].map(item => (
                        <button 
                            key={item.id} 
                            onClick={() => { setView(item.id); setIsMobileMenuOpen(false); }} 
                            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-bold transition-all text-sm ${view === item.id ? 'bg-accent text-primary shadow-lg ring-2 ring-yellow-400' : 'hover:bg-blue-800 opacity-80 hover:opacity-100'}`}
                        >
                            <item.icon size={18} /> {item.label}
                        </button>
                    ))}
                </nav>

                <div className="mt-8 pt-6 border-t border-blue-800 space-y-2">
                    <button onClick={handleExportBackup} className="w-full flex items-center justify-center gap-2 py-2 px-3 bg-blue-900/50 hover:bg-blue-800 text-[10px] font-black rounded-lg transition-colors border border-blue-700 uppercase">
                        <Download size={14} /> Crear Backup
                    </button>
                    <label className="w-full flex items-center justify-center gap-2 py-2 px-3 bg-blue-900/50 hover:bg-blue-800 text-[10px] font-black rounded-lg transition-colors border border-blue-700 uppercase cursor-pointer">
                        <Upload size={14} /> Importar
                        <input type="file" ref={fileInputRef} accept=".json" className="hidden" onChange={handleImportBackup} />
                    </label>
                    {deferredPrompt && (
                        <button onClick={handleInstall} className="w-full bg-accent text-primary font-black py-3 rounded-xl flex items-center justify-center gap-2 animate-pulse shadow-lg text-xs">
                            <Monitor size={16} /> INSTALAR APP
                        </button>
                    )}
                </div>
            </aside>

            {/* Main */}
            <main className="flex-1 flex flex-col h-screen overflow-hidden">
                <header className="bg-white border-b p-4 flex justify-between items-center md:px-12 shadow-sm">
                    <div className="flex items-center gap-3">
                        <button onClick={() => setIsMobileMenuOpen(true)} className="md:hidden p-2 bg-gray-100 rounded-lg"><Menu /></button>
                        <h2 className="text-lg font-black text-gray-800 uppercase tracking-tight">{view}</h2>
                    </div>
                    <div className="hidden md:flex items-center gap-2 px-4 py-2 bg-green-50 text-green-700 rounded-full text-xs font-bold border border-green-100">
                        <ShieldCheck size={14} /> Datos Guardados Localmente
                    </div>
                </header>

                <div className="flex-1 overflow-y-auto p-4 md:p-10 custom-scroll">
                    <div className="max-w-6xl mx-auto space-y-8">
                        {view === AppView.DASHBOARD && (
                            <>
                                {/* Bienvenida y Guía para Salir del Iframe */}
                                <div className="bg-white rounded-3xl p-8 shadow-xl border border-gray-100 relative overflow-hidden">
                                    <div className="absolute top-0 right-0 p-8 opacity-10"><Heart size={120} className="text-caritas-red" fill="currentColor"/></div>
                                    <div className="relative z-10">
                                        <h3 className="text-3xl font-black text-gray-900 mb-2">Sistema de Gestión de Alimentos</h3>
                                        <p className="text-gray-600 leading-relaxed mb-8 max-w-2xl">
                                            Tu trabajo no se perderá: todos los participantes, repartos y stock que registres se guardan en tu navegador.
                                            Si quieres utilizar la aplicación a pantalla completa o instalarla como un programa, sigue estos pasos:
                                        </p>
                                        
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                            <div className="p-6 bg-blue-50 rounded-2xl border border-blue-200">
                                                <h4 className="font-black text-blue-900 mb-2 flex items-center gap-2"><ExternalLink size={18}/> Opción A: Abrir Directo</h4>
                                                <p className="text-sm text-blue-700 mb-4">Pulsa este botón para intentar saltar a una nueva ventana.</p>
                                                <a href={window.location.href} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 bg-primary text-white px-6 py-3 rounded-xl font-bold hover:bg-blue-800 transition-all shadow-md">
                                                    Abrir en Pestaña Nueva
                                                </a>
                                            </div>

                                            <div className="p-6 bg-yellow-50 rounded-2xl border border-yellow-200">
                                                <h4 className="font-black text-yellow-900 mb-2 flex items-center gap-2"><Copy size={18}/> Opción B: Copia y Pega</h4>
                                                <p className="text-sm text-yellow-700 mb-4">Si el botón no funciona, copia la URL y pégala manualmente en una pestaña de Chrome o Edge.</p>
                                                <div className="flex gap-2">
                                                    <input 
                                                        readOnly 
                                                        value={window.location.href} 
                                                        className="flex-1 bg-white border border-yellow-300 rounded-lg px-3 py-2 text-xs font-mono text-gray-500 overflow-hidden text-ellipsis"
                                                    />
                                                    <button 
                                                        onClick={handleCopyUrl}
                                                        className="bg-accent text-primary px-4 py-2 rounded-lg font-bold flex items-center gap-2 hover:bg-yellow-500 transition-all border border-yellow-400"
                                                    >
                                                        {copied ? <CheckCircle2 size={16}/> : <Copy size={16}/>}
                                                        {copied ? 'Copiado' : 'Copiar'}
                                                    </button>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {/* RESUMEN RAPIDO */}
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                    <div className="bg-white p-8 rounded-3xl shadow-md border border-gray-50 flex flex-col justify-between group hover:shadow-xl transition-shadow cursor-pointer" onClick={() => setView(AppView.PARTICIPANTS)}>
                                        <div>
                                            <div className="bg-blue-50 w-12 h-12 rounded-2xl flex items-center justify-center text-primary mb-4 group-hover:scale-110 transition-transform"><Users size={24}/></div>
                                            <p className="text-xs font-black text-gray-400 uppercase tracking-widest mb-1">Participantes</p>
                                            <p className="text-4xl font-black text-gray-900">{participants.length}</p>
                                        </div>
                                        <div className="mt-4 flex items-center gap-2 text-primary font-bold text-xs uppercase">Gestionar <ArrowRight size={14}/></div>
                                    </div>
                                    <div className="bg-white p-8 rounded-3xl shadow-md border border-gray-50 flex flex-col justify-between group hover:shadow-xl transition-shadow cursor-pointer" onClick={() => setView(AppView.INVENTORY)}>
                                        <div>
                                            <div className="bg-green-50 w-12 h-12 rounded-2xl flex items-center justify-center text-green-600 mb-4 group-hover:scale-110 transition-transform"><Package size={24}/></div>
                                            <p className="text-xs font-black text-gray-400 uppercase tracking-widest mb-1">Productos</p>
                                            <p className="text-4xl font-black text-gray-900">{inventory.length}</p>
                                        </div>
                                        <div className="mt-4 flex items-center gap-2 text-green-600 font-bold text-xs uppercase">Inventario <ArrowRight size={14}/></div>
                                    </div>
                                    <div className="bg-white p-8 rounded-3xl shadow-md border border-gray-50 flex flex-col justify-between group hover:shadow-xl transition-shadow cursor-pointer" onClick={() => setView(AppView.REPORTS)}>
                                        <div>
                                            <div className="bg-yellow-50 w-12 h-12 rounded-2xl flex items-center justify-center text-yellow-600 mb-4 group-hover:scale-110 transition-transform"><BarChart2 size={24}/></div>
                                            <p className="text-xs font-black text-gray-400 uppercase tracking-widest mb-1">Valor Almacén</p>
                                            <p className="text-4xl font-black text-primary">{totalWarehouseValue.toFixed(0)}€</p>
                                        </div>
                                        <div className="mt-4 flex items-center gap-2 text-yellow-600 font-bold text-xs uppercase">Ver informes <ArrowRight size={14}/></div>
                                    </div>
                                </div>

                                {/* ALERTA DE SEGURIDAD */}
                                <div className="bg-white p-6 rounded-3xl border border-dashed border-gray-300 flex items-center gap-4">
                                    <div className="bg-gray-100 p-4 rounded-2xl text-gray-400"><Info size={24}/></div>
                                    <p className="text-sm text-gray-500">
                                        <b>Consejo:</b> Usa el botón de <b>"Crear Backup"</b> en la barra lateral periódicamente para descargar un archivo con todos tus datos. 
                                        Así podrás recuperarlos incluso si borras el historial del navegador.
                                    </p>
                                </div>
                            </>
                        )}

                        {view === AppView.PARTICIPANTS && <Participants participants={participants} setParticipants={setParticipants} onDeleteParticipant={(id) => setParticipants(p => p.filter(x => x.id !== id))} />}
                        {view === AppView.INVENTORY && <Inventory inventory={inventory} setInventory={setInventory} onAddStockEntry={(e) => setStockEntries(s => [...s, e])} onDeleteItem={(id) => setInventory(i => i.filter(x => x.id !== id))} />}
                        {view === AppView.DISTRIBUTION && <Distribution participants={participants} inventory={inventory} setInventory={setInventory} onAddRecord={(r) => setRecords(prev => [...prev, r])} />}
                        {view === AppView.DOCUMENTS && <Documents participants={participants} inventory={inventory} records={records} stockEntries={stockEntries} />}
                        {view === AppView.REPORTS && <Reports records={records} participants={participants} inventory={inventory} stockEntries={stockEntries} />}
                    </div>
                </div>
            </main>
            <Chatbot inventory={inventory} participants={participants} />
        </div>
    );
};

export default App;
