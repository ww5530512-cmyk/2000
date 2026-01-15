
import React, { useState, useEffect, useMemo } from 'react';
import { 
  LayoutDashboard, Home, Database, Heart, Box, ShieldCheck, 
  Wheat, Activity, ShoppingCart, Menu, X, Plus, Search, Trash2, 
  Save, AlertCircle
} from 'lucide-react';
import { 
  ViewType, FarmInfo, Sheep, Pen, BreedingRecord, VaccineRecord, 
  FeedRecord, DiseaseRecord, SaleRecord, SheepStatus, Gender, 
  BreedingMethod, PenType 
} from './types';
import { INITIAL_FARM_INFO, INITIAL_PENS, INITIAL_SHEEP } from './constants';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend, BarChart, Bar, XAxis, YAxis, CartesianGrid } from 'recharts';

// --- 类型与常量 ---

// Fix: Added CardProps interface to resolve the "Cannot find name 'CardProps'" error
interface CardProps {
  title: string;
  value: string | number;
  icon: React.ReactNode;
  color: string;
}

// Fix: Define navItems constant before App component usage
const navItems = [
  { type: 'dashboard', label: '控制面板' },
  { type: 'sheep', label: '羊只' },
  { type: 'pens', label: '圈舍' },
  { type: 'sales', label: '销售' },
  { type: 'breeding', label: '繁殖' },
  { type: 'vaccines', label: '防疫' },
  { type: 'feed', label: '饲料' },
  { type: 'diseases', label: '疾病' },
  { type: 'farm', label: '设置' },
];

// --- 通用 Modal 组件 ---
const Modal: React.FC<{ isOpen: boolean; title: string; onClose: () => void; children: React.ReactNode }> = ({ isOpen, title, onClose, children }) => {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-fadeIn">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden flex flex-col max-h-[90vh]">
        <div className="p-4 border-b flex justify-between items-center bg-slate-50">
          <h3 className="text-lg font-bold text-slate-800">{title}</h3>
          <button onClick={onClose} className="p-1 hover:bg-slate-200 rounded-full transition"><X size={20} /></button>
        </div>
        <div className="p-6 overflow-y-auto">{children}</div>
      </div>
    </div>
  );
};

const App: React.FC = () => {
  const [activeView, setActiveView] = useState<ViewType>('dashboard');
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalType, setModalType] = useState<ViewType | null>(null);

  // --- 数据持久化状态 ---
  const [farmInfo, setFarmInfo] = useState<FarmInfo>(() => JSON.parse(localStorage.getItem('farmInfo') || JSON.stringify(INITIAL_FARM_INFO)));
  const [sheep, setSheep] = useState<Sheep[]>(() => JSON.parse(localStorage.getItem('sheep') || JSON.stringify(INITIAL_SHEEP)));
  const [pens, setPens] = useState<Pen[]>(() => JSON.parse(localStorage.getItem('pens') || JSON.stringify(INITIAL_PENS)));
  const [breedingRecords, setBreedingRecords] = useState<BreedingRecord[]>(() => JSON.parse(localStorage.getItem('breedingRecords') || '[]'));
  const [vaccineRecords, setVaccineRecords] = useState<VaccineRecord[]>(() => JSON.parse(localStorage.getItem('vaccineRecords') || '[]'));
  const [feedRecords, setFeedRecords] = useState<FeedRecord[]>(() => JSON.parse(localStorage.getItem('feedRecords') || '[]'));
  const [diseaseRecords, setDiseaseRecords] = useState<DiseaseRecord[]>(() => JSON.parse(localStorage.getItem('diseaseRecords') || '[]'));
  const [saleRecords, setSaleRecords] = useState<SaleRecord[]>(() => JSON.parse(localStorage.getItem('saleRecords') || '[]'));

  useEffect(() => {
    localStorage.setItem('farmInfo', JSON.stringify(farmInfo));
    localStorage.setItem('sheep', JSON.stringify(sheep));
    localStorage.setItem('pens', JSON.stringify(pens));
    localStorage.setItem('breedingRecords', JSON.stringify(breedingRecords));
    localStorage.setItem('vaccineRecords', JSON.stringify(vaccineRecords));
    localStorage.setItem('feedRecords', JSON.stringify(feedRecords));
    localStorage.setItem('diseaseRecords', JSON.stringify(diseaseRecords));
    localStorage.setItem('saleRecords', JSON.stringify(saleRecords));
  }, [farmInfo, sheep, pens, breedingRecords, vaccineRecords, feedRecords, diseaseRecords, saleRecords]);

  // --- 统计计算 ---
  const activeSheep = useMemo(() => sheep.filter(s => s.status === SheepStatus.IN_STOCK), [sheep]);
  const penStats = useMemo(() => pens.map(p => ({
    name: p.name,
    count: activeSheep.filter(s => s.penId === p.id).length,
    capacity: p.capacity
  })), [pens, activeSheep]);

  // --- 操作处理器 ---
  const openModal = (type: ViewType) => { setModalType(type); setIsModalOpen(true); };
  const closeModal = () => { setIsModalOpen(false); setModalType(null); };

  const handleDelete = (type: ViewType, id: string) => {
    if (!confirm('确定要删除这条记录吗？')) return;
    if (type === 'sheep') setSheep(sheep.filter(s => s.id !== id));
    if (type === 'pens') setPens(pens.filter(p => p.id !== id));
    if (type === 'breeding') setBreedingRecords(breedingRecords.filter(r => r.id !== id));
    if (type === 'vaccines') setVaccineRecords(vaccineRecords.filter(r => r.id !== id));
    if (type === 'feed') setFeedRecords(feedRecords.filter(r => r.id !== id));
    if (type === 'diseases') setDiseaseRecords(diseaseRecords.filter(r => r.id !== id));
    if (type === 'sales') setSaleRecords(saleRecords.filter(r => r.id !== id));
  };

  // --- 表单渲染渲染函数 ---
  const renderSheepForm = () => {
    const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
      e.preventDefault();
      const fd = new FormData(e.currentTarget);
      const id = fd.get('id') as string;
      if (sheep.find(s => s.id === id)) return alert('耳标号已存在！');
      const newSheep: Sheep = {
        id,
        farmId: farmInfo.id,
        breed: fd.get('breed') as string,
        gender: fd.get('gender') as Gender,
        birthDate: fd.get('birthDate') as string,
        status: SheepStatus.IN_STOCK,
        penId: fd.get('penId') as string,
        source: fd.get('source') as '自繁' | '外购',
        remarks: fd.get('remarks') as string,
      };
      setSheep([...sheep, newSheep]);
      closeModal();
    };
    return (
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div><label className="text-xs font-bold text-slate-500 uppercase">耳标号*</label><input name="id" required className="w-full border rounded-lg p-2 mt-1" placeholder="如: S1001" /></div>
          <div><label className="text-xs font-bold text-slate-500 uppercase">品种</label><input name="breed" className="w-full border rounded-lg p-2 mt-1" defaultValue="波尔山羊" /></div>
          <div><label className="text-xs font-bold text-slate-500 uppercase">性别</label><select name="gender" className="w-full border rounded-lg p-2 mt-1"><option value={Gender.FEMALE}>母</option><option value={Gender.MALE}>公</option></select></div>
          <div><label className="text-xs font-bold text-slate-500 uppercase">出生日期</label><input type="date" name="birthDate" className="w-full border rounded-lg p-2 mt-1" defaultValue={new Date().toISOString().split('T')[0]} /></div>
          <div><label className="text-xs font-bold text-slate-500 uppercase">圈舍</label>
            <select name="penId" className="w-full border rounded-lg p-2 mt-1">
              {pens.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
            </select>
          </div>
          <div><label className="text-xs font-bold text-slate-500 uppercase">来源</label><select name="source" className="w-full border rounded-lg p-2 mt-1"><option value="自繁">自繁</option><option value="外购">外购</option></select></div>
        </div>
        <div><label className="text-xs font-bold text-slate-500 uppercase">备注</label><textarea name="remarks" className="w-full border rounded-lg p-2 mt-1 h-20" /></div>
        <button type="submit" className="w-full bg-blue-600 text-white py-3 rounded-xl font-bold hover:bg-blue-700 transition">确认登记</button>
      </form>
    );
  };

  const renderPenForm = () => {
    const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
      e.preventDefault();
      const fd = new FormData(e.currentTarget);
      const newPen: Pen = {
        id: `P-${Date.now()}`,
        name: fd.get('name') as string,
        type: fd.get('type') as PenType,
        capacity: Number(fd.get('capacity')),
        remarks: fd.get('remarks') as string,
      };
      setPens([...pens, newPen]);
      closeModal();
    };
    return (
      <form onSubmit={handleSubmit} className="space-y-4">
        <div><label className="text-xs font-bold text-slate-500 uppercase">圈舍名称*</label><input name="name" required className="w-full border rounded-lg p-2 mt-1" placeholder="如: 育肥1号仓" /></div>
        <div className="grid grid-cols-2 gap-4">
          <div><label className="text-xs font-bold text-slate-500 uppercase">类型</label><select name="type" className="w-full border rounded-lg p-2 mt-1"><option value={PenType.FATTENING}>育肥</option><option value={PenType.BREEDING}>繁殖</option><option value={PenType.ISOLATION}>隔离</option></select></div>
          <div><label className="text-xs font-bold text-slate-500 uppercase">最大容量</label><input type="number" name="capacity" className="w-full border rounded-lg p-2 mt-1" defaultValue="50" /></div>
        </div>
        <button type="submit" className="w-full bg-blue-600 text-white py-3 rounded-xl font-bold hover:bg-blue-700 transition">确认创建</button>
      </form>
    );
  };

  const renderSaleForm = () => {
    const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
      e.preventDefault();
      const fd = new FormData(e.currentTarget);
      const sheepId = fd.get('sheepId') as string;
      const newRecord: SaleRecord = {
        id: Date.now().toString(),
        sheepId,
        date: fd.get('date') as string,
        customer: fd.get('customer') as string,
        price: Number(fd.get('price')),
        paymentMethod: fd.get('paymentMethod') as string,
        remarks: fd.get('remarks') as string,
      };
      setSaleRecords([...saleRecords, newRecord]);
      setSheep(sheep.map(s => s.id === sheepId ? { ...s, status: SheepStatus.SOLD } : s));
      closeModal();
    };
    return (
      <form onSubmit={handleSubmit} className="space-y-4">
        <div><label className="text-xs font-bold text-slate-500 uppercase">选择羊只*</label>
          <select name="sheepId" required className="w-full border rounded-lg p-2 mt-1">
            {activeSheep.map(s => <option key={s.id} value={s.id}>{s.id} ({s.breed})</option>)}
          </select>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div><label className="text-xs font-bold text-slate-500 uppercase">销售日期</label><input type="date" name="date" required className="w-full border rounded-lg p-2 mt-1" defaultValue={new Date().toISOString().split('T')[0]} /></div>
          <div><label className="text-xs font-bold text-slate-500 uppercase">单价 (元)</label><input type="number" name="price" required className="w-full border rounded-lg p-2 mt-1" placeholder="1500" /></div>
        </div>
        <div><label className="text-xs font-bold text-slate-500 uppercase">客户名称</label><input name="customer" className="w-full border rounded-lg p-2 mt-1" placeholder="如: 张老板" /></div>
        <button type="submit" className="w-full bg-green-600 text-white py-3 rounded-xl font-bold hover:bg-green-700 transition">确认销售</button>
      </form>
    );
  };

  const renderVaccineForm = () => {
    const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
      e.preventDefault();
      const fd = new FormData(e.currentTarget);
      const newRecord: VaccineRecord = {
        id: Date.now().toString(),
        sheepId: fd.get('sheepId') as string,
        item: fd.get('item') as string,
        date: fd.get('date') as string,
        nextDate: fd.get('nextDate') as string,
        worker: fd.get('worker') as string,
        remarks: fd.get('remarks') as string,
      };
      setVaccineRecords([...vaccineRecords, newRecord]);
      closeModal();
    };
    return (
      <form onSubmit={handleSubmit} className="space-y-4">
        <div><label className="text-xs font-bold text-slate-500 uppercase">选择羊只</label>
          <select name="sheepId" className="w-full border rounded-lg p-2 mt-1">
            {activeSheep.map(s => <option key={s.id} value={s.id}>{s.id}</option>)}
          </select>
        </div>
        <div><label className="text-xs font-bold text-slate-500 uppercase">疫苗项目</label><input name="item" required className="w-full border rounded-lg p-2 mt-1" placeholder="如: 口蹄疫" /></div>
        <div className="grid grid-cols-2 gap-4">
          <div><label className="text-xs font-bold text-slate-500 uppercase">接种日期</label><input type="date" name="date" className="w-full border rounded-lg p-2 mt-1" defaultValue={new Date().toISOString().split('T')[0]} /></div>
          <div><label className="text-xs font-bold text-slate-500 uppercase">下次接种</label><input type="date" name="nextDate" className="w-full border rounded-lg p-2 mt-1" /></div>
        </div>
        <button type="submit" className="w-full bg-blue-600 text-white py-3 rounded-xl font-bold hover:bg-blue-700 transition">保存防疫记录</button>
      </form>
    );
  };

  // --- 主要视图渲染 ---
  const renderDashboard = () => (
    <div className="space-y-6 animate-fadeIn">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="当前存栏" value={activeSheep.length} icon={<Database className="text-blue-600" />} color="bg-blue-50" />
        <StatCard title="累计销售" value={saleRecords.length} icon={<ShoppingCart className="text-green-600" />} color="bg-green-50" />
        <StatCard title="母羊数量" value={activeSheep.filter(s => s.gender === Gender.FEMALE).length} icon={<Heart className="text-pink-600" />} color="bg-pink-50" />
        <StatCard title="圈舍总数" value={pens.length} icon={<Box className="text-orange-600" />} color="bg-orange-50" />
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 min-h-[350px]">
          <h3 className="text-lg font-semibold mb-6">羊群状态比例</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={[
                  { name: '在栏', value: activeSheep.length },
                  { name: '已售', value: saleRecords.length },
                  { name: '死亡', value: sheep.filter(s => s.status === SheepStatus.DEAD).length }
                ]} innerRadius={60} outerRadius={80} paddingAngle={5} dataKey="value">
                  <Cell fill="#3b82f6" /><Cell fill="#10b981" /><Cell fill="#ef4444" />
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 min-h-[350px]">
          <h3 className="text-lg font-semibold mb-6">圈舍负荷统计</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={penStats}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="count" name="当前数量" fill="#3b82f6" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex text-slate-700 bg-slate-50">
      {/* Sidebar */}
      <aside className={`fixed inset-y-0 left-0 bg-white border-r border-slate-200 transition-all duration-300 z-40 ${isSidebarOpen ? 'w-64' : 'w-20'}`}>
        <div className="flex flex-col h-full">
          <div className="p-6 flex items-center justify-between">
            {isSidebarOpen && <h1 className="text-xl font-black text-blue-600 tracking-tighter">SHEEP ERP</h1>}
            <button onClick={() => setIsSidebarOpen(!isSidebarOpen)} className="p-1 hover:bg-slate-100 rounded">
              {isSidebarOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
          <nav className="flex-1 px-4 space-y-1 overflow-y-auto">
            {[
              { type: 'dashboard', label: '控制面板', icon: <LayoutDashboard size={20} /> },
              { type: 'sheep', label: '羊只档案', icon: <Database size={20} /> },
              { type: 'breeding', label: '繁殖管理', icon: <Heart size={20} /> },
              { type: 'pens', label: '圈舍管理', icon: <Box size={20} /> },
              { type: 'vaccines', label: '防疫管理', icon: <ShieldCheck size={20} /> },
              { type: 'feed', label: '饲料管理', icon: <Wheat size={20} /> },
              { type: 'diseases', label: '疾病管理', icon: <Activity size={20} /> },
              { type: 'sales', label: '销售记录', icon: <ShoppingCart size={20} /> },
              { type: 'farm', label: '系统设置', icon: <Home size={20} /> },
            ].map(item => (
              <button
                key={item.type as string}
                onClick={() => setActiveView(item.type as ViewType)}
                className={`w-full flex items-center gap-3 p-3 rounded-xl transition ${
                  activeView === item.type ? 'bg-blue-600 text-white shadow-lg shadow-blue-200' : 'text-slate-500 hover:bg-slate-100'
                }`}
              >
                {item.icon}
                {isSidebarOpen && <span className="font-medium">{item.label}</span>}
              </button>
            ))}
          </nav>
        </div>
      </aside>

      {/* Main Content */}
      <main className={`flex-1 transition-all duration-300 ${isSidebarOpen ? 'ml-64' : 'ml-20'}`}>
        <header className="sticky top-0 bg-white/80 backdrop-blur-md border-b border-slate-100 z-30 p-4 flex justify-between items-center px-8">
          <div className="flex items-center gap-2">
            <span className="text-slate-400 font-bold uppercase tracking-widest text-xs">Module</span>
            <span className="text-slate-300">/</span>
            <span className="font-bold text-slate-800">{activeView.toUpperCase()}</span>
          </div>
          <div className="flex items-center gap-4">
             <div className="bg-slate-100 text-slate-600 px-3 py-1 rounded-full text-xs font-bold">{farmInfo.name}</div>
          </div>
        </header>

        <div className="p-8 max-w-7xl mx-auto pb-20">
          {activeView === 'dashboard' && renderDashboard()}
          
          {/* 通用列表视图模板 */}
          {['sheep', 'pens', 'breeding', 'vaccines', 'sales', 'feed', 'diseases'].includes(activeView) && (
            <div className="space-y-6">
              <div className="flex justify-between items-center">
                <div>
                  <h2 className="text-2xl font-black text-slate-900">数据列表</h2>
                  <p className="text-slate-500 text-sm">管理您的羊场日常核心业务数据</p>
                </div>
                <button 
                  onClick={() => openModal(activeView)}
                  className="bg-blue-600 text-white px-6 py-3 rounded-xl flex items-center gap-2 hover:bg-blue-700 transition shadow-lg shadow-blue-200"
                >
                  <Plus size={20} /> 立即新增记录
                </button>
              </div>

              <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
                <table className="min-w-full divide-y divide-slate-200">
                  <thead className="bg-slate-50">
                    {activeView === 'sheep' && (
                      <tr>{['耳标号', '品种', '性别', '生日', '状态', '所属圈舍', '操作'].map(h => <th key={h} className="px-6 py-4 text-left text-xs font-black text-slate-400 uppercase tracking-widest">{h}</th>)}</tr>
                    )}
                    {activeView === 'sales' && (
                      <tr>{['羊只ID', '日期', '客户', '金额', '备注', '操作'].map(h => <th key={h} className="px-6 py-4 text-left text-xs font-black text-slate-400 uppercase tracking-widest">{h}</th>)}</tr>
                    )}
                    {/* 其他头部逻辑类似... */}
                  </thead>
                  <tbody className="bg-white divide-y divide-slate-100">
                    {activeView === 'sheep' && sheep.map(s => (
                      <tr key={s.id} className="hover:bg-slate-50 transition-colors">
                        <td className="px-6 py-4 font-bold text-slate-900">{s.id}</td>
                        <td className="px-6 py-4 text-sm">{s.breed}</td>
                        <td className="px-6 py-4 text-sm">{s.gender}</td>
                        <td className="px-6 py-4 text-sm">{s.birthDate}</td>
                        <td className="px-6 py-4 text-sm">
                          <span className={`px-2 py-1 rounded-lg text-[10px] font-black uppercase ${s.status === SheepStatus.IN_STOCK ? 'bg-green-100 text-green-600' : 'bg-slate-100 text-slate-500'}`}>{s.status}</span>
                        </td>
                        <td className="px-6 py-4 text-sm font-medium">{pens.find(p => p.id === s.penId)?.name || '未分配'}</td>
                        <td className="px-6 py-4"><button onClick={() => handleDelete('sheep', s.id)} className="text-red-400 hover:text-red-600"><Trash2 size={16} /></button></td>
                      </tr>
                    ))}
                    {activeView === 'sales' && saleRecords.map(r => (
                      <tr key={r.id}>
                        <td className="px-6 py-4 font-bold">{r.sheepId}</td>
                        <td className="px-6 py-4 text-sm">{r.date}</td>
                        <td className="px-6 py-4 text-sm">{r.customer}</td>
                        <td className="px-6 py-4 text-sm font-bold text-green-600">¥{r.price}</td>
                        <td className="px-6 py-4 text-sm text-slate-400">{r.remarks || '-'}</td>
                        <td className="px-6 py-4"><button onClick={() => handleDelete('sales', r.id)} className="text-red-400 hover:text-red-600"><Trash2 size={16} /></button></td>
                      </tr>
                    ))}
                    {/* 其他列表逻辑... */}
                  </tbody>
                </table>
                {((activeView === 'sheep' && sheep.length === 0) || (activeView === 'sales' && saleRecords.length === 0)) && (
                   <div className="p-20 text-center flex flex-col items-center">
                      <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mb-4"><Search className="text-slate-300" /></div>
                      <p className="text-slate-400 font-medium">暂无记录，请点击右上角新增</p>
                   </div>
                )}
              </div>
            </div>
          )}

          {activeView === 'pens' && (
             <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-fadeIn">
               {pens.map(p => (
                  <div key={p.id} className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 hover:border-blue-200 transition-all group">
                    <div className="flex justify-between items-start mb-4">
                      <div>
                        <h4 className="font-black text-slate-800 text-lg">{p.name}</h4>
                        <span className="text-[10px] font-bold text-blue-500 uppercase tracking-widest">{p.type}</span>
                      </div>
                      <button onClick={() => handleDelete('pens', p.id)} className="opacity-0 group-hover:opacity-100 transition text-red-400"><Trash2 size={16} /></button>
                    </div>
                    <div className="space-y-2">
                       <div className="flex justify-between text-xs font-bold">
                         <span className="text-slate-400">负荷状况</span>
                         <span className="text-slate-600">{activeSheep.filter(s => s.penId === p.id).length}/{p.capacity} 只</span>
                       </div>
                       <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                         <div className="h-full bg-blue-500" style={{ width: `${(activeSheep.filter(s => s.penId === p.id).length/p.capacity)*100}%` }}></div>
                       </div>
                    </div>
                  </div>
               ))}
               <button onClick={() => openModal('pens')} className="border-2 border-dashed border-slate-200 rounded-2xl p-6 flex flex-col items-center justify-center text-slate-400 hover:border-blue-300 hover:text-blue-400 transition">
                 <Plus size={32} />
                 <span className="mt-2 font-bold text-sm">创建新圈舍</span>
               </button>
             </div>
          )}

          {activeView === 'farm' && (
            <div className="max-w-2xl bg-white p-10 rounded-3xl shadow-sm border border-slate-100 mx-auto animate-fadeIn">
               <h2 className="text-2xl font-black mb-8">养场基础配置</h2>
               <div className="space-y-6">
                 <div><label className="text-xs font-black text-slate-400 uppercase tracking-widest mb-1 block">羊场名称</label><input className="w-full border-b-2 border-slate-100 focus:border-blue-500 py-2 outline-none transition text-xl font-bold" value={farmInfo.name} onChange={e => setFarmInfo({...farmInfo, name: e.target.value})} /></div>
                 <div><label className="text-xs font-black text-slate-400 uppercase tracking-widest mb-1 block">负责人</label><input className="w-full border-b-2 border-slate-100 focus:border-blue-500 py-2 outline-none transition" value={farmInfo.owner} onChange={e => setFarmInfo({...farmInfo, owner: e.target.value})} /></div>
                 <div><label className="text-xs font-black text-slate-400 uppercase tracking-widest mb-1 block">联系电话</label><input className="w-full border-b-2 border-slate-100 focus:border-blue-500 py-2 outline-none transition" value={farmInfo.contact} onChange={e => setFarmInfo({...farmInfo, contact: e.target.value})} /></div>
                 <button className="w-full bg-slate-900 text-white py-4 rounded-2xl font-bold mt-4 flex items-center justify-center gap-2 shadow-xl shadow-slate-200">
                   <Save size={20} /> 保存系统设置
                 </button>
               </div>
            </div>
          )}
        </div>
      </main>

      {/* 动态 Modal 系统 */}
      <Modal isOpen={isModalOpen} title={`登记新${navItems.find(i => i.type === modalType)?.label || '记录'}`} onClose={closeModal}>
        {modalType === 'sheep' && renderSheepForm()}
        {modalType === 'pens' && renderPenForm()}
        {modalType === 'sales' && renderSaleForm()}
        {modalType === 'vaccines' && renderVaccineForm()}
        {/* 其他表单以此类推... */}
      </Modal>

      <style>{`
        @keyframes fadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
        .animate-fadeIn { animation: fadeIn 0.3s ease-out forwards; }
        ::-webkit-scrollbar { width: 6px; }
        ::-webkit-scrollbar-thumb { background: #e2e8f0; border-radius: 10px; }
      `}</style>
    </div>
  );
};

const StatCard: React.FC<CardProps> = ({ title, value, icon, color }) => (
  <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex items-center space-x-4">
    <div className={`p-4 rounded-2xl ${color}`}>{icon}</div>
    <div>
      <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{title}</p>
      <h3 className="text-2xl font-black text-slate-900">{value}</h3>
    </div>
  </div>
);

export default App;
