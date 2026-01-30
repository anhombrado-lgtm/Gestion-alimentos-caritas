
import React, { useState } from 'react';
import { Plus, Search, Trash2, Edit2, Phone, Users, MapPin, FileText } from 'lucide-react';
import { Participant } from '../types';

interface ParticipantsProps {
    participants: Participant[];
    setParticipants: React.Dispatch<React.SetStateAction<Participant[]>>;
    onDeleteParticipant: (id: string) => void;
}

export const Participants: React.FC<ParticipantsProps> = ({ participants, setParticipants, onDeleteParticipant }) => {
    const [showForm, setShowForm] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const [editingId, setEditingId] = useState<string | null>(null);
    
    // Form State
    const initialFormState = {
        nombre: '', apellidos: '', sicce: '', parroquia: '', dni: '', 
        unidadFamiliar: 1, telefono: '', mayores: 1, menores: 0, notas: ''
    };
    const [formData, setFormData] = useState(initialFormState);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (editingId) {
            setParticipants(prev => prev.map(p => p.id === editingId ? { ...formData, id: editingId } : p));
        } else {
            setParticipants(prev => [...prev, { ...formData, id: Date.now().toString() }]);
        }
        setShowForm(false);
        setFormData(initialFormState);
        setEditingId(null);
    };

    const handleEdit = (participant: Participant) => {
        setFormData(participant);
        setEditingId(participant.id);
        setShowForm(true);
    };

    const filteredParticipants = participants.filter(p => 
        p.nombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.apellidos.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.dni.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.sicce.includes(searchTerm)
    );

    return (
        <div className="space-y-6">
            <div className="flex flex-col md:flex-row justify-between items-center gap-4 bg-white p-4 rounded-lg shadow-md border-l-4 border-primary">
                <h2 className="text-2xl font-bold text-primary flex items-center gap-2">
                    <Users className="h-8 w-8" />
                    Listado de Participantes
                </h2>
                <div className="flex gap-4 w-full md:w-auto">
                    <div className="relative flex-1 md:w-64">
                        <Search className="absolute left-3 top-3 text-gray-400" size={20} />
                        <input 
                            type="text" 
                            placeholder="Buscar por nombre, DNI..." 
                            className="w-full pl-10 pr-4 py-2 border-2 border-gray-300 rounded-lg focus:border-primary focus:outline-none"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                    <button 
                        onClick={() => {
                            setFormData(initialFormState);
                            setEditingId(null);
                            setShowForm(true);
                        }}
                        className="bg-accent text-primary font-bold px-4 py-2 rounded-lg hover:bg-yellow-500 flex items-center gap-2 shadow-sm transition-transform active:scale-95"
                    >
                        <Plus size={20} /> Nuevo
                    </button>
                </div>
            </div>

            {showForm && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-y-auto">
                        <div className="bg-primary p-4 rounded-t-xl flex justify-between items-center sticky top-0">
                            <h3 className="text-white font-bold text-xl">
                                {editingId ? 'Editar Participante' : 'Nuevo Participante'}
                            </h3>
                            <button onClick={() => setShowForm(false)} className="text-white hover:text-accent">
                                <span className="text-2xl">&times;</span>
                            </button>
                        </div>
                        <form onSubmit={handleSubmit} className="p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="space-y-4">
                                <h4 className="font-bold text-primary border-b-2 border-accent pb-1 mb-4">Datos Personales</h4>
                                <div>
                                    <label className="block text-sm font-bold text-gray-700 mb-1">Nombre</label>
                                    <input required type="text" className="w-full border-2 border-gray-300 p-2 rounded focus:border-primary" 
                                        value={formData.nombre} onChange={e => setFormData({...formData, nombre: e.target.value})} />
                                </div>
                                <div>
                                    <label className="block text-sm font-bold text-gray-700 mb-1">Apellidos</label>
                                    <input required type="text" className="w-full border-2 border-gray-300 p-2 rounded focus:border-primary" 
                                        value={formData.apellidos} onChange={e => setFormData({...formData, apellidos: e.target.value})} />
                                </div>
                                <div>
                                    <label className="block text-sm font-bold text-gray-700 mb-1">DNI / NIE</label>
                                    <input required type="text" className="w-full border-2 border-gray-300 p-2 rounded focus:border-primary" 
                                        value={formData.dni} onChange={e => setFormData({...formData, dni: e.target.value})} />
                                </div>
                                <div>
                                    <label className="block text-sm font-bold text-gray-700 mb-1">Teléfono</label>
                                    <input type="tel" className="w-full border-2 border-gray-300 p-2 rounded focus:border-primary" 
                                        value={formData.telefono} onChange={e => setFormData({...formData, telefono: e.target.value})} />
                                </div>
                            </div>

                            <div className="space-y-4">
                                <h4 className="font-bold text-primary border-b-2 border-accent pb-1 mb-4">Ficha Cáritas</h4>
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-bold text-gray-700 mb-1">Nº SICCE</label>
                                        <input required type="text" className="w-full border-2 border-gray-300 p-2 rounded focus:border-primary" 
                                            value={formData.sicce} onChange={e => setFormData({...formData, sicce: e.target.value})} />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-bold text-gray-700 mb-1">Parroquia</label>
                                        <input type="text" className="w-full border-2 border-gray-300 p-2 rounded focus:border-primary" 
                                            value={formData.parroquia} onChange={e => setFormData({...formData, parroquia: e.target.value})} />
                                    </div>
                                </div>
                                <div className="grid grid-cols-3 gap-4">
                                    <div>
                                        <label className="block text-sm font-bold text-gray-700 mb-1">U. Familiar</label>
                                        <input type="number" min="1" className="w-full border-2 border-gray-300 p-2 rounded focus:border-primary" 
                                            value={formData.unidadFamiliar} onChange={e => setFormData({...formData, unidadFamiliar: parseInt(e.target.value) || 0})} />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-bold text-gray-700 mb-1">Mayores</label>
                                        <input type="number" min="0" className="w-full border-2 border-gray-300 p-2 rounded focus:border-primary" 
                                            value={formData.mayores} onChange={e => setFormData({...formData, mayores: parseInt(e.target.value) || 0})} />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-bold text-gray-700 mb-1">Menores</label>
                                        <input type="number" min="0" className="w-full border-2 border-gray-300 p-2 rounded focus:border-primary" 
                                            value={formData.menores} onChange={e => setFormData({...formData, menores: parseInt(e.target.value) || 0})} />
                                    </div>
                                </div>
                                <div>
                                    <label className="block text-sm font-bold text-gray-700 mb-1">Notas / Observaciones</label>
                                    <textarea className="w-full border-2 border-gray-300 p-2 rounded focus:border-primary" rows={3}
                                        value={formData.notas} onChange={e => setFormData({...formData, notas: e.target.value})} />
                                </div>
                            </div>

                            <div className="col-span-1 md:col-span-2 flex justify-end gap-4 mt-4 border-t pt-4">
                                <button type="button" onClick={() => setShowForm(false)} className="px-6 py-2 border-2 border-gray-300 rounded-lg text-gray-700 font-bold hover:bg-gray-100">
                                    Cancelar
                                </button>
                                <button type="submit" className="px-6 py-2 bg-primary text-white rounded-lg font-bold hover:bg-blue-900 shadow-md">
                                    Guardar Participante
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredParticipants.map(participant => (
                    <div key={participant.id} className="bg-white rounded-xl shadow-lg border-2 border-gray-100 hover:border-accent transition-all overflow-hidden flex flex-col">
                        <div className="bg-gray-50 p-4 border-b border-gray-200 flex justify-between items-start">
                            <div className="flex-1">
                                <h3 className="font-bold text-lg text-primary">{participant.apellidos}, {participant.nombre}</h3>
                                <div className="flex items-center gap-2 text-sm text-gray-600 mt-1">
                                    <FileText size={16} className="text-accent" />
                                    <span>SICCE: {participant.sicce}</span>
                                </div>
                            </div>
                            <span className="bg-blue-100 text-blue-800 text-[10px] font-bold px-2 py-1 rounded whitespace-nowrap ml-2">
                                DNI: {participant.dni}
                            </span>
                        </div>
                        <div className="p-4 space-y-3 flex-1">
                            <div className="flex items-center gap-2 text-gray-700">
                                <MapPin size={18} className="text-gray-400" />
                                <span className="text-sm">{participant.parroquia || 'Sin parroquia'}</span>
                            </div>
                            <div className="flex items-center gap-2 text-gray-700">
                                <Phone size={18} className="text-gray-400" />
                                <span className="text-sm">{participant.telefono || 'Sin teléfono'}</span>
                            </div>
                            <div className="flex items-center gap-2 text-gray-700 bg-yellow-50 p-2 rounded-lg border border-yellow-100">
                                <Users size={18} className="text-accent" />
                                <span className="font-bold text-sm">{participant.unidadFamiliar} miemb.</span>
                                <span className="text-[10px] text-gray-500">({participant.mayores} Ad. / {participant.menores} Men.)</span>
                            </div>
                        </div>
                        <div className="p-3 bg-gray-50 border-t border-gray-200 flex justify-end gap-2">
                            <button 
                                type="button" 
                                onClick={() => handleEdit(participant)} 
                                className="p-2 text-blue-600 hover:bg-blue-100 rounded transition-colors"
                            >
                                <Edit2 size={20} />
                            </button>
                            <button 
                                type="button" 
                                onClick={() => onDeleteParticipant(participant.id)} 
                                className="p-2 text-red-600 hover:bg-red-100 rounded transition-colors"
                            >
                                <Trash2 size={20} />
                            </button>
                        </div>
                    </div>
                ))}
                {filteredParticipants.length === 0 && (
                    <div className="col-span-full text-center py-12 text-gray-500 bg-white rounded-lg border-2 border-dashed border-gray-300">
                        <Users size={48} className="mx-auto mb-4 text-gray-300" />
                        <p className="text-lg">No se encontraron participantes.</p>
                    </div>
                )}
            </div>
        </div>
    );
};
