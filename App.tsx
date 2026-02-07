
import React, { useState, useEffect, useRef } from 'react';
import { 
  Plus, 
  Search, 
  QrCode, 
  Box as BoxIcon, 
  User as UserIcon, 
  Home, 
  MoreHorizontal, 
  ArrowLeft, 
  Package, 
  Tag, 
  Layers,
  Camera,
  LogOut,
  Save,
  Trash2,
  Globe,
  X,
  AlertCircle,
  Sun,
  Moon
} from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { 
  ViewState, 
  User, 
  Box, 
  InventoryObject, 
  Category
} from './types';
import { translations } from './translations';

// --- CONSTANTS ---
const LOCAL_STORAGE_KEY = 'boxindex_data_v1';

// --- SUB-COMPONENTS ---

const Header = ({ title, showBack = false, onBack, actions, isDark }: { title: string, showBack?: boolean, onBack?: () => void, actions?: React.ReactNode, isDark: boolean }) => (
  <header className={`sticky top-0 z-30 border-b px-4 py-5 flex items-center justify-between backdrop-blur-xl ${isDark ? 'bg-gray-900/95 border-gray-800' : 'bg-white/95 border-gray-200'}`}>
    <div className="flex items-center gap-3">
      {showBack && (
        <button onClick={onBack} className={`p-2.5 rounded-full transition-all active:scale-90 ${isDark ? 'hover:bg-gray-800' : 'hover:bg-gray-100'}`}>
          <ArrowLeft className={`w-7 h-7 ${isDark ? 'text-white' : 'text-gray-900'}`} />
        </button>
      )}
      <h1 className={`text-2xl font-black tracking-tight ${isDark ? 'text-white' : 'text-gray-900'}`}>{title}</h1>
    </div>
    <div className="flex items-center gap-2">
      {actions}
    </div>
  </header>
);

const BottomNav = ({ view, setView, t, isDark }: { view: ViewState, setView: (v: ViewState) => void, t: any, isDark: boolean }) => (
  <nav className={`fixed bottom-0 left-0 right-0 border-t flex items-center justify-around py-4 safe-area-bottom z-40 shadow-2xl ${isDark ? 'bg-gray-900 border-gray-800' : 'bg-white border-gray-200'}`}>
    <button onClick={() => setView('DASHBOARD')} className={`flex flex-col items-center gap-1.5 transition-colors ${view === 'DASHBOARD' ? 'text-indigo-500' : isDark ? 'text-gray-500' : 'text-gray-400'}`}>
      <Home className="w-7 h-7" />
      <span className="text-[11px] font-black uppercase tracking-widest">{t.dashboard}</span>
    </button>
    <button onClick={() => setView('SEARCH')} className={`flex flex-col items-center gap-1.5 transition-colors ${view === 'SEARCH' ? 'text-indigo-500' : isDark ? 'text-gray-500' : 'text-gray-400'}`}>
      <Search className="w-7 h-7" />
      <span className="text-[11px] font-black uppercase tracking-widest">{t.search}</span>
    </button>
    <button onClick={() => setView('QR_SCANNER')} className="flex flex-col items-center -mt-12">
      <div className="bg-indigo-600 p-5 rounded-full shadow-[0_10px_30px_rgba(79,70,229,0.5)] border-4 border-white dark:border-gray-900 transition-all active:scale-90 hover:scale-105">
        <QrCode className="w-8 h-8 text-white" />
      </div>
    </button>
    <button onClick={() => setView('PROFILE')} className={`flex flex-col items-center gap-1.5 transition-colors ${view === 'PROFILE' ? 'text-indigo-500' : isDark ? 'text-gray-500' : 'text-gray-400'}`}>
      <UserIcon className="w-7 h-7" />
      <span className="text-[11px] font-black uppercase tracking-widest">{t.profile}</span>
    </button>
  </nav>
);

// Form Label Helper
const Label = ({ children, isDark }: { children: React.ReactNode, isDark: boolean }) => (
  <label className={`block text-sm font-black uppercase tracking-[0.15em] mb-2 px-1 ${isDark ? 'text-indigo-300' : 'text-indigo-600'}`}>
    {children}
  </label>
);

// Form Input Helper
const Input = (props: React.InputHTMLAttributes<HTMLInputElement> & { isDark: boolean }) => {
  const { isDark, ...rest } = props;
  return (
    <input 
      {...rest}
      className={`w-full px-6 py-5 text-xl font-bold rounded-2xl border-2 outline-none focus:ring-4 transition-all placeholder:text-gray-400 
        ${isDark 
          ? 'bg-gray-800 border-gray-700 text-white focus:ring-indigo-900 focus:border-indigo-500' 
          : 'bg-gray-50 border-gray-300 text-gray-900 focus:ring-indigo-100 focus:border-indigo-600'} 
        ${props.className || ''}`}
    />
  );
};

const BoxForm = ({ box, boxes, onSave, onDelete, onCancel, t, isDark }: { 
  box?: Box | null, 
  boxes: Box[], 
  onSave: (data: { name: string, box_number: number, cover_image_url?: string }) => void, 
  onDelete?: () => void, 
  onCancel: () => void,
  t: any,
  isDark: boolean
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [formData, setFormData] = useState({
    name: box?.name || '',
    box_number: box?.box_number || (boxes.length + 1),
    cover_image_url: box?.cover_image_url || '',
  });

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData(p => ({ ...p, cover_image_url: reader.result as string }));
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className={`min-h-screen ${isDark ? 'bg-gray-950' : 'bg-gray-50'}`}>
      <Header title={box ? t.edit : t.add_box} showBack onBack={onCancel} isDark={isDark} />
      <main className="p-6 space-y-10 max-w-lg mx-auto pb-32">
        <div className={`p-6 rounded-[2.5rem] shadow-xl border space-y-8 ${isDark ? 'bg-gray-900 border-gray-800' : 'bg-white border-gray-200'}`}>
          <input 
            type="file" 
            ref={fileInputRef} 
            className="hidden" 
            accept="image/*" 
            onChange={handleFileChange} 
          />
          
          <div className="space-y-3">
            <Label isDark={isDark}>{t.add_photo}</Label>
            <div 
              onClick={() => fileInputRef.current?.click()}
              className={`group relative flex flex-col items-center justify-center border-4 border-dashed rounded-[2rem] h-64 overflow-hidden cursor-pointer active:scale-[0.98] transition-all 
                ${isDark 
                  ? 'border-gray-700 bg-gray-800/50 text-gray-500 hover:border-indigo-500' 
                  : 'border-indigo-100 bg-indigo-50/20 text-indigo-300 hover:border-indigo-300'}`}
            >
              {formData.cover_image_url ? (
                <>
                  <img src={formData.cover_image_url} className="w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-black/20" />
                  <button 
                    onClick={(e) => { e.stopPropagation(); setFormData(p => ({ ...p, cover_image_url: '' })); }}
                    className="absolute top-4 right-4 bg-red-600 text-white p-3 rounded-full shadow-2xl hover:scale-110 transition-all"
                  >
                    <Trash2 className="w-6 h-6" />
                  </button>
                </>
              ) : (
                <>
                  <div className={`p-5 rounded-3xl shadow-lg mb-4 ${isDark ? 'bg-gray-700 text-indigo-400' : 'bg-white text-indigo-600'}`}>
                    <Camera className="w-10 h-10" />
                  </div>
                  <span className="text-lg font-black uppercase tracking-tighter">{t.add_photo}</span>
                </>
              )}
            </div>
          </div>

          <div className="space-y-3">
            <Label isDark={isDark}>{t.box_number}</Label>
            <Input 
              isDark={isDark}
              type="number"
              value={formData.box_number}
              onChange={e => setFormData(p => ({ ...p, box_number: parseInt(e.target.value) || 0 }))}
            />
          </div>

          <div className="space-y-3">
            <Label isDark={isDark}>{t.box_name}</Label>
            <Input 
              isDark={isDark}
              type="text"
              placeholder="e.g. Storage Unit A"
              value={formData.name}
              onChange={e => setFormData(p => ({ ...p, name: e.target.value }))}
            />
          </div>
        </div>

        <div className="space-y-4">
          <button 
            onClick={() => onSave(formData)}
            className="w-full bg-indigo-600 text-white font-black text-xl py-6 rounded-[2rem] flex items-center justify-center gap-4 shadow-2xl shadow-indigo-500/30 active:scale-95 transition-all"
          >
            <Save className="w-7 h-7" /> {t.save}
          </button>
          {box && onDelete && (
            <button 
              onClick={onDelete}
              className={`w-full font-black py-5 rounded-[2rem] border-2 flex items-center justify-center gap-3 active:scale-95 transition-all
                ${isDark ? 'bg-gray-800 text-red-400 border-gray-700' : 'bg-white text-red-600 border-red-50'}`}
            >
              <Trash2 className="w-6 h-6" /> {t.delete}
            </button>
          )}
        </div>
      </main>
    </div>
  );
};

const ObjectForm = ({ obj, objects, onSave, onDelete, onCancel, t, isDark }: { 
  obj?: InventoryObject | null, 
  objects: InventoryObject[], 
  onSave: (data: any) => void, 
  onDelete?: () => void, 
  onCancel: () => void,
  t: any,
  isDark: boolean
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const existingCategories = Array.from(new Set(objects.map(o => o.category_id).filter(Boolean)));

  const [formData, setFormData] = useState({
    name: obj?.name || '',
    description: obj?.description || '',
    quantity: obj?.quantity || 1,
    category_id: obj?.category_id || '',
    tags: obj?.tags || [] as string[],
    photo_url: obj?.photo_url || '',
  });

  const [newTag, setNewTag] = useState('');

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData(p => ({ ...p, photo_url: reader.result as string }));
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className={`min-h-screen ${isDark ? 'bg-gray-950' : 'bg-gray-50'}`}>
      <Header title={obj ? t.edit : t.add_item} showBack onBack={onCancel} isDark={isDark} />
      <main className="p-6 space-y-10 max-w-lg mx-auto pb-40">
        <div className={`p-6 rounded-[2.5rem] shadow-xl border space-y-8 ${isDark ? 'bg-gray-900 border-gray-800' : 'bg-white border-gray-200'}`}>
          <input 
            type="file" 
            ref={fileInputRef} 
            className="hidden" 
            accept="image/*" 
            onChange={handleFileChange} 
          />

          <div className="space-y-3">
            <Label isDark={isDark}>{t.add_photo}</Label>
            <div 
              onClick={() => fileInputRef.current?.click()}
              className={`group relative flex flex-col items-center justify-center border-4 border-dashed rounded-[2rem] h-64 overflow-hidden cursor-pointer active:scale-[0.98] transition-all 
                ${isDark 
                  ? 'border-gray-700 bg-gray-800/50 text-gray-500 hover:border-indigo-500' 
                  : 'border-indigo-100 bg-indigo-50/20 text-indigo-300 hover:border-indigo-300'}`}
            >
              {formData.photo_url ? (
                <>
                  <img src={formData.photo_url} className="w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-black/20" />
                  <button 
                    onClick={(e) => { e.stopPropagation(); setFormData(p => ({ ...p, photo_url: '' })); }}
                    className="absolute top-4 right-4 bg-red-600 text-white p-3 rounded-full shadow-2xl hover:scale-110 transition-all"
                  >
                    <Trash2 className="w-6 h-6" />
                  </button>
                </>
              ) : (
                <>
                  <div className={`p-5 rounded-3xl shadow-lg mb-4 ${isDark ? 'bg-gray-700 text-indigo-400' : 'bg-white text-indigo-600'}`}>
                    <Camera className="w-10 h-10" />
                  </div>
                  <span className="text-lg font-black uppercase tracking-tighter">{t.add_photo}</span>
                </>
              )}
            </div>
          </div>

          <div className="space-y-3">
            <Label isDark={isDark}>{t.item_name}</Label>
            <Input 
              isDark={isDark}
              type="text"
              placeholder="e.g. Tools, Cables, Clothes..."
              value={formData.name}
              onChange={e => setFormData(p => ({ ...p, name: e.target.value }))}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-3">
              <Label isDark={isDark}>{t.quantity}</Label>
              <Input 
                isDark={isDark}
                type="number"
                value={formData.quantity}
                onChange={e => setFormData(p => ({ ...p, quantity: parseInt(e.target.value) || 0 }))}
              />
            </div>
            
            <div className="space-y-3">
              <Label isDark={isDark}>{t.category}</Label>
              <div className="relative">
                <Input 
                  isDark={isDark}
                  list="object-categories"
                  type="text"
                  placeholder={t.type_category}
                  value={formData.category_id}
                  onChange={e => setFormData(p => ({ ...p, category_id: e.target.value }))}
                  className="pr-12"
                />
                <datalist id="object-categories">
                  {existingCategories.map(cat => (
                    <option key={cat} value={cat} />
                  ))}
                </datalist>
                <Tag className={`absolute right-5 top-1/2 -translate-y-1/2 w-6 h-6 pointer-events-none ${isDark ? 'text-gray-600' : 'text-indigo-300'}`} />
              </div>
            </div>
          </div>

          <div className="space-y-3">
            <Label isDark={isDark}>{t.description}</Label>
            <textarea 
              rows={4}
              placeholder="Detailed notes..."
              value={formData.description}
              onChange={e => setFormData(p => ({ ...p, description: e.target.value }))}
              className={`w-full px-6 py-5 text-lg font-bold rounded-2xl border-2 outline-none focus:ring-4 transition-all resize-none placeholder:text-gray-400 
                ${isDark 
                  ? 'bg-gray-800 border-gray-700 text-white focus:ring-indigo-900 focus:border-indigo-500' 
                  : 'bg-gray-50 border-gray-300 text-gray-900 focus:ring-indigo-100 focus:border-indigo-600'}`}
            />
          </div>

          <div className="space-y-4">
            <Label isDark={isDark}>{t.tags}</Label>
            <div className={`flex flex-wrap gap-3 min-h-[50px] p-4 rounded-[2rem] border-2 border-dashed ${isDark ? 'bg-gray-950 border-gray-800' : 'bg-gray-50 border-gray-200'}`}>
              {formData.tags.length === 0 ? (
                <span className="text-gray-400 font-bold text-sm italic py-2">No tags</span>
              ) : (
                formData.tags.map(tag => (
                  <span key={tag} className="bg-indigo-600 text-white px-4 py-2.5 rounded-2xl text-xs font-black uppercase tracking-widest flex items-center gap-2 shadow-lg animate-in fade-in zoom-in">
                    {tag}
                    <button 
                      onClick={() => setFormData(p => ({ ...p, tags: p.tags.filter(t => t !== tag) }))} 
                      className="bg-white/20 p-1 rounded-full hover:bg-white/40 transition-colors"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </span>
                ))
              )}
            </div>
            <div className="relative">
              <Input 
                isDark={isDark}
                type="text"
                placeholder="Tag + Enter"
                value={newTag}
                onChange={e => setNewTag(e.target.value)}
                onKeyDown={e => {
                  if (e.key === 'Enter' && newTag.trim()) {
                    e.preventDefault();
                    setFormData(p => ({ ...p, tags: [...new Set([...p.tags, newTag.trim()])] }));
                    setNewTag('');
                  }
                }}
                className="text-base"
              />
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <button 
            onClick={() => onSave(formData)}
            className="w-full bg-indigo-600 text-white font-black text-2xl py-7 rounded-[2.5rem] flex items-center justify-center gap-4 shadow-2xl shadow-indigo-500/30 active:scale-95 transition-all"
          >
            <Save className="w-8 h-8" /> {t.save}
          </button>
          {obj && onDelete && (
            <button 
              onClick={onDelete}
              className={`w-full font-black py-5 rounded-[2.5rem] border-2 flex items-center justify-center gap-3 active:scale-95 transition-all
                ${isDark ? 'bg-gray-800 text-red-400 border-gray-700' : 'bg-white text-red-600 border-red-50'}`}
            >
              <Trash2 className="w-6 h-6" /> {t.delete}
            </button>
          )}
        </div>
      </main>
    </div>
  );
};

// --- MAIN APP COMPONENT ---

const App: React.FC = () => {
  // --- Global State ---
  const [view, setView] = useState<ViewState>('LOGIN');
  const [user, setUser] = useState<User | null>(null);
  const [lang, setLang] = useState<'en' | 'es'>('es');
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  const [boxes, setBoxes] = useState<Box[]>([]);
  const [objects, setObjects] = useState<InventoryObject[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [activeBoxId, setActiveBoxId] = useState<string | null>(null);
  const [activeObjectId, setActiveObjectId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  const t = translations[lang];
  const isDark = theme === 'dark';

  // --- Initial Data Load ---
  useEffect(() => {
    const savedData = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (savedData) {
      try {
        const { boxes, objects, categories, user, lang, theme } = JSON.parse(savedData);
        setBoxes(boxes || []);
        setObjects(objects || []);
        setCategories(categories || []);
        if (user) {
          setUser(user);
          setView('DASHBOARD');
        }
        if (lang) setLang(lang);
        if (theme) setTheme(theme);
      } catch (e) {
        console.error("Error loading saved data", e);
      }
    }
  }, []);

  // --- Persistence ---
  useEffect(() => {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify({
      boxes,
      objects,
      categories,
      user,
      lang,
      theme
    }));
  }, [boxes, objects, categories, user, lang, theme]);

  // --- Auth Actions ---
  const handleLogin = (email: string) => {
    const newUser = { id: 'u1', email, created_at: new Date().toISOString() };
    setUser(newUser);
    setView('DASHBOARD');
  };

  const handleLogout = () => {
    setUser(null);
    setView('LOGIN');
  };

  const toggleLanguage = () => {
    setLang(prev => prev === 'en' ? 'es' : 'en');
  };

  const toggleTheme = () => {
    setTheme(prev => prev === 'light' ? 'dark' : 'light');
  };

  // --- Helpers ---
  const getBoxObjects = (boxId: string) => objects.filter(o => o.box_id === boxId && !o.is_deleted);
  const getObjectBox = (boxId: string) => boxes.find(b => b.id === boxId);

  // --- Render logic ---

  if (view === 'LOGIN') {
    return (
      <div className={`min-h-screen flex flex-col items-center justify-center p-6 text-center transition-colors duration-500 ${isDark ? 'bg-gray-950' : 'bg-indigo-50'}`}>
        <div className={`w-full max-w-md rounded-[4rem] shadow-2xl p-12 flex flex-col items-center gap-10 border transition-all ${isDark ? 'bg-gray-900 border-gray-800' : 'bg-white border-white'}`}>
          <div className="bg-indigo-600 p-6 rounded-[2rem] shadow-2xl shadow-indigo-500/20 animate-bounce-slow">
            <Package className="w-16 h-16 text-white" />
          </div>
          <div className="space-y-4">
            <h1 className={`text-4xl font-black leading-tight tracking-tighter ${isDark ? 'text-white' : 'text-gray-900'}`}>{t.login_title}</h1>
            <p className="text-gray-500 text-lg font-bold leading-relaxed">{t.login_subtitle}</p>
          </div>
          <div className="w-full space-y-5">
            <div className="space-y-2">
              <label className={`block text-left text-xs font-black uppercase tracking-widest px-2 ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>Demo Account</label>
              <Input isDark={isDark} type="email" placeholder={t.email} defaultValue="demo@boxindex.app" />
            </div>
            <Input isDark={isDark} type="password" placeholder={t.password} defaultValue="123456" />
            <button 
              onClick={() => handleLogin('demo@boxindex.app')}
              className="w-full bg-indigo-600 text-white font-black py-6 rounded-3xl hover:bg-indigo-700 shadow-2xl shadow-indigo-500/40 active:scale-95 transition-all text-2xl mt-4"
            >
              {t.sign_in}
            </button>
          </div>
          <div className="flex gap-6">
            <button onClick={toggleLanguage} className="flex items-center gap-3 text-gray-400 text-sm font-black uppercase tracking-widest hover:text-indigo-500 transition-colors">
              <Globe className="w-6 h-6" /> {lang.toUpperCase()}
            </button>
            <button onClick={toggleTheme} className="flex items-center gap-3 text-gray-400 text-sm font-black uppercase tracking-widest hover:text-indigo-500 transition-colors">
              {isDark ? <Sun className="w-6 h-6" /> : <Moon className="w-6 h-6" />} {isDark ? 'DAY' : 'NIGHT'}
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (view === 'DASHBOARD') {
    const activeBoxes = boxes.filter(b => !b.is_deleted);
    return (
      <div className={`min-h-screen pb-40 transition-colors duration-500 ${isDark ? 'bg-gray-950' : 'bg-gray-50'}`}>
        <Header 
          isDark={isDark}
          title={t.app_name} 
          actions={
            <button onClick={() => setView('CREATE_BOX')} className="bg-indigo-600 text-white p-4 rounded-2xl shadow-xl shadow-indigo-500/20 active:scale-90 transition-all"><Plus className="w-8 h-8" /></button>
          }
        />
        <main className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {activeBoxes.length === 0 ? (
              <div className="col-span-full py-32 flex flex-col items-center text-center">
                <div className={`p-10 rounded-[3rem] shadow-sm mb-8 animate-pulse ${isDark ? 'bg-gray-900' : 'bg-white'}`}>
                  <Package className={`w-24 h-24 ${isDark ? 'text-gray-800' : 'text-gray-100'}`} />
                </div>
                <p className="text-2xl font-black text-gray-400 uppercase tracking-[0.2em] mb-4">{t.no_boxes}</p>
                <button onClick={() => setView('CREATE_BOX')} className="text-white bg-indigo-600 px-10 py-5 rounded-full shadow-2xl shadow-indigo-500/30 font-black text-lg active:scale-95 transition-all">+ {t.add_box}</button>
              </div>
            ) : (
              activeBoxes.sort((a,b) => a.box_number - b.box_number).map(box => (
                <div key={box.id} onClick={() => { setActiveBoxId(box.id); setView('BOX_DETAIL'); }} className={`rounded-[2.5rem] shadow-sm border overflow-hidden cursor-pointer hover:shadow-2xl hover:translate-y-[-6px] transition-all group border-b-[6px] border-b-transparent hover:border-b-indigo-500 ${isDark ? 'bg-gray-900 border-gray-800' : 'bg-white border-gray-100'}`}>
                  <div className={`h-48 flex items-center justify-center relative overflow-hidden ${isDark ? 'bg-gray-800' : 'bg-gray-50'}`}>
                    {box.cover_image_url ? (
                      <img src={box.cover_image_url} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" />
                    ) : (
                      <BoxIcon className={`w-20 h-20 transition-transform duration-500 group-hover:scale-110 ${isDark ? 'text-gray-700' : 'text-gray-200'}`} />
                    )}
                    <div className="absolute top-5 left-5 bg-indigo-600 text-white text-sm font-black px-4 py-2 rounded-2xl shadow-2xl">#{box.box_number}</div>
                  </div>
                  <div className="p-7">
                    <h3 className={`font-black text-2xl truncate mb-2 group-hover:text-indigo-500 transition-colors ${isDark ? 'text-white' : 'text-gray-900'}`}>{box.name}</h3>
                    <div className="flex items-center justify-between mt-5 text-xs font-black uppercase tracking-[0.15em]">
                      <span className="flex items-center gap-2 text-indigo-400"><Layers className="w-5 h-5" />{getBoxObjects(box.id).length} {t.objects}</span>
                      <span className={`px-3 py-1.5 rounded-xl border ${isDark ? 'bg-gray-800 border-gray-700 text-gray-500' : 'bg-gray-50 border-gray-100 text-gray-400'}`}>{new Date(box.updated_at).toLocaleDateString()}</span>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </main>
        <BottomNav view={view} setView={setView} t={t} isDark={isDark} />
      </div>
    );
  }

  if (view === 'BOX_DETAIL' && activeBoxId) {
    const box = boxes.find(b => b.id === activeBoxId);
    if (!box) { setView('DASHBOARD'); return null; }
    const boxObjects = getBoxObjects(activeBoxId);

    return (
      <div className={`min-h-screen pb-40 transition-colors duration-500 ${isDark ? 'bg-gray-950 text-white' : 'bg-white text-gray-900'}`}>
        <Header isDark={isDark} title={`${t.box} #${box.box_number}`} showBack onBack={() => setView('DASHBOARD')} actions={
          <button onClick={() => setView('EDIT_BOX')} className={`p-3 rounded-2xl transition-all ${isDark ? 'text-gray-500 hover:text-white hover:bg-gray-800' : 'text-gray-400 hover:text-gray-900 hover:bg-gray-100'}`}><MoreHorizontal className="w-7 h-7" /></button>
        } />
        
        <div className={`px-6 py-10 border-b-8 ${isDark ? 'bg-gray-900/50 border-gray-900' : 'bg-gradient-to-b from-gray-50 to-white border-gray-50'}`}>
          <div className="flex flex-col md:flex-row gap-8 items-center md:items-start text-center md:text-left">
            <div className={`w-44 h-44 rounded-[3rem] flex items-center justify-center border-8 p-5 shadow-2xl flex-shrink-0 animate-in zoom-in duration-500 ${isDark ? 'bg-white border-gray-800' : 'bg-white border-white'}`}>
              <QRCodeSVG value={`boxindex://${box.id}`} size={140} level="M" />
            </div>
            <div className="flex-1 min-w-0 space-y-6">
              <div>
                <h2 className={`text-4xl font-black leading-none truncate mb-3 ${isDark ? 'text-white' : 'text-gray-900'}`}>{box.name}</h2>
                <div className={`inline-flex items-center gap-2 px-4 py-2 rounded-2xl font-black text-xs uppercase tracking-widest border shadow-sm ${isDark ? 'bg-gray-800 text-indigo-400 border-gray-700' : 'bg-indigo-50 text-indigo-600 border-indigo-100'}`}>
                  <BoxIcon className="w-4 h-4" /> BOX #{box.box_number}
                </div>
              </div>
              <button onClick={() => setView('CREATE_OBJECT')} className="inline-flex items-center gap-3 text-base font-black uppercase tracking-[0.1em] text-white bg-indigo-600 px-10 py-5 rounded-[2rem] shadow-2xl shadow-indigo-500/30 active:scale-95 hover:bg-indigo-700 transition-all">
                <Plus className="w-6 h-6" /> {t.add_item}
              </button>
            </div>
          </div>
        </div>

        <main className="p-6 space-y-8">
          <div className="flex items-center justify-between px-2">
            <h3 className={`text-sm font-black uppercase tracking-[0.2em] flex items-center gap-3 ${isDark ? 'text-indigo-400' : 'text-indigo-600'}`}>
              <span className="w-8 h-1 bg-indigo-600 rounded-full"></span>
              {t.objects}
            </h3>
            <span className={`text-xs font-black px-4 py-2 rounded-full border ${isDark ? 'bg-gray-900 text-indigo-400 border-gray-800' : 'bg-indigo-50 text-indigo-500 border-indigo-100'}`}>{boxObjects.length} TOTAL</span>
          </div>

          <div className="space-y-5">
            {boxObjects.length === 0 ? (
              <div className={`rounded-[3rem] py-24 text-center border-4 border-dashed flex flex-col items-center gap-4 ${isDark ? 'bg-gray-900/30 border-gray-800 text-gray-700' : 'bg-gray-50 border-gray-100 text-gray-300'}`}>
                <AlertCircle className="w-12 h-12 opacity-20" />
                <p className="font-black text-xl tracking-tight uppercase">{t.empty_box}</p>
              </div>
            ) : (
              boxObjects.map(obj => (
                <div key={obj.id} onClick={() => { setActiveObjectId(obj.id); setView('EDIT_OBJECT'); }} className={`p-5 rounded-[2rem] shadow-sm border-2 flex items-center gap-6 cursor-pointer hover:shadow-2xl hover:translate-x-2 transition-all active:scale-[0.98] ${isDark ? 'bg-gray-900 border-gray-800 hover:border-indigo-500' : 'bg-white border-gray-50 hover:border-indigo-400'}`}>
                  <div className={`w-24 h-24 rounded-[1.5rem] overflow-hidden flex items-center justify-center flex-shrink-0 shadow-inner border ${isDark ? 'bg-gray-800 border-gray-700' : 'bg-gray-50 border-gray-100'}`}>
                    {obj.photo_url ? <img src={obj.photo_url} className="w-full h-full object-cover" /> : <Package className={`w-12 h-12 ${isDark ? 'text-gray-700' : 'text-gray-200'}`} />}
                  </div>
                  <div className="flex-1 min-w-0 space-y-3">
                    <h4 className={`font-black text-2xl truncate leading-tight tracking-tight ${isDark ? 'text-white' : 'text-gray-900'}`}>{obj.name}</h4>
                    <div className="flex flex-wrap items-center gap-3">
                      <span className={`flex items-center gap-2 text-[10px] font-black uppercase tracking-widest px-3 py-1.5 rounded-xl border ${isDark ? 'bg-gray-950 text-indigo-300 border-gray-800' : 'bg-gray-50 text-gray-400 border-gray-100'}`}>
                        <Tag className="w-4 h-4 text-indigo-400" />
                        {obj.category_id || 'General'}
                      </span>
                      <span className="bg-indigo-600 text-white text-[10px] font-black uppercase tracking-widest px-4 py-1.5 rounded-xl shadow-lg">
                        x{obj.quantity}
                      </span>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </main>
        <BottomNav view={view} setView={setView} t={t} isDark={isDark} />
      </div>
    );
  }

  if (view === 'CREATE_BOX' || view === 'EDIT_BOX') {
    const isEdit = view === 'EDIT_BOX';
    const box = isEdit ? boxes.find(b => b.id === activeBoxId) : null;
    return (
      <BoxForm 
        isDark={isDark}
        box={box} 
        boxes={boxes} 
        t={t}
        onCancel={() => setView(isEdit ? 'BOX_DETAIL' : 'DASHBOARD')}
        onDelete={() => {
          if (box) {
            setBoxes(prev => prev.map(b => b.id === box.id ? { ...b, is_deleted: true } : b));
            setView('DASHBOARD');
          }
        }}
        onSave={(data) => {
          if (isEdit && box) {
            setBoxes(prev => prev.map(b => b.id === box.id ? { ...b, ...data, updated_at: new Date().toISOString() } : b));
            setView('BOX_DETAIL');
          } else {
            const newBox: Box = {
              id: Math.random().toString(36).substr(2, 9),
              user_id: user?.id || '',
              box_number: data.box_number,
              name: data.name,
              cover_image_url: data.cover_image_url,
              is_deleted: false,
              created_at: new Date().toISOString(),
              updated_at: new Date().toISOString()
            };
            setBoxes(prev => [...prev, newBox]);
            setActiveBoxId(newBox.id);
            setView('BOX_DETAIL');
          }
        }}
      />
    );
  }

  if (view === 'CREATE_OBJECT' || view === 'EDIT_OBJECT') {
    const isEdit = view === 'EDIT_OBJECT';
    const obj = isEdit ? objects.find(o => o.id === activeObjectId) : null;
    return (
      <ObjectForm 
        isDark={isDark}
        obj={obj} 
        objects={objects}
        t={t}
        onCancel={() => setView('BOX_DETAIL')}
        onDelete={() => {
          if (obj) {
            setObjects(prev => prev.map(o => o.id === obj.id ? { ...o, is_deleted: true } : o));
            setView('BOX_DETAIL');
          }
        }}
        onSave={(data) => {
          if (isEdit && obj) {
            setObjects(prev => prev.map(o => o.id === obj.id ? { ...o, ...data, updated_at: new Date().toISOString() } : o));
          } else {
            const newObj: InventoryObject = {
              id: Math.random().toString(36).substr(2, 9),
              box_id: activeBoxId || '',
              user_id: user?.id || '',
              custom_fields: {},
              is_deleted: false,
              created_at: new Date().toISOString(),
              updated_at: new Date().toISOString(),
              ...data
            };
            setObjects(prev => [...prev, newObj]);
          }
          setView('BOX_DETAIL');
        }}
      />
    );
  }

  if (view === 'SEARCH') {
    const results = objects.filter(o => !o.is_deleted && (o.name.toLowerCase().includes(searchQuery.toLowerCase()) || o.description.toLowerCase().includes(searchQuery.toLowerCase()) || o.tags.some(t => t.toLowerCase().includes(searchQuery.toLowerCase()))));
    return (
      <div className={`min-h-screen pb-40 transition-colors duration-500 ${isDark ? 'bg-gray-950' : 'bg-gray-50/50'}`}>
        <header className={`sticky top-0 z-30 border-b px-6 py-8 space-y-6 shadow-sm transition-colors ${isDark ? 'bg-gray-900 border-gray-800' : 'bg-white border-gray-200'}`}>
          <h1 className={`text-4xl font-black tracking-tighter ${isDark ? 'text-white' : 'text-gray-900'}`}>{t.search}</h1>
          <div className="relative">
            <Search className={`absolute left-6 top-1/2 -translate-y-1/2 w-8 h-8 ${isDark ? 'text-gray-700' : 'text-indigo-200'}`} />
            <Input 
              isDark={isDark}
              type="text" 
              autoFocus 
              placeholder="Items, tags, descriptions..." 
              className="pl-16 text-2xl"
              value={searchQuery} 
              onChange={e => setSearchQuery(e.target.value)} 
            />
          </div>
        </header>
        <main className="p-6 space-y-5">
          {searchQuery && results.length === 0 ? (
            <div className="text-center py-24 flex flex-col items-center gap-6">
              <div className={`p-8 rounded-full shadow-xl ${isDark ? 'bg-gray-900 text-gray-800' : 'bg-white text-gray-100'}`}>
                <Search className="w-16 h-16" />
              </div>
              <p className="text-2xl font-black text-gray-400 uppercase tracking-widest">{t.no_results}</p>
            </div>
          ) : results.map(obj => {
            const box = getObjectBox(obj.box_id);
            return (
              <div key={obj.id} onClick={() => { setActiveBoxId(obj.box_id); setView('BOX_DETAIL'); }} className={`p-5 rounded-[2.5rem] shadow-sm border-2 flex items-center gap-6 active:scale-[0.98] transition-all hover:shadow-2xl ${isDark ? 'bg-gray-900 border-gray-800 hover:border-indigo-500' : 'bg-white border-gray-50 hover:border-indigo-200'}`}>
                <div className={`w-24 h-24 rounded-3xl flex items-center justify-center overflow-hidden flex-shrink-0 shadow-inner border ${isDark ? 'bg-gray-800 border-gray-700' : 'bg-gray-50 border-gray-100'}`}>
                  {obj.photo_url ? <img src={obj.photo_url} className="w-full h-full object-cover" /> : <Package className={`w-12 h-12 ${isDark ? 'text-gray-700' : 'text-gray-200'}`} />}
                </div>
                <div className="flex-1 min-w-0 space-y-3">
                  <h4 className={`font-black text-2xl truncate tracking-tight ${isDark ? 'text-white' : 'text-gray-900'}`}>{obj.name}</h4>
                  <div className="flex items-center gap-3">
                    <span className={`text-[10px] font-black uppercase tracking-widest border inline-block px-4 py-2 rounded-2xl shadow-sm ${isDark ? 'bg-gray-950 text-indigo-400 border-gray-800' : 'bg-indigo-50 text-indigo-600 border-indigo-100'}`}>{box ? `#${box.box_number}: ${box.name}` : 'Unknown'}</span>
                  </div>
                </div>
              </div>
            );
          })}
        </main>
        <BottomNav view={view} setView={setView} t={t} isDark={isDark} />
      </div>
    );
  }

  if (view === 'QR_SCANNER') {
    return (
      <div className={`min-h-screen flex flex-col items-center justify-center p-8 text-center transition-colors duration-500 ${isDark ? 'bg-gray-950' : 'bg-black'}`}>
        <button onClick={() => setView('DASHBOARD')} className={`absolute top-12 left-8 p-4 rounded-full transition-all active:scale-90 shadow-2xl border ${isDark ? 'bg-gray-900 border-gray-800 text-white' : 'bg-white/10 border-white/10 text-white'}`}><ArrowLeft className="w-10 h-10" /></button>
        <div className={`w-80 h-80 border-8 rounded-[5rem] relative flex items-center justify-center overflow-hidden backdrop-blur-3xl shadow-2xl ${isDark ? 'bg-gray-900 border-gray-800 shadow-indigo-900/10' : 'bg-white/5 border-white/20 shadow-white/5'}`}>
          <div className="absolute inset-0 bg-indigo-500/10 blur-[60px] animate-pulse"></div>
          <QrCode className="w-48 h-48 opacity-10 text-white" />
          <div className="absolute left-10 right-10 h-2 bg-indigo-500 shadow-[0_0_40px_#6366f1,0_0_10px_#6366f1] animate-scan rounded-full z-10"></div>
        </div>
        <div className="mt-20 space-y-6">
          <p className="text-4xl font-black uppercase tracking-[0.25em] text-indigo-400">{t.scan}</p>
          <p className="text-xl text-gray-400 font-bold max-w-xs mx-auto leading-relaxed">{t.scan_instruction}</p>
        </div>
        <button onClick={() => { if (boxes.length > 0) { setActiveBoxId(boxes[0].id); setView('BOX_DETAIL'); } else setView('DASHBOARD'); }} className="absolute bottom-16 bg-white text-black px-20 py-6 rounded-full font-black uppercase tracking-widest shadow-2xl shadow-white/10 hover:scale-105 active:scale-95 transition-all text-2xl">Simulate Scan</button>
        <style>{`@keyframes scan { 0% { top: 15%; opacity: 0.3; } 50% { opacity: 1; } 100% { top: 85%; opacity: 0.3; } } .animate-scan { animation: scan 3s infinite ease-in-out alternate; }`}</style>
      </div>
    );
  }

  if (view === 'PROFILE') {
    return (
      <div className={`min-h-screen pb-40 transition-colors duration-500 ${isDark ? 'bg-gray-950' : 'bg-gray-50/50'}`}>
        <Header isDark={isDark} title={t.profile} />
        <main className="p-8 space-y-10">
          <div className={`p-16 rounded-[4rem] text-center space-y-8 shadow-2xl border-b-[12px] animate-in slide-in-from-bottom duration-700 
            ${isDark ? 'bg-gray-900 border-gray-800 border-b-indigo-900 shadow-indigo-900/10' : 'bg-white border-gray-100 border-b-indigo-50 shadow-indigo-100/50'}`}>
            <div className={`w-40 h-40 rounded-full mx-auto flex items-center justify-center shadow-inner border-8 
              ${isDark ? 'bg-gray-800 text-indigo-400 border-gray-900' : 'bg-gradient-to-br from-indigo-50 to-white text-indigo-600 border-white'}`}>
              <UserIcon className="w-20 h-20" />
            </div>
            <div>
              <h2 className={`text-4xl font-black leading-tight tracking-tighter ${isDark ? 'text-white' : 'text-gray-900'}`}>{user?.email}</h2>
              <div className="inline-block mt-4 bg-indigo-600 text-white px-6 py-2 rounded-full font-black text-xs uppercase tracking-[0.3em] shadow-lg">Pro Account</div>
            </div>
          </div>
          
          <div className={`rounded-[3rem] shadow-2xl border overflow-hidden divide-y ${isDark ? 'bg-gray-900 border-gray-800 divide-gray-800 shadow-indigo-900/5' : 'bg-white border-gray-100 divide-gray-50 shadow-indigo-100/30'}`}>
            <button onClick={toggleTheme} className={`w-full px-12 py-8 flex items-center justify-between transition-all active:scale-[0.98] group`}>
              <div className="flex items-center gap-6">
                <div className={`p-3 rounded-2xl group-hover:scale-110 transition-transform ${isDark ? 'bg-indigo-950 text-indigo-400' : 'bg-indigo-50 text-indigo-600'}`}>
                  {isDark ? <Sun className="w-7 h-7" /> : <Moon className="w-7 h-7" />}
                </div>
                <span className={`font-black text-2xl tracking-tight ${isDark ? 'text-gray-200' : 'text-gray-700'}`}>{isDark ? t.theme_light : t.theme_dark}</span>
              </div>
            </button>
            <button onClick={toggleLanguage} className={`w-full px-12 py-8 flex items-center justify-between transition-all active:scale-[0.98] group`}>
              <div className="flex items-center gap-6">
                <div className={`p-3 rounded-2xl group-hover:scale-110 transition-transform ${isDark ? 'bg-indigo-950 text-indigo-400' : 'bg-indigo-50 text-indigo-600'}`}>
                  <Globe className="w-7 h-7" />
                </div>
                <span className={`font-black text-2xl tracking-tight ${isDark ? 'text-gray-200' : 'text-gray-700'}`}>Language / Idioma</span>
              </div>
              <span className={`font-black uppercase text-sm tracking-widest px-5 py-2 rounded-2xl border-2 ${isDark ? 'bg-gray-950 text-indigo-400 border-gray-800' : 'bg-indigo-50 text-indigo-600 border-indigo-100'}`}>{lang}</span>
            </button>
            <button onClick={handleLogout} className={`w-full px-12 py-8 flex items-center gap-6 transition-all active:scale-[0.98] group`}>
              <div className={`p-3 rounded-2xl group-hover:scale-110 transition-transform bg-red-500/10 text-red-500`}>
                <LogOut className="w-7 h-7" />
              </div>
              <span className={`font-black text-2xl tracking-tight uppercase text-red-500`}>{t.logout}</span>
            </button>
          </div>

          <div className="text-center p-4">
             <p className="text-[10px] font-black text-gray-500 uppercase tracking-[0.5em]">BoxIndex v1.3.0 • PRO BUILD</p>
          </div>
        </main>
        <BottomNav view={view} setView={setView} t={t} isDark={isDark} />
      </div>
    );
  }

  return (
    <div className={`min-h-screen flex items-center justify-center p-12 transition-colors duration-500 ${isDark ? 'bg-gray-950' : 'bg-white'}`}>
      <div className="flex flex-col items-center gap-6">
        <div className="w-16 h-16 border-8 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
        <span className="font-black text-gray-500 uppercase tracking-[0.3em] text-sm animate-pulse">Initializing Interface...</span>
      </div>
    </div>
  );
};

export default App;
