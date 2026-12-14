"use client";
import { useEffect, useMemo, useRef, useState } from "react";

const VALOR = 25; // fixo: R$ 25 por pessoa
const CATS = ["Local", "Comida", "Bebida", "Decoração", "Outros"];
const INIT = {
  pessoas: 18, data: "2026-12-17", hora: "21:00", local: "Salão",
  despesas: [
    { id: 1, nome: "Salão", valor: 100, cat: "Local", resp: "", pago: false },
    { id: 2, nome: "Frango", valor: 80, cat: "Comida", resp: "", pago: false },
    { id: 3, nome: "Decora", valor: 70, cat: "Decoração", resp: "", pago: false },
    { id: 4, nome: "Bebida", valor: 200, cat: "Bebida", resp: "", pago: false },
  ],
  galera: [], tarefas: [], compras: [],
};
const brl = (n) => (Number(n) || 0).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
const num = (v) => Number(v) || 0;
const uid = () => Date.now() + Math.floor(Math.random() * 1000);

function useCountdown(data, hora) {
  const [t, setT] = useState(null);
  useEffect(() => {
    const f = () => { const ms = new Date(`${data}T${hora || "00:00"}:00`) - new Date(); setT(ms); };
    f(); const i = setInterval(f, 30000); return () => clearInterval(i);
  }, [data, hora]);
  if (t === null) return "";
  if (t <= 0) return "É HOJE / já rolou 🎄";
  const d = Math.floor(t / 864e5), h = Math.floor((t % 864e5) / 36e5);
  return `faltam ${d}d ${h}h`;
}

export default function Page() {
  const [d, setD] = useState(INIT);
  const [ok, setOk] = useState(false);
  const [tab, setTab] = useState("geral");
  useEffect(() => {
    try { const s = JSON.parse(localStorage.getItem("ceia66v2")); if (s) setD({ ...INIT, ...s, data: INIT.data }); } catch {}
    setOk(true);
  }, []);
  useEffect(() => { if (ok) localStorage.setItem("ceia66v2", JSON.stringify(d)); }, [d, ok]);

  const gasto = d.despesas.reduce((a, i) => a + num(i.valor), 0);
  const pagoDesp = d.despesas.filter(i => i.pago).reduce((a, i) => a + num(i.valor), 0);
  const arrecadado = d.galera.length ? d.galera.reduce((a, p) => a + num(p.pago), 0) : num(d.pessoas) * VALOR;
  const meta = d.galera.length ? d.galera.reduce((a, p) => a + num(p.devido), 0) : arrecadado;
  const saldo = arrecadado - gasto;
  const nPessoas = d.galera.length || num(d.pessoas) || 1;
  const porCabeca = gasto / nPessoas;
  const countdown = useCountdown(d.data, d.hora);
  const set = (k, v) => setD(s => ({ ...s, [k]: v }));
  const upd = (lista, id, k, v) => setD(s => ({ ...s, [lista]: s[lista].map(i => i.id === id ? { ...i, [k]: v } : i) }));
  const del = (lista, id) => setD(s => ({ ...s, [lista]: s[lista].filter(i => i.id !== id) }));

  const porCat = useMemo(() => CATS.map(c => ({ c, v: d.despesas.filter(i => i.cat === c).reduce((a, i) => a + num(i.valor), 0) })).filter(x => x.v > 0), [d.despesas]);
  const tabs = [["geral", "Visão geral"], ["gastos", "Gastos"], ["galera", "Galera"], ["tarefas", "Tarefas"], ["compras", "Compras"], ["ia", "✦ IA"]];

  const exportJson = () => dl("ceia66.json", JSON.stringify(d, null, 2), "application/json");
  const exportCsv = () => dl("ceia66.csv", ["item;categoria;resp;valor;pago", ...d.despesas.map(i => `${i.nome};${i.cat};${i.resp};${i.valor};${i.pago ? "sim" : "não"}`), `TOTAL;;;${gasto};`].join("\n"), "text/csv");
  const dl = (n, c, t) => { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([c], { type: t })); a.download = n; a.click(); };
  const importJson = (e) => { const f = e.target.files[0]; if (!f) return; f.text().then(t => { try { setD({ ...INIT, ...JSON.parse(t) }); } catch { alert("Arquivo inválido"); } }); };
  const resumoZap = () => {
    const t = `🎄 *CEIA 66* — ${d.data.split("-").reverse().join("/")} às ${d.hora} @ ${d.local}\n\n💰 Gasto: ${brl(gasto)}\n👥 Por pessoa: ${brl(porCabeca)}\n${d.galera.length ? "\n*Galera:*\n" + d.galera.map(p => `${num(p.pago) >= num(p.devido) && num(p.devido) > 0 ? "✅" : "⏳"} ${p.nome} — ${brl(p.pago)}/${brl(p.devido)}`).join("\n") : ""}`;
    navigator.clipboard.writeText(t).then(() => alert("Resumo copiado! Cola no zap."));
  };

  return (
    <div className="wrap">
      <header className="head">
        <div>
          <div className="tag">Natal 2026 · tropa do 66</div>
          <h1>ceia <em>66</em></h1>
        </div>
        <div className="meta">
          <div className="cd">{countdown}</div>
          <div className="mrow">
            <input type="date" value={d.data} readOnly />
            <input type="time" value={d.hora} onChange={e => set("hora", e.target.value)} />
          </div>
          <input placeholder="Local" value={d.local} onChange={e => set("local", e.target.value)} />
        </div>
      </header>

      <nav className="tabs">
        {tabs.map(([k, l]) => <button key={k} className={tab === k ? "on" : ""} onClick={() => setTab(k)}>{l}</button>)}
      </nav>

      {tab === "geral" && <>
        <div className="grid4">
          <Stat l="Arrecadado (R$ 25 fixo)" v={brl(arrecadado)} sub={d.galera.length ? `meta ${brl(meta)}` : `${nPessoas} pessoas × ${brl(VALOR)}`}>
          </Stat>
          <Stat l="Gasto previsto" v={brl(gasto)} sub={`${d.despesas.length} itens`} />
          <Stat l="Saldo" v={brl(saldo)} cls={saldo < 0 ? "neg" : "pos"} sub={saldo < 0 ? "falta dinheiro!" : "tá no azul"} />
          <Stat l="Custo por pessoa" v={brl(porCabeca)} sub={`cobrando ${brl(VALOR)} · ${nPessoas} pessoas`}>
            {!d.galera.length && <input type="number" min="1" value={d.pessoas} onChange={e => set("pessoas", Math.max(1, num(e.target.value)))} />}
          </Stat>
        </div>
        <div className="cols">
          <div className="box">
            <h2>Gasto por categoria</h2>
            {porCat.map(x => <div key={x.c} className="catrow"><span>{x.c}</span><div className="cbar"><i style={{ width: (x.v / gasto * 100) + "%" }} /></div><b>{brl(x.v)}</b></div>)}
            <h2 style={{ marginTop: 22 }}>Pagamentos das despesas</h2>
            <div className="bar"><i style={{ width: (gasto ? pagoDesp / gasto * 100 : 0) + "%" }} /></div>
            <div className="row"><span>Pago</span><span>{brl(pagoDesp)}</span></div>
            <div className="row"><span>Falta pagar</span><span>{brl(gasto - pagoDesp)}</span></div>
          </div>
          <div className="box">
            <h2>Andamento</h2>
            <div className="row"><span>Tarefas feitas</span><span>{d.tarefas.filter(t => t.feito).length}/{d.tarefas.length}</span></div>
            <div className="row"><span>Compras</span><span>{d.compras.filter(t => t.feito).length}/{d.compras.length}</span></div>
            <div className="row"><span>Galera quitada</span><span>{d.galera.filter(p => num(p.devido) > 0 && num(p.pago) >= num(p.devido)).length}/{d.galera.length}</span></div>
            <div className="acts">
              <button onClick={resumoZap}>Copiar p/ zap</button>
              <button className="g" onClick={exportCsv}>CSV</button>
              <button className="g" onClick={exportJson}>Backup</button>
              <label className="btn g">Importar<input hidden type="file" accept=".json" onChange={importJson} /></label>
              <button className="g" onClick={() => confirm("Resetar tudo?") && setD(INIT)}>Resetar</button>
            </div>
          </div>
        </div>
      </>}

      {tab === "gastos" && <Gastos d={d} upd={upd} del={del} setD={setD} />}
      {tab === "galera" && <Galera d={d} upd={upd} del={del} setD={setD} porCabeca={porCabeca} />}
      {tab === "tarefas" && <Checklist titulo="Tarefas" lista="tarefas" d={d} upd={upd} del={del} setD={setD} ph="Ex: buscar o gelo" quem />}
      {tab === "compras" && <Checklist titulo="Lista de compras" lista="compras" d={d} upd={upd} del={del} setD={setD} ph="Ex: 3kg de frango" />}
      {tab === "ia" && <IA d={d} contexto={{ evento: { data: d.data, hora: d.hora, local: d.local, pessoas: nPessoas }, arrecadado, gasto, saldo, cobrancaPorPessoa: VALOR, custoPorPessoa: porCabeca, despesas: d.despesas, galera: d.galera, tarefas: d.tarefas, compras: d.compras }} setD={setD} />}
    </div>
  );
}

function Stat({ l, v, sub, cls, children }) {
  return <div className="stat"><label>{l}</label><div className={"v " + (cls || "")}>{v}</div><small>{sub}</small>{children}</div>;
}

function Gastos({ d, upd, del, setD }) {
  const [n, setN] = useState(""), [v, setV] = useState(""), [c, setC] = useState("Comida");
  const add = () => { if (!n.trim()) return; setD(s => ({ ...s, despesas: [...s.despesas, { id: uid(), nome: n.trim(), valor: num(v), cat: c, resp: "", pago: false }] })); setN(""); setV(""); };
  return <div className="box">
    <h2>Despesas</h2>
    <div className="tbl">
      <div className="th"><span>Pago</span><span>Item</span><span>Categoria</span><span>Quem paga</span><span>Valor</span><span /></div>
      {d.despesas.map(i => <div key={i.id} className={"tr " + (i.pago ? "paid" : "")}>
        <input className="chk" type="checkbox" checked={i.pago} onChange={e => upd("despesas", i.id, "pago", e.target.checked)} />
        <input className="t" value={i.nome} onChange={e => upd("despesas", i.id, "nome", e.target.value)} />
        <select value={i.cat} onChange={e => upd("despesas", i.id, "cat", e.target.value)}>{CATS.map(c => <option key={c}>{c}</option>)}</select>
        <input placeholder="responsável" value={i.resp} onChange={e => upd("despesas", i.id, "resp", e.target.value)} />
        <input type="number" value={i.valor} onChange={e => upd("despesas", i.id, "valor", e.target.value)} />
        <button className="g" onClick={() => del("despesas", i.id)}>×</button>
      </div>)}
    </div>
    <div className="add">
      <input placeholder="Novo item (ex: gelo)" value={n} onChange={e => setN(e.target.value)} onKeyDown={e => e.key === "Enter" && add()} />
      <select style={{ width: 150 }} value={c} onChange={e => setC(e.target.value)}>{CATS.map(c => <option key={c}>{c}</option>)}</select>
      <input style={{ width: 110 }} type="number" placeholder="Valor" value={v} onChange={e => setV(e.target.value)} onKeyDown={e => e.key === "Enter" && add()} />
      <button onClick={add}>Add</button>
    </div>
  </div>;
}

function Galera({ d, upd, del, setD, porCabeca }) {
  const [n, setN] = useState("");
  const add = () => { if (!n.trim()) return; setD(s => ({ ...s, galera: [...s.galera, { id: uid(), nome: n.trim(), devido: VALOR, pago: 0 }] })); setN(""); };
  const acertar = () => setD(s => ({ ...s, galera: s.galera.map(p => ({ ...p, devido: VALOR })) }));
  return <div className="box">
    <h2>Galera ({d.galera.length}) — quem vai e quanto já pagou</h2>
    <p className="hint">Com pessoas cadastradas, o "arrecadado" da visão geral passa a ser a soma do que cada um já pagou.</p>
    <div className="tbl g3">
      <div className="th"><span>Nome</span><span>Deve</span><span>Pagou</span><span>Status</span><span /></div>
      {d.galera.map(p => { const q = num(p.devido) > 0 && num(p.pago) >= num(p.devido); return <div key={p.id} className={"tr " + (q ? "paid" : "")}>
        <input className="t" value={p.nome} onChange={e => upd("galera", p.id, "nome", e.target.value)} />
        <input type="number" value={p.devido} onChange={e => upd("galera", p.id, "devido", e.target.value)} />
        <input type="number" value={p.pago} onChange={e => upd("galera", p.id, "pago", e.target.value)} />
        <button className={q ? "" : "g"} onClick={() => upd("galera", p.id, "pago", p.devido)}>{q ? "✓ quitou" : "quitar"}</button>
        <button className="g" onClick={() => del("galera", p.id)}>×</button>
      </div>; })}
    </div>
    <div className="add">
      <input placeholder="Nome do integrante" value={n} onChange={e => setN(e.target.value)} onKeyDown={e => e.key === "Enter" && add()} />
      <button onClick={add}>Add</button>
      <button className="g" onClick={acertar}>Aplicar {brl(VALOR)} pra todos</button>
    </div>
  </div>;
}

function Checklist({ titulo, lista, d, upd, del, setD, ph, quem }) {
  const [n, setN] = useState("");
  const add = () => { if (!n.trim()) return; setD(s => ({ ...s, [lista]: [...s[lista], { id: uid(), nome: n.trim(), resp: "", feito: false }] })); setN(""); };
  return <div className="box">
    <h2>{titulo}</h2>
    <div className="tbl c2">
      {d[lista].map(i => <div key={i.id} className={"tr " + (i.feito ? "paid" : "")}>
        <input className="chk" type="checkbox" checked={i.feito} onChange={e => upd(lista, i.id, "feito", e.target.checked)} />
        <input className="t" value={i.nome} onChange={e => upd(lista, i.id, "nome", e.target.value)} />
        <input placeholder={quem ? "quem faz" : "quem compra"} value={i.resp} onChange={e => upd(lista, i.id, "resp", e.target.value)} />
        <button className="g" onClick={() => del(lista, i.id)}>×</button>
      </div>)}
      {!d[lista].length && <p className="hint">Nada aqui ainda. Adiciona abaixo ou pede pra IA montar.</p>}
    </div>
    <div className="add">
      <input placeholder={ph} value={n} onChange={e => setN(e.target.value)} onKeyDown={e => e.key === "Enter" && add()} />
      <button onClick={add}>Add</button>
    </div>
  </div>;
}

const SUGESTOES = [
  "Monta um cardápio pra essa grana e quantidade de gente",
  "Quanto de frango e bebida comprar por pessoa?",
  "Me dá uma lista de compras completa",
  "Divide as tarefas entre a galera",
  "Ideias baratas de decoração natalina",
  "Escreve uma mensagem pra cobrar quem não pagou",
];

function IA({ contexto, setD }) {
  const [msgs, setMsgs] = useState([]);
  const [q, setQ] = useState("");
  const [load, setLoad] = useState(false);
  const end = useRef(null);
  useEffect(() => { end.current?.scrollIntoView({ behavior: "smooth" }); }, [msgs, load]);
  const send = async (txt) => {
    const t = (txt ?? q).trim(); if (!t || load) return;
    const m = [...msgs, { role: "user", content: t }]; setMsgs(m); setQ(""); setLoad(true);
    try {
      const r = await fetch("/api/ia", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ messages: m, contexto }) });
      const j = await r.json();
      setMsgs([...m, { role: "assistant", content: j.text || j.error || "Erro." }]);
    } catch { setMsgs([...m, { role: "assistant", content: "Deu ruim na conexão. Tenta de novo." }]); }
    setLoad(false);
  };
  const paraCompras = (txt) => {
    const itens = txt.split("\n").map(l => l.replace(/^[\s>*\-•\d.)]+/, "").replace(/\*\*/g, "").trim()).filter(l => l.length > 2 && l.length < 70);
    if (!itens.length) return;
    setD(s => ({ ...s, compras: [...s.compras, ...itens.map(nome => ({ id: uid() + Math.random(), nome, resp: "", feito: false }))] }));
    alert(`${itens.length} linhas adicionadas em Compras. Revisa lá e apaga o que não for item.`);
  };
  return <div className="box ia">
    <h2>✦ Sargento da Ceia — IA grátis, já sabe seus gastos e a galera</h2>
    <div className="chat">
      {!msgs.length && <div className="sug">{SUGESTOES.map(s => <button key={s} className="g" onClick={() => send(s)}>{s}</button>)}</div>}
      {msgs.map((m, i) => <div key={i} className={"msg " + m.role}>
        <pre>{m.content}</pre>
        {m.role === "assistant" && <button className="g sm" onClick={() => paraCompras(m.content)}>+ jogar em Compras</button>}
      </div>)}
      {load && <div className="msg assistant"><pre>pensando…</pre></div>}
      <div ref={end} />
    </div>
    <div className="add">
      <input placeholder="Pergunta qualquer coisa sobre a ceia…" value={q} onChange={e => setQ(e.target.value)} onKeyDown={e => e.key === "Enter" && send()} />
      <button onClick={() => send()} disabled={load}>Enviar</button>
      {!!msgs.length && <button className="g" onClick={() => setMsgs([])}>Limpar</button>}
    </div>
  </div>;
}
