import React, { useState, useEffect } from 'react';
import { FileText, Printer, Settings, Upload, Trash2, Plus, Calendar, RefreshCw } from 'lucide-react';
import { Participant, FoodItem, DistributionRecord, DocumentTemplate, StockEntry } from '../types';

interface DocumentsProps {
    participants: Participant[];
    inventory: FoodItem[];
    records: DistributionRecord[];
    stockEntries: StockEntry[];
}

const DEFAULT_TEMPLATES: DocumentTemplate[] = [
    {
        id: '1',
        name: 'Hoja de Entrega Estándar',
        content: `
            <div style="font-family: sans-serif; padding: 20px; max-width: 800px; margin: 0 auto;">
                <h2 style="text-align: center; border-bottom: 2px solid #D32F2F; padding-bottom: 10px; color: #D32F2F;">HOJA DE ENTREGA DE ALIMENTOS</h2>
                <div style="margin-bottom: 20px; background-color: #f3f4f6; padding: 15px; border-radius: 8px;">
                    <p style="margin: 5px 0;"><strong>Fecha de Entrega:</strong> {{FECHA}}</p>
                    <p style="margin: 5px 0;"><strong>Beneficiario:</strong> {{APELLIDOS}}, {{NOMBRE}}</p>
                    <p style="margin: 5px 0;"><strong>DNI/NIE:</strong> {{DNI}} &nbsp;&nbsp; | &nbsp;&nbsp; <strong>SICCE:</strong> {{SICCE}}</p>
                    <p style="margin: 5px 0;"><strong>Unidad Familiar:</strong> {{UNIDAD_FAMILIAR}} miembros ({{MAYORES}} Adultos / {{MENORES}} Menores)</p>
                    <p style="margin: 5px 0;"><strong>Parroquia:</strong> {{PARROQUIA}}</p>
                    <p style="margin: 5px 0; border-top: 1px solid #ddd; padding-top: 5px; margin-top: 5px; font-style: italic;"><strong>Observaciones:</strong> {{NOTAS}}</p>
                </div>
                <h3 style="margin-top: 20px; font-size: 16px;">Detalle Económico de la Entrega</h3>
                <table style="width: 100%; border-collapse: collapse; margin-bottom: 20px; border: 1px solid #ddd;">
                    <thead>
                        <tr style="background-color: #e5e7eb;">
                            <th style="border: 1px solid #999; padding: 8px; text-align: left; width: 60%;">Alimento</th>
                            <th style="border: 1px solid #999; padding: 8px; text-align: center; width: 20%;">Cantidad</th>
                            <th style="border: 1px solid #999; padding: 8px; text-align: right; width: 20%;">Precio (€)</th>
                        </tr>
                    </thead>
                    <tbody>
                        {{ITEMS_ROWS}}
                        <tr style="background-color: #f9fafb; font-weight: bold;">
                            <td colspan="2" style="border: 1px solid #999; padding: 8px; text-align: right;">TOTAL ESTIMADO:</td>
                            <td style="border: 1px solid #999; padding: 8px; text-align: right; color: #D32F2F;">{{TOTAL_PRECIO}} €</td>
                        </tr>
                    </tbody>
                </table>
                <div style="margin-top: 60px; display: flex; justify-content: center;">
                    <div style="text-align: center; width: 60%;">
                        <p style="border-top: 1px solid #000; padding-top: 10px;">Firma del Participante</p>
                    </div>
                </div>
                <p style="margin-top: 40px; font-size: 10px; color: #666; text-align: center;">En cumplimiento del RGPD, sus datos son tratados por Cáritas para la gestión de ayudas.</p>
            </div>
        `
    },
    {
        id: '2',
        name: 'Ficha de Registro',
        content: `
             <div style="font-family: sans-serif; padding: 20px; max-width: 800px; margin: 0 auto; border: 1px solid #ccc;">
                <h1 style="text-align: center; color: #1E3A8A;">FICHA DE PARTICIPANTE</h1>
                <hr />
                <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 20px; margin-top: 20px;">
                    <div>
                        <p><strong>Apellidos:</strong> {{APELLIDOS}}</p>
                        <p><strong>Nombre:</strong> {{NOMBRE}}</p>
                        <p><strong>DNI/NIE:</strong> {{DNI}}</p>
                        <p><strong>Teléfono:</strong> {{TELEFONO}}</p>
                    </div>
                    <div>
                        <p><strong>Nº SICCE:</strong> {{SICCE}}</p>
                        <p><strong>Parroquia:</strong> {{PARROQUIA}}</p>
                        <p><strong>Fecha Alta:</strong> {{FECHA}}</p>
                    </div>
                </div>
                <div style="margin-top: 20px; padding: 10px; background-color: #FFF9C4; border: 1px solid #FBC02D;">
                    <h3>Unidad Familiar</h3>
                    <p>Total Miembros: <strong>{{UNIDAD_FAMILIAR}}</strong></p>
                    <p>Adultos: {{MAYORES}} | Menores: {{MENORES}}</p>
                </div>
                <div style="margin-top: 20px;">
                    <h3>Observaciones / Notas</h3>
                    <p style="border: 1px solid #ddd; padding: 10px; min-height: 100px;">{{NOTAS}}</p>
                </div>
            </div>
        `
    },
    {
        id: '3',
        name: 'Listado General de Participantes',
        content: `
            <div style="font-family: sans-serif; padding: 20px; max-width: 1000px; margin: 0 auto;">
                <h1 style="text-align: center; color: #1E3A8A; margin-bottom: 20px;">LISTADO GENERAL DE PARTICIPANTES</h1>
                <p style="text-align: right; margin-bottom: 20px;"><strong>Fecha del Listado:</strong> {{FECHA}}</p>
                
                <table style="width: 100%; border-collapse: collapse; font-size: 12px;">
                    <thead>
                        <tr style="background-color: #1E3A8A; color: white;">
                            <th style="border: 1px solid #ccc; padding: 8px; text-align: left;">Apellidos, Nombre</th>
                            <th style="border: 1px solid #ccc; padding: 8px;">Teléfono</th>
                            <th style="border: 1px solid #ccc; padding: 8px;">U.F.</th>
                            <th style="border: 1px solid #ccc; padding: 8px;">Menores</th>
                            <th style="border: 1px solid #ccc; padding: 8px;">Parroquia</th>
                            <th style="border: 1px solid #ccc; padding: 8px;">Observaciones</th>
                            <th style="border: 1px solid #ccc; padding: 8px; width: 120px;">Cita</th>
                        </tr>
                    </thead>
                    <tbody>
                        {{ALL_PARTICIPANTS_ROWS}}
                    </tbody>
                </table>
            </div>
        `
    },
    {
        id: '4',
        name: 'Informe de Inventario (Por Categoría)',
        content: `
            <div style="font-family: sans-serif; padding: 20px; max-width: 800px; margin: 0 auto;">
                <h1 style="text-align: center; color: #D32F2F; margin-bottom: 10px;">INFORME DE INVENTARIO</h1>
                <p style="text-align: center; color: #666; margin-bottom: 30px;">Estado del almacén a fecha: {{FECHA}}</p>
                
                <table style="width: 100%; border-collapse: collapse; font-size: 14px;">
                    <thead>
                        <tr style="background-color: #333; color: white;">
                            <th style="border: 1px solid #ccc; padding: 10px; text-align: left;">Alimento</th>
                            <th style="border: 1px solid #ccc; padding: 10px; text-align: center;">Cantidad</th>
                            <th style="border: 1px solid #ccc; padding: 10px; text-align: center;">Caducidad</th>
                        </tr>
                    </thead>
                    <tbody>
                        {{INVENTORY_ROWS}}
                    </tbody>
                </table>
            </div>
        `
    },
    {
        id: '5',
        name: 'Informe Económico de Entradas (Gastos)',
        content: `
            <div style="font-family: sans-serif; padding: 20px; max-width: 800px; margin: 0 auto;">
                <h1 style="text-align: center; color: #1E3A8A; margin-bottom: 10px;">INFORME DE GASTOS (ENTRADAS)</h1>
                <p style="text-align: center; color: #666; margin-bottom: 30px;">Periodo: {{START_DATE}} al {{END_DATE}}</p>
                
                <table style="width: 100%; border-collapse: collapse; font-size: 13px;">
                    <thead>
                        <tr style="background-color: #1E3A8A; color: white;">
                            <th style="border: 1px solid #ccc; padding: 8px; text-align: left;">Fecha</th>
                            <th style="border: 1px solid #ccc; padding: 8px; text-align: left;">Producto</th>
                            <th style="border: 1px solid #ccc; padding: 8px; text-align: center;">Cantidad</th>
                            <th style="border: 1px solid #ccc; padding: 8px; text-align: right;">Precio Ud.</th>
                            <th style="border: 1px solid #ccc; padding: 8px; text-align: right;">Total</th>
                        </tr>
                    </thead>
                    <tbody>
                        {{ECONOMIC_ENTRIES_ROWS}}
                    </tbody>
                    <tfoot>
                        <tr style="background-color: #f3f4f6; font-weight: bold;">
                            <td colspan="4" style="border: 1px solid #ccc; padding: 8px; text-align: right;">TOTAL GASTO PERIODO:</td>
                            <td style="border: 1px solid #ccc; padding: 8px; text-align: right; color: #D32F2F;">{{TOTAL_AMOUNT}} €</td>
                        </tr>
                    </tfoot>
                </table>
            </div>
        `
    },
    {
        id: '6',
        name: 'Informe Económico de Salidas (Repartos)',
        content: `
            <div style="font-family: sans-serif; padding: 20px; max-width: 800px; margin: 0 auto;">
                <h1 style="text-align: center; color: #D32F2F; margin-bottom: 10px;">INFORME DE SALIDAS (VALOR REPARTIDO)</h1>
                <p style="text-align: center; color: #666; margin-bottom: 30px;">Periodo: {{START_DATE}} al {{END_DATE}}</p>
                
                <table style="width: 100%; border-collapse: collapse; font-size: 13px;">
                    <thead>
                        <tr style="background-color: #D32F2F; color: white;">
                            <th style="border: 1px solid #ccc; padding: 8px; text-align: left;">Fecha</th>
                            <th style="border: 1px solid #ccc; padding: 8px; text-align: left;">Producto</th>
                            <th style="border: 1px solid #ccc; padding: 8px; text-align: center;">Cantidad</th>
                            <th style="border: 1px solid #ccc; padding: 8px; text-align: right;">Precio Ud. (Ref)</th>
                            <th style="border: 1px solid #ccc; padding: 8px; text-align: right;">Valor</th>
                        </tr>
                    </thead>
                    <tbody>
                        {{ECONOMIC_OUTPUTS_ROWS}}
                    </tbody>
                    <tfoot>
                        <tr style="background-color: #f3f4f6; font-weight: bold;">
                            <td colspan="4" style="border: 1px solid #ccc; padding: 8px; text-align: right;">TOTAL VALOR ENTREGADO:</td>
                            <td style="border: 1px solid #ccc; padding: 8px; text-align: right; color: #D32F2F;">{{TOTAL_AMOUNT}} €</td>
                        </tr>
                    </tfoot>
                </table>
            </div>
        `
    }
];

export const Documents: React.FC<DocumentsProps> = ({ participants, inventory, records, stockEntries }) => {
    const [templates, setTemplates] = useState<DocumentTemplate[]>(DEFAULT_TEMPLATES);
    const [selectedTemplateId, setSelectedTemplateId] = useState<string>(DEFAULT_TEMPLATES[0].id);
    const [selectedParticipantId, setSelectedParticipantId] = useState<string>('');
    const [selectedRecordId, setSelectedRecordId] = useState<string>('');
    const [fileError, setFileError] = useState<string | null>(null);

    // Date range for economic reports
    const [startDate, setStartDate] = useState(new Date().toISOString().split('T')[0]);
    const [endDate, setEndDate] = useState(new Date().toISOString().split('T')[0]);

    const activeTemplate = templates.find(t => t.id === selectedTemplateId);
    const selectedParticipant = participants.find(p => p.id === selectedParticipantId);
    
    // Check if current template is economic report
    const isEconomicEntryReport = activeTemplate?.id === '5';
    const isEconomicOutputReport = activeTemplate?.id === '6';
    const isEconomicReport = isEconomicEntryReport || isEconomicOutputReport;

    const parseDate = (dateStr: string) => {
        if (dateStr.includes('/')) {
            const [day, month, year] = dateStr.split('/').map(Number);
            return new Date(year, month - 1, day);
        }
        return new Date(dateStr);
    };

    // Filter records for the selected participant
    const participantRecords = records
        .filter(r => r.participantId === selectedParticipantId)
        .sort((a, b) => b.id.localeCompare(a.id)); 

    const handleParticipantChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        const pId = e.target.value;
        setSelectedParticipantId(pId);
        if (pId) {
            const userRecords = records.filter(r => r.participantId === pId).sort((a, b) => b.id.localeCompare(a.id));
            if (userRecords.length > 0) setSelectedRecordId(userRecords[0].id);
            else setSelectedRecordId('');
        } else {
            setSelectedRecordId('');
        }
    };

    const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
        setFileError(null);
        const file = e.target.files?.[0];
        if (!file) return;
        if (!file.name.endsWith('.html') && !file.name.endsWith('.txt') && !file.name.endsWith('.htm')) {
            setFileError("Por favor sube un archivo .html o .txt.");
            return;
        }
        const reader = new FileReader();
        reader.onload = (ev) => {
            const content = ev.target?.result as string;
            if (content) {
                const newTemplate: DocumentTemplate = {
                    id: Date.now().toString(),
                    name: file.name.split('.')[0],
                    content: content
                };
                setTemplates([...templates, newTemplate]);
                setSelectedTemplateId(newTemplate.id);
            }
        };
        reader.readAsText(file);
    };

    const handleDeleteTemplate = () => {
        if (window.confirm("¿Estás seguro de eliminar esta plantilla?")) {
            const newTemplates = templates.filter(t => t.id !== selectedTemplateId);
            setTemplates(newTemplates);
            if (newTemplates.length > 0) setSelectedTemplateId(newTemplates[0].id);
            else setSelectedTemplateId('');
        }
    };

    const handleRestoreDefaults = () => {
        if (window.confirm("¿Restaurar las plantillas originales?")) {
            setTemplates(DEFAULT_TEMPLATES);
            setSelectedTemplateId(DEFAULT_TEMPLATES[0].id);
        }
    };

    const renderPreview = () => {
        if (!activeTemplate) return <div className="text-gray-500 flex justify-center items-center h-full">No hay plantilla seleccionada.</div>;
        
        let content = activeTemplate.content;
        const selectedRecord = records.find(r => r.id === selectedRecordId);
        
        let dateToUse = new Date().toLocaleDateString('es-ES');
        if (selectedRecord && !content.includes('{{ALL_PARTICIPANTS_ROWS}}') && !isEconomicReport) {
            dateToUse = selectedRecord.fecha;
        }

        const replace = (key: string, value: string | number | undefined) => {
            const regex = new RegExp(`{{${key}}}`, 'g');
            content = content.replace(regex, String(value || ''));
        };

        replace('FECHA', dateToUse);
        replace('START_DATE', new Date(startDate).toLocaleDateString('es-ES'));
        replace('END_DATE', new Date(endDate).toLocaleDateString('es-ES'));

        // --- REPORT LOGIC: ENTRIES ---
        if (content.includes('{{ECONOMIC_ENTRIES_ROWS}}')) {
            const start = new Date(startDate);
            const end = new Date(endDate);
            end.setHours(23, 59, 59);

            let totalAmount = 0;
            const rows = stockEntries
                .filter(e => {
                    const d = parseDate(e.fecha);
                    return d >= start && d <= end;
                })
                .sort((a, b) => parseDate(a.fecha).getTime() - parseDate(b.fecha).getTime())
                .map(entry => {
                    const total = entry.cantidad * entry.precio;
                    totalAmount += total;
                    return `
                        <tr>
                            <td style="border: 1px solid #ccc; padding: 8px;">${parseDate(entry.fecha).toLocaleDateString('es-ES')}</td>
                            <td style="border: 1px solid #ccc; padding: 8px;">${entry.nombre}</td>
                            <td style="border: 1px solid #ccc; padding: 8px; text-align: center;">${entry.cantidad} ${entry.unidad}</td>
                            <td style="border: 1px solid #ccc; padding: 8px; text-align: right;">${entry.precio.toFixed(2)} €</td>
                            <td style="border: 1px solid #ccc; padding: 8px; text-align: right;">${total.toFixed(2)} €</td>
                        </tr>
                    `;
                }).join('');
            
            content = content.replace('{{ECONOMIC_ENTRIES_ROWS}}', rows || '<tr><td colspan="5" style="text-align:center; padding:10px;">No hay registros en este periodo</td></tr>');
            replace('TOTAL_AMOUNT', totalAmount.toFixed(2));
        }

        // --- REPORT LOGIC: OUTPUTS ---
        if (content.includes('{{ECONOMIC_OUTPUTS_ROWS}}')) {
            const start = new Date(startDate);
            const end = new Date(endDate);
            end.setHours(23, 59, 59);

            let totalAmount = 0;
            let rowsStr = '';

            records.filter(r => {
                const d = parseDate(r.fecha);
                return d >= start && d <= end;
            }).forEach(r => {
                r.items.forEach(item => {
                    const food = inventory.find(f => f.id === item.foodId);
                    const name = food ? food.nombre : 'Desconocido';
                    const price = food ? food.precio : 0;
                    const total = item.cantidad * price;
                    totalAmount += total;

                    rowsStr += `
                        <tr>
                            <td style="border: 1px solid #ccc; padding: 8px;">${r.fecha}</td>
                            <td style="border: 1px solid #ccc; padding: 8px;">${name}</td>
                            <td style="border: 1px solid #ccc; padding: 8px; text-align: center;">${item.cantidad}</td>
                            <td style="border: 1px solid #ccc; padding: 8px; text-align: right;">${price.toFixed(2)} €</td>
                            <td style="border: 1px solid #ccc; padding: 8px; text-align: right;">${total.toFixed(2)} €</td>
                        </tr>
                    `;
                });
            });

            content = content.replace('{{ECONOMIC_OUTPUTS_ROWS}}', rowsStr || '<tr><td colspan="5" style="text-align:center; padding:10px;">No hay registros en este periodo</td></tr>');
            replace('TOTAL_AMOUNT', totalAmount.toFixed(2));
        }

        // --- GLOBAL PARTICIPANT LIST LOGIC ---
        if (content.includes('{{ALL_PARTICIPANTS_ROWS}}')) {
            const allRows = participants.map(p => `
                <tr>
                    <td style="border: 1px solid #ccc; padding: 8px;"><strong>${p.apellidos}</strong>, ${p.nombre}</td>
                    <td style="border: 1px solid #ccc; padding: 8px;">${p.telefono}</td>
                    <td style="border: 1px solid #ccc; padding: 8px; text-align: center;">${p.unidadFamiliar}</td>
                    <td style="border: 1px solid #ccc; padding: 8px; text-align: center;">${p.menores}</td>
                    <td style="border: 1px solid #ccc; padding: 8px;">${p.parroquia}</td>
                    <td style="border: 1px solid #ccc; padding: 8px; font-size: 10px; color: #555;">${p.notas || ''}</td>
                    <td style="border: 1px solid #ccc; padding: 4px; text-align: center; vertical-align: middle;">
                        <div style="border-bottom: 1px dashed #ccc; padding-bottom: 4px; margin-bottom: 4px; font-size: 10px; color: #666; font-weight: bold;">DÍA: __________</div>
                        <div style="padding-top: 2px; font-size: 10px; color: #666; font-weight: bold;">HORA: ________</div>
                    </td>
                </tr>
            `).join('');
            content = content.replace('{{ALL_PARTICIPANTS_ROWS}}', allRows);
        }

        // --- INVENTORY REPORT LOGIC (Grouped) ---
        if (content.includes('{{INVENTORY_ROWS}}')) {
            const groupedInventory: Record<string, FoodItem[]> = {};
            inventory.forEach(item => {
                const cat = item.categoria || 'Sin Categoría';
                if (!groupedInventory[cat]) groupedInventory[cat] = [];
                groupedInventory[cat].push(item);
            });
            const sortedCategories = Object.keys(groupedInventory).sort();
            let inventoryRows = '';
            sortedCategories.forEach(category => {
                inventoryRows += `<tr style="background-color: #f3f4f6; font-weight: bold;"><td colspan="3" style="border: 1px solid #ccc; padding: 8px; color: #1E3A8A;">${category.toUpperCase()}</td></tr>`;
                groupedInventory[category].forEach(item => {
                    inventoryRows += `<tr><td style="border: 1px solid #ccc; padding: 8px; padding-left: 20px;">${item.nombre}</td><td style="border: 1px solid #ccc; padding: 8px; text-align: center;">${item.cantidad} ${item.unidad}</td><td style="border: 1px solid #ccc; padding: 8px; text-align: center;">${item.caducidad || '-'}</td></tr>`;
                });
            });
            content = content.replace('{{INVENTORY_ROWS}}', inventoryRows || `<tr><td colspan="3" style="text-align:center;">Vacío</td></tr>`);
        }
        
        // --- SINGLE PARTICIPANT LOGIC ---
        if (selectedParticipant) {
            replace('NOMBRE', selectedParticipant.nombre);
            replace('APELLIDOS', selectedParticipant.apellidos);
            replace('DNI', selectedParticipant.dni);
            replace('SICCE', selectedParticipant.sicce);
            replace('PARROQUIA', selectedParticipant.parroquia);
            replace('UNIDAD_FAMILIAR', selectedParticipant.unidadFamiliar);
            replace('MAYORES', selectedParticipant.mayores);
            replace('MENORES', selectedParticipant.menores);
            replace('TELEFONO', selectedParticipant.telefono);
            replace('NOTAS', selectedParticipant.notas);
        } else {
            if (!content.includes('{{ALL_PARTICIPANTS_ROWS}}') && !content.includes('{{INVENTORY_ROWS}}') && !isEconomicReport) {
                ['NOMBRE', 'APELLIDOS', 'DNI', 'SICCE', 'PARROQUIA', 'TELEFONO', 'NOTAS'].forEach(k => replace(k, `[${k}]`));
                replace('UNIDAD_FAMILIAR', '0'); replace('MAYORES', '0'); replace('MENORES', '0');
            }
        }

        // --- SINGLE DELIVERY ITEMS LOGIC ---
        let itemsRows = '';
        let totalPrecio = 0;
        if (selectedRecord && selectedRecord.items && selectedRecord.items.length > 0) {
            itemsRows = selectedRecord.items.map(item => {
                const food = inventory.find(f => f.id === item.foodId);
                const precio = food?.precio || 0;
                const subtotal = precio * item.cantidad;
                totalPrecio += subtotal;
                return `<tr><td style="border: 1px solid #999; padding: 8px;">${food?.nombre || 'Desconocido'}</td><td style="border: 1px solid #999; padding: 8px; text-align: center;">${item.cantidad} ${food?.unidad || ''}</td><td style="border: 1px solid #999; padding: 8px; text-align: right;">${subtotal.toFixed(2)} €</td></tr>`;
            }).join('');
        }
        replace('TOTAL_PRECIO', totalPrecio.toFixed(2));
        if (content.includes('{{ITEMS_ROWS}}')) {
             const currentRowsCount = selectedRecord ? selectedRecord.items.length : 0;
            const minRows = 8;
            const remainingRows = Math.max(0, minRows - currentRowsCount);
            itemsRows += `<tr><td style="border: 1px solid #999; height: 35px;">&nbsp;</td><td style="border: 1px solid #999;">&nbsp;</td><td style="border: 1px solid #999;">&nbsp;</td></tr>`.repeat(remainingRows);
            replace('ITEMS_ROWS', itemsRows);
        }

        return <div dangerouslySetInnerHTML={{ __html: content }} />;
    };

    const handlePrint = () => {
        const printContent = document.getElementById('document-preview-content');
        if (printContent) {
            const win = window.open('', '', 'height=800,width=900');
            if (win) {
                win.document.write('<html><head><title>Imprimir Documento</title>');
                win.document.write('</head><body style="margin: 0; padding: 20px;">');
                win.document.write(printContent.innerHTML);
                win.document.write('</body></html>');
                win.document.close();
                setTimeout(() => win.print(), 500);
            }
        }
    };

    const isGlobalTemplate = activeTemplate?.content.includes('{{ALL_PARTICIPANTS_ROWS}}') || activeTemplate?.content.includes('{{INVENTORY_ROWS}}');

    return (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-[calc(100vh-12rem)]">
            {/* Sidebar Controls */}
            <div className="bg-white p-6 rounded-lg shadow-md flex flex-col h-full border-l-4 border-primary overflow-y-auto">
                <div className="mb-6">
                    <h3 className="font-bold text-lg text-primary mb-4 flex items-center gap-2">
                        <Settings size={20} /> Configuración
                    </h3>
                    
                    <div className="mb-4">
                        <label className="block text-sm font-bold text-gray-700 mb-2">Seleccionar Plantilla</label>
                        {templates.length > 0 ? (
                            <select 
                                className="w-full border-2 border-gray-300 p-2 rounded focus:border-primary mb-2"
                                value={selectedTemplateId}
                                onChange={(e) => setSelectedTemplateId(e.target.value)}
                            >
                                {templates.map(t => (
                                    <option key={t.id} value={t.id}>{t.name}</option>
                                ))}
                            </select>
                        ) : (
                            <div className="p-3 bg-red-50 border border-red-200 rounded text-sm text-red-600 mb-2">No hay plantillas.</div>
                        )}
                        <div className="flex justify-between items-center text-xs">
                             <button onClick={handleDeleteTemplate} disabled={templates.length === 0} className="text-red-500 hover:text-red-700 flex items-center gap-1 disabled:opacity-50"><Trash2 size={12} /> Eliminar Actual</button>
                            {templates.length === 0 && <button onClick={handleRestoreDefaults} className="text-blue-600 hover:text-blue-800 font-bold flex items-center gap-1"><RefreshCw size={12} /> Restaurar Por Defecto</button>}
                        </div>
                    </div>

                    <div className="mb-6 p-4 bg-gray-50 border border-gray-200 rounded-lg">
                        <label className="block text-sm font-bold text-gray-700 mb-2 flex items-center gap-2"><Upload size={16} /> Importar Plantilla</label>
                        <input type="file" accept=".html,.htm,.txt" onChange={handleImport} className="w-full text-xs text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-xs file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100" />
                        {fileError && <p className="text-xs text-red-500 mt-2 font-bold">{fileError}</p>}
                    </div>

                    {/* Logic for standard templates */}
                    {!isEconomicReport && (
                        <div className="mb-4">
                            <label className="block text-sm font-bold text-gray-700 mb-2">Seleccionar Participante</label>
                            <select 
                                className="w-full border-2 border-gray-300 p-2 rounded focus:border-primary"
                                value={selectedParticipantId}
                                onChange={handleParticipantChange}
                                disabled={isGlobalTemplate}
                            >
                                <option value="">{isGlobalTemplate ? '-- No necesario --' : '-- Seleccionar Persona --'}</option>
                                {participants.map(p => (
                                    <option key={p.id} value={p.id}>{p.apellidos}, {p.nombre}</option>
                                ))}
                            </select>
                            {activeTemplate?.content.includes('{{ALL_PARTICIPANTS_ROWS}}') && <p className="text-xs text-blue-600 mt-1">* Lista completa.</p>}
                            {activeTemplate?.content.includes('{{INVENTORY_ROWS}}') && <p className="text-xs text-blue-600 mt-1">* Inventario completo.</p>}
                        </div>
                    )}

                    {/* Logic for Economic Reports (Date Selectors) */}
                    {isEconomicReport && (
                        <div className="mb-4 bg-yellow-50 p-4 rounded border border-yellow-200 animate-fade-in">
                            <h4 className="font-bold text-sm text-yellow-800 mb-2 flex items-center gap-2">
                                <Calendar size={16} /> Rango de Fechas
                            </h4>
                            <div className="space-y-2">
                                <div>
                                    <label className="block text-xs font-bold text-gray-600">Desde:</label>
                                    <input type="date" value={startDate} onChange={e => setStartDate(e.target.value)} className="w-full border p-1 rounded text-sm"/>
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-gray-600">Hasta:</label>
                                    <input type="date" value={endDate} onChange={e => setEndDate(e.target.value)} className="w-full border p-1 rounded text-sm"/>
                                </div>
                            </div>
                        </div>
                    )}

                    {selectedParticipantId && !isGlobalTemplate && !isEconomicReport && (
                        <div className="mb-4 animate-fade-in bg-blue-50 p-3 rounded border border-blue-200">
                            <label className="block text-sm font-bold text-primary mb-2 flex items-center gap-2"><Calendar size={16} /> Entrega Seleccionada</label>
                            {participantRecords.length > 0 ? (
                                <select className="w-full border-2 border-blue-300 p-2 rounded focus:border-primary text-sm" value={selectedRecordId} onChange={(e) => setSelectedRecordId(e.target.value)}>
                                    {participantRecords.map(r => (<option key={r.id} value={r.id}>{r.fecha} - {r.items.length} productos</option>))}
                                </select>
                            ) : (<div className="text-xs text-red-500 italic p-2 bg-red-50 border border-red-200 rounded">Sin entregas.</div>)}
                        </div>
                    )}
                </div>

                <div className="mt-auto pt-6 border-t border-gray-200">
                    <button onClick={handlePrint} disabled={!activeTemplate} className="w-full bg-accent text-primary font-bold py-3 rounded-lg shadow hover:bg-yellow-500 flex items-center justify-center gap-2 transition-transform active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed">
                        <Printer size={20} /> Imprimir / Guardar PDF
                    </button>
                </div>
            </div>

            {/* Document Preview */}
            <div className="lg:col-span-2 bg-gray-200 p-8 overflow-y-auto rounded-lg border-2 border-gray-300 flex justify-center shadow-inner">
                <div id="document-preview-content" className="bg-white w-full max-w-[21cm] min-h-[29.7cm] shadow-2xl text-black animate-fade-in">
                    {renderPreview()}
                </div>
            </div>
        </div>
    );
}