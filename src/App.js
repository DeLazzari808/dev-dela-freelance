import React, { useState, useEffect, useMemo } from 'react';
import { auth, db } from './firebase';
import {
    onAuthStateChanged,
    createUserWithEmailAndPassword,
    signInWithEmailAndPassword,
    signOut
} from 'firebase/auth';
import {
    collection,
    addDoc,
    query,
    onSnapshot,
    orderBy,
    doc,
    deleteDoc,
    updateDoc,
    where
} from 'firebase/firestore';
import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid } from 'recharts';

const incomeCategories = [
    { value: 'Pagamento de Projeto', label: 'Pagamento de Projeto' },
    { value: 'Adiantamento', label: 'Adiantamento' },
    { value: 'Consultoria', label: 'Consultoria' },
    { value: 'Outras Receitas', label: 'Outras Receitas' },
];
const expenseCategories = [
    { value: 'Software e Assinaturas', label: 'Software e Assinaturas (SaaS)' },
    { value: 'Hardware', label: 'Hardware' },
    { value: 'Marketing e Domínio', label: 'Marketing e Domínio' },
    { value: 'Impostos e Contabilidade', label: 'Impostos e Contabilidade' },
    { value: 'Despesas de Escritório', label: 'Despesas de Escritório' },
    { value: 'Educação e Cursos', label: 'Educação e Cursos' },
    { value: 'Investimentos e Objetivos', label: 'Investimentos e Objetivos' },
    { value: 'Outras Despesas', label: 'Outras Despesas' },
];
const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#A239EA', '#FF4560', '#775DD0'];

const AuthPage = ({ setUser }) => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [isLogin, setIsLogin] = useState(true);
    const [error, setError] = useState('');
    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        try {
            if (isLogin) {
                await signInWithEmailAndPassword(auth, email, password);
            } else {
                await createUserWithEmailAndPassword(auth, email, password);
            }
        } catch (err) {
            setError(err.message.replace('Firebase: ', ''));
        }
    };
    return (
        <div className="flex items-center justify-center min-h-screen bg-gray-900 text-white">
            <div className="w-full max-w-md p-8 space-y-6 bg-gray-800 rounded-lg shadow-lg">
                <div className="text-center">
                    <h1 className="text-3xl font-bold text-teal-400">DevFreela Finance</h1>
                    <p className="text-gray-400">{isLogin ? 'Aceda à sua conta' : 'Crie a sua conta de controlo'}</p>
                </div>
                <form onSubmit={handleSubmit} className="space-y-6">
                    <div>
                        <label className="block text-sm font-medium text-gray-300">Email</label>
                        <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full px-3 py-2 mt-1 text-white bg-gray-700 border border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-teal-400" required />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-300">Senha</label>
                        <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} className="w-full px-3 py-2 mt-1 text-white bg-gray-700 border border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-teal-400" required />
                    </div>
                    {error && <p className="text-sm text-center text-red-500">{error}</p>}
                    <button type="submit" className="w-full py-2 font-semibold text-gray-900 bg-teal-400 rounded-md hover:bg-teal-500 transition-colors">{isLogin ? 'Entrar' : 'Registar'}</button>
                    <p className="text-sm text-center text-gray-400">
                        {isLogin ? 'Não tem uma conta?' : 'Já tem uma conta?'}
                        <button type="button" onClick={() => setIsLogin(!isLogin)} className="ml-1 font-semibold text-teal-400 hover:underline">{isLogin ? 'Registe-se' : 'Faça login'}</button>
                    </p>
                </form>
            </div>
        </div>
    );
};

const TransactionForm = () => {
    const [amount, setAmount] = useState('');
    const [description, setDescription] = useState('');
    const [type, setType] = useState('expense');
    const [category, setCategory] = useState(expenseCategories[0].value);
    const [isSubmitting, setIsSubmitting] = useState(false);
    useEffect(() => {
        if (type === 'expense') setCategory(expenseCategories[0].value);
        else setCategory(incomeCategories[0].value);
    }, [type]);
    const handleSubmit = async (e) => {
        e.preventDefault();
        if(!amount || !description || !auth.currentUser) return;
        setIsSubmitting(true);
        try {
            await addDoc(collection(db, 'transactions'), {
                value: parseFloat(amount), description, type, category,
                createdBy: auth.currentUser.uid, createdAt: new Date(),
            });
            setAmount(''); setDescription('');
        } catch (error) { console.error("Error adding transaction: ", error);
        } finally { setIsSubmitting(false); }
    };
    return (
        <div className="p-6 bg-gray-800 rounded-lg shadow-md h-full">
            <h2 className="text-xl font-bold mb-4 text-white">Nova Transação</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
                <div className="flex items-center space-x-4">
                    <label className="flex items-center"><input type="radio" value="expense" checked={type === 'expense'} onChange={(e) => setType(e.target.value)} className="form-radio h-4 w-4 text-red-500" /><span className="ml-2 text-red-400">Despesa</span></label>
                    <label className="flex items-center"><input type="radio" value="income" checked={type === 'income'} onChange={(e) => setType(e.target.value)} className="form-radio h-4 w-4 text-green-500" /><span className="ml-2 text-green-400">Receita</span></label>
                </div>
                <input type="text" value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Descrição" className="w-full px-3 py-2 text-white bg-gray-700 rounded-md" required />
                <input type="number" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="Valor (R$)" className="w-full px-3 py-2 text-white bg-gray-700 rounded-md" required />
                <select value={category} onChange={(e) => setCategory(e.target.value)} className="w-full px-3 py-2 text-white bg-gray-700 rounded-md">
                    {(type === 'expense' ? expenseCategories : incomeCategories).map(cat => <option key={cat.value} value={cat.value}>{cat.label}</option>)}
                </select>
                <button type="submit" disabled={isSubmitting} className="w-full py-2 font-semibold text-gray-900 bg-teal-400 rounded-md hover:bg-teal-500 disabled:bg-gray-500">{isSubmitting ? 'A adicionar...' : 'Adicionar Transação'}</button>
            </form>
        </div>
    );
};

const ForecastForm = () => {
    const [amount, setAmount] = useState('');
    const [description, setDescription] = useState('');
    const [expectedDate, setExpectedDate] = useState('');
    const handleSubmit = async (e) => {
        e.preventDefault();
        if(!amount || !description || !expectedDate || !auth.currentUser) return;
        try {
            await addDoc(collection(db, 'forecasts'), {
                value: parseFloat(amount), description,
                expectedDate: new Date(expectedDate),
                status: 'Pendente',
                createdBy: auth.currentUser.uid,
            });
            setAmount(''); setDescription(''); setExpectedDate('');
        } catch (error) { console.error("Error adding forecast: ", error); }
    };
    return (
        <div className="p-6 bg-gray-800 rounded-lg shadow-md h-full">
            <h2 className="text-xl font-bold mb-4 text-white">Nova Entrada Prevista</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
                 <input type="text" value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Descrição (ex: Projeto Y)" className="w-full px-3 py-2 text-white bg-gray-700 rounded-md" required />
                 <input type="number" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="Valor (R$)" className="w-full px-3 py-2 text-white bg-gray-700 rounded-md" required />
                 <input type="date" value={expectedDate} onChange={(e) => setExpectedDate(e.target.value)} className="w-full px-3 py-2 text-white bg-gray-700 rounded-md" required />
                 <button type="submit" className="w-full py-2 font-semibold text-gray-900 bg-teal-400 rounded-md hover:bg-teal-500">Adicionar Previsão</button>
            </form>
        </div>
    );
}

const DebtForm = () => {
    const [description, setDescription] = useState('');
    const [totalAmount, setTotalAmount] = useState('');
    const [startDate, setStartDate] = useState('');
    const handleSubmit = async (e) => {
        e.preventDefault();
        if(!totalAmount || !description || !startDate || !auth.currentUser) return;
        try {
            await addDoc(collection(db, 'debts'), {
                totalAmount: parseFloat(totalAmount), description,
                startDate: new Date(startDate),
                status: 'Ativa',
                createdBy: auth.currentUser.uid,
            });
            setTotalAmount(''); setDescription(''); setStartDate('');
        } catch (error) { console.error("Error adding debt: ", error); }
    };
    return (
        <div className="p-6 bg-gray-800 rounded-lg shadow-md h-full">
            <h2 className="text-xl font-bold mb-4 text-white">Nova Dívida</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
                 <input type="text" value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Descrição (ex: Financiamento Equipamento)" className="w-full px-3 py-2 text-white bg-gray-700 rounded-md" required />
                 <input type="number" value={totalAmount} onChange={(e) => setTotalAmount(e.target.value)} placeholder="Valor Total (R$)" className="w-full px-3 py-2 text-white bg-gray-700 rounded-md" required />
                 <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} className="w-full px-3 py-2 text-white bg-gray-700 rounded-md" required />
                 <button type="submit" className="w-full py-2 font-semibold text-gray-900 bg-teal-400 rounded-md hover:bg-teal-500">Adicionar Dívida</button>
            </form>
        </div>
    );
}

const GoalForm = () => {
    const [name, setName] = useState('');
    const [target, setTarget] = useState('');
    const [deadline, setDeadline] = useState('');
    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!name || !target || !auth.currentUser) return;
        try {
            await addDoc(collection(db, 'goals'), {
                name,
                target: parseFloat(target),
                current: 0,
                deadline: deadline ? new Date(deadline) : null,
                createdBy: auth.currentUser.uid,
                createdAt: new Date(),
            });
            setName(''); setTarget(''); setDeadline('');
        } catch (error) { console.error('Error adding goal:', error); }
    };
    return (
        <div className="p-6 bg-gray-800 rounded-lg shadow-md h-full">
            <h2 className="text-xl font-bold mb-4 text-white">Novo Objetivo Financeiro</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
                <input type="text" value={name} onChange={e => setName(e.target.value)} placeholder="Nome do objetivo (ex: PC Novo)" className="w-full px-3 py-2 text-white bg-gray-700 rounded-md" required />
                <input type="number" value={target} onChange={e => setTarget(e.target.value)} placeholder="Valor alvo (R$)" className="w-full px-3 py-2 text-white bg-gray-700 rounded-md" required />
                <div>
                    <label className="block text-sm font-medium text-gray-400 mb-1">Prazo (opcional)</label>
                    <input type="date" value={deadline} onChange={e => setDeadline(e.target.value)} className="w-full px-3 py-2 text-white bg-gray-700 rounded-md" />
                </div>
                <button type="submit" className="w-full py-2 font-semibold text-gray-900 bg-teal-400 rounded-md hover:bg-teal-500">Adicionar Objetivo</button>
            </form>
        </div>
    );
};

const GoalList = ({ goals, balance }) => {
    const handleDelete = async (id) => {
        if (window.confirm('Deseja apagar este objetivo?')) await deleteDoc(doc(db, 'goals', id));
    };
    const handleAddFunds = async (goal) => {
        const amountToAdd = prompt(`Quanto deseja adicionar ao objetivo "${goal.name}"?\nSaldo disponível: R$ ${balance.toFixed(2)}`);
        if (amountToAdd) {
            const amount = parseFloat(amountToAdd);
            if (isNaN(amount) || amount <= 0) {
                alert("Por favor, insira um valor válido.");
                return;
            }
            if (amount > balance) {
                alert("Saldo insuficiente para adicionar este valor.");
                return;
            }
            const newCurrent = (goal.current || 0) + amount;
            await updateDoc(doc(db, 'goals', goal.id), { current: newCurrent });
            await addDoc(collection(db, 'transactions'), {
                value: amount,
                description: `Contribuição para o objetivo: ${goal.name}`,
                type: 'expense',
                category: 'Investimentos e Objetivos',
                createdBy: auth.currentUser.uid,
                createdAt: new Date(),
            });
        }
    };
    return (
        <div className="p-6 bg-gray-800 rounded-lg shadow-md mt-6">
            <h2 className="text-xl font-bold text-white mb-4">Meus Objetivos</h2>
            <div className="space-y-6 max-h-[30rem] overflow-y-auto">
                {goals.length > 0 ? goals.map(goal => {
                    const percent = Math.min(100, ((goal.current || 0) / goal.target) * 100);
                    const isOverdue = goal.deadline && new Date(goal.deadline.seconds ? goal.deadline.seconds * 1000 : goal.deadline) < new Date();
                    return (
                        <div key={goal.id} className="bg-gray-700 p-4 rounded-lg shadow-lg">
                            <div className="flex justify-between items-start mb-2">
                                <div>
                                    <p className="font-bold text-lg text-white">{goal.name}</p>
                                    <p className="text-sm text-gray-300">
                                        R$ {(goal.current || 0).toFixed(2)} / <span className="text-teal-400">R$ {goal.target.toFixed(2)}</span>
                                    </p>
                                    {goal.deadline && (
                                        <p className={`text-xs ${isOverdue && percent < 100 ? 'text-red-400' : 'text-gray-400'}`}>
                                            Prazo: {goal.deadline.seconds ? new Date(goal.deadline.seconds * 1000).toLocaleDateString() : new Date(goal.deadline).toLocaleDateString()}
                                        </p>
                                    )}
                                </div>
                                <button onClick={() => handleDelete(goal.id)} className="text-gray-500 hover:text-red-400 text-xs">Excluir</button>
                            </div>
                            <div className="w-full bg-gray-600 rounded-full h-4 mb-2 overflow-hidden">
                                <div className="bg-teal-400 h-4 rounded-full text-center text-white text-xs font-bold transition-all duration-500" style={{ width: `${percent}%` }}>
                                    {percent.toFixed(0)}%
                                 </div>
                            </div>
                             <button onClick={() => handleAddFunds(goal)} className="mt-2 w-full text-sm bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded">
                                Adicionar Fundos
                            </button>
                        </div>
                    );
                }) : <p className="text-gray-400 text-center py-4">Nenhum objetivo cadastrado.</p>}
            </div>
        </div>
    );
};

const TransactionList = ({ transactions }) => {
    const handleDelete = async (id) => {
        if (window.confirm("Tem a certeza?")) await deleteDoc(doc(db, "transactions", id));
    };
    return (
        <div className="p-6 bg-gray-800 rounded-lg shadow-md mt-6">
            <h2 className="text-xl font-bold text-white mb-4">Histórico de Transações</h2>
            <div className="space-y-3 max-h-[30rem] overflow-y-auto">
                {transactions.length > 0 ? transactions.map((t) => (
                    <div key={t.id} className="flex justify-between items-center p-3 bg-gray-700 rounded-md">
                        <div>
                            <p className="font-semibold text-white">{t.description}</p>
                            <p className="text-xs text-gray-400">{t.category}</p>
                        </div>
                        <div className="flex items-center space-x-3">
                            <span className={`font-bold ${t.type === 'income' ? 'text-green-400' : 'text-red-400'}`}>{t.type === 'income' ? '+' : '-'} R$ {t.value.toFixed(2)}</span>
                            <button onClick={() => handleDelete(t.id)} className="text-gray-500 hover:text-white">X</button>
                        </div>
                    </div>
                )) : <p className="text-gray-400 text-center py-4">Nenhuma transação para este período.</p>}
            </div>
        </div>
    );
};

const ForecastList = ({ forecasts }) => {
    const markAsReceived = async (id) => {
        if (window.confirm("Marcar como recebido? A previsão será apagada da lista.")) {
            await deleteDoc(doc(db, "forecasts", id));
            alert("Previsão recebida! Lembre-se de adicionar a transação correspondente como 'Receita'.");
        }
    };
    return (
        <div className="p-6 bg-gray-800 rounded-lg shadow-md mt-6">
            <h2 className="text-xl font-bold text-white mb-4">Entradas Previstas</h2>
            <div className="space-y-3 max-h-[30rem] overflow-y-auto">
                {forecasts.filter(f => f.status === 'Pendente').length > 0 ? forecasts.filter(f => f.status === 'Pendente').map((f) => (
                    <div key={f.id} className="flex justify-between items-center p-3 bg-gray-700 rounded-md">
                        <div>
                            <p className="font-semibold text-white">{f.description}</p>
                            <p className="text-xs text-gray-400">Previsto para: {f.expectedDate.toLocaleDateString()}</p>
                        </div>
                        <div className="flex items-center space-x-3">
                            <span className="font-bold text-blue-400">R$ {f.value.toFixed(2)}</span>
                            <button onClick={() => markAsReceived(f.id)} className="px-2 py-1 text-xs bg-green-600 rounded">Recebido</button>
                        </div>
                    </div>
                )) : <p className="text-gray-400 text-center py-4">Nenhuma entrada prevista.</p>}
            </div>
        </div>
    );
};

const DebtList = ({ debts }) => {
    const markAsPaid = async (id) => {
        if (window.confirm("Marcar esta dívida como paga?")) {
            await updateDoc(doc(db, "debts", id), { status: 'Paga' });
        }
    };
    const totalActiveDebts = debts.filter(d => d.status === 'Ativa').reduce((acc, d) => acc + d.totalAmount, 0);
    return (
        <div className="p-6 bg-gray-800 rounded-lg shadow-md mt-6">
            <h2 className="text-xl font-bold text-white mb-4">Dívidas</h2>
            {/* HUD de valor total das dívidas ativas */}
            <div className="mb-6">
                <div className="bg-orange-900 bg-opacity-40 p-4 rounded-lg flex flex-col items-center shadow">
                    <span className="text-orange-300 text-sm font-medium">Total de Dívidas Ativas</span>
                    <span className="text-3xl font-bold text-orange-400">R$ {totalActiveDebts.toFixed(2)}</span>
                </div>
            </div>
            <div className="space-y-3 max-h-[30rem] overflow-y-auto">
                {debts.filter(d => d.status === 'Ativa').length > 0 ? debts.filter(d => d.status === 'Ativa').map((d) => (
                    <div key={d.id} className="flex justify-between items-center p-3 bg-gray-700 rounded-md">
                        <div>
                            <p className="font-semibold text-white">{d.description}</p>
                            <p className="text-xs text-gray-400">Desde: {d.startDate.toLocaleDateString()}</p>
                        </div>
                        <div className="flex items-center space-x-3">
                            <span className="font-bold text-orange-400">R$ {d.totalAmount.toFixed(2)}</span>
                            <button onClick={() => markAsPaid(d.id)} className="px-2 py-1 text-xs bg-green-600 rounded">Paga</button>
                        </div>
                    </div>
                )) : <p className="text-gray-400 text-center py-4">Nenhuma dívida ativa.</p>}
            </div>
        </div>
    );
};

const FinancialChart = ({ data }) => {
    const expenseData = useMemo(() => {
        const expenses = data.filter(t => t.type === 'expense');
        const grouped = expenses.reduce((acc, curr) => {
            if (!acc[curr.category]) {
                acc[curr.category] = 0;
            }
            acc[curr.category] += curr.value;
            return acc;
        }, {});
        return Object.keys(grouped).map(key => ({ name: key, value: grouped[key] }));
    }, [data]);
    if (expenseData.length === 0) {
        return (
            <div className="p-6 bg-gray-800 rounded-lg shadow-md flex items-center justify-center h-full">
                <p className="text-gray-400">Adicione despesas para ver o gráfico.</p>
            </div>
        );
    }
    return (
        <div className="p-6 bg-gray-800 rounded-lg shadow-md h-full">
            <h2 className="text-xl font-bold mb-4 text-white">Distribuição de Despesas</h2>
            <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                    <Pie data={expenseData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={100} fill="#8884d8" label>
                        {expenseData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                    </Pie>
                    <Tooltip formatter={(value) => `R$ ${value.toFixed(2)}`} />
                    <Legend />
                </PieChart>
            </ResponsiveContainer>
        </div>
    );
};
const SummaryChart = ({ income, expense }) => {
    const data = [
        { name: 'Receitas', valor: income },
        { name: 'Despesas', valor: expense },
    ];
    return (
        <div className="p-6 bg-gray-800 rounded-lg shadow-md h-full">
            <h2 className="text-xl font-bold mb-4 text-white">Receitas vs. Despesas</h2>
            <ResponsiveContainer width="100%" height={300}>
                <BarChart data={data} layout="vertical" margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#4A5568" />
                    <XAxis type="number" stroke="#A0AEC0" />
                    <YAxis type="category" dataKey="name" stroke="#A0AEC0" />
                    <Tooltip cursor={{fill: '#2D3748'}} contentStyle={{backgroundColor: '#1A202C', border: 'none'}}/>
                    <Bar dataKey="valor" >
                         {
                            data.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={index === 0 ? '#00C49F' : '#FF4560'} />
                            ))
                        }
                    </Bar>
                </BarChart>
            </ResponsiveContainer>
        </div>
    )
}

const Dashboard = ({ user }) => {
    const [allTransactions, setAllTransactions] = useState([]);
    const [forecasts, setForecasts] = useState([]);
    const [debts, setDebts] = useState([]);
    const [goals, setGoals] = useState([]);
    const [filter, setFilter] = useState('thisMonth');
    const [activeTab, setActiveTab] = useState('transactions');
    useEffect(() => {
        if (!user) return; // Adicione esta linha

        const queries = {
            transactions: query(collection(db, "transactions"), where("createdBy", "==", user.uid), orderBy("createdAt", "desc")),
            forecasts: query(collection(db, "forecasts"), where("createdBy", "==", user.uid), orderBy("expectedDate", "desc")),
            debts: query(collection(db, "debts"), where("createdBy", "==", user.uid), orderBy("startDate", "desc")),
            goals: query(collection(db, "goals"), where("createdBy", "==", user.uid), orderBy("createdAt", "desc")),
        };
        const unsubTransactions = onSnapshot(queries.transactions, (snapshot) => setAllTransactions(snapshot.docs.map(doc => ({ ...doc.data(), id: doc.id, createdAt: doc.data().createdAt.toDate() }))));
        const unsubForecasts = onSnapshot(queries.forecasts, (snapshot) => setForecasts(snapshot.docs.map(doc => ({ ...doc.data(), id: doc.id, expectedDate: doc.data().expectedDate.toDate() }))));
        const unsubDebts = onSnapshot(queries.debts, (snapshot) => setDebts(snapshot.docs.map(doc => ({ ...doc.data(), id: doc.id, startDate: doc.data().startDate.toDate() }))));
        const unsubGoals = onSnapshot(queries.goals, (snapshot) => setGoals(snapshot.docs.map(doc => ({ ...doc.data(), id: doc.id }))));
        return () => { unsubTransactions(); unsubForecasts(); unsubDebts(); unsubGoals(); };
    }, [user]); // Altere a dependência aqui
    const filteredTransactions = useMemo(() => {
        const now = new Date();
        if (filter === 'all') return allTransactions;
        if (filter === 'thisMonth') {
            const start = new Date(now.getFullYear(), now.getMonth(), 1);
            return allTransactions.filter(t => t.createdAt >= start);
        }
        if (filter === 'lastMonth') {
            const start = new Date(now.getFullYear(), now.getMonth() - 1, 1);
            const end = new Date(now.getFullYear(), now.getMonth(), 0);
            return allTransactions.filter(t => t.createdAt >= start && t.createdAt <= end);
        }
        return [];
    }, [allTransactions, filter]);
    const { totalIncome, totalExpense } = useMemo(() => {
        const income = filteredTransactions.filter(t => t.type === 'income').reduce((acc, t) => acc + t.value, 0);
        const expense = filteredTransactions.filter(t => t.type === 'expense').reduce((acc, t) => acc + t.value, 0);
        return { totalIncome: income, totalExpense: expense };
    }, [filteredTransactions]);
    const overallBalance = useMemo(() => allTransactions.reduce((acc, t) => t.type === 'income' ? acc + t.value : acc - t.value, 0), [allTransactions]);
    const totalToReceive = useMemo(() => forecasts.filter(f => f.status === 'Pendente').reduce((acc, f) => acc + f.value, 0), [forecasts]);
    const totalSavedForGoals = useMemo(() => goals.reduce((acc, g) => acc + (g.current || 0), 0), [goals]);
    return (
        <div className="bg-gray-900 min-h-screen p-4 sm:p-6 lg:p-8">
            <header className="flex justify-between items-center mb-6">
                <h1 className="text-3xl font-bold text-teal-400">DevFreela Finance</h1>
                <div className="flex items-center space-x-4">
                    <span className="text-white hidden sm:block">{user.email}</span>
                    <button onClick={() => signOut(auth)} className="px-4 py-2 font-semibold text-gray-900 bg-teal-400 rounded-md hover:bg-teal-500">Sair</button>
                </div>
            </header>
            <main className="max-w-7xl mx-auto">
                <div className="flex justify-center space-x-2 mb-6">
                    <button onClick={() => setFilter('thisMonth')} className={`px-4 py-2 rounded-md text-sm font-medium ${filter === 'thisMonth' ? 'bg-teal-500 text-white' : 'bg-gray-700 text-gray-300'}`}>Este Mês</button>
                    <button onClick={() => setFilter('lastMonth')} className={`px-4 py-2 rounded-md text-sm font-medium ${filter === 'lastMonth' ? 'bg-teal-500 text-white' : 'bg-gray-700 text-gray-300'}`}>Mês Passado</button>
                    <button onClick={() => setFilter('all')} className={`px-4 py-2 rounded-md text-sm font-medium ${filter === 'all' ? 'bg-teal-500 text-white' : 'bg-gray-700 text-gray-300'}`}>Desde o Início</button>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6 mb-6">
                    <div className="bg-gray-800 p-6 rounded-lg"><h3 className="text-gray-400">Saldo Disponível</h3><p className="text-3xl font-semibold text-white">R$ {overallBalance.toFixed(2)}</p></div>
                    <div className="bg-gray-800 p-6 rounded-lg"><h3 className="text-gray-400">Receitas (Período)</h3><p className="text-3xl font-semibold text-green-400">R$ {totalIncome.toFixed(2)}</p></div>
                    <div className="bg-gray-800 p-6 rounded-lg"><h3 className="text-gray-400">Despesas (Período)</h3><p className="text-3xl font-semibold text-red-400">R$ {totalExpense.toFixed(2)}</p></div>
                    <div className="bg-gray-800 p-6 rounded-lg"><h3 className="text-gray-400">Total a Receber</h3><p className="text-3xl font-semibold text-blue-400">R$ {totalToReceive.toFixed(2)}</p></div>
                    <div className="bg-gray-800 p-6 rounded-lg"><h3 className="text-gray-400">Guardado p/ Objetivos</h3><p className="text-3xl font-semibold text-purple-400">R$ {totalSavedForGoals.toFixed(2)}</p></div>
                </div>
                <div className="border-b border-gray-700 mb-6">
                    <nav className="-mb-px flex space-x-8" aria-label="Tabs">
                        <button onClick={() => setActiveTab('transactions')} className={`whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm ${activeTab === 'transactions' ? 'border-teal-500 text-teal-400' : 'border-transparent text-gray-400 hover:text-gray-200'}`}>Transações</button>
                        <button onClick={() => setActiveTab('forecasts')} className={`whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm ${activeTab === 'forecasts' ? 'border-teal-500 text-teal-400' : 'border-transparent text-gray-400 hover:text-gray-200'}`}>Previsões</button>
                        <button onClick={() => setActiveTab('debts')} className={`whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm ${activeTab === 'debts' ? 'border-teal-500 text-teal-400' : 'border-transparent text-gray-400 hover:text-gray-200'}`}>Dívidas</button>
                        <button onClick={() => setActiveTab('goals')} className={`whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm ${activeTab === 'goals' ? 'border-teal-500 text-teal-400' : 'border-transparent text-gray-400 hover:text-gray-200'}`}>Objetivos</button>
                    </nav>
                </div>
                {activeTab === 'transactions' && (
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        <TransactionForm />
                        <FinancialChart data={filteredTransactions} />
                        <div className="lg:col-span-2"><SummaryChart income={totalIncome} expense={totalExpense} /></div>
                        <div className="lg:col-span-2"><TransactionList transactions={filteredTransactions} /></div>
                    </div>
                )}
                {activeTab === 'forecasts' && (
                     <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        <ForecastForm />
                        <ForecastList forecasts={forecasts} />
                    </div>
                )}
                {activeTab === 'debts' && (
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        <DebtForm />
                        <DebtList debts={debts} />
                    </div>
                )}
                {activeTab === 'goals' && (
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        <GoalForm />
                        <GoalList goals={goals} balance={overallBalance} />
                    </div>
                )}
            </main>
        </div>
    );
};

export default function App() {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
            setUser(currentUser);
            setLoading(false);
        });
        return () => unsubscribe();
    }, []);
    if (loading) return <div className="flex items-center justify-center min-h-screen bg-gray-900 text-white">A carregar...</div>;
    return user ? <Dashboard user={user} /> : <AuthPage setUser={setUser} />;
}
