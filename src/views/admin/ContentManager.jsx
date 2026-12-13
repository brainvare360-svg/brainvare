import React, { useState } from 'react';
import { useContent } from '../../context/ContentContext';
import { Save, RefreshCw, Plus, Trash2 } from 'lucide-react';

const ContentManager = () => {
    const { content, updateSection, updateItem } = useContent();
    const [activeTab, setActiveTab] = useState('hero');

    // Simple form field renderer
    const renderField = (key, value, onChange) => {
        if (key === 'id') return null; // Don't edit IDs

        // Large text areas for longer content (only if string)
        if (typeof value === 'string' && value.length > 50) {
            return (
                <div key={key} className="mb-4">
                    <label className="block text-gray-400 text-sm mb-1 capitalize">{key.replace(/([A-Z])/g, ' $1').trim()}</label>
                    <textarea
                        value={value}
                        onChange={(e) => onChange(key, e.target.value)}
                        className="w-full bg-white/5 border border-white/10 rounded-lg p-3 text-white focus:border-red-500 focus:outline-none transition-colors h-32"
                    />
                </div>
            );
        }

        return (
            <div key={key} className="mb-4">
                <label className="block text-gray-400 text-sm mb-1 capitalize">{key.replace(/([A-Z])/g, ' $1').trim()}</label>
                <input
                    type="text"
                    value={value || ""}
                    onChange={(e) => onChange(key, e.target.value)}
                    className="w-full bg-white/5 border border-white/10 rounded-lg p-3 text-white focus:border-red-500 focus:outline-none transition-colors"
                />
            </div>
        );
    };

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <h1 className="text-3xl font-bold text-white">Content Manager</h1>
                <div className="flex gap-2">
                    <button className="flex items-center gap-2 px-4 py-2 bg-white/5 hover:bg-white/10 rounded-lg text-sm font-medium transition-colors">
                        <RefreshCw size={16} /> Reset
                    </button>
                    <button className="flex items-center gap-2 px-4 py-2 bg-red-600 hover:bg-red-700 rounded-lg text-sm font-medium transition-colors">
                        <Save size={16} /> Save Changes
                    </button>
                </div>
            </div>

            {/* Tabs */}
            <div className="flex gap-4 border-b border-white/10 overflow-x-auto pb-1">
                {Object.keys(content).map((key) => (
                    <button
                        key={key}
                        onClick={() => setActiveTab(key)}
                        className={`pb-3 text-sm font-medium capitalize transition-colors border-b-2 whitespace-nowrap px-2 ${activeTab === key ? 'text-red-500 border-red-500' : 'text-gray-400 border-transparent hover:text-white'
                            }`}
                    >
                        {key}
                    </button>
                ))}
            </div>

            {/* Content Area */}
            <div className="bg-[#111] border border-white/5 rounded-2xl p-6">
                {Array.isArray(content[activeTab]) ? (
                    <div className="space-y-6">
                        <div className="flex justify-end">
                            {/* Placeholder for Add Button - doing this cleanly requires Context update first */}
                        </div>
                        {content[activeTab].map((item, index) => (
                            <div key={item.id} className="p-4 border border-white/5 rounded-xl bg-white/[0.02]">
                                <div className="flex justify-between items-start mb-4">
                                    <h3 className="font-semibold text-lg">Item {index + 1}</h3>
                                    {/* Delete button placeholder */}
                                </div>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    {Object.entries(item).map(([k, v]) => renderField(k, v, (field, newVal) => {
                                        updateItem(activeTab, item.id, { [field]: newVal });
                                    }))}
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="max-w-2xl">
                        {Object.entries(content[activeTab]).map(([k, v]) => renderField(k, v, (field, newVal) => {
                            updateSection(activeTab, { [field]: newVal });
                        }))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default ContentManager;
