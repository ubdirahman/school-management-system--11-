'use client';

import { useState } from 'react';
import { SettingsIcon, Palette, Monitor, Save, RefreshCw } from 'lucide-react';
import { useLocalStorage } from '@/hooks/useLocalStorage';
import { useNotification } from '@/components/providers/NotificationProvider';
import { SystemSettings } from '@/types';

const colorThemes = [
  { name: 'Blue Ocean', primary: '#3B82F6', accent: '#1E40AF', sidebar: '#1E3A8A' },
  { name: 'Forest Green', primary: '#10B981', accent: '#047857', sidebar: '#064E3B' },
  { name: 'Purple Dream', primary: '#8B5CF6', accent: '#7C3AED', sidebar: '#5B21B6' },
  { name: 'Sunset Orange', primary: '#F59E0B', accent: '#D97706', sidebar: '#92400E' },
  { name: 'Rose Pink', primary: '#EC4899', accent: '#DB2777', sidebar: '#BE185D' },
  { name: 'Teal Wave', primary: '#14B8A6', accent: '#0D9488', sidebar: '#0F766E' },
  { name: 'Indigo Night', primary: '#6366F1', accent: '#4F46E5', sidebar: '#3730A3' },
  { name: 'Crimson Red', primary: '#EF4444', accent: '#DC2626', sidebar: '#B91C1C' }
];

export default function Settings() {
  const [settings, setSettings] = useLocalStorage<SystemSettings>('systemSettings', {
    schoolName: 'Greenwood High School',
    systemTitle: 'School Management System',
    primaryColor: '#3B82F6',
    accentColor: '#1E40AF',
    sidebarColor: '#1E3A8A',
    theme: 'blue-ocean'
  });

  const [tempSettings, setTempSettings] = useState(settings);
  const { showNotification } = useNotification();

  const handleSave = () => {
    setSettings(tempSettings);
    
    // Apply CSS custom properties
    const root = document.documentElement;
    root.style.setProperty('--primary-color', tempSettings.primaryColor);
    root.style.setProperty('--accent-color', tempSettings.accentColor);
    root.style.setProperty('--sidebar-color', tempSettings.sidebarColor);
    
    showNotification('Settings saved successfully!', 'success');
  };

  const handleReset = () => {
    const defaultSettings = {
      schoolName: 'Greenwood High School',
      systemTitle: 'School Management System',
      primaryColor: '#3B82F6',
      accentColor: '#1E40AF',
      sidebarColor: '#1E3A8A',
      theme: 'blue-ocean'
    };
    setTempSettings(defaultSettings);
    showNotification('Settings reset to default', 'info');
  };

  const applyTheme = (theme: typeof colorThemes[0]) => {
    setTempSettings(prev => ({
      ...prev,
      primaryColor: theme.primary,
      accentColor: theme.accent,
      sidebarColor: theme.sidebar,
      theme: theme.name.toLowerCase().replace(' ', '-')
    }));
  };

  const previewColors = () => {
    const root = document.documentElement;
    root.style.setProperty('--primary-color', tempSettings.primaryColor);
    root.style.setProperty('--accent-color', tempSettings.accentColor);
    root.style.setProperty('--sidebar-color', tempSettings.sidebarColor);
  };

  // Apply preview colors when temp settings change
  React.useEffect(() => {
    previewColors();
  }, [tempSettings.primaryColor, tempSettings.accentColor, tempSettings.sidebarColor]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">System Settings</h1>
          <p className="text-gray-600 dark:text-gray-400">Customize your school management system</p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={handleReset}
            className="flex items-center gap-2 bg-gray-600 text-white px-4 py-2 rounded-lg hover:bg-gray-700 transition-colors"
          >
            <RefreshCw className="w-4 h-4" />
            Reset
          </button>
          <button
            onClick={handleSave}
            className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
          >
            <Save className="w-4 h-4" />
            Save Changes
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* General Settings */}
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
          <div className="flex items-center gap-2 mb-6">
            <SettingsIcon className="w-5 h-5 text-blue-600" />
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white">General Settings</h2>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                School Name
              </label>
              <input
                type="text"
                value={tempSettings.schoolName}
                onChange={(e) => setTempSettings(prev => ({ ...prev, schoolName: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
                placeholder="Enter school name"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                System Title
              </label>
              <input
                type="text"
                value={tempSettings.systemTitle}
                onChange={(e) => setTempSettings(prev => ({ ...prev, systemTitle: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
                placeholder="Enter system title"
              />
            </div>
          </div>
        </div>

        {/* Color Themes */}
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
          <div className="flex items-center gap-2 mb-6">
            <Palette className="w-5 h-5 text-purple-600" />
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white">Color Themes</h2>
          </div>

          <div className="grid grid-cols-2 gap-3">
            {colorThemes.map((theme, index) => (
              <button
                key={index}
                onClick={() => applyTheme(theme)}
                className={`p-3 rounded-lg border-2 transition-all hover:scale-105 ${
                  tempSettings.theme === theme.name.toLowerCase().replace(' ', '-')
                    ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
                    : 'border-gray-200 dark:border-gray-600 hover:border-gray-300'
                }`}
              >
                <div className="flex items-center gap-2 mb-2">
                  <div className="flex gap-1">
                    <div 
                      className="w-3 h-3 rounded-full" 
                      style={{ backgroundColor: theme.primary }}
                    ></div>
                    <div 
                      className="w-3 h-3 rounded-full" 
                      style={{ backgroundColor: theme.accent }}
                    ></div>
                    <div 
                      className="w-3 h-3 rounded-full" 
                      style={{ backgroundColor: theme.sidebar }}
                    ></div>
                  </div>
                </div>
                <p className="text-xs font-medium text-gray-900 dark:text-white">{theme.name}</p>
              </button>
            ))}
          </div>
        </div>

        {/* Custom Colors */}
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
          <div className="flex items-center gap-2 mb-6">
            <Monitor className="w-5 h-5 text-green-600" />
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white">Custom Colors</h2>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Primary Color
              </label>
              <div className="flex gap-2">
                <input
                  type="color"
                  value={tempSettings.primaryColor}
                  onChange={(e) => setTempSettings(prev => ({ ...prev, primaryColor: e.target.value }))}
                  className="w-12 h-10 border border-gray-300 dark:border-gray-600 rounded cursor-pointer"
                />
                <input
                  type="text"
                  value={tempSettings.primaryColor}
                  onChange={(e) => setTempSettings(prev => ({ ...prev, primaryColor: e.target.value }))}
                  className="flex-1 px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Accent Color
              </label>
              <div className="flex gap-2">
                <input
                  type="color"
                  value={tempSettings.accentColor}
                  onChange={(e) => setTempSettings(prev => ({ ...prev, accentColor: e.target.value }))}
                  className="w-12 h-10 border border-gray-300 dark:border-gray-600 rounded cursor-pointer"
                />
                <input
                  type="text"
                  value={tempSettings.accentColor}
                  onChange={(e) => setTempSettings(prev => ({ ...prev, accentColor: e.target.value }))}
                  className="flex-1 px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Sidebar Color
              </label>
              <div className="flex gap-2">
                <input
                  type="color"
                  value={tempSettings.sidebarColor}
                  onChange={(e) => setTempSettings(prev => ({ ...prev, sidebarColor: e.target.value }))}
                  className="w-12 h-10 border border-gray-300 dark:border-gray-600 rounded cursor-pointer"
                />
                <input
                  type="text"
                  value={tempSettings.sidebarColor}
                  onChange={(e) => setTempSettings(prev => ({ ...prev, sidebarColor: e.target.value }))}
                  className="flex-1 px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Preview */}
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-6">Live Preview</h2>
          
          <div className="space-y-4">
            <div className="p-4 rounded-lg" style={{ backgroundColor: tempSettings.primaryColor }}>
              <p className="text-white font-medium">Primary Color Sample</p>
              <p className="text-white/80 text-sm">This is how your primary color looks</p>
            </div>
            
            <div className="p-4 rounded-lg" style={{ backgroundColor: tempSettings.accentColor }}>
              <p className="text-white font-medium">Accent Color Sample</p>
              <p className="text-white/80 text-sm">This is how your accent color looks</p>
            </div>
            
            <div className="p-4 rounded-lg" style={{ backgroundColor: tempSettings.sidebarColor }}>
              <p className="text-white font-medium">Sidebar Color Sample</p>
              <p className="text-white/80 text-sm">This is how your sidebar color looks</p>
            </div>

            <div className="mt-6 p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
              <h3 className="font-medium text-gray-900 dark:text-white">{tempSettings.schoolName}</h3>
              <p className="text-sm text-gray-600 dark:text-gray-400">{tempSettings.systemTitle}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
