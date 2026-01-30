import React, { useState, useRef, useEffect } from 'react';
import { MessageCircle, X, Send, Bot } from 'lucide-react';
import { FoodItem, Participant } from '../types';
import { sendMessageToGemini } from '../services/geminiService';

interface ChatbotProps {
    inventory: FoodItem[];
    participants: Participant[];
}

interface Message {
    id: string;
    role: 'user' | 'assistant';
    text: string;
}

export const Chatbot: React.FC<ChatbotProps> = ({ inventory, participants }) => {
    const [isOpen, setIsOpen] = useState(false);
    const [messages, setMessages] = useState<Message[]>([
        { id: '1', role: 'assistant', text: '¡Hola! Soy el asistente de Cáritas. ¿En qué puedo ayudarte hoy con el almacén o los participantes?' }
    ]);
    const [input, setInput] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(() => {
        if (isOpen) scrollToBottom();
    }, [messages, isOpen]);

    const handleSend = async () => {
        if (!input.trim() || isLoading) return;

        const userMsg: Message = { id: Date.now().toString(), role: 'user', text: input };
        setMessages(prev => [...prev, userMsg]);
        setInput('');
        setIsLoading(true);

        const responseText = await sendMessageToGemini(input, inventory, participants);
        
        const aiMsg: Message = { id: (Date.now() + 1).toString(), role: 'assistant', text: responseText };
        setMessages(prev => [...prev, aiMsg]);
        setIsLoading(false);
    };

    return (
        <div className="fixed bottom-6 right-6 z-50">
            {!isOpen && (
                <button 
                    onClick={() => setIsOpen(true)}
                    className="bg-primary hover:bg-blue-800 text-white p-4 rounded-full shadow-lg transition-transform hover:scale-110 flex items-center justify-center border-4 border-white"
                    aria-label="Abrir chat de ayuda"
                >
                    <MessageCircle size={32} />
                </button>
            )}

            {isOpen && (
                <div className="bg-white rounded-xl shadow-2xl w-80 sm:w-96 flex flex-col border-2 border-primary h-[500px]">
                    {/* Header */}
                    <div className="bg-primary text-white p-4 rounded-t-lg flex justify-between items-center">
                        <div className="flex items-center gap-2">
                            <Bot size={24} className="text-accent" />
                            <h3 className="font-bold text-lg">Asistente IA</h3>
                        </div>
                        <button onClick={() => setIsOpen(false)} className="hover:text-accent">
                            <X size={24} />
                        </button>
                    </div>

                    {/* Messages */}
                    <div className="flex-1 overflow-y-auto p-4 bg-gray-50 space-y-4">
                        {messages.map((msg) => (
                            <div key={msg.id} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                                <div className={`max-w-[80%] p-3 rounded-lg ${
                                    msg.role === 'user' 
                                        ? 'bg-primary text-white rounded-br-none' 
                                        : 'bg-white border-2 border-gray-200 text-gray-800 rounded-bl-none'
                                }`}>
                                    {msg.text}
                                </div>
                            </div>
                        ))}
                        {isLoading && (
                            <div className="flex justify-start">
                                <div className="bg-gray-200 p-3 rounded-lg animate-pulse text-gray-600 text-sm">
                                    Escribiendo...
                                </div>
                            </div>
                        )}
                        <div ref={messagesEndRef} />
                    </div>

                    {/* Input */}
                    <div className="p-3 border-t border-gray-200 bg-white rounded-b-lg">
                        <div className="flex gap-2">
                            <input 
                                type="text"
                                value={input}
                                onChange={(e) => setInput(e.target.value)}
                                onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                                placeholder="Escribe aquí..."
                                className="flex-1 border-2 border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:border-primary"
                            />
                            <button 
                                onClick={handleSend}
                                disabled={isLoading}
                                className="bg-accent text-primary font-bold p-2 rounded-lg hover:bg-yellow-500 transition-colors disabled:opacity-50"
                            >
                                <Send size={20} />
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};