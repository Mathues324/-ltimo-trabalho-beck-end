import { useEffect, useState } from 'react';
import { useAuth } from './AuthContext.jsx';
import { api } from './api.js';
import Login from './Login.jsx';
import Crud, { Tabela } from './Crud.jsx';

const abas = {
  turmas: {
    nome: 'Turmas', title: 'Turmas', path: '/turmas',
    fields: [{ key: 'nome', label: 'Nome da turma' }, { key: 'ano', label: 'Ano', type: 'number', min: 1 }],
    columns: [
      { label: 'Turma', render: (r) => r.nome },
      { label: 'Ano', render: (r) => r.ano },
      { label: 'Alunos', render: (r) => r._count?.alunos ?? 0 },
    ],
  },
  alunos: {
    nome: 'Alunos', title: 'Alunos', path: '/alunos',
    fields: [
      { key: 'nome', label: 'Nome do aluno' },
      { key: 'email', label: 'E-mail', type: 'email' },
      { key: 'turmaId', label: 'Turma', options: { path: '/turmas', label: (t) => t.nome } },
    ],
    columns: [
      { label: 'Aluno', render: (r) => r.nome },
      { label: 'E-mail', render: (r) => r.email },
      { label: 'Turma', render: (r) => r.turma?.nome },
    ],
  },
  responsaveis: {
    nome: 'Responsáveis', title: 'Responsáveis dos alunos', path: '/responsaveis',
    fields: [
      { key: 'nome', label: 'Nome do responsável' },
      { key: 'parentesco', label: 'Parentesco (ex.: mãe, pai)' },
      { key: 'telefone', label: 'Telefone' },
      { key: 'alunoId', label: 'Aluno', createOnly: true, options: { path: '/alunos', label: (a) => a.nome } },
    ],
    columns: [
      { label: 'Responsável', render: (r) => r.nome },
      { label: 'Parentesco', render: (r) => r.parentesco },
      { label: 'Telefone', render: (r) => r.telefone },
      { label: 'Aluno', render: (r) => r.aluno?.nome },
    ],
  },
  disciplinas: {
    nome: 'Disciplinas', title: 'Disciplinas', path: '/disciplinas',
    fields: [
      { key: 'nome', label: 'Nome da disciplina' },
      { key: 'cargaHoraria', label: 'Carga horária (h)', type: 'number', min: 1 },
      { key: 'vagas', label: 'Vagas', type: 'number', min: 1, optional: true },
    ],
    columns: [
      { label: 'Disciplina', render: (r) => r.nome },
      { label: 'Carga horária', render: (r) => `${r.cargaHoraria} h` },
      { label: 'Vagas ocupadas', render: (r) => `${r._count?.matriculas ?? 0} de ${r.vagas}` },
    ],
  },
  matriculas: {
    nome: 'Matrículas', title: 'Matrículas e notas', path: '/matriculas',
    fields: [
      { key: 'alunoId', label: 'Aluno', createOnly: true, options: { path: '/alunos', label: (a) => a.nome } },
      { key: 'disciplinaId', label: 'Disciplina', createOnly: true, options: { path: '/disciplinas', label: (d) => d.nome } },
      { key: 'nota', label: 'Nota (0 a 10)', type: 'number', step: '0.1', min: 0, max: 10, optional: true },
    ],
    columns: [
      { label: 'Aluno', render: (r) => r.aluno?.nome },
      { label: 'Disciplina', render: (r) => r.disciplina?.nome },
      { label: 'Nota', render: (r) => r.nota ?? '—' },
    ],
  },
};

function Relatorio() {
  const [rows, setRows] = useState([]);
  const [erro, setErro] = useState('');
  useEffect(() => { api('/relatorios/matriculas-detalhadas').then(setRows).catch((e) => setErro(e.message)); }, []);
  return (
    <section>
      <h2>Relatório de matrículas</h2>
      {erro && <div className="erro">{erro}</div>}
      <Tabela rows={rows} columns={[
        { label: 'Aluno', render: (r) => r.aluno.nome },
        { label: 'Turma', render: (r) => r.aluno.turma.nome },
        { label: 'Disciplina', render: (r) => r.disciplina.nome },
        { label: 'Nota', render: (r) => r.nota ?? '—' },
        { label: 'Data', render: (r) => new Date(r.data).toLocaleDateString('pt-BR') },
      ]} />
    </section>
  );
}

export default function App() {
  const { token, logout } = useAuth();
  const [aba, setAba] = useState('turmas');
  if (!token) return <Login />;

  return (
    <div className="layout">
      <nav>
        <h1>Secretaria Escolar</h1>
        {[...Object.keys(abas), 'relatorio'].map((k) => (
          <button key={k} className={aba === k ? 'ativo' : ''} onClick={() => setAba(k)}>
            {k === 'relatorio' ? 'Relatório' : abas[k].nome}
          </button>
        ))}
        <button className="sair" onClick={logout}>Sair</button>
      </nav>
      <main>{aba === 'relatorio' ? <Relatorio /> : <Crud cfg={abas[aba]} />}</main>
    </div>
  );
}
