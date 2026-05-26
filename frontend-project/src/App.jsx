import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { BrowserRouter as Router, Routes, Route, Link, Navigate } from 'react-router-dom';
import { 
  Users, Building2, LogOut, 
  Edit3, Trash2, Wallet, PlusCircle,
  Eye, EyeOff 
} from 'lucide-react';

// --- 1. SALARIES COMPONENT ---
const Salaries = () => {
  const [salaries, setSalaries] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [payForm, setPayForm] = useState({
    empId: '',
    grossSalary: '',
    month: new Date().toLocaleString('en-us', { month: 'long', year: 'numeric' })
  });

  const fetchData = async () => {
    try {
      const [salRes, empRes] = await Promise.all([
        axios.get('http://localhost:5000/api/salaries'),
        axios.get('http://localhost:5000/api/employees')
      ]);
      setSalaries(salRes.data);
      setEmployees(empRes.data);
    } catch (err) { console.error("Fetch Error:", err); }
  };

  useEffect(() => { fetchData(); }, []);

  // Ibi bice bibara imisoro n'umushahara ako kanya
  const deduction = payForm.grossSalary ? Number(payForm.grossSalary) * 0.10 : 0;
  const netSalary = payForm.grossSalary ? Number(payForm.grossSalary) - deduction : 0;

  const handlePayment = async (e) => {
    e.preventDefault();
    if (!payForm.empId || !payForm.grossSalary) return alert("Hitamo umukozi n'umushahara!");
    
    try {
      await axios.post('http://localhost:5000/api/salaries', {
        employee_id: payForm.empId,
        gross_salary: Number(payForm.grossSalary),
        total_deduction: deduction,
        net_salary: netSalary,
        month: payForm.month
      });
      
      alert("Payment Successful!");
      // Gusukura form no guhita uzana amakuru mashya (Refresh)
      setPayForm({ ...payForm, empId: '', grossSalary: '' });
      fetchData(); 
    } catch (err) { 
        alert("Error: " + (err.response?.data?.message || err.message)); 
    }
  };

  return (
    <div className="space-y-10">
      <div className="bg-white p-8 rounded-[3rem] border-2 border-slate-100 shadow-xl">
        <h2 className="text-xl font-black uppercase italic text-slate-800 mb-6 flex items-center gap-2">
            <PlusCircle className="text-green-500" /> New Payment
        </h2>
        <form onSubmit={handlePayment} className="grid grid-cols-1 md:grid-cols-5 gap-4 items-end">
          <div className="md:col-span-1">
            <label className="text-[9px] font-black uppercase ml-2 text-slate-500">Employee</label>
            <select className="w-full p-4 bg-slate-100 rounded-2xl text-[11px] font-black outline-none border-2 border-transparent focus:border-blue-500"
              value={payForm.empId} onChange={e => setPayForm({...payForm, empId: e.target.value})} required>
              <option value="">-- Choose --</option>
              {employees.map(emp => (
                <option key={emp.e_number} value={emp.e_number}>{emp.first_name} {emp.last_name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="text-[9px] font-black uppercase ml-2 text-slate-500">Gross (RWF)</label>
            <input type="number" className="w-full p-4 bg-slate-50 border-2 rounded-2xl font-bold text-xs outline-none focus:border-blue-500" 
              value={payForm.grossSalary} onChange={e => setPayForm({...payForm, grossSalary: e.target.value})} required />
          </div>
          <div className="bg-red-50 p-4 rounded-2xl text-center border border-red-100">
            <div className="text-[8px] font-black text-red-400">TAX (10%)</div>
            <div className="text-sm font-black text-red-600">-{deduction.toLocaleString()}</div>
          </div>
          <div className="bg-green-50 p-4 rounded-2xl text-center border border-green-100">
            <div className="text-[8px] font-black text-green-400">NET PAID</div>
            <div className="text-sm font-black text-green-700">{netSalary.toLocaleString()}</div>
          </div>
          <button className="p-4 bg-slate-900 text-white rounded-2xl font-black uppercase italic text-[11px] hover:bg-green-600 transition-all shadow-lg active:scale-95">Confirm</button>
        </form>
      </div>

      <div className="bg-white rounded-[2.5rem] border shadow-sm overflow-hidden">
        <div className="p-8 border-b bg-slate-50/50 text-center font-black uppercase italic text-2xl tracking-tighter">Payroll Report</div>
        <table className="w-full text-left">
          <thead className="bg-slate-900 text-white uppercase italic text-[10px]">
            <tr>
              <th className="p-5">Employee</th>
              <th className="p-5 text-right">Gross Salary</th>
              <th className="p-5 text-right text-red-400">Tax</th>
              <th className="p-5 text-right text-green-400">Net Salary</th>
              <th className="p-5 text-center">Month</th>
            </tr>
          </thead>
          <tbody className="divide-y font-bold text-[11px] uppercase">
            {salaries.map((s, i) => (
              <tr key={i} className="hover:bg-slate-50 transition-all">
                <td className="p-5 text-slate-700">{s.employee_name || s.first_name || s.employee_id}</td>
                <td className="p-5 text-right">{Number(s.gross_salary).toLocaleString()} RWF</td>
                <td className="p-5 text-right text-red-600">-{Number(s.total_deduction).toLocaleString()}</td>
                <td className="p-5 text-right text-green-700">{Number(s.net_salary).toLocaleString()} RWF</td>
                <td className="p-5 text-center text-blue-600 italic">{s.month}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

// --- 2. DEPARTMENTS COMPONENT ---
const Departments = () => {
  const [depts, setDepts] = useState([]);
  const [form, setForm] = useState({ code: '', name: 'Car Wash', salary: '' });

  const fetchDepts = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/departments');
      setDepts(res.data);
    } catch (err) { console.error(err); }
  };

  useEffect(() => { fetchDepts(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.post('http://localhost:5000/api/departments', {
        departmentCode: form.code,
        departmentName: form.name,
        grossSalary: form.salary
      });
      fetchDepts();
      setForm({ code: '', name: 'Car Wash', salary: '' });
      alert("Saved!");
    } catch (err) { alert("Error: " + err.message); }
  };

  return (
    <div className="flex flex-col xl:flex-row gap-6">
      <div className="w-full xl:w-80 bg-white p-6 rounded-[2rem] border shadow-sm h-fit">
        <h2 className="text-lg font-black uppercase italic mb-4 text-blue-600">New Dept</h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <input value={form.code} placeholder="Code" className="w-full p-3 bg-slate-50 border rounded-xl font-bold text-xs outline-none focus:border-blue-500" onChange={e => setForm({...form, code: e.target.value.toUpperCase()})} required />
          <select value={form.name} className="w-full p-3 bg-slate-100 rounded-xl text-[10px] font-black outline-none border-2 border-transparent focus:border-blue-500" onChange={e => setForm({...form, name: e.target.value})}>
            <option value="Car Wash">Car Wash</option>
            <option value="Stock">Stock</option>
            <option value="Mechanic">Mechanic</option>
            <option value="Administration Staff">Administration Staff</option>
          </select>
          <input type="number" value={form.salary} placeholder="Gross Salary" className="w-full p-3 bg-slate-50 border rounded-xl font-bold text-xs outline-none focus:border-blue-500" onChange={e => setForm({...form, salary: e.target.value})} required />
          <button className="w-full p-3 rounded-xl font-black text-white bg-slate-900 uppercase italic text-[10px] hover:bg-blue-600 transition-all">Save Dept</button>
        </form>
      </div>
      <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-4">
        {depts.map((d) => (
          <div key={d.departmentCode} className="p-5 bg-white border rounded-[1.5rem] shadow-sm flex justify-between items-center hover:shadow-md transition-all">
            <div><div className="text-blue-600 font-black text-[9px]">{d.departmentCode}</div><div className="font-bold text-slate-700">{d.departmentName}</div></div>
            <div className="font-black text-slate-900 text-xs">{Number(d.grossSalary).toLocaleString()} RWF</div>
          </div>
        ))}
      </div>
    </div>
  );
};

// --- 3. EMPLOYEES COMPONENT ---
const Employees = () => {
  const [employees, setEmployees] = useState([]);
  const [depts, setDepts] = useState([]);
  const [isEditing, setIsEditing] = useState(false);
  const [form, setForm] = useState({ empNo: '', fname: '', lname: '', pos: 'Staff', tel: '', address: '', hdate: '', gen: 'Male', dept: '' });

  const fetchData = async () => {
    try {
      const [empRes, deptRes] = await Promise.all([
        axios.get('http://localhost:5000/api/employees'),
        axios.get('http://localhost:5000/api/departments')
      ]);
      setEmployees(empRes.data);
      setDepts(deptRes.data);
      if(deptRes.data.length > 0 && !form.dept) setForm(prev => ({...prev, dept: deptRes.data[0].departmentCode}));
    } catch (err) { console.error(err); }
  };

  useEffect(() => { fetchData(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const payload = { e_number: form.empNo, first_name: form.fname, last_name: form.lname, position: form.pos, telephone: form.tel, address: form.address, gender: form.gen, hired_date: form.hdate, departmentCode: form.dept };
    try {
      if (isEditing) await axios.put(`http://localhost:5000/api/employees/${form.empNo}`, payload);
      else await axios.post('http://localhost:5000/api/employees', payload);
      resetForm(); fetchData(); alert("Done!");
    } catch (err) { alert("Error: " + err.message); }
  };

  const deleteEmp = async (id) => { if (window.confirm("Delete?")) { await axios.delete(`http://localhost:5000/api/employees/${id}`); fetchData(); } };

  const startEdit = (emp) => {
    setForm({ empNo: emp.e_number, fname: emp.first_name, lname: emp.last_name, pos: emp.position, tel: emp.telephone, address: emp.address, hdate: emp.hired_date ? emp.hired_date.split('T')[0] : '', gen: emp.gender, dept: emp.departmentCode });
    setIsEditing(true);
  };

  const resetForm = () => { 
    setForm({ empNo: '', fname: '', lname: '', pos: 'Staff', tel: '', address: '', hdate: '', gen: 'Male', dept: depts[0]?.departmentCode || '' }); 
    setIsEditing(false); 
  };

  // Iyi function iyungurura inyuti ikareka imibare gusa
  const handleNumberChange = (field, value) => {
    const onlyNums = value.replace(/[^0-9]/g, '');
    setForm({ ...form, [field]: onlyNums });
  };

  return (
    <div className="flex flex-col lg:flex-row gap-6">
      <div className="w-full lg:w-96 bg-white p-6 rounded-[2rem] border shadow-sm h-fit">
        <h2 className="text-lg font-black uppercase italic mb-4 text-blue-600">{isEditing ? "Edit" : "New"} Staff</h2>
        <form onSubmit={handleSubmit} className="space-y-3">
          {/* ID Input - Yakira imibare gusa */}
          <input 
            value={form.empNo} 
            disabled={isEditing} 
            placeholder="ID" 
            className="w-full p-3 bg-slate-50 border rounded-xl font-bold text-xs" 
            onChange={e => handleNumberChange('empNo', e.target.value)} 
            required 
          />
          <div className="grid grid-cols-2 gap-2">
            <input value={form.fname} placeholder="First Name" className="p-3 bg-slate-50 border rounded-xl font-bold text-xs" onChange={e => setForm({...form, fname: e.target.value})} required />
            <input value={form.lname} placeholder="Last Name" className="p-3 bg-slate-50 border rounded-xl font-bold text-xs" onChange={e => setForm({...form, lname: e.target.value})} required />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <select value={form.gen} className="p-3 bg-slate-100 rounded-xl text-[10px] font-black" onChange={e => setForm({...form, gen: e.target.value})}>
                <option value="Male">Male</option><option value="Female">Female</option>
            </select>
          </div>
          {/* Telephone Input - Yakira imibare gusa */}
          <input 
            value={form.tel} 
            placeholder="Telephone" 
            className="w-full p-3 bg-slate-50 border rounded-xl font-bold text-xs" 
            onChange={e => handleNumberChange('tel', e.target.value)} 
            required 
          />
          <input value={form.address} placeholder="Address" className="w-full p-3 bg-slate-50 border rounded-xl font-bold text-xs" onChange={e => setForm({...form, address: e.target.value})} required />
          <input type="date" value={form.hdate} className="w-full p-3 bg-slate-50 border rounded-xl font-bold text-xs" onChange={e => setForm({...form, hdate: e.target.value})} required />
          <select value={form.dept} className="w-full p-3 bg-slate-100 rounded-xl text-[10px] font-black outline-none border-2 border-transparent focus:border-blue-500" onChange={e => setForm({...form, dept: e.target.value})} required>
            <option value="">Dept</option>{depts.map(d => <option key={d.departmentCode} value={d.departmentCode}>{d.departmentName}</option>)}
          </select>
          <button className="w-full p-4 rounded-xl font-black text-white bg-slate-900 uppercase italic text-[10px] hover:bg-blue-600">{isEditing ? "Update" : "Register"}</button>
          {isEditing && <button type="button" onClick={resetForm} className="w-full text-[9px] font-bold text-slate-400">Cancel</button>}
        </form>
      </div>
      <div className="flex-1 bg-white rounded-[2rem] border shadow-sm overflow-hidden h-fit overflow-x-auto">
        <table className="w-full text-left italic">
          <thead className="bg-slate-900 text-white uppercase text-[10px]"><tr className="p-5"><th>Name</th><th>Position</th><th className="text-right">Actions</th></tr></thead>
          <tbody className="divide-y font-bold text-[11px] uppercase">
            {employees.map(emp => (
              <tr key={emp.e_number} className="hover:bg-slate-50 border-b">
                <td className="p-5">{emp.first_name} {emp.last_name}</td>
                <td className="p-5 text-blue-600">{emp.position}</td>
                <td className="p-5 text-right space-x-3">
                  <button onClick={() => startEdit(emp)} className="text-blue-600 hover:scale-125 transition-transform inline-block"><Edit3 size={16}/></button>
                  <button onClick={() => deleteEmp(emp.e_number)} className="text-red-600 hover:scale-125 transition-transform inline-block"><Trash2 size={16}/></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

// --- 4. MAIN APP ---
const App = () => {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [isSignUp, setIsSignUp] = useState(false);
  const [authData, setAuthData] = useState({ username: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);

  const handleAuth = async (e) => {
    e.preventDefault();
    const endpoint = isSignUp ? '/api/register' : '/api/login';
    try {
      const res = await axios.post(`http://localhost:5000${endpoint}`, authData);
      if (isSignUp) { 
        setIsSignUp(false); 
        alert("Account Created!"); 
      } else { 
        setIsLoggedIn(true); 
      }
    } catch (err) { alert("Auth Failed: " + (err.response?.data?.message || "Error")); }
  };

  if (!isLoggedIn) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center p-4 italic font-black uppercase">
        <div className="bg-white p-10 rounded-[3rem] shadow-2xl w-full max-w-md text-center">
          <h2 className="text-3xl mb-8 tracking-tighter text-slate-800">SmartPark <span className="text-blue-600">EPMS</span></h2>
          <form onSubmit={handleAuth} className="space-y-4">
            <input type="text" placeholder="Username" className="w-full p-4 bg-slate-100 rounded-2xl outline-none focus:ring-2 ring-blue-500" onChange={(e) => setAuthData({...authData, username: e.target.value})} required />
            
            <div className="relative w-full">
              <input 
                type={showPassword ? "text" : "password"} 
                placeholder="Password" 
                className="w-full p-4 pr-12 bg-slate-100 rounded-2xl outline-none focus:ring-2 ring-blue-500" 
                onChange={(e) => setAuthData({...authData, password: e.target.value})} 
                required 
              />
              <button 
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-blue-600 transition-colors"
              >
                {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
            </div>

            <button className="w-full text-white p-4 rounded-2xl bg-blue-600 hover:bg-slate-900 transition-all">{isSignUp ? "Register Now" : "Sign In"}</button>
          </form>
          <button onClick={() => setIsSignUp(!isSignUp)} className="mt-6 text-blue-600 text-[10px] hover:underline">
            {isSignUp ? "Already have account? Login" : "Don't have account? Create one"}
          </button>
        </div>
      </div>
    );
  }

  return (
    <Router>
      <div className="flex min-h-screen bg-slate-50 italic">
        {/* Sidebar */}
        <aside className="w-64 bg-slate-900 text-white flex flex-col h-screen sticky top-0 font-black text-[10px] uppercase">
          <div className="p-10 text-2xl text-blue-500 italic tracking-tighter">SmartPark</div>
          <nav className="flex-1 px-4 space-y-2 font-bold">
            <Link to="/employees" className="flex items-center gap-4 p-4 hover:bg-slate-800 rounded-2xl transition-all"><Users size={18}/> Employees</Link>
            <Link to="/departments" className="flex items-center gap-4 p-4 hover:bg-slate-800 rounded-2xl transition-all"><Building2 size={18}/> Depts</Link>
            <Link to="/salary" className="flex items-center gap-4 p-4 hover:bg-slate-800 rounded-2xl text-green-400 transition-all"><Wallet size={18}/> Salary</Link>
          </nav>
          <div className="p-8">
            <button onClick={() => setIsLoggedIn(false)} className="text-red-500 flex items-center gap-2 bg-red-500/10 p-4 rounded-2xl w-full hover:bg-red-500 hover:text-white transition-all"><LogOut size={16}/> Logout</button>
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex-1 p-10 font-bold uppercase overflow-y-auto">
          <Routes>
            <Route path="/" element={
              <div className="p-20 bg-white rounded-[4rem] text-center border shadow-xl">
                <h1 className="text-5xl font-black italic text-slate-800 mb-4">Welcome to EPMS</h1>
                <p className="text-slate-400 text-xs tracking-widest">Employee Payroll Management System</p>
              </div>
            } />
            <Route path="/employees" element={<Employees />} />
            <Route path="/departments" element={<Departments />} />
            <Route path="/salary" element={<Salaries />} />
            <Route path="*" element={<Navigate to="/" />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

export default App;