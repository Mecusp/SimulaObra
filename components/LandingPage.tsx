
import React, { useState } from 'react';
import { LayoutDashboard, CheckCircle2, ArrowRight } from 'lucide-react';
import { AuthModal } from './AuthModal';
import { supabase } from '../lib/supabase';

interface LandingPageProps {
    onLoginSuccess: (session: any) => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({ onLoginSuccess }) => {
    // We reuse logic from AuthModal effectively, or just EMBED the form.
    // To save time and keep consistency, we'll build a custom simple form here or reuse components.
    // Let's build a clean embedded form.

    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [isLogin, setIsLogin] = useState(true);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError(null);

        try {
            if (isLogin) {
                const { data, error } = await supabase.auth.signInWithPassword({ email, password });
                if (error) throw error;
                if (data.session) onLoginSuccess(data.session);
            } else {
                const { data, error } = await supabase.auth.signUp({ email, password });
                if (error) throw error;
                if (data.session) {
                    onLoginSuccess(data.session);
                } else if (data.user) {
                    setError("Verifique seu e-mail para confirmar o cadastro.");
                }
            }
        } catch (err: any) {
            let msg = err.message || "Erro na autenticação";
            if (msg.includes("Invalid login credentials")) msg = "E-mail ou senha incorretos.";
            if (msg.includes("Email not confirmed")) msg = "E-mail não confirmado. Verifique sua caixa de entrada.";
            if (msg.includes("User already registered")) msg = "Este e-mail já está cadastrado.";
            setError(msg);
        } finally {
            setLoading(false);
        }
    };

    const handleGoogleLogin = async () => {
        const { error } = await supabase.auth.signInWithOAuth({
            provider: 'google',
        });
        if (error) setError(error.message);
    };

    return (
        <div className="flex min-h-screen bg-zinc-950 text-white font-sans selection:bg-primary-500/30">

            {/* LEFT SIDE - MARKETING */}
            <div className="hidden lg:flex w-1/2 flex-col justify-center p-16 relative overflow-hidden">
                {/* Background Effects */}
                <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-br from-zinc-900 to-zinc-950 z-0"></div>
                <div className="absolute top-[-20%] left-[-20%] w-[600px] h-[600px] bg-primary-600/20 rounded-full blur-[120px] mix-blend-screen opacity-40"></div>
                <div className="absolute bottom-[-10%] right-[-10%] w-[500px] h-[500px] bg-indigo-600/20 rounded-full blur-[100px] mix-blend-screen opacity-30"></div>

                <div className="relative z-10 max-w-lg">
                    <div className="flex items-center gap-3 mb-8">
                        <div className="bg-gradient-to-br from-primary-500 to-indigo-600 rounded-xl p-3 shadow-lg shadow-primary-500/20">
                            <LayoutDashboard size={32} className="text-white" />
                        </div>
                        <span className="text-3xl font-bold tracking-tight">Simula<span className="text-primary-400">Obra</span></span>
                    </div>

                    <h1 className="text-5xl font-extrabold leading-tight mb-6 text-transparent bg-clip-text bg-gradient-to-r from-white to-zinc-400">
                        Construir ou Comprar? Tire a dúvida agora.
                    </h1>

                    <p className="text-lg text-zinc-400 mb-10 leading-relaxed">
                        A ferramenta ideal para famílias que planejam sua casa própria.
                        Saiba exatamente quanto vai custar sua obra antes de gastar com projetos ou comprar o terreno. Orçamento seguro, imparcial e sem surpresas.
                    </p>

                    <div className="space-y-4 mb-12">
                        {[
                            "Descubra o Custo Real da Obra",
                            "Evite Projetos que Não Cabem no Bolso",
                            "Planeje o Futuro da Família com Segurança",
                            "Valide o Orçamento antes de Construir"
                        ].map((item, i) => (
                            <div key={i} className="flex items-center gap-3 text-zinc-300">
                                <CheckCircle2 size={20} className="text-primary-500" />
                                <span>{item}</span>
                            </div>
                        ))}
                    </div>

                    <div className="inline-flex items-center gap-2 bg-zinc-900/50 border border-zinc-800 rounded-full px-4 py-2 text-sm text-zinc-400">
                        <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
                        Ganhe <span className="text-white font-bold">1.000 Créditos Grátis</span> no cadastro set
                    </div>
                </div>
            </div>

            {/* RIGHT SIDE - LOGIN FORM */}
            <div className="w-full lg:w-1/2 flex items-center justify-center p-6 bg-zinc-950 relative">
                <div className="w-full max-w-[400px]">

                    <div className="text-center lg:text-left mb-8 lg:hidden">
                        <h2 className="text-3xl font-bold text-white mb-2">Simula<span className="text-primary-400">Obra</span></h2>
                        <p className="text-zinc-500">Faça login para começar</p>
                    </div>

                    <div className="bg-zinc-900/50 border border-zinc-800 p-8 rounded-2xl shadow-xl backdrop-blur-sm">
                        <h2 className="text-2xl font-bold text-white mb-2">{isLogin ? 'Bem-vindo de volta' : 'Comece seu Planejamento'}</h2>
                        <p className="text-zinc-500 text-sm mb-8">
                            {isLogin ? 'Acesse seus orçamentos salvos.' : 'Simule o custo da sua obra agora mesmo.'}
                        </p>

                        <button
                            onClick={handleGoogleLogin}
                            type="button"
                            className="w-full bg-white text-zinc-900 font-semibold py-2.5 rounded-xl flex items-center justify-center gap-2 hover:bg-zinc-200 transition-colors mb-6"
                        >
                            <svg className="w-5 h-5" viewBox="0 0 24 24">
                                <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
                                <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
                                <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
                                <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
                            </svg>
                            Entrar com Google
                        </button>

                        <div className="relative mb-6">
                            <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-zinc-800"></div></div>
                            <div className="relative flex justify-center text-xs uppercase"><span className="bg-zinc-900 px-2 text-zinc-500">Ou continue com email</span></div>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div>
                                <label className="block text-xs font-medium text-zinc-400 mb-1.5 ml-1">Email</label>
                                <input
                                    type="email"
                                    required
                                    value={email}
                                    onChange={e => setEmail(e.target.value)}
                                    className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2.5 text-white outline-none focus:border-primary-500 transition-all placeholder:text-zinc-700"
                                    placeholder="seu@email.com"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-medium text-zinc-400 mb-1.5 ml-1">Senha</label>
                                <input
                                    type="password"
                                    required
                                    value={password}
                                    onChange={e => setPassword(e.target.value)}
                                    className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2.5 text-white outline-none focus:border-primary-500 transition-all placeholder:text-zinc-700"
                                    placeholder="••••••••"
                                    minLength={6}
                                />
                            </div>

                            {error && (
                                <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-200 text-xs">
                                    {error}
                                </div>
                            )}

                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full bg-primary-600 hover:bg-primary-500 text-white font-bold py-3 rounded-xl transition-all shadow-lg shadow-primary-500/20 active:scale-[0.98] disabled:opacity-50 flex items-center justify-center gap-2"
                            >
                                {loading && <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />}
                                {isLogin ? 'Entrar na Plataforma' : 'Criar Conta Grátis'}
                                {!loading && <ArrowRight size={18} />}
                            </button>
                        </form>

                        <div className="mt-6 text-center">
                            <button
                                onClick={() => { setIsLogin(!isLogin); setError(null); }}
                                className="text-sm text-zinc-500 hover:text-white transition-colors"
                            >
                                {isLogin ? 'Não tem uma conta? ' : 'Já tem conta? '}
                                <span className="text-primary-400 font-medium underline underline-offset-4">
                                    {isLogin ? 'Cadastre-se' : 'Faça Login'}
                                </span>
                            </button>
                        </div>
                    </div>

                    <p className="text-center text-zinc-600 text-xs mt-8 max-w-xs mx-auto">
                        Ao continuar, você concorda com nossos Termos de Serviço e Política de Privacidade.
                    </p>

                </div>
            </div>
        </div>
    );
};
