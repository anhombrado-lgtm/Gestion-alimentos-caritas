
import React, { useState, useMemo } from 'react';
import { Plus, Search, Trash2, Edit2, Package, Archive, AlertTriangle, Calendar, Euro, Calculator } from 'lucide-react';
import { FoodItem, UnitType, StockEntry } from '../types';

interface InventoryProps {
    inventory: FoodItem[];
    setInventory: React.Dispatch<React.SetStateAction<FoodItem[]>>;
    onAddStockEntry: (entry: StockEntry) => void;
    onDeleteItem: (id: string) => void;
}

export const Inventory: React.FC<InventoryProps> = ({ inventory, setInventory, onAddStockEntry, onDeleteItem }) => {
    const [showForm, setShowForm] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const [editingId, setEditingId] = useState<string | null>(null);

    const initialFormState: FoodItem = {
        id: '', nombre: '', categoria: '', cantidad: 0, unidad: UnitType.UNIDADES, caducidad: '', precio: 0
    };
    const [formData, setFormData] = useState<FoodItem>(initialFormState);
    const [entryDate, setEntryDate] = useState<string>(new Date().toISOString().split('T')[0]);

    // Calcular el valor total del almacén
    const totalWarehouseValue = useMemo(() => {
        return inventory.reduce((acc, item) => acc + (item.cantidad * (item.precio || 0)), 0);
    }, [inventory]);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        let itemId = editingId;
        let quantityDelta = 0;
        
        if (editingId) {
            const originalItem = inventory.find(i => String(i.id) === String(editingId));
            if (originalItem) {
                quantityDelta = formData.cantidad - originalItem.cantidad;
            }
            setInventory(prev => prev.map(item => String(item.id) === String(editingId) ? { ...formData, id: editingId } : item));
        } else {
            itemId = Date.now().toString();
            quantityDelta = formData.cantidad;
            setInventory(prev => [...prev, { ...formData, id: itemId }]);
        }

        if (quantityDelta > 0) {
            const entry: StockEntry = {
                id: Date.now().toString(),
                foodId: itemId || '',
                nombre: formData.nombre,
                cantidad: quantityDelta,
                unidad: formData.unidad,
                precio: formData.precio,
                fecha: entryDate
            };
            onAddStockEntry(entry);
        }

        setShowForm(false);
        setFormData(initialFormState);
        setEditingId(null);
    };

    const handleEdit = (item: FoodItem) => {
        setFormData(item);
        setEditingId(item.id);
        setShowForm(true);
    };

    const filteredInventory = inventory.filter(i => 
        i.nombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
        i.categoria.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="space-y-6">
            {/* Header and Total Value */}
            <div className="bg-white rounded-lg shadow-md border-l-4 border-primary overflow-hidden">
                <div className="p-4 flex flex-col md:flex-row justify-between items-center gap-4">
                    <h2 className="text-2xl font-bold text-primary flex items-center gap-2">
                        <Package className="h-8 w-8" />
                        Almacén de Alimentos
                    </h2>
                    <div className="flex gap-4 w-full md:w-auto">
                        <div className="relative flex-1 md:w-64">
                            <Search className="absolute left-3 top-3 text-gray-400" size={20} />
                            <input 
                                type="text" 
                                placeholder="Buscar alimento..." 
                                className="w-full pl-10 pr-4 py-2 border-2 border-gray-300 rounded-lg focus:border-primary focus:outline-none"
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                            />
                        </div>
                        <button 
                            onClick={() => { setFormData(initialFormState); setEditingId(null); setShowForm(true); }}
                            className="bg-accent text-primary font-bold px-4 py-2 rounded-lg hover:bg-yellow-500 flex items-center gap-2 shadow-sm active:scale-95 whitespace-nowrap"
                        >
                            <Plus size={20} /> Nueva Entrada
                        </button>
                    </div>
                </div>
                {/* Stats Bar */}
                <div className="bg-blue-50 p-4 border-t border-blue-100 flex flex-wrap gap-8">
                    <div className="flex items-center gap-3">
                        <div className="bg-primary p-2 rounded-full text-white">
                            <Euro size={20} />
                        </div>
                        <div>
                            <p className="text-xs font-bold text-gray-500 uppercase">Valor Total Almacén</p>
                            <p className="text-xl font-black text-primary">{totalWarehouseValue.toFixed(2)} €</p>
                        </div>
                    </div>
                    <div className="flex items-center gap-3">
                        <div className="bg-accent p-2 rounded-full text-primary">
                            <Calculator size={20} />
                        </div>
                        <div>
                            <p className="text-xs font-bold text-gray-500 uppercase">Productos Distintos</p>
                            <p className="text-xl font-black text-primary">{inventory.length}</p>
                        </div>
                    </div>
                </div>
            </div>

            {showForm && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-xl shadow-2xl w-full max-w-lg overflow-y-auto max-h-[90vh]">
                        <div className="bg-primary p-4 rounded-t-xl flex justify-between items-center">
                            <h3 className="text-white font-bold text-xl">{editingId ? 'Editar Stock' : 'Entrada de Alimento'}</h3>
                            <button onClick={() => setShowForm(false)} className="text-white hover:text-accent"><span className="text-2xl">&times;</span></button>
                        </div>
                        <form onSubmit={handleSubmit} className="p-6 space-y-4">
                            <div>
                                <label className="block text-sm font-bold text-gray-700 mb-1 flex items-center gap-2"><Calendar size={16} /> Fecha de Registro</label>
                                <input type="date" required className="w-full border-2 border-gray-300 p-2 rounded focus:border-primary" value={entryDate} onChange={e => setEntryDate(e.target.value)} />
                            </div>
                            <div>
                                <label className="block text-sm font-bold text-gray-700 mb-1">Nombre del Alimento</label>
                                <input required type="text" className="w-full border-2 border-gray-300 p-2 rounded focus:border-primary" value={formData.nombre} onChange={e => setFormData({...formData, nombre: e.target.value})} />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-bold text-gray-700 mb-1">Stock Actual</label>
                                    <input required type="number" min="0" step="any" className="w-full border-2 border-gray-300 p-2 rounded focus:border-primary font-bold" value={formData.cantidad} onChange={e => setFormData({...formData, cantidad: parseFloat(e.target.value) || 0})} />
                                </div>
                                <div>
                                    <label className="block text-sm font-bold text-gray-700 mb-1">Unidad</label>
                                    <select className="w-full border-2 border-gray-300 p-2 rounded focus:border-primary" value={formData.unidad} onChange={e => setFormData({...formData, unidad: e.target.value as UnitType})}>
                                        {Object.values(UnitType).map(u => <option key={u} value={u}>{u}</option>)}
                                    </select>
                                </div>
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-bold text-gray-700 mb-1 flex items-center gap-1">Precio Unitario <Euro size={12}/></label>
                                    <input required type="number" min="0" step="0.01" className="w-full border-2 border-gray-300 p-2 rounded focus:border-primary font-bold" value={formData.precio} onChange={e => setFormData({...formData, precio: parseFloat(e.target.value) || 0})} />
                                </div>
                                <div>
                                    <label className="block text-sm font-bold text-gray-700 mb-1">Categoría</label>
                                    <input type="text" className="w-full border-2 border-gray-300 p-2 rounded focus:border-primary" placeholder="Ej: Lácteos" value={formData.categoria} onChange={e => setFormData({...formData, categoria: e.target.value})} />
                                </div>
                            </div>
                            <div className="flex justify-end gap-4 mt-6 pt-4 border-t">
                                <button type="button" onClick={() => setShowForm(false)} className="px-4 py-2 border-2 border-gray-300 rounded-lg text-gray-700 font-bold hover:bg-gray-100">Cancelar</button>
                                <button type="submit" className="px-4 py-2 bg-primary text-white rounded-lg font-bold hover:bg-blue-900 shadow-md">Guardar Producto</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {filteredInventory.map(item => {
                    const itemTotal = item.cantidad * (item.precio || 0);
                    return (
                        <div key={item.id} className={`rounded-xl shadow-lg border-l-8 ${item.cantidad === 0 ? 'border-red-500 bg-red-50' : item.cantidad < 10 ? 'border-yellow-400 bg-yellow-50' : 'border-green-500 bg-white'} overflow-hidden flex flex-col transition-transform hover:-translate-y-1 group`}>
                            <div className="p-4 flex-1">
                                <div className="flex justify-between items-start mb-1">
                                    <h3 className="font-bold text-lg text-gray-800 leading-tight flex-1">{item.nombre}</h3>
                                    <button onClick={() => onDeleteItem(item.id)} className="text-gray-300 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"><Trash2 size={16} /></button>
                                </div>
                                <div className="text-xs font-bold text-gray-400 uppercase mb-3">{item.categoria || 'Sin categoría'}</div>
                                
                                <div className="flex items-baseline gap-1 my-3 bg-white/50 p-2 rounded-lg">
                                    <span className="text-3xl font-black text-primary">{item.cantidad}</span>
                                    <span className="text-gray-600 font-medium">{item.unidad}</span>
                                </div>

                                <div className="space-y-1 pt-2">
                                    <div className="text-sm flex justify-between items-center text-gray-600">
                                        <span>Precio Unit:</span>
                                        <span className="font-bold">{(item.precio || 0).toFixed(2)} €</span>
                                    </div>
                                    <div className="text-sm flex justify-between items-center border-t border-gray-100 pt-1 font-bold text-primary">
                                        <span>Valor Total:</span>
                                        <span className="text-base">{itemTotal.toFixed(2)} €</span>
                                    </div>
                                </div>

                                {item.cantidad < 10 && (
                                    <div className="flex items-center gap-1 text-orange-600 text-[10px] font-black uppercase mt-3 animate-pulse">
                                        <AlertTriangle size={14} /> {item.cantidad === 0 ? 'SIN EXISTENCIAS' : 'STOCK BAJO'}
                                    </div>
                                )}
                            </div>
                            <div className="bg-gray-50 p-2 border-t border-gray-100 flex justify-end">
                                <button onClick={() => handleEdit(item)} className="w-full py-2 flex justify-center items-center gap-2 text-blue-600 font-bold hover:bg-blue-100 rounded transition-colors" title="Editar Stock y Precio">
                                    <Edit2 size={16} /> Editar Datos
                                </button>
                            </div>
                        </div>
                    );
                })}
                {filteredInventory.length === 0 && (
                    <div className="col-span-full text-center py-20 bg-white rounded-xl border-2 border-dashed border-gray-200">
                        <Package size={48} className="mx-auto text-gray-300 mb-4" />
                        <p className="text-gray-500 font-bold">No hay alimentos en el almacén</p>
                    </div>
                )}
            </div>
        </div>
    );
};
