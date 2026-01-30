import React, { useState, useMemo } from 'react';
import { BarChart, Printer, Calendar, TrendingUp, Users, Package, Activity, Euro, DollarSign, Filter, Table } from 'lucide-react';
import { DistributionRecord, Participant, FoodItem, StockEntry } from '../types';

interface ReportsProps {
    records: DistributionRecord[];
    participants: Participant[];
    inventory: FoodItem[];
    stockEntries: StockEntry[];
}

type ReportType = 'ENTRADAS' | 'SALIDAS';
type GroupBy = 'ALIMENTO' | 'TOTAL';
type Frequency = 'DIARIO' | 'MENSUAL';

export const Reports: React.FC<ReportsProps> = ({ records, participants, inventory, stockEntries }) => {
    // Default to current month
    const now = new Date();
    const firstDay = new Date(now.getFullYear(), now.getMonth(), 1).toISOString().split('T')[0];
    const lastDay = new Date(now.getFullYear(), now.getMonth() + 1, 0).toISOString().split('T')[0];

    const [startDate, setStartDate] = useState(firstDay);
    const [endDate, setEndDate] = useState(lastDay);
    
    // Advanced Report States
    const [reportType, setReportType] = useState<ReportType>('SALIDAS');
    const [groupBy, setGroupBy] = useState<GroupBy>('ALIMENTO');
    const [frequency, setFrequency] = useState<Frequency>('MENSUAL');
    const [selectedFoodId, setSelectedFoodId] = useState<string>('ALL');

    // Helper to parse dates
    const parseDate = (dateStr: string) => {
        // Handles YYYY-MM-DD (from inputs/stock) and DD/MM/YYYY (from locale distribution records)
        if (dateStr.includes('/')) {
            const [day, month, year] = dateStr.split('/').map(Number);
            return new Date(year, month - 1, day);
        }
        return new Date(dateStr);
    };

    // 1. Unify Data Source based on Report Type
    const rawData = useMemo(() => {
        const start = new Date(startDate);
        const end = new Date(endDate);
        end.setHours(23, 59, 59, 999);

        let data: { date: Date, foodId: string, foodName: string, qty: number, price: number, total: number }[] = [];

        if (reportType === 'SALIDAS') {
            // Process Distribution Records
            records.forEach(r => {
                const rDate = parseDate(r.fecha);
                if (rDate >= start && rDate <= end) {
                    r.items.forEach(item => {
                        if (selectedFoodId !== 'ALL' && item.foodId !== selectedFoodId) return;

                        const food = inventory.find(f => f.id === item.foodId);
                        const price = food?.precio || 0; // Current price as fallback
                        data.push({
                            date: rDate,
                            foodId: item.foodId,
                            foodName: food?.nombre || 'Desconocido',
                            qty: item.cantidad,
                            price: price,
                            total: item.cantidad * price
                        });
                    });
                }
            });
        } else {
            // Process Stock Entries
            stockEntries.forEach(entry => {
                const eDate = parseDate(entry.fecha);
                if (eDate >= start && eDate <= end) {
                    if (selectedFoodId !== 'ALL' && entry.foodId !== selectedFoodId) return;
                    
                    data.push({
                        date: eDate,
                        foodId: entry.foodId,
                        foodName: entry.nombre,
                        qty: entry.cantidad,
                        price: entry.precio,
                        total: entry.cantidad * entry.precio
                    });
                }
            });
        }
        return data.sort((a, b) => a.date.getTime() - b.date.getTime());
    }, [records, stockEntries, reportType, startDate, endDate, selectedFoodId, inventory]);

    // 2. Group Data
    const groupedData = useMemo(() => {
        const groups: Record<string, { label: string, qty: number, total: number, items: any[] }> = {};

        rawData.forEach(row => {
            let key = '';
            let label = '';

            // Frequency Key part
            const dateKey = frequency === 'MENSUAL' 
                ? `${row.date.getFullYear()}-${String(row.date.getMonth() + 1).padStart(2, '0')}`
                : row.date.toISOString().split('T')[0];
            
            const dateLabel = frequency === 'MENSUAL'
                ? row.date.toLocaleDateString('es-ES', { month: 'long', year: 'numeric' })
                : row.date.toLocaleDateString('es-ES');

            // Grouping Logic
            if (groupBy === 'ALIMENTO') {
                key = `${dateKey}_${row.foodName}`;
                label = `${dateLabel} - ${row.foodName}`;
            } else {
                key = dateKey;
                label = dateLabel; // Just the date
            }

            if (!groups[key]) {
                groups[key] = { label, qty: 0, total: 0, items: [] };
            }

            groups[key].qty += row.qty;
            groups[key].total += row.total;
            groups[key].items.push(row);
        });

        return Object.values(groups).sort((a, b) => b.total - a.total); // Sort by total amount desc
    }, [rawData, groupBy, frequency]);

    // Totals for the period
    const grandTotal = rawData.reduce((acc, curr) => acc + curr.total, 0);
    const totalQty = rawData.reduce((acc, curr) => acc + curr.qty, 0);

    const handlePrintReport = () => {
        const reportContent = document.getElementById('report-printable-area');
        if (reportContent) {
            const win = window.open('', '', 'height=900,width=1200');
            if (win) {
                win.document.write('<html><head><title>Informe Económico</title>');
                // Add some basic styling for the print window
                win.document.write(`
                    <style>
                        body { font-family: sans-serif; padding: 20px; }
                        table { width: 100%; border-collapse: collapse; margin-top: 20px; }
                        th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
                        th { background-color: #f2f2f2; }
                        h1 { color: #1E3A8A; font-size: 24px; }
                        .total-row { font-weight: bold; background-color: #f9f9f9; }
                        .summary { margin-bottom: 20px; padding: 10px; background-color: #f3f4f6; border-radius: 5px; }
                    </style>
                `);
                win.document.write('</head><body>');
                win.document.write(`<h1>Informe de ${reportType === 'SALIDAS' ? 'Gastos (Reparto)' : 'Entradas (Stock)'}</h1>`);
                win.document.write(`<p>Periodo: ${startDate} al ${endDate}</p>`);
                win.document.write(reportContent.innerHTML);
                win.document.write('</body></html>');
                win.document.close();
                setTimeout(() => win.print(), 500);
            }
        }
    };

    return (
        <div className="space-y-6">
            <div className="bg-white p-6 rounded-lg shadow-md border-l-4 border-primary">
                <div className="flex flex-col md:flex-row justify-between items-center gap-4">
                    <h2 className="text-2xl font-bold text-primary flex items-center gap-2">
                        <BarChart className="h-8 w-8" />
                        Informes Económicos Detallados
                    </h2>
                    
                    <div className="flex items-center gap-2 bg-gray-50 p-2 rounded-lg border border-gray-200">
                        <Calendar size={20} className="text-gray-500" />
                        <input 
                            type="date" 
                            value={startDate} 
                            onChange={(e) => setStartDate(e.target.value)}
                            className="border rounded p-1 text-sm"
                        />
                        <span className="text-gray-400">a</span>
                        <input 
                            type="date" 
                            value={endDate} 
                            onChange={(e) => setEndDate(e.target.value)}
                            className="border rounded p-1 text-sm"
                        />
                    </div>
                </div>
            </div>

            {/* Config Panel */}
            <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
                <div className="lg:col-span-1 space-y-4">
                    <div className="bg-white p-5 rounded-xl shadow-md border border-gray-200">
                        <h3 className="font-bold text-gray-800 mb-4 flex items-center gap-2">
                            <Filter size={20} /> Configuración Informe
                        </h3>
                        
                        <div className="space-y-4">
                            <div>
                                <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Tipo de Informe</label>
                                <div className="flex bg-gray-100 rounded p-1">
                                    <button 
                                        onClick={() => setReportType('ENTRADAS')}
                                        className={`flex-1 py-2 text-sm font-bold rounded ${reportType === 'ENTRADAS' ? 'bg-primary text-white shadow' : 'text-gray-600 hover:bg-gray-200'}`}
                                    >
                                        Entradas (Stock)
                                    </button>
                                    <button 
                                        onClick={() => setReportType('SALIDAS')}
                                        className={`flex-1 py-2 text-sm font-bold rounded ${reportType === 'SALIDAS' ? 'bg-primary text-white shadow' : 'text-gray-600 hover:bg-gray-200'}`}
                                    >
                                        Salidas (Reparto)
                                    </button>
                                </div>
                            </div>

                            <div>
                                <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Frecuencia</label>
                                <select 
                                    className="w-full border-2 border-gray-300 p-2 rounded focus:border-primary text-sm"
                                    value={frequency}
                                    onChange={(e) => setFrequency(e.target.value as Frequency)}
                                >
                                    <option value="MENSUAL">Mensual</option>
                                    <option value="DIARIO">Diaria</option>
                                </select>
                            </div>

                            <div>
                                <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Agrupación</label>
                                <select 
                                    className="w-full border-2 border-gray-300 p-2 rounded focus:border-primary text-sm"
                                    value={groupBy}
                                    onChange={(e) => setGroupBy(e.target.value as GroupBy)}
                                >
                                    <option value="ALIMENTO">Por Alimento (Detallado)</option>
                                    <option value="TOTAL">Totales (Resumen)</option>
                                </select>
                            </div>

                            <div>
                                <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Filtrar Producto</label>
                                <select 
                                    className="w-full border-2 border-gray-300 p-2 rounded focus:border-primary text-sm"
                                    value={selectedFoodId}
                                    onChange={(e) => setSelectedFoodId(e.target.value)}
                                >
                                    <option value="ALL">-- Todos los productos --</option>
                                    {inventory.map(item => (
                                        <option key={item.id} value={item.id}>{item.nombre}</option>
                                    ))}
                                </select>
                            </div>

                            <button 
                                onClick={handlePrintReport}
                                className="w-full bg-accent text-primary font-bold py-3 rounded-lg shadow hover:bg-yellow-500 flex items-center justify-center gap-2 mt-4"
                            >
                                <Printer size={20} /> Imprimir / Guardar PDF
                            </button>
                        </div>
                    </div>

                    <div className="bg-white p-5 rounded-xl shadow-md border border-gray-200 text-center">
                        <p className="text-gray-500 text-sm font-bold uppercase mb-2">Total Periodo</p>
                        <div className="text-4xl font-black text-primary mb-1">{grandTotal.toFixed(2)} €</div>
                        <div className="text-sm text-gray-600">{totalQty} unidades gestionadas</div>
                    </div>
                </div>

                <div className="lg:col-span-3">
                    <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-100 min-h-[500px] flex flex-col">
                        <h3 className="font-bold text-xl text-gray-800 mb-6 flex items-center gap-2 border-b pb-4">
                            <Table className="text-primary" />
                            {reportType === 'SALIDAS' ? 'Informe de Gastos por Reparto' : 'Informe de Valor de Entradas'}
                        </h3>
                        
                        {groupedData.length > 0 ? (
                            <div className="overflow-x-auto flex-1" id="report-printable-area">
                                <table className="w-full text-sm text-left border-collapse">
                                    <thead>
                                        <tr className="bg-gray-100 text-gray-700 uppercase text-xs">
                                            <th className="p-3 border-b-2 border-gray-300">Periodo / Fecha</th>
                                            {groupBy === 'ALIMENTO' && <th className="p-3 border-b-2 border-gray-300">Producto</th>}
                                            <th className="p-3 border-b-2 border-gray-300 text-center">Cantidad</th>
                                            <th className="p-3 border-b-2 border-gray-300 text-right">Total (€)</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-200">
                                        {groupedData.map((row, idx) => {
                                            const [datePart, namePart] = row.label.split(' - ');
                                            return (
                                                <tr key={idx} className="hover:bg-blue-50 transition-colors">
                                                    <td className="p-3 font-medium text-gray-900">{datePart}</td>
                                                    {groupBy === 'ALIMENTO' && <td className="p-3 text-gray-600">{namePart}</td>}
                                                    <td className="p-3 text-center font-mono bg-gray-50">{row.qty}</td>
                                                    <td className="p-3 text-right font-bold text-primary font-mono bg-blue-50/50">
                                                        {row.total.toFixed(2)} €
                                                    </td>
                                                </tr>
                                            );
                                        })}
                                        <tr className="bg-gray-100 font-bold border-t-2 border-gray-300 total-row">
                                            <td className="p-3">TOTAL GLOBAL</td>
                                            {groupBy === 'ALIMENTO' && <td className="p-3"></td>}
                                            <td className="p-3 text-center">{totalQty}</td>
                                            <td className="p-3 text-right text-lg text-primary">{grandTotal.toFixed(2)} €</td>
                                        </tr>
                                    </tbody>
                                </table>
                            </div>
                        ) : (
                            <div className="flex flex-col items-center justify-center flex-1 text-gray-400">
                                <Package size={64} className="mb-4 opacity-20" />
                                <p>No hay datos disponibles para los filtros seleccionados.</p>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};