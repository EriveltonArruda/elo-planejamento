import React, { useState, useMemo } from "react";
import {
  LayoutGrid, FileStack, Receipt, ClipboardCheck, ShieldCheck,
  ChevronRight, ChevronLeft, Plus, ArrowRight, Check, AlertTriangle,
  Circle, CheckCircle2, Clock, Send, X, Trash2, Link2
} from "lucide-react";

// ---------------------------------------------------------------------------
// DADOS DE REFERÊNCIA (equivalentes à aba 99_LISTAS da planilha)
// ---------------------------------------------------------------------------
const KRS = [
  { id: "KR-03", label: "KR 03 — Ampliar a atração de novos investimentos para Pernambuco",
    od: "OD-02", objDiretoria: "Fortalecer a promoção e atração de investimentos",
    oe: "OE-01", objEstrategico: "Elevar a competitividade econômica de Pernambuco" },
  { id: "KR-05", label: "KR 05 — Elevar em 30% o número de empresas exportadoras apoiadas",
    od: "OD-02", objDiretoria: "Fortalecer a promoção e atração de investimentos",
    oe: "OE-01", objEstrategico: "Elevar a competitividade econômica de Pernambuco" },
  { id: "KR-07", label: "KR 07 — Ampliar a capacitação técnica de servidores em 40%",
    od: "OD-04", objDiretoria: "Modernizar a gestão interna e as pessoas",
    oe: "OE-03", objEstrategico: "Fortalecer a capacidade institucional do órgão" },
  { id: "KR-11", label: "KR 11 — Reduzir em 25% o tempo médio de resposta a investidores",
    od: "OD-02", objDiretoria: "Fortalecer a promoção e atração de investimentos",
    oe: "OE-01", objEstrategico: "Elevar a competitividade econômica de Pernambuco" },
  { id: "KR-14", label: "KR 14 — Digitalizar 100% dos processos de atendimento ao investidor",
    od: "OD-04", objDiretoria: "Modernizar a gestão interna e as pessoas",
    oe: "OE-03", objEstrategico: "Fortalecer a capacidade institucional do órgão" },
];

const TIPOS = ["Ação", "Projeto", "Iniciativa"];
const SITUACOES = ["Nova", "Em andamento", "Continuidade", "Encerramento"];
const PRIORIDADES = ["Essencial", "Alta", "Média", "Baixa"];
const CATEGORIAS = ["Serviços de terceiros", "Material de consumo", "Bens/equipamentos", "Obras/instalações",
  "Tecnologia", "Capacitação/eventos", "Viagens/diárias", "Pessoal", "Tributos/encargos", "Outros"];
const UNIDADES_ITEM = ["unidade", "serviço", "mês", "diária", "pessoa", "evento", "contrato", "equipamento", "km", "m²"];
const UNIDADES_META = ["projeto", "empresa", "atendimento", "pessoa", "evento", "processo", "unidade"];

const currency = (v) =>
  (Number(v) || 0).toLocaleString("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: 0 });

const emptyApiDraft = () => ({
  krId: "", titulo: "", tipo: "", situacao: "Nova", prioridade: "",
  problema: "", oQueSeraFeito: "", entrega: "", unidade: "", metaFisica: "",
  beneficiarios: "", local: "", prazo: "",
});

const emptyItemDraft = () => ({
  categoria: "", descricao: "", justificativa: "",
  quantidade: "", unidade: "", valorUnitario: "", ocorrencias: "1",
  est2028: "", est2029: "", est2030: "", est2031: "",
});

// ---------------------------------------------------------------------------
export default function App() {
  const [view, setView] = useState("dashboard");
  const [apis, setApis] = useState([]);
  const [itens, setItens] = useState([]);
  const [selectedApiId, setSelectedApiId] = useState(null);

  // wizard state
  const [wizardStep, setWizardStep] = useState(1);
  const [draft, setDraft] = useState(emptyApiDraft());
  const [editingApiId, setEditingApiId] = useState(null);

  // item form state
  const [itemDraft, setItemDraft] = useState(emptyItemDraft());

  const krSelected = KRS.find((k) => k.id === draft.krId);

  const apiPendencias = (a) => {
    const req = ["titulo", "tipo", "prioridade", "problema", "oQueSeraFeito", "entrega", "unidade", "metaFisica", "prazo"];
    return req.filter((f) => !String(a[f] ?? "").trim()).length;
  };

  const itensDaApi = (apiId) => itens.filter((i) => i.apiId === apiId);

  const totalApi2027 = (apiId) =>
    itensDaApi(apiId).reduce((s, i) => s + i.custo2027, 0);

  const totalPlurianual = (apiId) =>
    itensDaApi(apiId).reduce((s, i) => s + i.custo2027 + Number(i.est2028 || 0) + Number(i.est2029 || 0) + Number(i.est2030 || 0) + Number(i.est2031 || 0), 0);

  const totals = useMemo(() => {
    const apisCompletas = apis.filter((a) => apiPendencias(a) === 0 && itensDaApi(a.id).length > 0).length;
    const apisPendentes = apis.length - apisCompletas;
    const custo2027 = itens.reduce((s, i) => s + i.custo2027, 0);
    const plurianual = itens.reduce(
      (s, i) => s + i.custo2027 + Number(i.est2028 || 0) + Number(i.est2029 || 0) + Number(i.est2030 || 0) + Number(i.est2031 || 0), 0
    );
    const itensSemClassificacao = itens.length;
    const progresso = apis.length === 0 ? 0 : Math.round((apisCompletas / apis.length) * 100);
    return { apisCompletas, apisPendentes, custo2027, plurianual, itensSemClassificacao, progresso };
  }, [apis, itens]);

  // ---------------------------------------------------------------------
  function startNovaApi() {
    setDraft(emptyApiDraft());
    setEditingApiId(null);
    setWizardStep(1);
    setView("novaApi");
  }

  function editApi(id) {
    const a = apis.find((x) => x.id === id);
    if (!a) return;
    setDraft({ ...a });
    setEditingApiId(id);
    setWizardStep(1);
    setView("novaApi");
  }

  function saveApiAndGoToItens() {
    let id = editingApiId;
    if (editingApiId) {
      setApis((prev) => prev.map((a) => (a.id === editingApiId ? { ...draft, id: editingApiId } : a)));
    } else {
      id = "API-" + String(apis.length + 1).padStart(3, "0");
      setApis((prev) => [...prev, { ...draft, id }]);
    }
    setSelectedApiId(id);
    setItemDraft(emptyItemDraft());
    setView("itens");
  }

  function addItem() {
    if (!selectedApiId) return;
    const qtd = Number(itemDraft.quantidade) || 0;
    const val = Number(itemDraft.valorUnitario) || 0;
    const ocor = Number(itemDraft.ocorrencias) || 1;
    const custo2027 = qtd * val * ocor;
    const novo = {
      id: "ITEM-" + String(itens.length + 1).padStart(3, "0"),
      apiId: selectedApiId,
      ...itemDraft,
      custo2027,
      statusTecnico: "Não iniciado",
    };
    setItens((prev) => [...prev, novo]);
    setItemDraft(emptyItemDraft());
  }

  function removeItem(id) {
    setItens((prev) => prev.filter((i) => i.id !== id));
  }

  function enviarParaPlanejamento() {
    setApis((prev) => prev.map((a) => ({ ...a })));
    setView("enviado");
  }

  const nav = [
    { id: "dashboard", label: "Visão geral", icon: LayoutGrid },
    { id: "apis", label: "APIs", icon: FileStack },
    { id: "itensGeral", label: "Itens orçamentários", icon: Receipt },
    { id: "revisao", label: "Revisão e envio", icon: ClipboardCheck },
    { id: "validacao", label: "Validação técnica", icon: ShieldCheck },
  ];

  return (
    <div style={S.app}>
      <link rel="preconnect" href="https://fonts.googleapis.com" />
      <style>{FONT_IMPORT}</style>

      {/* SIDEBAR */}
      <aside style={S.sidebar}>
        <div style={S.brand}>
          <div style={S.brandMark}>AD</div>
          <div>
            <div style={S.brandTitle}>ADEPE</div>
            <div style={S.brandSub}>Planejamento 2027–2031</div>
          </div>
        </div>

        <nav style={{ marginTop: 28 }}>
          {nav.map((n) => {
            const Icon = n.icon;
            const active = view === n.id || (n.id === "apis" && view === "novaApi") || (n.id === "itensGeral" && view === "itens");
            return (
              <button
                key={n.id}
                onClick={() => setView(n.id)}
                style={{ ...S.navItem, ...(active ? S.navItemActive : {}) }}
              >
                <Icon size={17} strokeWidth={1.8} />
                {n.label}
              </button>
            );
          })}
        </nav>

        <div style={S.sidebarFooter}>
          <div style={S.pill}>Ciclo 2027–2031</div>
          <div style={{ fontSize: 12, color: T.muted, marginTop: 8, lineHeight: 1.5 }}>
            Protótipo conceitual — não representa sistema homologado.
          </div>
        </div>
      </aside>

      {/* MAIN */}
      <main style={S.main}>
        {view === "dashboard" && <Dashboard totals={totals} apis={apis} itens={itens} onNovaApi={startNovaApi} onEditApi={editApi} onOpenItens={(id) => { setSelectedApiId(id); setView("itens"); }} onGoRevisao={() => setView("revisao")} />}

        {view === "apis" && <ApisList apis={apis} itensDaApi={itensDaApi} apiPendencias={apiPendencias} onNovaApi={startNovaApi} onEditApi={editApi} onOpenItens={(id) => { setSelectedApiId(id); setView("itens"); }} />}

        {view === "novaApi" && (
          <NovaApiWizard
            step={wizardStep} setStep={setWizardStep}
            draft={draft} setDraft={setDraft}
            krSelected={krSelected}
            editing={!!editingApiId}
            onCancel={() => setView("apis")}
            onSave={saveApiAndGoToItens}
          />
        )}

        {view === "itens" && selectedApiId && (
          <ItensApi
            api={apis.find((a) => a.id === selectedApiId)}
            itens={itensDaApi(selectedApiId)}
            itemDraft={itemDraft} setItemDraft={setItemDraft}
            onAdd={addItem} onRemove={removeItem}
            totalApi2027={totalApi2027(selectedApiId)}
            totalPlurianual={totalPlurianual(selectedApiId)}
            onVoltarApis={() => setView("apis")}
            onIrRevisao={() => setView("revisao")}
          />
        )}

        {view === "itensGeral" && (
          <ItensGeral apis={apis} itens={itens} onOpenItens={(id) => { setSelectedApiId(id); setView("itens"); }} />
        )}

        {view === "revisao" && (
          <Revisao apis={apis} itens={itens} totals={totals} apiPendencias={apiPendencias} onEditApi={editApi} onEnviar={enviarParaPlanejamento} onOpenItens={(id) => { setSelectedApiId(id); setView("itens"); }} />
        )}

        {view === "enviado" && <Enviado onVoltar={() => setView("dashboard")} />}

        {view === "validacao" && <ValidacaoTecnica apis={apis} itens={itens} setItens={setItens} />}
      </main>
    </div>
  );
}

// ---------------------------------------------------------------------------
// TELA: DASHBOARD
// ---------------------------------------------------------------------------
function Dashboard({ totals, apis, itens, onNovaApi, onEditApi, onOpenItens, onGoRevisao }) {
  return (
    <div style={S.page}>
      <PageHeader eyebrow="Ambiente da Diretoria" title="Bom dia. Continue de onde parou." />

      <div style={S.progressCard}>
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: 13, color: T.muted, marginBottom: 6 }}>Progresso do preenchimento</div>
          <div style={S.progressTrack}>
            <div style={{ ...S.progressFill, width: `${totals.progresso}%` }} />
          </div>
        </div>
        <div style={S.progressNum}>{totals.progresso}%</div>
      </div>

      <div style={S.cardGrid}>
        <StatCard label="APIs cadastradas" value={apis.length} sub={`${totals.apisCompletas} completas · ${totals.apisPendentes} pendentes`} />
        <StatCard label="Itens orçamentários" value={itens.length} sub="aguardando classificação técnica" />
        <StatCard label="Orçamento 2027" value={currency(totals.custo2027)} sub="base detalhada por item" accent />
        <StatCard label="Total 2027–2031" value={currency(totals.plurianual)} sub="estimativa plurianual" />
      </div>

      <div style={S.twoCol}>
        <div style={S.panel}>
          <div style={S.panelHead}>
            <span>Suas APIs</span>
            <button style={S.btnGhostSmall} onClick={onNovaApi}><Plus size={14} /> Nova API</button>
          </div>
          {apis.length === 0 ? (
            <EmptyState text="Nenhuma API cadastrada ainda. Comece escolhendo um KR — o resto da cadeia estratégica vem sozinho." />
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {apis.slice(-5).reverse().map((a) => (
                <ApiRow key={a.id} api={a} onClick={() => onEditApi(a.id)} onItens={() => onOpenItens(a.id)} />
              ))}
            </div>
          )}
        </div>

        <div style={S.panel}>
          <div style={S.panelHead}><span>Próximas ações</span></div>
          <ul style={S.actionList}>
            {apis.length === 0 && <li onClick={onNovaApi} style={S.actionItem}><Circle size={14} /> Cadastrar a primeira API <ChevronRight size={14} style={{ marginLeft: "auto" }} /></li>}
            {totals.apisPendentes > 0 && <li onClick={onGoRevisao} style={S.actionItem}><Circle size={14} /> Concluir {totals.apisPendentes} API(s) pendente(s) <ChevronRight size={14} style={{ marginLeft: "auto" }} /></li>}
            {apis.length > 0 && itens.length === 0 && <li onClick={() => onOpenItens(apis[0].id)} style={S.actionItem}><Circle size={14} /> Adicionar itens orçamentários <ChevronRight size={14} style={{ marginLeft: "auto" }} /></li>}
            {apis.length > 0 && <li onClick={onGoRevisao} style={S.actionItem}><Circle size={14} /> Revisar pendências antes do envio <ChevronRight size={14} style={{ marginLeft: "auto" }} /></li>}
          </ul>
        </div>
      </div>
    </div>
  );
}

function ApiRow({ api, onClick, onItens }) {
  const complete = api.titulo && api.problema && api.entrega && api.prazo;
  return (
    <div style={S.apiRow}>
      <div onClick={onClick} style={{ cursor: "pointer", flex: 1 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <span style={S.codeChip}>{api.id}</span>
          <span style={{ fontWeight: 600, color: T.ink }}>{api.titulo || "(sem título)"}</span>
        </div>
        <div style={{ fontSize: 12.5, color: T.muted, marginTop: 3 }}>{api.krId ? `${api.krId} · ${api.tipo || "—"}` : "KR não vinculado"}</div>
      </div>
      <StatusTag ok={complete} />
      <button style={S.btnGhostSmall} onClick={onItens}>Itens <ChevronRight size={13} /></button>
    </div>
  );
}

function StatusTag({ ok }) {
  return ok ? (
    <span style={{ ...S.tag, color: T.success, background: "#E4F2EA" }}><CheckCircle2 size={13} /> Completa</span>
  ) : (
    <span style={{ ...S.tag, color: T.accent2, background: "#FCEFDD" }}><Clock size={13} /> Pendente</span>
  );
}

function StatCard({ label, value, sub, accent }) {
  return (
    <div style={{ ...S.statCard, ...(accent ? S.statCardAccent : {}) }}>
      <div style={{ fontSize: 12.5, color: accent ? "rgba(255,255,255,.75)" : T.muted, textTransform: "uppercase", letterSpacing: ".04em" }}>{label}</div>
      <div style={{ fontFamily: T.serif, fontSize: 30, fontWeight: 600, marginTop: 6, color: accent ? "#fff" : T.ink }}>{value}</div>
      <div style={{ fontSize: 12.5, color: accent ? "rgba(255,255,255,.65)" : T.muted, marginTop: 4 }}>{sub}</div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// TELA: LISTA DE APIs
// ---------------------------------------------------------------------------
function ApisList({ apis, itensDaApi, apiPendencias, onNovaApi, onEditApi, onOpenItens }) {
  return (
    <div style={S.page}>
      <PageHeader eyebrow="Planejamento" title="APIs da Diretoria" action={
        <button style={S.btnPrimary} onClick={onNovaApi}><Plus size={15} /> Nova API</button>
      } />
      {apis.length === 0 ? (
        <div style={S.panel}><EmptyState text="Nenhuma API cadastrada. Toque em “Nova API” para começar — escolha apenas o KR, o resto vem automático." /></div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {apis.map((a) => (
            <div key={a.id} style={S.apiCard}>
              <div style={{ flex: 1, cursor: "pointer" }} onClick={() => onEditApi(a.id)}>
                <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
                  <span style={S.codeChip}>{a.id}</span>
                  <span style={{ fontWeight: 650, fontSize: 15.5, color: T.ink }}>{a.titulo || "(sem título)"}</span>
                  {a.tipo && <span style={S.tagNeutral}>{a.tipo}</span>}
                  {a.prioridade && <span style={S.tagNeutral}>{a.prioridade}</span>}
                </div>
                <div style={{ fontSize: 12.5, color: T.muted, marginTop: 6, display: "flex", gap: 14, flexWrap: "wrap" }}>
                  <span><Link2 size={12} style={{ verticalAlign: -1 }} /> {a.krId || "sem KR"}</span>
                  <span>{itensDaApi(a.id).length} item(ns)</span>
                  <span>{apiPendencias(a)} pendência(s) da Diretoria</span>
                </div>
              </div>
              <StatusTag ok={apiPendencias(a) === 0} />
              <button style={S.btnGhostSmall} onClick={() => onOpenItens(a.id)}>Itens <ChevronRight size={13} /></button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// TELA: WIZARD NOVA API (4 passos)
// ---------------------------------------------------------------------------
function NovaApiWizard({ step, setStep, draft, setDraft, krSelected, editing, onCancel, onSave }) {
  const steps = ["Vínculo", "Definição", "Monitoramento", "Revisão"];
  const set = (k) => (e) => setDraft((d) => ({ ...d, [k]: e.target.value }));

  const canNext = () => {
    if (step === 1) return !!draft.krId;
    if (step === 2) return draft.titulo && draft.tipo && draft.prioridade && draft.problema && draft.oQueSeraFeito && draft.entrega;
    if (step === 3) return draft.unidade && draft.metaFisica && draft.prazo;
    return true;
  };

  return (
    <div style={S.page}>
      <PageHeader eyebrow={editing ? `Editando ${draft.id || ""}` : "Cadastro guiado"} title={editing ? "Editar API" : "Nova API"} action={
        <button style={S.btnGhostSmall} onClick={onCancel}><X size={14} /> Fechar</button>
      } />

      <div style={S.stepBar}>
        {steps.map((s, i) => (
          <React.Fragment key={s}>
            <div style={{ ...S.stepDot, ...(i + 1 === step ? S.stepDotActive : {}), ...(i + 1 < step ? S.stepDotDone : {}) }}>
              {i + 1 < step ? <Check size={12} /> : i + 1}
            </div>
            <span style={{ fontSize: 13, color: i + 1 === step ? T.ink : T.muted, fontWeight: i + 1 === step ? 650 : 400 }}>{s}</span>
            {i < steps.length - 1 && <div style={S.stepLine} />}
          </React.Fragment>
        ))}
      </div>

      <div style={S.panel}>
        {step === 1 && (
          <div>
            <FieldLabel>KR vinculado *</FieldLabel>
            <select style={S.select} value={draft.krId} onChange={set("krId")}>
              <option value="">Selecione pela descrição…</option>
              {KRS.map((k) => <option key={k.id} value={k.id}>{k.label}</option>)}
            </select>

            {krSelected && (
              <div style={S.cascade}>
                <CascadeChip label="Objetivo da Diretoria" value={krSelected.objDiretoria} code={krSelected.od} />
                <div style={S.cascadeArrow}><ArrowRight size={14} /></div>
                <CascadeChip label="Objetivo Estratégico" value={krSelected.objEstrategico} code={krSelected.oe} />
                <div style={S.cascadeArrow}><ArrowRight size={14} /></div>
                <CascadeChip label="KR" value={krSelected.label.replace(/^KR \d+ — /, "")} code={krSelected.id} strong />
              </div>
            )}
            <p style={S.hint}>Os códigos acima são armazenados pelo sistema — você não precisa digitá-los nem memorizá-los.</p>
          </div>
        )}

        {step === 2 && (
          <div style={S.formGrid}>
            <Field label="Título da API *" full><input style={S.input} value={draft.titulo} onChange={set("titulo")} placeholder="Ex.: Programa de atração de investimentos" /></Field>
            <Field label="Tipo *"><select style={S.select} value={draft.tipo} onChange={set("tipo")}><option value="">Selecione</option>{TIPOS.map((t) => <option key={t}>{t}</option>)}</select></Field>
            <Field label="Situação"><select style={S.select} value={draft.situacao} onChange={set("situacao")}>{SITUACOES.map((s) => <option key={s}>{s}</option>)}</select></Field>
            <Field label="Prioridade *"><select style={S.select} value={draft.prioridade} onChange={set("prioridade")}><option value="">Selecione</option>{PRIORIDADES.map((p) => <option key={p}>{p}</option>)}</select></Field>
            <div style={{ gridColumn: "1 / -1" }} />
            <Field label="Qual problema ou necessidade será enfrentado? *" full><textarea style={S.textarea} value={draft.problema} onChange={set("problema")} rows={2} /></Field>
            <Field label="O que será feito? *" full><textarea style={S.textarea} value={draft.oQueSeraFeito} onChange={set("oQueSeraFeito")} rows={2} /></Field>
            <Field label="Qual entrega concreta será realizada? *" full><textarea style={S.textarea} value={draft.entrega} onChange={set("entrega")} rows={2} /></Field>
          </div>
        )}

        {step === 3 && (
          <div style={S.formGrid}>
            <Field label="Unidade de medida *"><select style={S.select} value={draft.unidade} onChange={set("unidade")}><option value="">Selecione</option>{UNIDADES_META.map((u) => <option key={u}>{u}</option>)}</select></Field>
            <Field label="Meta física 2027 *"><input style={S.input} type="number" value={draft.metaFisica} onChange={set("metaFisica")} /></Field>
            <Field label="Quem será beneficiado?"><input style={S.input} value={draft.beneficiarios} onChange={set("beneficiarios")} /></Field>
            <Field label="Onde acontecerá?"><input style={S.input} value={draft.local} onChange={set("local")} /></Field>
            <Field label="Prazo previsto *"><input style={S.input} value={draft.prazo} onChange={set("prazo")} placeholder="Ex.: dez/2027" /></Field>
          </div>
        )}

        {step === 4 && (
          <div>
            <SummaryRow label="KR" value={krSelected ? `${krSelected.id} — ${krSelected.label.replace(/^KR \d+ — /, "")}` : "—"} />
            <SummaryRow label="Título" value={draft.titulo || "—"} />
            <SummaryRow label="Tipo / Prioridade" value={`${draft.tipo || "—"} · ${draft.prioridade || "—"}`} />
            <SummaryRow label="Problema" value={draft.problema || "—"} />
            <SummaryRow label="Entrega" value={draft.entrega || "—"} />
            <SummaryRow label="Meta física 2027" value={`${draft.metaFisica || "—"} ${draft.unidade || ""}`} />
            <SummaryRow label="Prazo" value={draft.prazo || "—"} />
            <p style={S.hint}>Ao salvar, você poderá adicionar os itens orçamentários desta API na próxima tela.</p>
          </div>
        )}
      </div>

      <div style={S.wizardFooter}>
        <button style={S.btnSecondary} onClick={() => (step === 1 ? onCancel() : setStep(step - 1))}>
          <ChevronLeft size={15} /> {step === 1 ? "Cancelar" : "Voltar"}
        </button>
        {step < 4 ? (
          <button style={S.btnPrimary} disabled={!canNext()} onClick={() => setStep(step + 1)}>Continuar <ChevronRight size={15} /></button>
        ) : (
          <button style={S.btnPrimary} onClick={onSave}>Salvar e adicionar itens <ChevronRight size={15} /></button>
        )}
      </div>
    </div>
  );
}

function CascadeChip({ label, value, code, strong }) {
  return (
    <div style={{ ...S.chipBox, ...(strong ? S.chipBoxStrong : {}) }}>
      <div style={{ fontSize: 10.5, textTransform: "uppercase", letterSpacing: ".05em", color: strong ? "rgba(255,255,255,.7)" : T.muted }}>{label}</div>
      <div style={{ fontSize: 13, fontWeight: 600, margin: "3px 0 6px", color: strong ? "#fff" : T.ink, lineHeight: 1.3 }}>{value}</div>
      <span style={{ ...S.codeChipMono, ...(strong ? S.codeChipMonoStrong : {}) }}>{code}</span>
    </div>
  );
}

// ---------------------------------------------------------------------------
// TELA: ITENS DE UMA API
// ---------------------------------------------------------------------------
function ItensApi({ api, itens, itemDraft, setItemDraft, onAdd, onRemove, totalApi2027, totalPlurianual, onVoltarApis, onIrRevisao }) {
  const set = (k) => (e) => setItemDraft((d) => ({ ...d, [k]: e.target.value }));
  const custoPreview = (Number(itemDraft.quantidade) || 0) * (Number(itemDraft.valorUnitario) || 0) * (Number(itemDraft.ocorrencias) || 1);
  const canAdd = itemDraft.categoria && itemDraft.descricao && itemDraft.quantidade && itemDraft.valorUnitario;

  if (!api) return null;

  return (
    <div style={S.page}>
      <PageHeader eyebrow={`${api.id} · ${api.krId || "sem KR"}`} title={api.titulo || "Itens orçamentários"} action={
        <button style={S.btnGhostSmall} onClick={onVoltarApis}><X size={14} /> Voltar às APIs</button>
      } />

      <div style={S.cardGrid3}>
        <StatCard label="Itens cadastrados" value={itens.length} sub="nesta API" />
        <StatCard label="Custo previsto 2027" value={currency(totalApi2027)} sub="quantidade × valor × período" accent />
        <StatCard label="Total 2027–2031" value={currency(totalPlurianual)} sub="estimativa plurianual" />
      </div>

      <div style={S.panel}>
        <div style={S.panelHead}><span>Itens cadastrados</span></div>
        {itens.length === 0 ? (
          <EmptyState text="Nenhum item ainda. Adicione abaixo — quantas linhas forem necessárias." />
        ) : (
          <div style={{ overflowX: "auto" }}>
            <table style={S.table}>
              <thead><tr><th>Necessidade</th><th>Categoria</th><th style={{ textAlign: "right" }}>Qtd.</th><th style={{ textAlign: "right" }}>Custo 2027</th><th style={{ textAlign: "right" }}>Total 27–31</th><th></th></tr></thead>
              <tbody>
                {itens.map((i) => (
                  <tr key={i.id}>
                    <td style={{ fontWeight: 600 }}>{i.descricao}</td>
                    <td><span style={S.tagNeutral}>{i.categoria}</span></td>
                    <td style={{ textAlign: "right" }}>{i.quantidade} {i.unidade}</td>
                    <td style={{ textAlign: "right" }}>{currency(i.custo2027)}</td>
                    <td style={{ textAlign: "right" }}>{currency(i.custo2027 + Number(i.est2028 || 0) + Number(i.est2029 || 0) + Number(i.est2030 || 0) + Number(i.est2031 || 0))}</td>
                    <td><button style={S.btnIcon} onClick={() => onRemove(i.id)}><Trash2 size={14} /></button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div style={S.panel}>
        <div style={S.panelHead}><span>Novo item</span></div>
        <div style={S.formGrid}>
          <Field label="Categoria da necessidade *"><select style={S.select} value={itemDraft.categoria} onChange={set("categoria")}><option value="">Selecione</option>{CATEGORIAS.map((c) => <option key={c}>{c}</option>)}</select></Field>
          <Field label="O que precisa ser contratado? *"><input style={S.input} value={itemDraft.descricao} onChange={set("descricao")} /></Field>
          <Field label="Por que é necessário?" full><input style={S.input} value={itemDraft.justificativa} onChange={set("justificativa")} /></Field>
          <Field label="Quantidade 2027 *"><input style={S.input} type="number" value={itemDraft.quantidade} onChange={set("quantidade")} /></Field>
          <Field label="Unidade"><select style={S.select} value={itemDraft.unidade} onChange={set("unidade")}><option value="">Selecione</option>{UNIDADES_ITEM.map((u) => <option key={u}>{u}</option>)}</select></Field>
          <Field label="Valor unitário estimado (R$) *"><input style={S.input} type="number" value={itemDraft.valorUnitario} onChange={set("valorUnitario")} /></Field>
          <Field label="Nº de ocorrências/meses"><input style={S.input} type="number" value={itemDraft.ocorrencias} onChange={set("ocorrencias")} /></Field>
          <Field label="Estimativa 2028 (R$)"><input style={S.input} type="number" value={itemDraft.est2028} onChange={set("est2028")} /></Field>
          <Field label="Estimativa 2029 (R$)"><input style={S.input} type="number" value={itemDraft.est2029} onChange={set("est2029")} /></Field>
          <Field label="Estimativa 2030 (R$)"><input style={S.input} type="number" value={itemDraft.est2030} onChange={set("est2030")} /></Field>
          <Field label="Estimativa 2031 (R$)"><input style={S.input} type="number" value={itemDraft.est2031} onChange={set("est2031")} /></Field>
        </div>
        <div style={S.costPreview}>
          <span>Custo previsto 2027</span>
          <strong style={{ fontFamily: T.serif, fontSize: 22 }}>{currency(custoPreview)}</strong>
        </div>
        <div style={{ display: "flex", justifyContent: "flex-end", marginTop: 14 }}>
          <button style={S.btnPrimary} disabled={!canAdd} onClick={onAdd}><Plus size={15} /> Adicionar item</button>
        </div>
      </div>

      <div style={{ display: "flex", justifyContent: "flex-end" }}>
        <button style={S.btnSecondary} onClick={onIrRevisao}>Ir para revisão <ChevronRight size={15} /></button>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// TELA: TODOS OS ITENS
// ---------------------------------------------------------------------------
function ItensGeral({ apis, itens, onOpenItens }) {
  const apiTitulo = (id) => apis.find((a) => a.id === id)?.titulo || id;
  return (
    <div style={S.page}>
      <PageHeader eyebrow="Planejamento" title="Todos os itens orçamentários" />
      <div style={S.panel}>
        {itens.length === 0 ? (
          <EmptyState text="Nenhum item cadastrado ainda." />
        ) : (
          <div style={{ overflowX: "auto" }}>
            <table style={S.table}>
              <thead><tr><th>API</th><th>Necessidade</th><th>Categoria</th><th style={{ textAlign: "right" }}>Custo 2027</th><th></th></tr></thead>
              <tbody>
                {itens.map((i) => (
                  <tr key={i.id}>
                    <td><span style={S.codeChip}>{i.apiId}</span> {apiTitulo(i.apiId)}</td>
                    <td>{i.descricao}</td>
                    <td><span style={S.tagNeutral}>{i.categoria}</span></td>
                    <td style={{ textAlign: "right" }}>{currency(i.custo2027)}</td>
                    <td><button style={S.btnGhostSmall} onClick={() => onOpenItens(i.apiId)}>Abrir <ChevronRight size={13} /></button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// TELA: REVISÃO E ENVIO
// ---------------------------------------------------------------------------
function Revisao({ apis, itens, totals, apiPendencias, onEditApi, onEnviar, onOpenItens }) {
  const pendApis = apis.filter((a) => apiPendencias(a) > 0);
  const apisSemItens = apis.filter((a) => itens.filter((i) => i.apiId === a.id).length === 0);
  const tudoOk = apis.length > 0 && pendApis.length === 0 && apisSemItens.length === 0;

  return (
    <div style={S.page}>
      <PageHeader eyebrow="Passo final" title="Conferência antes do envio" />

      <div style={S.cardGrid}>
        <StatCard label="APIs" value={apis.length} sub={`${apis.length - pendApis.length} completas`} />
        <StatCard label="Itens" value={itens.length} sub="cadastrados" />
        <StatCard label="Orçamento 2027" value={currency(totals.custo2027)} sub="previsto" accent />
        <StatCard label="Total 2027–2031" value={currency(totals.plurianual)} sub="estimado" />
      </div>

      <div style={S.panel}>
        <div style={S.panelHead}><span>Verificação automática</span></div>
        <CheckRow ok={apis.length > 0} label="Cadastro de APIs" detail={apis.length === 0 ? "Nenhuma API cadastrada" : `${pendApis.length} pendência(s)`} />
        <CheckRow ok={apisSemItens.length === 0 && apis.length > 0} label="Itens orçamentários" detail={apisSemItens.length === 0 ? "Todas as APIs têm ao menos um item" : `${apisSemItens.length} API(s) sem item cadastrado`} />
        <CheckRow ok={apis.every((a) => a.krId)} label="Vinculação estratégica" detail="Todas as APIs têm KR vinculado" />
      </div>

      {(pendApis.length > 0 || apisSemItens.length > 0) && (
        <div style={S.panel}>
          <div style={S.panelHead}><span>Pendências</span></div>
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {pendApis.map((a) => (
              <div key={"p" + a.id} style={S.pendRow}>
                <AlertTriangle size={15} color={T.accent2} />
                <span><strong>{a.id}</strong> — {apiPendencias(a)} campo(s) obrigatório(s) da Diretoria em falta</span>
                <button style={S.btnGhostSmall} onClick={() => onEditApi(a.id)}>Corrigir <ChevronRight size={13} /></button>
              </div>
            ))}
            {apisSemItens.map((a) => (
              <div key={"i" + a.id} style={S.pendRow}>
                <AlertTriangle size={15} color={T.accent2} />
                <span><strong>{a.id}</strong> — nenhum item orçamentário cadastrado</span>
                <button style={S.btnGhostSmall} onClick={() => onOpenItens(a.id)}>Adicionar itens <ChevronRight size={13} /></button>
              </div>
            ))}
          </div>
        </div>
      )}

      <div style={S.sendPanel}>
        <div>
          <div style={{ fontWeight: 650, fontSize: 15.5 }}>Envio para Planejamento e Orçamento</div>
          <div style={{ fontSize: 13, color: T.muted, marginTop: 3 }}>
            {tudoOk ? "Tudo pronto. O conjunto será enviado sem necessidade de anexar arquivos." : "Resolva as pendências de responsabilidade da Diretoria para liberar o envio. Campos técnicos não bloqueiam o envio."}
          </div>
        </div>
        <button style={{ ...S.btnPrimary, opacity: tudoOk ? 1 : 0.45 }} disabled={!tudoOk} onClick={onEnviar}>
          <Send size={15} /> Enviar para análise
        </button>
      </div>
    </div>
  );
}

function CheckRow({ ok, label, detail }) {
  return (
    <div style={S.checkRow}>
      {ok ? <CheckCircle2 size={17} color={T.success} /> : <AlertTriangle size={17} color={T.accent2} />}
      <span style={{ fontWeight: 600, minWidth: 190 }}>{label}</span>
      <span style={{ color: T.muted, fontSize: 13 }}>{detail}</span>
    </div>
  );
}

function Enviado({ onVoltar }) {
  return (
    <div style={S.page}>
      <div style={S.sentBox}>
        <div style={S.sentIcon}><Send size={26} color="#fff" /></div>
        <h2 style={{ fontFamily: T.serif, fontSize: 24, margin: "18px 0 6px" }}>Enviado para Planejamento e Orçamento</h2>
        <p style={{ color: T.muted, maxWidth: 440, textAlign: "center", lineHeight: 1.6 }}>
          A área técnica foi notificada e agora pode classificar Centro de Resultado, conta, natureza e fonte de cada item. Você será avisado se algo precisar de ajuste.
        </p>
        <button style={{ ...S.btnSecondary, marginTop: 20 }} onClick={onVoltar}>Voltar à visão geral</button>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// TELA: VALIDAÇÃO TÉCNICA (simulação do outro perfil)
// ---------------------------------------------------------------------------
function ValidacaoTecnica({ apis, itens, setItens }) {
  const validar = (id) => setItens((prev) => prev.map((i) => (i.id === id ? { ...i, statusTecnico: "Validado" } : i)));
  const apiTitulo = (id) => apis.find((a) => a.id === id)?.titulo || id;

  return (
    <div style={S.page}>
      <PageHeader eyebrow="Visão exclusiva da área técnica" title="Validação técnica" />
      <p style={{ color: T.muted, fontSize: 13.5, marginBottom: 18, maxWidth: 640 }}>
        Os campos de classificação orçamentária existem, mas só aparecem aqui — a Diretoria nunca precisa vê-los.
      </p>
      <div style={S.panel}>
        {itens.length === 0 ? (
          <EmptyState text="Nenhum item enviado para validação ainda." />
        ) : (
          <div style={{ overflowX: "auto" }}>
            <table style={S.table}>
              <thead><tr><th>Item</th><th>API</th><th>Centro de Resultado</th><th>Natureza</th><th>Fonte</th><th>Status</th><th></th></tr></thead>
              <tbody>
                {itens.map((i) => (
                  <tr key={i.id}>
                    <td style={{ fontWeight: 600 }}>{i.descricao}</td>
                    <td>{apiTitulo(i.apiId)}</td>
                    <td style={{ fontFamily: T.mono, fontSize: 12.5 }}>08.10.01</td>
                    <td style={{ fontFamily: T.mono, fontSize: 12.5 }}>4.04</td>
                    <td>Recursos próprios</td>
                    <td>
                      {i.statusTecnico === "Validado" ? (
                        <span style={{ ...S.tag, color: T.success, background: "#E4F2EA" }}><CheckCircle2 size={13} /> Validado</span>
                      ) : (
                        <span style={{ ...S.tag, color: T.accent2, background: "#FCEFDD" }}><Clock size={13} /> Em análise</span>
                      )}
                    </td>
                    <td>{i.statusTecnico !== "Validado" && <button style={S.btnGhostSmall} onClick={() => validar(i.id)}>Validar</button>}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// PRIMITIVOS DE UI
// ---------------------------------------------------------------------------
function PageHeader({ eyebrow, title, action }) {
  return (
    <div style={S.pageHeader}>
      <div>
        <div style={S.eyebrow}>{eyebrow}</div>
        <h1 style={S.pageTitle}>{title}</h1>
      </div>
      {action}
    </div>
  );
}

function Field({ label, children, full }) {
  return (
    <div style={{ gridColumn: full ? "1 / -1" : "auto" }}>
      <FieldLabel>{label}</FieldLabel>
      {children}
    </div>
  );
}
function FieldLabel({ children }) {
  return <label style={S.fieldLabel}>{children}</label>;
}

function SummaryRow({ label, value }) {
  return (
    <div style={S.summaryRow}>
      <span style={{ color: T.muted, fontSize: 13, minWidth: 170 }}>{label}</span>
      <span style={{ fontWeight: 600, color: T.ink }}>{value}</span>
    </div>
  );
}

function EmptyState({ text }) {
  return <div style={S.empty}>{text}</div>;
}

// ---------------------------------------------------------------------------
// TOKENS / ESTILO
// ---------------------------------------------------------------------------
const T = {
  bg: "#EEF2F0",
  surface: "#FFFFFF",
  ink: "#152B2A",
  muted: "#5C716C",
  border: "#DCE5E0",
  primary: "#0E4B4F",
  primaryDark: "#0A3739",
  accent: "#C98A2B",
  accent2: "#B96A22",
  success: "#2F7D5B",
  serif: "'Fraunces', serif",
  sans: "'Inter', -apple-system, sans-serif",
  mono: "'IBM Plex Mono', monospace",
};

const FONT_IMPORT = `
@import url('https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,500;9..144,600;9..144,700&family=Inter:wght@400;500;600;700&family=IBM+Plex+Mono:wght@500;600&display=swap');
* { box-sizing: border-box; }
::placeholder { color: #9AACA6; }
`;

const S = {
  app: { display: "flex", minHeight: "640px", fontFamily: T.sans, background: T.bg, color: T.ink, borderRadius: 14, overflow: "hidden", border: `1px solid ${T.border}` },
  sidebar: { width: 220, background: T.primaryDark, color: "#fff", padding: "22px 16px", display: "flex", flexDirection: "column" },
  brand: { display: "flex", alignItems: "center", gap: 10 },
  brandMark: { width: 34, height: 34, borderRadius: 9, background: T.accent, color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: T.serif, fontWeight: 700, fontSize: 14 },
  brandTitle: { fontFamily: T.serif, fontWeight: 600, fontSize: 15.5, letterSpacing: ".01em" },
  brandSub: { fontSize: 10.5, color: "rgba(255,255,255,.55)", marginTop: 1 },
  navItem: { display: "flex", alignItems: "center", gap: 10, width: "100%", padding: "9px 10px", background: "transparent", border: "none", color: "rgba(255,255,255,.68)", fontSize: 13.5, fontFamily: T.sans, borderRadius: 8, cursor: "pointer", marginBottom: 2, textAlign: "left" },
  navItemActive: { background: "rgba(255,255,255,.12)", color: "#fff", fontWeight: 600 },
  sidebarFooter: { marginTop: "auto" },
  pill: { display: "inline-block", fontFamily: T.mono, fontSize: 10.5, background: "rgba(255,255,255,.1)", color: "rgba(255,255,255,.8)", padding: "4px 9px", borderRadius: 20 },

  main: { flex: 1, overflowY: "auto", maxHeight: 640 },
  page: { padding: "26px 30px 40px" },
  pageHeader: { display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginBottom: 22 },
  eyebrow: { fontSize: 11.5, textTransform: "uppercase", letterSpacing: ".08em", color: T.accent2, fontWeight: 600, marginBottom: 4 },
  pageTitle: { fontFamily: T.serif, fontSize: 26, fontWeight: 600, margin: 0, color: T.ink },

  progressCard: { display: "flex", alignItems: "center", gap: 18, background: T.surface, border: `1px solid ${T.border}`, borderRadius: 12, padding: "16px 20px", marginBottom: 20 },
  progressTrack: { height: 8, background: "#E4EBE7", borderRadius: 8, overflow: "hidden" },
  progressFill: { height: "100%", background: `linear-gradient(90deg, ${T.primary}, ${T.accent})`, borderRadius: 8, transition: "width .3s ease" },
  progressNum: { fontFamily: T.serif, fontSize: 22, fontWeight: 700, color: T.primary },

  cardGrid: { display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 12, marginBottom: 22 },
  cardGrid3: { display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 12, marginBottom: 22 },
  statCard: { background: T.surface, border: `1px solid ${T.border}`, borderRadius: 12, padding: "16px 16px" },
  statCardAccent: { background: `linear-gradient(135deg, ${T.primary}, ${T.primaryDark})`, border: "none" },

  twoCol: { display: "grid", gridTemplateColumns: "1.4fr 1fr", gap: 16 },
  panel: { background: T.surface, border: `1px solid ${T.border}`, borderRadius: 12, padding: 18, marginBottom: 16 },
  panelHead: { display: "flex", justifyContent: "space-between", alignItems: "center", fontWeight: 650, fontSize: 14.5, marginBottom: 14, color: T.ink },

  apiRow: { display: "flex", alignItems: "center", gap: 10, padding: "10px 12px", borderRadius: 9, border: `1px solid ${T.border}` },
  apiCard: { display: "flex", alignItems: "center", gap: 12, background: T.surface, border: `1px solid ${T.border}`, borderRadius: 12, padding: "14px 16px" },
  codeChip: { fontFamily: T.mono, fontSize: 11, background: "#E7EEEC", color: T.primary, padding: "2px 7px", borderRadius: 5, fontWeight: 600 },
  codeChipMono: { fontFamily: T.mono, fontSize: 12, background: "#F1EBDD", color: T.accent2, padding: "3px 8px", borderRadius: 5, fontWeight: 600, display: "inline-block" },
  codeChipMonoStrong: { background: "rgba(255,255,255,.15)", color: "#fff" },
  tag: { display: "inline-flex", alignItems: "center", gap: 4, fontSize: 11.5, fontWeight: 650, padding: "4px 9px", borderRadius: 20 },
  tagNeutral: { display: "inline-block", fontSize: 11.5, fontWeight: 600, padding: "3px 9px", borderRadius: 20, background: "#EEF2F0", color: T.muted },

  actionList: { listStyle: "none", margin: 0, padding: 0, display: "flex", flexDirection: "column", gap: 4 },
  actionItem: { display: "flex", alignItems: "center", gap: 9, fontSize: 13.5, padding: "9px 8px", borderRadius: 8, cursor: "pointer", color: T.ink },

  empty: { fontSize: 13.5, color: T.muted, padding: "22px 10px", textAlign: "center", border: `1.5px dashed ${T.border}`, borderRadius: 10 },

  stepBar: { display: "flex", alignItems: "center", gap: 8, marginBottom: 20 },
  stepDot: { width: 24, height: 24, borderRadius: "50%", background: "#E4EBE7", color: T.muted, fontSize: 12, fontWeight: 700, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 },
  stepDotActive: { background: T.primary, color: "#fff" },
  stepDotDone: { background: T.success, color: "#fff" },
  stepLine: { flex: 1, height: 1, background: T.border, minWidth: 16 },

  formGrid: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: "14px 16px" },
  fieldLabel: { display: "block", fontSize: 12.5, fontWeight: 600, color: T.ink, marginBottom: 6 },
  input: { width: "100%", padding: "9px 11px", borderRadius: 8, border: `1.5px solid ${T.border}`, fontSize: 13.5, fontFamily: T.sans, background: "#FBFCFB", color: T.ink },
  select: { width: "100%", padding: "9px 11px", borderRadius: 8, border: `1.5px solid ${T.border}`, fontSize: 13.5, fontFamily: T.sans, background: "#FBFCFB", color: T.ink },
  textarea: { width: "100%", padding: "9px 11px", borderRadius: 8, border: `1.5px solid ${T.border}`, fontSize: 13.5, fontFamily: T.sans, background: "#FBFCFB", color: T.ink, resize: "vertical" },
  hint: { fontSize: 12.5, color: T.muted, marginTop: 14, lineHeight: 1.5 },

  cascade: { display: "flex", alignItems: "center", gap: 8, marginTop: 18, flexWrap: "wrap" },
  chipBox: { flex: 1, minWidth: 160, background: "#F5F7F6", border: `1px solid ${T.border}`, borderRadius: 10, padding: "10px 12px" },
  chipBoxStrong: { background: `linear-gradient(135deg, ${T.primary}, ${T.primaryDark})`, border: "none" },
  cascadeArrow: { color: T.muted, flexShrink: 0 },

  summaryRow: { display: "flex", gap: 12, padding: "9px 0", borderBottom: `1px solid ${T.border}` },

  wizardFooter: { display: "flex", justifyContent: "space-between", marginTop: 4 },

  costPreview: { display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 16, padding: "12px 16px", background: "#F5F7F6", borderRadius: 10, fontSize: 13, color: T.muted },

  table: { width: "100%", borderCollapse: "collapse", fontSize: 13 },

  checkRow: { display: "flex", alignItems: "center", gap: 10, padding: "9px 2px", borderBottom: `1px solid ${T.border}` },
  pendRow: { display: "flex", alignItems: "center", gap: 10, fontSize: 13, background: "#FCF6EC", border: "1px solid #F0DDB8", borderRadius: 9, padding: "10px 12px" },

  sendPanel: { display: "flex", justifyContent: "space-between", alignItems: "center", background: T.surface, border: `1px solid ${T.border}`, borderRadius: 12, padding: "18px 20px" },

  sentBox: { display: "flex", flexDirection: "column", alignItems: "center", padding: "50px 20px" },
  sentIcon: { width: 56, height: 56, borderRadius: "50%", background: T.success, display: "flex", alignItems: "center", justifyContent: "center" },

  btnPrimary: { display: "inline-flex", alignItems: "center", gap: 6, background: T.primary, color: "#fff", border: "none", padding: "10px 16px", borderRadius: 9, fontSize: 13.5, fontWeight: 650, cursor: "pointer" },
  btnSecondary: { display: "inline-flex", alignItems: "center", gap: 6, background: "#fff", color: T.ink, border: `1.5px solid ${T.border}`, padding: "10px 16px", borderRadius: 9, fontSize: 13.5, fontWeight: 650, cursor: "pointer" },
  btnGhostSmall: { display: "inline-flex", alignItems: "center", gap: 4, background: "transparent", color: T.primary, border: "none", padding: "5px 8px", borderRadius: 7, fontSize: 12.5, fontWeight: 650, cursor: "pointer", whiteSpace: "nowrap" },
  btnIcon: { background: "transparent", border: "none", color: T.muted, cursor: "pointer", padding: 4 },
};
