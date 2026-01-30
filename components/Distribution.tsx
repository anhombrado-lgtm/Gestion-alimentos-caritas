import React, { useState } from 'react';
import { UserCheck, ShoppingCart, CheckCircle, Minus, Plus } from 'lucide-react';
import { Participant, FoodItem, DistributionItem, DistributionRecord } from '../types';

interface DistributionProps {
    participants: Participant[];
    inventory: FoodItem[];
    setInventory: React.Dispatch<React.SetStateAction<FoodItem[]>>;
    onAddRecord: (record: DistributionRecord) => void;
}

export const Distribution: React.FC<DistributionProps> = ({ participants, inventory, setInventory, onAddRecord }) => {
    const [step, setStep] = useState<1 | 2 | 3>(1);
    const [selectedParticipant, setSelectedParticipant] = useState<Participant | null>(null);
    const [cart, setCart] = useState<DistributionItem[]>([]);
    const [searchTerm, setSearchTerm] = useState('');

    const handleSelectParticipant = (p: Participant) => {
        setSelectedParticipant(p);
        setStep(2);
    };

    const addToCart = (foodId: string) => {
        const existing = cart.find(c => c.foodId === foodId);
        const foodItem = inventory.find(i => i.id === foodId);
        
        if (!foodItem) return;
        
        // Check max stock
        const currentQtyInCart = existing ? existing.cantidad : 0;
        if (currentQtyInCart >= foodItem.cantidad) {
            alert('No hay suficiente stock en el almacén.');
            return;
        }

        if (existing) {
            setCart(cart.map(c => c.foodId === foodId ? { ...c, cantidad: c.cantidad + 1 } : c));
        } else {
            setCart([...cart, { foodId, cantidad: 1 }]);
        }
    };

    const removeFromCart = (foodId: string) => {
        const existing = cart.find(c => c.foodId === foodId);
        if (existing && existing.cantidad > 1) {
            setCart(cart.map(c => c.foodId === foodId ? { ...c, cantidad: c.cantidad - 1 } : c));
        } else {
            setCart(cart.filter(c => c.foodId !== foodId));
        }
    };

    const confirmDistribution = () => {
        if (!selectedParticipant) return;
        
        // 1. Update Inventory
        const newInventory = inventory.map(item => {
            const cartItem = cart.find(c => c.foodId === item.id);
            if (cartItem) {
                return { ...item, cantidad: item.cantidad - cartItem.cantidad };
            }
            return item;
        });
        setInventory(newInventory);

        // 2. Create Record
        const record: DistributionRecord = {
            id: Date.now().toString(),
            participantId: selectedParticipant.id,
            fecha: new Date().toLocaleDateString('es-ES'),
            items: cart
        };
        onAddRecord(record);

        // 3. Success Step
        setStep(3);
    };

    const reset = () => {
        setSelectedParticipant(null);
        setCart([]);
        setStep(1);
    };

    // Filter Logic
    const filteredParticipants = participants.filter(p => 
        p.nombre.toLowerCase().includes(searchTerm.toLowerCase()) || 
        p.apellidos.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const availableInventory = inventory.filter(i => i.cantidad > 0);

    return (
        <div className="space-y-6">
            {/* Stepper */}
            <div className="flex justify-between items-center bg-white p-6 rounded-lg shadow-sm border-2 border-gray-100">
                <div className={`flex items-center gap-2 ${step >= 1 ? 'text-primary font-bold' : 'text-gray-400'}`}>
                    <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center border-2 border-current">1</div>
                    <span className="hidden sm:inline">Seleccionar Participante</span>
                </div>
                <div className="h-1 flex-1 bg-gray-200 mx-4">
                    <div className={`h-full bg-primary transition-all duration-300 ${step >= 2 ? 'w-full' : 'w-0'}`}></div>
                </div>
                <div className={`flex items-center gap-2 ${step >= 2 ? 'text-primary font-bold' : 'text-gray-400'}`}>
                    <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center border-2 border-current">2</div>
                    <span className="hidden sm:inline">Añadir Alimentos</span>
                </div>
                <div className="h-1 flex-1 bg-gray-200 mx-4">
                    <div className={`h-full bg-primary transition-all duration-300 ${step >= 3 ? 'w-full' : 'w-0'}`}></div>
                </div>
                <div className={`flex items-center gap-2 ${step >= 3 ? 'text-primary font-bold' : 'text-gray-400'}`}>
                    <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center border-2 border-current">3</div>
                    <span className="hidden sm:inline">Confirmar</span>
                </div>
            </div>

            {/* Step 1: Select Participant */}
            {step === 1 && (
                <div className="bg-white p-6 rounded-lg shadow-md">
                    <h2 className="text-xl font-bold text-primary mb-4">¿A quién se le entrega?</h2>
                    <input 
                        type="text" 
                        placeholder="Buscar participante..." 
                        className="w-full p-3 border-2 border-gray-300 rounded-lg mb-4 focus:border-primary focus:outline-none"
                        value={searchTerm}
                        onChange={e => setSearchTerm(e.target.value)}
                    />
                    <div className="max-h-96 overflow-y-auto space-y-2">
                        {filteredParticipants.map(p => (
                            <div key={p.id} 
                                onClick={() => handleSelectParticipant(p)}
                                className="p-4 border-2 border-gray-200 rounded-lg hover:border-accent hover:bg-yellow-50 cursor-pointer transition-all flex justify-between items-center group"
                            >
                                <div>
                                    <div className="font-bold text-lg group-hover:text-primary">{p.apellidos}, {p.nombre}</div>
                                    <div className="text-sm text-gray-500">Familia: {p.unidadFamiliar} | SICCE: {p.sicce}</div>
                                </div>
                                <UserCheck className="text-gray-300 group-hover:text-accent" />
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Step 2: Add Food */}
            {step === 2 && selectedParticipant && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 h-[600px]">
                    {/* Left: Inventory List */}
                    <div className="md:col-span-2 bg-white rounded-lg shadow-md flex flex-col overflow-hidden">
                        <div className="p-4 bg-gray-50 border-b font-bold text-lg flex justify-between">
                            <span>Inventario Disponible</span>
                            <span className="text-sm font-normal text-gray-500">Click para añadir</span>
                        </div>
                        <div className="overflow-y-auto p-4 grid grid-cols-2 lg:grid-cols-3 gap-3">
                            {availableInventory.map(item => (
                                <button key={item.id} 
                                    onClick={() => addToCart(item.id)}
                                    className="p-3 border rounded-lg hover:shadow-md hover:border-primary text-left transition-all flex flex-col justify-between bg-white h-28"
                                >
                                    <div className="font-bold text-gray-800 line-clamp-2">{item.nombre}</div>
                                    <div className="flex justify-between items-end mt-2">
                                        <span className="text-xs text-gray-500">{item.categoria}</span>
                                        <span className="font-bold text-primary">{item.cantidad} {item.unidad}</span>
                                    </div>
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Right: Cart Summary */}
                    <div className="bg-blue-50 border-2 border-blue-200 rounded-lg shadow-md flex flex-col">
                        <div className="p-4 bg-primary text-white font-bold rounded-t-md flex items-center gap-2">
                            <ShoppingCart size={20} />
                            Cesta de Entrega
                        </div>
                        <div className="p-4 border-b border-blue-200 bg-white">
                            <div className="font-bold text-gray-800">{selectedParticipant.apellidos}, {selectedParticipant.nombre}</div>
                            <div className="text-sm text-gray-600">{selectedParticipant.unidadFamiliar} miembros</div>
                        </div>
                        <div className="flex-1 overflow-y-auto p-4 space-y-3">
                            {cart.length === 0 ? (
                                <div className="text-center text-gray-400 italic mt-10">La cesta está vacía</div>
                            ) : (
                                cart.map(cartItem => {
                                    const item = inventory.find(i => i.id === cartItem.foodId);
                                    if (!item) return null;
                                    return (
                                        <div key={cartItem.foodId} className="bg-white p-3 rounded shadow-sm flex justify-between items-center">
                                            <div className="text-sm font-medium">{item.nombre}</div>
                                            <div className="flex items-center gap-2">
                                                <button onClick={() => removeFromCart(item.id)} className="p-1 hover:bg-gray-100 rounded text-red-500"><Minus size={14} /></button>
                                                <span className="font-bold w-6 text-center">{cartItem.cantidad}</span>
                                                <button onClick={() => addToCart(item.id)} className="p-1 hover:bg-gray-100 rounded text-green-500"><Plus size={14} /></button>
                                            </div>
                                        </div>
                                    )
                                })
                            )}
                        </div>
                        <div className="p-4 bg-white border-t border-blue-200 space-y-2">
                            <button onClick={() => setStep(1)} className="w-full py-2 text-gray-600 font-bold hover:underline">Volver</button>
                            <button 
                                onClick={confirmDistribution}
                                disabled={cart.length === 0}
                                className="w-full py-3 bg-accent text-primary font-bold rounded-lg shadow hover:bg-yellow-500 disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                Confirmar Entrega
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Step 3: Success */}
            {step === 3 && (
                <div className="bg-white p-12 rounded-lg shadow-md text-center flex flex-col items-center justify-center animate-fade-in">
                    <div className="w-24 h-24 bg-green-100 rounded-full flex items-center justify-center mb-6">
                        <CheckCircle className="w-16 h-16 text-green-600" />
                    </div>
                    <h2 className="text-3xl font-bold text-gray-800 mb-2">¡Entrega Registrada!</h2>
                    <p className="text-gray-600 mb-8 max-w-md">El inventario se ha actualizado correctamente y la entrega ha quedado guardada en el historial.</p>
                    <button 
                        onClick={reset}
                        className="px-8 py-3 bg-primary text-white font-bold rounded-lg shadow hover:bg-blue-800 transform hover:scale-105 transition-all"
                    >
                        Realizar Nueva Entrega
                    </button>
                </div>
            )}
        </div>
    );
};