import { useEffect, useState } from 'react';
import { api } from './api.js';

// Tela de CRUD genérica, configurada por: path, fields e columns (veja App.jsx)
export default function Crud({ cfg }) {
  const { title, path, fields, columns } = cfg;
  const [rows, setRows] = useState([]);
  const [opts, setOpts] = useState({});
  const [form, setForm] = useState({});
  const [editId, setEditId] = useState(null);
  const [erro, setErro] = useState('');

  const carregar = () => api(path).then(setRows).catch((e) => setErro(e.message));

  useEffect(() => {
    setForm({}); setEditId(null); setErro(''); setRows([]);
    carregar();
    fields.filter((f) => f.options).forEach((f) =>
      api(f.options.path).then((lista) => setOpts((o) => ({ ...o, [f.key]: lista })))
    );
  }, [path]);

  const salvar = async (e) => {
    e.preventDefault();
    setErro('');
    const body = {};
    for (const f of fields) {
      if (editId && f.createOnly) continue; // ex.: na matrícula só a nota é editável
      const v = form[f.key];
      if (v === undefined || v === '') continue;
      body[f.key] = f.type === 'number' || f.options ? Number(v) : v;
    }
    try {
      await api(editId ? `${path}/${editId}` : path, { method: editId ? 'PATCH' : 'POST', body });
      setForm({}); setEditId(null);
      carregar();
    } catch (err) { setErro(err.message); }
  };

  const editar = (r) => {
    setEditId(r.id);
    setForm(Object.fromEntries(fields.map((f) => [f.key, r[f.key] ?? ''])));
  };

  const excluir = async (r) => {
    if (!confirm('Excluir este registro?')) return;
    try { await api(`${path}/${r.id}`, { method: 'DELETE' }); carregar(); }
    catch (err) { setErro(err.message); }
  };

  return (
    <section>
      <h2>{title}</h2>
      <form className="form" onSubmit={salvar}>
        {fields.map((f) =>
          f.options ? (
            <select key={f.key} value={form[f.key] ?? ''} disabled={editId && f.createOnly}
              onChange={(e) => setForm({ ...form, [f.key]: e.target.value })} required={!f.optional}>
              <option value="">{f.label}</option>
              {(opts[f.key] || []).map((o) => <option key={o.id} value={o.id}>{f.options.label(o)}</option>)}
            </select>
          ) : (
            <input key={f.key} placeholder={f.label} type={f.type || 'text'} step={f.step} min={f.min} max={f.max}
              value={form[f.key] ?? ''} required={!f.optional} disabled={editId && f.createOnly}
              onChange={(e) => setForm({ ...form, [f.key]: e.target.value })} />
          )
        )}
        <button className="primario">{editId ? 'Salvar alterações' : 'Adicionar'}</button>
        {editId && <button type="button" onClick={() => { setEditId(null); setForm({}); }}>Cancelar</button>}
      </form>
      {erro && <div className="erro">{erro}</div>}
      <Tabela rows={rows} columns={columns} acoes={(r) => (
        <>
          <button onClick={() => editar(r)}>Editar</button>
          <button className="perigo" onClick={() => excluir(r)}>Excluir</button>
        </>
      )} />
    </section>
  );
}

export function Tabela({ rows, columns, acoes }) {
  if (!rows.length) return <p className="vazio">Nada cadastrado ainda. Use o formulário acima para adicionar.</p>;
  return (
    <div className="tabela">
      <table>
        <thead><tr>{columns.map((c) => <th key={c.label}>{c.label}</th>)}{acoes && <th />}</tr></thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.id}>
              {columns.map((c) => <td key={c.label}>{c.render(r)}</td>)}
              {acoes && <td className="acoes">{acoes(r)}</td>}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
