import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import {
  ArrowLeft,
  ArrowRight,
  BarChart3,
  Building2,
  Check,
  CheckCircle2,
  ClipboardList,
  Database,
  Download,
  FileText,
  Fuel,
  Gauge,
  History,
  MapPin,
  Plus,
  RefreshCw,
  Save,
  Send,
  Settings2,
  Truck,
  UserRound,
  Users,
  X,
} from "lucide-react";
import { FormEvent, useMemo, useState } from "react";
import { trpc } from "@/lib/trpc";
import { jsPDF } from "jspdf";

const fuelOptions = [
  { value: "ARLA", label: "Arla", short: "ARLA" },
  { value: "DIESEL", label: "Diesel", short: "DIESEL" },
  { value: "ARLA_DIESEL", label: "Arla e Diesel", short: "ARLA + D" },
  { value: "GASOLINA", label: "Gasolina", short: "GASOLINA" },
  { value: "ETANOL", label: "Etanol", short: "ETANOL" },
] as const;

type FuelType = (typeof fuelOptions)[number]["value"];
type Tab = "request" | "history" | "registry";
type PrintableRequest = {
  requestCode: string;
  stationCorporateName: string;
  stationCnpj: string;
  stationNetworkName: string;
  stationCity: string;
  stationState: string;
  vehiclePlate: string;
  vehicleFleet: string;
  driverName: string;
  fuelType: FuelType;
  vehicleKm: number | null;
  fuelLiters: string | number | null;
  fuelingDate: string;
  createdAt: Date | string;
};

const formatDate = (value: Date | string) =>
  new Intl.DateTimeFormat("pt-BR", { dateStyle: "medium", timeStyle: "short" }).format(new Date(value));

const formatFuelingDate = (value: string) => {
  if (!value) return "";
  const [year, month, day] = value.split("-");
  return `${day}/${month}/${year}`;
};

const formatRequestDate = (value: Date | string) =>
  new Intl.DateTimeFormat("pt-BR", { dateStyle: "short" }).format(new Date(value));

const todayInputDate = () => {
  const today = new Date();
  const offset = today.getTimezoneOffset();
  return new Date(today.getTime() - offset * 60000).toISOString().slice(0, 10);
};

const formatCnpj = (value: string) => {
  const digits = value.replace(/\D/g, "").slice(0, 14);
  if (digits.length <= 2) return digits;
  if (digits.length <= 5) return `${digits.slice(0, 2)}.${digits.slice(2)}`;
  if (digits.length <= 8) return `${digits.slice(0, 2)}.${digits.slice(2, 5)}.${digits.slice(5)}`;
  if (digits.length <= 12) return `${digits.slice(0, 2)}.${digits.slice(2, 5)}.${digits.slice(5, 8)}/${digits.slice(8)}`;
  return `${digits.slice(0, 2)}.${digits.slice(2, 5)}.${digits.slice(5, 8)}/${digits.slice(8, 12)}-${digits.slice(12)}`;
};

const fuelLabel = (value: string) => fuelOptions.find(option => option.value === value)?.label ?? value;

const formatLiters = (value: string | number | null | undefined) => value == null || value === "" ? "" : Number(value).toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

const escapeHtml = (value: string | number) =>
  String(value).replace(/[&<>'"]/g, character => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "'": "&#39;", '"': "&quot;" })[character] ?? character);

async function printRequest(request: PrintableRequest) {
  const doc = new jsPDF({ unit: "mm", format: "a4" });
  const pageWidth = doc.internal.pageSize.getWidth();
  const companyLogoPath = "/agropecuaria-prando.jpeg";

  const addLogo = async () => {
    try {
      const response = await fetch(companyLogoPath);
      if (!response.ok) return;
      const blob = await response.blob();
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result));
        reader.onerror = reject;
        reader.readAsDataURL(blob);
      });
      doc.addImage(dataUrl, "JPEG", 15, 14, 25, 22);
    } catch {
      // O PDF continua completo mesmo se o logo não puder ser carregado.
    }
  };

  const text = (value: string, x: number, y: number, size = 10, color = "#17202b", style: "normal" | "bold" = "normal") => {
    doc.setFont("helvetica", style);
    doc.setFontSize(size);
    doc.setTextColor(color);
    doc.text(value, x, y);
  };
  const card = (label: string, value: string, x: number, y: number, width: number, height = 20) => {
    doc.setDrawColor("#dfe4ea");
    doc.setFillColor("#ffffff");
    doc.roundedRect(x, y, width, height, 3, 3, "FD");
    text(label.toUpperCase(), x + 5, y + 7, 7, "#687384", "bold");
    const lines = doc.splitTextToSize(value, width - 10);
    text(lines.slice(0, 2).join("\n"), x + 5, y + 14, 10, "#17202b", "bold");
  };

  await addLogo();
  doc.setDrawColor("#f59e0b");
  doc.setLineWidth(1.2);
  doc.line(15, 45, pageWidth - 15, 45);
  text("JC PRANDO TRANSPORTES RODOVIÁRIOS LTDA.", 45, 19, 11, "#17202b", "bold");
  text("CNPJ: 20.016.145/0001-98", 45, 25, 8, "#4f5d6b");
  text("Rua Jose Antonini, nº 1098, Distrito Industrial", 45, 30, 8, "#4f5d6b");
  text("Abastecimentos: Gean (18) 99754-8151", 45, 35, 7.5, "#687384");
  text("Fechamento e pagamentos: Bruno (18) 99681-2870", 45, 40, 7.5, "#687384");
  text("REQUISIÇÃO", pageWidth - 53, 20, 7, "#687384", "bold");
  text(request.requestCode, pageWidth - 53, 27, 10, "#b45309", "bold");
  text("AUTORIZANTE", pageWidth - 53, 33, 7, "#687384", "bold");
  text("Gean Almeida", pageWidth - 53, 38, 8, "#17202b", "bold");

  text("AUTORIZAÇÃO DE ABASTECIMENTO", 15, 53, 18, "#17202b", "bold");
  text(`Data da requisição: ${formatRequestDate(request.createdAt)} · Abastecimento: ${formatFuelingDate(request.fuelingDate)}`, 15, 60, 9, "#687384");

  card("Posto / Razão Social", request.stationCorporateName, 15, 68, pageWidth - 30, 21);
  card("CNPJ do posto", formatCnpj(request.stationCnpj), 15, 94, 85, 20);
  card("Cidade / estado", `${request.stationCity} - ${request.stationState}`, 110, 94, 85, 20);
  let y = 120;
  if (request.stationNetworkName) {
    card("Rede", request.stationNetworkName, 15, y, pageWidth - 30, 20);
    y += 26;
  }
  card("Motorista", request.driverName, 15, y, 85, 20);
  card("Veículo / placa", request.vehiclePlate, 110, y, 85, 20);
  card("Frota", request.vehicleFleet, 15, y + 26, 85, 20);
  card("Quilometragem", request.vehicleKm == null ? "Não informada" : `${request.vehicleKm.toLocaleString("pt-BR")} km`, 110, y + 26, 85, 20);
  card("Litragem", request.fuelLiters == null ? "Não informada" : `${formatLiters(request.fuelLiters)} L`, 15, y + 52, 85, 20);

  const fuelY = y + 84;
  doc.setFillColor("#17202b");
  doc.roundedRect(15, fuelY, pageWidth - 30, 29, 3, 3, "F");
  text("PRODUTO AUTORIZADO", 22, fuelY + 10, 8, "#c3ccd6", "bold");
  text(fuelLabel(request.fuelType).toUpperCase(), 22, fuelY + 20, 14, "#fbbf24", "bold");
  text("⛽", pageWidth - 31, fuelY + 18, 18, "#ffffff");

  doc.setDrawColor("#dfe4ea");
  doc.setLineWidth(0.3);
  doc.line(15, 263, pageWidth - 15, 263);
  text("JC Prando Transportes Rodoviários Ltda.", 15, 271, 8, "#17202b", "bold");
  text("Documento oficial de autorização para abastecimento.", 15, 277, 7.5, "#687384");
  text("Apresente este documento ao posto.", pageWidth - 75, 271, 7.5, "#687384");
  text("Uso exclusivo da operação de frota.", pageWidth - 75, 277, 7.5, "#687384");

  const safeFilePart = (value: string) => value.replace(/[\\/:*?"<>|]/g, "").trim().replace(/\s+/g, " ");
  const requestFileDate = new Intl.DateTimeFormat("pt-BR", { day: "2-digit", month: "2-digit", year: "numeric" })
    .format(new Date(request.createdAt))
    .replace(/\//g, "-");
  doc.save(`AUTOR. ABAST. ${requestFileDate} ${safeFilePart(request.vehiclePlate)} ${safeFilePart(request.driverName)}.pdf`);
  toast.success("PDF baixado diretamente no dispositivo.");
}

function FieldLabel({ children, optional = false }: { children: React.ReactNode; optional?: boolean }) {
  return <label className="field-label">{children}{optional && <span className="optional">Opcional</span>}</label>;
}

function LoadingBlock() {
  return <div className="loading-block"><RefreshCw size={18} className="spin" /> Carregando dados operacionais…</div>;
}

function EmptyState({ icon: Icon, title, body, action }: { icon: typeof Database; title: string; body: string; action?: React.ReactNode }) {
  return <div className="empty-state"><div className="empty-icon"><Icon size={22} /></div><h3>{title}</h3><p>{body}</p>{action}</div>;
}

export default function Home() {
  const [activeTab, setActiveTab] = useState<Tab>("request");
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [stationId, setStationId] = useState("");
  const [vehicleId, setVehicleId] = useState("");
  const [driverId, setDriverId] = useState("");
  const [fuelType, setFuelType] = useState<FuelType>("DIESEL");
  const [vehicleKm, setVehicleKm] = useState("");
  const [fuelLiters, setFuelLiters] = useState("");
  const [fuelingDate, setFuelingDate] = useState(todayInputDate());
  const [completedRequest, setCompletedRequest] = useState<PrintableRequest | null>(null);

  const [stationName, setStationName] = useState("");
  const [stationCnpj, setStationCnpj] = useState("");
  const [stationNetworkName, setStationNetworkName] = useState("");
  const [stationCity, setStationCity] = useState("");
  const [stationState, setStationState] = useState("");
  const [editingStationId, setEditingStationId] = useState<number | null>(null);
  const [vehiclePlate, setVehiclePlate] = useState("");
  const [vehicleFleet, setVehicleFleet] = useState("");
  const [driverName, setDriverName] = useState("");

  const stationsQuery = trpc.stations.list.useQuery();
  const vehiclesQuery = trpc.vehicles.list.useQuery();
  const driversQuery = trpc.drivers.list.useQuery();
  const requestsQuery = trpc.requests.list.useQuery();
  const utils = trpc.useUtils();

  const clearStationForm = () => { setStationName(""); setStationCnpj(""); setStationNetworkName(""); setStationCity(""); setStationState(""); setEditingStationId(null); };
  const stationMutation = trpc.stations.create.useMutation({
    onSuccess: () => { toast.success("Posto cadastrado."); clearStationForm(); utils.stations.list.invalidate(); },
    onError: error => toast.error(error.message),
  });
  const stationUpdateMutation = trpc.stations.update.useMutation({
    onSuccess: () => { toast.success("Cadastro do posto atualizado."); clearStationForm(); utils.stations.list.invalidate(); },
    onError: error => toast.error(error.message),
  });
  const vehicleMutation = trpc.vehicles.create.useMutation({
    onSuccess: () => { toast.success("Veículo cadastrado."); setVehiclePlate(""); setVehicleFleet(""); utils.vehicles.list.invalidate(); },
    onError: error => toast.error(error.message),
  });
  const driverMutation = trpc.drivers.create.useMutation({
    onSuccess: () => { toast.success("Motorista cadastrado."); setDriverName(""); utils.drivers.list.invalidate(); },
    onError: error => toast.error(error.message),
  });
  const requestMutation = trpc.requests.create.useMutation({
    onSuccess: request => {
      setCompletedRequest(request as PrintableRequest);
      setStep(3);
      utils.requests.list.invalidate();
      toast.success("Requisição salva e PDF baixado diretamente.");
      printRequest(request as PrintableRequest);
    },
    onError: error => toast.error(error.message),
  });

  const stations = stationsQuery.data ?? [];
  const vehicles = vehiclesQuery.data ?? [];
  const drivers = driversQuery.data ?? [];
  const requests = requestsQuery.data ?? [];
  const selectedStation = useMemo(() => stations.find(item => item.id === Number(stationId)), [stations, stationId]);
  const selectedVehicle = useMemo(() => vehicles.find(item => item.id === Number(vehicleId)), [vehicles, vehicleId]);
  const selectedDriver = useMemo(() => drivers.find(item => item.id === Number(driverId)), [drivers, driverId]);
  const hasCatalog = stations.length > 0 && vehicles.length > 0 && drivers.length > 0;

  const goToRequest = () => { setActiveTab("request"); setStep(1); };
  const resetRequest = () => { setStationId(""); setVehicleId(""); setDriverId(""); setFuelType("DIESEL"); setVehicleKm(""); setFuelLiters(""); setFuelingDate(todayInputDate()); setCompletedRequest(null); setStep(1); };

  const handleReview = (event: FormEvent) => {
    event.preventDefault();
    if (!stationId || !vehicleId || !driverId || !vehicleKm || !fuelingDate) {
      toast.error("Preencha posto, veículo, motorista e data para continuar.");
      return;
    }
    setStep(2);
  };

  const handleCreate = () => {
    requestMutation.mutate({
      stationId: Number(stationId),
      vehicleId: Number(vehicleId),
      driverId: Number(driverId),
      fuelType,
      vehicleKm: vehicleKm ? Number(vehicleKm) : null,
      fuelLiters: fuelLiters ? Number(fuelLiters) : null,
      fuelingDate,
    });
  };

  const renderRequest = () => (
    <div className="request-layout">
      <section className="main-card request-card">
        <div className="card-heading"><div><p className="eyebrow">Operação rápida</p><h2>{step === 1 ? "Nova requisição" : step === 2 ? "Confira os dados" : "Pronto para enviar"}</h2></div><span className="step-pill">{step === 3 ? "CONCLUÍDA" : `ETAPA 0${step} / 02`}</span></div>

        {step === 1 && <form onSubmit={handleReview}>
          {!hasCatalog && <div className="notice-box"><div className="notice-icon"><Database size={18} /></div><div><strong>Complete seus cadastros primeiro</strong><p>Posto, veículo e motorista são selecionados da base operacional para evitar erros de digitação.</p><button type="button" className="text-button" onClick={() => setActiveTab("registry")}>Abrir cadastros <ArrowRight size={14} /></button></div></div>}
          <div className="section-title"><span className="section-number">01</span><div><strong>Posto de abastecimento</strong><small>Para qual posto o veículo vai?</small></div></div>
          <div className="field-group"><FieldLabel>Posto / Razão Social</FieldLabel><div className="select-with-icon"><MapPin size={17} /><select value={stationId} onChange={event => setStationId(event.target.value)}><option value="">Selecione o posto</option>{stations.map(item => <option key={item.id} value={item.id}>{item.corporateName} · {item.networkName ? `${item.networkName} · ` : ""}{item.city} - {item.state} · {formatCnpj(item.cnpj)}</option>)}</select></div>{selectedStation && <span className="field-hint">CNPJ {formatCnpj(selectedStation.cnpj)} · {selectedStation.city} - {selectedStation.state}{selectedStation.networkName ? ` · Rede ${selectedStation.networkName}` : ""}</span>}</div>

          <div className="section-title section-spaced"><span className="section-number">02</span><div><strong>Veículo e condutor</strong><small>Use os cadastros oficiais da frota.</small></div></div>
          <div className="form-grid two-columns"><div className="field-group"><FieldLabel>Veículo / placa</FieldLabel><div className="select-with-icon"><Truck size={17} /><select value={vehicleId} onChange={event => setVehicleId(event.target.value)}><option value="">Selecione o veículo</option>{vehicles.map(item => <option key={item.id} value={item.id}>{item.plate} · Frota {item.fleet}</option>)}</select></div></div><div className="field-group"><FieldLabel>Motorista</FieldLabel><div className="select-with-icon"><UserRound size={17} /><select value={driverId} onChange={event => setDriverId(event.target.value)}><option value="">Selecione o motorista</option>{drivers.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}</select></div></div></div>

          <div className="section-title section-spaced"><span className="section-number">03</span><div><strong>Abastecimento</strong><small>Informe o produto e, se necessário, a leitura ou a quantidade.</small></div></div>
          <div className="field-group"><FieldLabel>Data do abastecimento</FieldLabel><input className="field-input" type="date" value={fuelingDate} onChange={event => setFuelingDate(event.target.value)} /><span className="field-hint">Informe a data em que o abastecimento será realizado.</span></div>
          <div className="field-group"><FieldLabel>Tipo de combustível</FieldLabel><div className="fuel-options">{fuelOptions.map(option => <button type="button" key={option.value} className={`fuel-option ${fuelType === option.value ? "selected" : ""}`} onClick={() => setFuelType(option.value)}><span className="fuel-radio">{fuelType === option.value && <Check size={13} />}</span><span>{option.label}</span></button>)}</div></div>
          <div className="form-grid two-columns"><div className="field-group km-field"><FieldLabel optional>Km do veículo</FieldLabel><div className="km-input"><Gauge size={18} /><input inputMode="numeric" type="number" min="0" placeholder="Ex.: 128450" value={vehicleKm} onChange={event => setVehicleKm(event.target.value)} /><span>km</span></div><span className="field-hint">Opcional. Leitura atual do odômetro.</span></div><div className="field-group km-field"><FieldLabel optional>Litragem</FieldLabel><div className="km-input"><Fuel size={18} /><input inputMode="decimal" type="number" min="0" step="0.01" placeholder="Ex.: 300,00" value={fuelLiters} onChange={event => setFuelLiters(event.target.value)} /><span>litros</span></div><span className="field-hint">Opcional. Quantidade específica.</span></div></div>

          <div className="form-actions"><span className="required-note"><span className="required-dot">*</span> Campos obrigatórios</span><Button type="submit" className="primary-action" disabled={!hasCatalog}><span>Revisar requisição</span><ArrowRight size={17} /></Button></div>
        </form>}

        {step === 2 && <div className="review-view"><div className="review-banner"><CheckCircle2 size={22} /><div><strong>Revise antes de concluir</strong><span>Os dados abaixo serão salvos no histórico.</span></div></div><div className="review-list"><div className="review-item"><span>Posto / cidade</span><strong>{selectedStation?.corporateName}<small>{selectedStation?.city} - {selectedStation?.state}{selectedStation?.networkName ? ` · Rede ${selectedStation.networkName}` : ""} · {formatCnpj(selectedStation?.cnpj ?? "")}</small></strong></div><div className="review-item"><span>Veículo / frota</span><strong>{selectedVehicle?.plate}<small>Frota {selectedVehicle?.fleet}</small></strong></div><div className="review-item"><span>Motorista</span><strong>{selectedDriver?.name}</strong></div><div className="review-item"><span>Data do abastecimento</span><strong>{formatFuelingDate(fuelingDate)}</strong></div><div className="review-item"><span>Combustível</span><strong className="accent-text">{fuelLabel(fuelType)}</strong></div><div className="review-item"><span>Quilometragem</span><strong>{vehicleKm ? `${Number(vehicleKm).toLocaleString("pt-BR")} km` : "Não informada"}</strong></div><div className="review-item"><span>Litragem</span><strong>{fuelLiters ? `${formatLiters(fuelLiters)} litros` : "Não informada"}</strong></div></div><div className="form-actions review-actions"><Button type="button" variant="outline" onClick={() => setStep(1)}><ArrowLeft size={16} /> Voltar e editar</Button><Button type="button" className="primary-action" onClick={handleCreate} disabled={requestMutation.isPending}>{requestMutation.isPending ? <><RefreshCw size={16} className="spin" /> Salvando…</> : <><Save size={16} /> Salvar e gerar PDF</>}</Button></div></div>}

        {step === 3 && completedRequest && <div className="success-view"><div className="success-mark"><Check size={28} /></div><p className="eyebrow">Requisição concluída</p><h2>{completedRequest.requestCode}</h2><p className="success-copy">O documento foi salvo no histórico e o PDF foi baixado diretamente no dispositivo, pronto para compartilhar com o posto.</p><div className="success-summary"><span><Truck size={16} /> {completedRequest.vehiclePlate} · Frota {completedRequest.vehicleFleet}</span><span><Fuel size={16} /> {fuelLabel(completedRequest.fuelType)}</span></div><div className="form-actions success-actions"><Button type="button" variant="outline" onClick={() => printRequest(completedRequest)}><Download size={16} /> Baixar PDF novamente</Button><Button type="button" className="primary-action" onClick={resetRequest}><Plus size={17} /> Nova requisição</Button></div></div>}
      </section>

      <aside className="side-column"><div className="side-card status-card"><div className="side-card-heading"><span>Resumo da operação</span><BarChart3 size={18} /></div><div className="metric-row"><span>Requisições salvas</span><strong>{requests.length.toString().padStart(2, "0")}</strong></div><div className="metric-row"><span>Postos cadastrados</span><strong>{stations.length.toString().padStart(2, "0")}</strong></div><div className="metric-row"><span>Veículos na frota</span><strong>{vehicles.length.toString().padStart(2, "0")}</strong></div></div><div className="side-card help-card"><div className="help-symbol">i</div><div><strong>Fluxo recomendado</strong><p>Cadastre sua operação uma vez. Depois, cada requisição leva menos de um minuto.</p></div></div></aside>
    </div>
  );

  const renderHistory = () => <section className="page-section"><div className="page-heading"><div><p className="eyebrow">Rastro operacional</p><h1>Histórico de requisições</h1><p>Consulte e reexporte documentos já enviados ao posto.</p></div><Button type="button" className="primary-action" onClick={goToRequest}><Plus size={17} /> Nova requisição</Button></div>{requestsQuery.isLoading ? <LoadingBlock /> : requests.length === 0 ? <EmptyState icon={History} title="Nenhuma requisição ainda" body="As requisições concluídas aparecerão aqui para consulta e reexportação." action={<Button type="button" className="primary-action" onClick={goToRequest}><Plus size={16} /> Criar primeira</Button>} /> : <div className="history-list">{requests.map(request => <article className="history-card" key={request.id}><div className="history-main"><div className="history-code"><span className="fuel-mini"><Fuel size={14} /></span><strong>{request.requestCode}</strong></div><h3>{request.stationCorporateName}</h3><p>{request.stationCity} - {request.stationState} · Abastecimento {formatFuelingDate(request.fuelingDate)} · {request.driverName}</p></div><div className="history-data"><span>{request.vehiclePlate} <small>Frota {request.vehicleFleet}</small></span><span className="history-fuel">{fuelLabel(request.fuelType)}</span><span>{request.vehicleKm == null ? "Km não informada" : `${request.vehicleKm.toLocaleString("pt-BR")} km`}</span>{request.fuelLiters != null && <span>{formatLiters(request.fuelLiters)} L</span>}</div><Button type="button" variant="outline" size="sm" onClick={() => printRequest(request as PrintableRequest)}><Download size={15} /> PDF</Button></article>)}</div>}</section>;

  const renderRegistry = () => <section className="page-section"><div className="page-heading"><div><p className="eyebrow">Base operacional</p><h1>Cadastros</h1><p>Deixe a operação pronta para preencher requisições em poucos toques.</p></div><div className="registry-count"><Database size={17} /> {stations.length + vehicles.length + drivers.length} registros ativos</div></div><div className="registry-grid"><section className="registry-card"><div className="registry-header"><span className="registry-icon amber"><Building2 size={19} /></span><div><h2>Postos</h2><p>Razão social, CNPJ e rede opcional</p></div><span className="count-badge">{stations.length}</span></div><form className="compact-form" onSubmit={event => { event.preventDefault(); const input = { corporateName: stationName, cnpj: stationCnpj, networkName: stationNetworkName, city: stationCity, state: stationState }; if (editingStationId) stationUpdateMutation.mutate({ id: editingStationId, ...input }); else stationMutation.mutate(input); }}><div className="field-group"><FieldLabel>Razão Social do Posto</FieldLabel><input className="field-input" placeholder="Ex.: Posto Rota Norte Ltda." value={stationName} onChange={event => setStationName(event.target.value)} /></div><div className="field-group"><FieldLabel>CNPJ do Posto</FieldLabel><input className="field-input" inputMode="numeric" placeholder="00.000.000/0000-00" value={stationCnpj} onChange={event => setStationCnpj(formatCnpj(event.target.value))} /></div><div className="field-group"><FieldLabel optional>Nome da rede</FieldLabel><input className="field-input" placeholder="Ex.: Rede Graal (opcional)" value={stationNetworkName} onChange={event => setStationNetworkName(event.target.value)} /></div><div className="form-grid two-columns"><div className="field-group"><FieldLabel>Cidade</FieldLabel><input className="field-input" placeholder="Ex.: Curitiba" value={stationCity} onChange={event => setStationCity(event.target.value)} /></div><div className="field-group"><FieldLabel>Estado</FieldLabel><input className="field-input" maxLength={2} placeholder="PR" value={stationState} onChange={event => setStationState(event.target.value.toUpperCase())} /></div></div><div className="station-form-actions"><Button type="submit" className="secondary-action" disabled={stationMutation.isPending || stationUpdateMutation.isPending || !stationName || stationCnpj.replace(/\D/g, "").length < 11 || stationCity.trim().length < 2 || stationState.length !== 2}>{editingStationId ? <Save size={16} /> : <Plus size={16} />} {editingStationId ? "Salvar alterações" : "Adicionar posto"}</Button>{editingStationId && <Button type="button" variant="outline" onClick={clearStationForm}>Cancelar</Button>}</div></form><div className="registry-list">{stations.map(item => <div className="registry-row" key={item.id}><span><strong>{item.corporateName}</strong><small>{item.networkName ? `Rede ${item.networkName} · ` : ""}{item.city} - {item.state} · {formatCnpj(item.cnpj)}</small></span><div className="registry-row-actions"><CheckCircle2 size={16} /><button type="button" className="edit-link" onClick={() => { setEditingStationId(item.id); setStationName(item.corporateName); setStationCnpj(formatCnpj(item.cnpj)); setStationNetworkName(item.networkName); setStationCity(item.city); setStationState(item.state); }}>Editar</button></div></div>)}</div></section><section className="registry-card"><div className="registry-header"><span className="registry-icon blue"><Truck size={19} /></span><div><h2>Veículos</h2><p>Placa e identificação de frota</p></div><span className="count-badge">{vehicles.length}</span></div><form className="compact-form" onSubmit={event => { event.preventDefault(); vehicleMutation.mutate({ plate: vehiclePlate, fleet: vehicleFleet }); }}><div className="form-grid two-columns"><div className="field-group"><FieldLabel>Placa</FieldLabel><input className="field-input plate-input" placeholder="ABC1D23" value={vehiclePlate} onChange={event => setVehiclePlate(event.target.value.toUpperCase())} /></div><div className="field-group"><FieldLabel>Frota</FieldLabel><input className="field-input" placeholder="FRT-001" value={vehicleFleet} onChange={event => setVehicleFleet(event.target.value.toUpperCase())} /></div></div><Button type="submit" className="secondary-action" disabled={vehicleMutation.isPending || vehiclePlate.length < 7 || !vehicleFleet}><Plus size={16} /> Adicionar veículo</Button></form><div className="registry-list">{vehicles.map(item => <div className="registry-row" key={item.id}><span><strong>{item.plate}</strong><small>Frota {item.fleet}</small></span><CheckCircle2 size={16} /></div>)}</div></section><section className="registry-card"><div className="registry-header"><span className="registry-icon green"><UserRound size={19} /></span><div><h2>Motoristas</h2><p>Nome do condutor autorizado</p></div><span className="count-badge">{drivers.length}</span></div><form className="compact-form" onSubmit={event => { event.preventDefault(); driverMutation.mutate({ name: driverName }); }}><div className="field-group"><FieldLabel>Nome do Motorista</FieldLabel><input className="field-input" placeholder="Ex.: Carlos Oliveira" value={driverName} onChange={event => setDriverName(event.target.value)} /></div><Button type="submit" className="secondary-action" disabled={driverMutation.isPending || driverName.trim().length < 2}><Plus size={16} /> Adicionar motorista</Button></form><div className="registry-list">{drivers.map(item => <div className="registry-row" key={item.id}><span><strong>{item.name}</strong><small>Condutor cadastrado</small></span><CheckCircle2 size={16} /></div>)}</div></section></div></section>;

  return <div className="app-shell"><header className="topbar"><div className="brand-lockup" onClick={goToRequest} role="button" tabIndex={0}><span className="brand-mark"><img src="/abastece-icon.png" alt="Bomba de combustível" /></span><span><strong>ABASTECE</strong><small>OPERAÇÃO BOIADEIRA</small></span></div><div className="topbar-status"><span className="live-dot" /> Base operacional ativa <span className="status-divider" /> <span className="desktop-only">Hoje, {new Intl.DateTimeFormat("pt-BR", { day: "2-digit", month: "short" }).format(new Date())}</span></div><button className="settings-button" type="button" aria-label="Status do sistema"><Settings2 size={18} /></button></header><main className="app-main"><div className="content-wrap">{activeTab === "request" && renderRequest()}{activeTab === "history" && renderHistory()}{activeTab === "registry" && renderRegistry()}</div></main><nav className="bottom-nav" aria-label="Navegação principal"><button className={activeTab === "request" ? "active" : ""} type="button" onClick={goToRequest}><span><Plus size={19} /></span><small>Nova</small></button><button className={activeTab === "history" ? "active" : ""} type="button" onClick={() => setActiveTab("history")}><span><ClipboardList size={19} /></span><small>Histórico</small></button><button className={activeTab === "registry" ? "active" : ""} type="button" onClick={() => setActiveTab("registry")}><span><Users size={19} /></span><small>Cadastros</small></button></nav></div>;
}
