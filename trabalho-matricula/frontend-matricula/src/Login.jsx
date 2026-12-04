import { useState } from 'react';
import { useAuth } from './AuthContext.jsx';

export default function Login() {
  const { login, register } = useAuth();
  const [novo, setNovo] = useState(false);
  const [f, setF] = useState({ nome: '', email: '', senha: '' });
  const [erro, setErro] = useState('');

  const enviar = async (e) => {
    e.preventDefault();
    setErro('');
    try {
      if (novo) await register(f.nome, f.email, f.senha);
      else await login(f.email, f.senha);
    } catch (err) {
      setErro(err.message);
    }
  };
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  return (
    <div className="login">
      <form onSubmit={enviar} className="login-card">
        <h1>Secretaria Escolar</h1>
        <p>{novo ? 'Crie seu acesso' : 'Entre para gerenciar turmas e matrículas'}</p>
        {novo && <input placeholder="Nome" value={f.nome} onChange={set('nome')} required />}
        <input type="email" placeholder="E-mail" value={f.email} onChange={set('email')} required />
        <input type="password" placeholder="Senha (mínimo 6 caracteres)" value={f.senha} onChange={set('senha')} required />
        {erro && <div className="erro">{erro}</div>}
        <button className="primario">{novo ? 'Criar conta' : 'Entrar'}</button>
        <button type="button" className="link" onClick={() => setNovo(!novo)}>
          {novo ? 'Já tenho conta' : 'Criar uma conta'}
        </button>
      </form>
    </div>
  );
}
