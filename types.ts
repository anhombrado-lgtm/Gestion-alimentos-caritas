export enum UnitType {
    KG = 'Kg',
    LITROS = 'Litros',
    UNIDADES = 'Unidades',
    CAJAS = 'Cajas'
}

export interface Participant {
    id: string;
    nombre: string;
    apellidos: string;
    sicce: string; // Nº SICCE
    parroquia: string;
    dni: string; // DNI/NIE
    unidadFamiliar: number; // Nº unidad Familiar
    telefono: string;
    mayores: number;
    menores: number;
    notas: string;
}

export interface FoodItem {
    id: string;
    nombre: string;
    categoria: string;
    cantidad: number;
    unidad: UnitType;
    caducidad?: string;
    precio: number; // Precio unitario en Euros
}

export interface StockEntry {
    id: string;
    foodId: string;
    nombre: string;
    cantidad: number;
    unidad: UnitType;
    precio: number;
    fecha: string; // YYYY-MM-DD
}

export interface DistributionItem {
    foodId: string;
    cantidad: number;
}

export interface DistributionRecord {
    id: string;
    participantId: string;
    fecha: string;
    items: DistributionItem[];
}

export interface DocumentTemplate {
    id: string;
    name: string;
    content: string; // Simple text content with placeholders like {{NOMBRE}}
}

export enum AppView {
    DASHBOARD = 'DASHBOARD',
    PARTICIPANTS = 'PARTICIPANTS',
    INVENTORY = 'INVENTORY',
    DISTRIBUTION = 'DISTRIBUTION',
    DOCUMENTS = 'DOCUMENTS',
    REPORTS = 'REPORTS'
}