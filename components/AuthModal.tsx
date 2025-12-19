
import React, { useState } from 'react';
import { supabase } from '../lib/supabase';
import { X, Mail, Lock, LogIn, UserPlus, AlertCircle, Loader } from 'lucide-react';

interface AuthModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSuccess: (session: any) => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({ isOpen, onClose, onSuccess }) => {
    const [isLogin, setIsLogin] = useState(true);
    const [loading, setLoading] = useState(false);
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState<string | null>(null);

    if (!isOpen) return null;

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError(null);

        try {
            if (isLogin) {
                // LOGIN
                const { data, error } = await supabase.auth.signInWithPassword({
                    email,
                    password,
                });
                if (error) throw error;
                if (data.session) onSuccess(data.session);
            } else {
                // REGISTER
                const { data, error } = await supabase.auth.signUp({
                    email,
                    password,
                });
                if (error) throw error;
                if (data.user) {
                    // Check if confirmation is required
                    if (data.session) {
                        onSuccess(data.session);
                    } else {
                        setError("Verifique seu e-mail para confirmar o cadastro.");
                    }
                }
            }
        } catch (err: any) {
            let msg = err.message || 'Erro na autenticação.';
            if (msg.includes("Invalid login credentials")) msg = "E-mail ou senha incorretos.";
            if (msg.includes("Email not confirmed")) msg = "E-mail não confirmado. Verifique sua caixa de entrada.";
            if (msg.includes("User already registered")) msg = "Este e-mail já está cadastrado.";
            setError(msg);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
            <div className="bg-zinc-900 border border-zinc-700 w-full max-w-md rounded-2xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200">
                {/* Header */}
                <div className="flex items-center justify-between px-6 py-4 border-b border-zinc-800 bg-zinc-950/50">
                    <h2 className="text-lg font-bold text-white flex items-center gap-2">
                        {isLogin ? <LogIn size={20} className="text-primary-500" /> : <UserPlus size={20} className="text-primary-500" />}
                        {isLogin ? 'Entrar na Conta' : 'Criar Conta Grátis'}
                    </h2>
                    <button onClick={onClose} className="text-zinc-500 hover:text-white transition-colors">
                        <X size={20} />
                    </button>
                </div>

                {/* Body */}
                <form onSubmit={handleSubmit} className="p-6 flex flex-col gap-4">
                    {/* Mode Toggle */}
                    <div className="flex bg-zinc-950/50 p-1 rounded-lg border border-zinc-800 mb-2">
                        <button
                            type="button"
                            onClick={() => { setIsLogin(true); setError(null); }}
                            className={`flex-1 py-2 text-sm font-medium rounded-md transition-all ${isLogin ? 'bg-zinc-800 text-white shadow-sm' : 'text-zinc-500 hover:text-zinc-300'}`}
                        >
                            Já tenho conta
                        </button>
                        <button
                            type="button"
                            onClick={() => { setIsLogin(false); setError(null); }}
                            className={`flex-1 py-2 text-sm font-medium rounded-md transition-all ${!isLogin ? 'bg-zinc-800 text-white shadow-sm' : 'text-zinc-500 hover:text-zinc-300'}`}
                        >
                            Quero me cadastrar
                        </button>
                    </div>

                    {error && (
                        <div className="bg-red-500/10 border border-red-500/20 text-red-200 text-xs p-3 rounded-lg flex items-center gap-2">
                            <AlertCircle size={14} className="shrink-0" />
                            {error}
                        </div>
                    )}

                    <div className="space-y-3">
                        <div className="relative group">
                            <Mail size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500 group-focus-within:text-primary-500 transition-colors" />
                            <input
                                type="email"
                                required
                                placeholder="Seu e-mail"
                                value={email}
                                onChange={e => setEmail(e.target.value)}
                                className="w-full bg-zinc-950 border border-zinc-700 focus:border-primary-500 rounded-xl py-3 pl-10 pr-4 text-sm text-white outline-none transition-all placeholder:text-zinc-600"
                            />
                        </div>
                        <div className="relative group">
                            <Lock size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500 group-focus-within:text-primary-500 transition-colors" />
                            <input
                                type="password"
                                required
                                placeholder={isLogin ? "Sua senha" : "Crie uma senha segura"}
                                minLength={6}
                                value={password}
                                onChange={e => setPassword(e.target.value)}
                                className="w-full bg-zinc-950 border border-zinc-700 focus:border-primary-500 rounded-xl py-3 pl-10 pr-4 text-sm text-white outline-none transition-all placeholder:text-zinc-600"
                            />
                        </div>
                    </div>

                    <div className="pt-2">
                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full bg-primary-600 hover:bg-primary-500 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold py-3.5 rounded-xl shadow-lg shadow-primary-900/20 transition-all active:scale-[0.98] flex items-center justify-center gap-2"
                        >
                            {loading ? <Loader size={18} className="animate-spin" /> : (isLogin ? 'Entrar' : 'Cadastrar')}
                        </button>
                    </div>

                    {isLogin && (
                        <div className="text-center">
                            <button type="button" className="text-xs text-zinc-500 hover:text-primary-400 underline underline-offset-2">
                                Esqueci minha senha
                            </button>
                        </div>
                    )}
                </form>
            </div>
        </div>
    );
};
