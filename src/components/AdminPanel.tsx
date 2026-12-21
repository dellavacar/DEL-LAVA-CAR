import { useCallback, useEffect, useState } from 'react'
import {
  ArrowLeft, CalendarDays, Check, Clock3, PackagePlus,
  Pencil, RefreshCw, Save, ShieldCheck, Trash2, X
} from 'lucide-react'
import { supabase } from '../lib/supabase'

type Appointment = {
  id: string
  customer_id: string
  vehicle_id: string | null
  service_id: string | null
  appointment_date: string
  appointment_time: string
  status: string
  notes: string | null
  customerName: string
  customerPhone: string
  vehicleName: string
  serviceName: string
}

type Service = {
  id: string
  name: string
  description: string | null
  price: number | null
  active: boolean
}

type Props = {
  onClose: () => void
}

const statusLabels: Record<string, string> = {
  pendente: 'Pendente',
  confirmado: 'Confirmado',
  concluido: 'Concluído',
  cancelado: 'Cancelado',
}

export default function AdminPanel({ onClose }: Props) {
  const [tab, setTab] = useState<'agendamentos' | 'servicos'>('agendamentos')
  const [appointments, setAppointments] = useState<Appointment[]>([])
  const [services, setServices] = useState<Service[]>([])
  const [loading, setLoading] = useState(true)
  const [message, setMessage] = useState('')
  const [saving, setSaving] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [serviceName, setServiceName] = useState('')
  const [serviceDescription, setServiceDescription] = useState('')
  const [servicePrice, setServicePrice] = useState('')
  const [serviceActive, setServiceActive] = useState(true)

  const loadData = useCallback(async () => {
    setLoading(true)
    setMessage('')

    const [
      appointmentsResult,
      profilesResult,
      vehiclesResult,
      servicesResult,
    ] = await Promise.all([
      supabase.from('appointments').select('*').order('appointment_date', { ascending: true }).order('appointment_time', { ascending: true }),
      supabase.from('profiles').select('id, full_name, phone'),
      supabase.from('vehicles').select('id, model, vehicle_type'),
      supabase.from('services').select('id, name, description, price, active').order('name'),
    ])

    const error =
      appointmentsResult.error ||
      profilesResult.error ||
      vehiclesResult.error ||
      servicesResult.error

    if (error) {
      console.error('Erro ao carregar painel:', error)
      setMessage('Não foi possível carregar os dados. Confira sua conexão e as permissões do administrador.')
      setLoading(false)
      return
    }

    const profiles = profilesResult.data || []
    const vehicles = vehiclesResult.data || []
    const serviceRows = servicesResult.data || []

    const enrichedAppointments: Appointment[] = (appointmentsResult.data || []).map((item: any) => {
      const profile = profiles.find((p: any) => p.id === item.customer_id)
      const vehicle = vehicles.find((v: any) => v.id === item.vehicle_id)
      const service = serviceRows.find((s: any) => s.id === item.service_id)

      return {
        ...item,
        customerName: profile?.full_name || 'Cliente',
        customerPhone: profile?.phone || '',
        vehicleName: vehicle
          ? `${vehicle.model} (${vehicle.vehicle_type === 'moto' ? 'Moto' : 'Carro'})`
          : 'Veículo não informado',
        serviceName: service?.name || item.notes?.split('. ')[0]?.replace('Serviço: ', '') || 'Serviço não informado',
      }
    })

    setAppointments(enrichedAppointments)
    setServices(serviceRows as Service[])
    setLoading(false)
  }, [])

  useEffect(() => {
    loadData()
  }, [loadData])

  const updateStatus = async (id: string, status: string) => {
    setSaving(true)
    setMessage('')

    const { error } = await supabase
      .from('appointments')
      .update({ status })
      .eq('id', id)

    if (error) {
      console.error('Erro ao atualizar agendamento:', error)
      setMessage('Não foi possível atualizar o agendamento.')
    } else {
      setMessage('Status do agendamento atualizado.')
      await loadData()
    }

    setSaving(false)
  }

  const resetServiceForm = () => {
    setEditingId(null)
    setServiceName('')
    setServiceDescription('')
    setServicePrice('')
    setServiceActive(true)
  }

  const editService = (service: Service) => {
    setEditingId(service.id)
    setServiceName(service.name)
    setServiceDescription(service.description || '')
    setServicePrice(service.price === null ? '' : String(service.price))
    setServiceActive(service.active)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const saveService = async () => {
    if (!serviceName.trim()) {
      setMessage('Informe o nome do serviço.')
      return
    }

    const parsedPrice = servicePrice.trim() ? Number(servicePrice.replace(',', '.')) : null

    if (parsedPrice !== null && (!Number.isFinite(parsedPrice) || parsedPrice < 0)) {
      setMessage('Informe um preço válido.')
      return
    }

    setSaving(true)
    setMessage('')

    const values = {
      name: serviceName.trim(),
      description: serviceDescription.trim() || null,
      price: parsedPrice,
      active: serviceActive,
    }

    const result = editingId
      ? await supabase.from('services').update(values).eq('id', editingId)
      : await supabase.from('services').insert(values)

    if (result.error) {
      console.error('Erro ao salvar serviço:', result.error)
      setMessage('Não foi possível salvar. Confira os dados e tente novamente.')
    } else {
      setMessage(editingId ? 'Serviço atualizado.' : 'Serviço cadastrado.')
      resetServiceForm()
      await loadData()
    }

    setSaving(false)
  }

  const toggleService = async (service: Service) => {
    setSaving(true)
    const { error } = await supabase
      .from('services')
      .update({ active: !service.active })
      .eq('id', service.id)

    if (error) {
      console.error('Erro ao alterar serviço:', error)
      setMessage('Não foi possível alterar a disponibilidade do serviço.')
    } else {
      setMessage(service.active ? 'Serviço desativado.' : 'Serviço ativado.')
      await loadData()
    }
    setSaving(false)
  }

  const formatDate = (value: string) => {
    const [year, month, day] = value.split('-')
    return `${day}/${month}/${year}`
  }

  const formatPrice = (price: number | null) => {
    if (price === null) return 'Consultar valor'
    return price.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
  }

  return (
    <div className="admin-shell">
      <header className="admin-header">
        <button className="admin-back" onClick={onClose}>
          <ArrowLeft size={18} /> Voltar ao site
        </button>
        <div className="admin-brand">
          <span><ShieldCheck size={21} /></span>
          <div><b>DEL LAVA CAR</b><small>PAINEL ADMINISTRATIVO</small></div>
        </div>
        <button className="admin-refresh" onClick={loadData} disabled={loading}>
          <RefreshCw size={17} /> Atualizar
        </button>
      </header>

      <main className="admin-content">
        <div className="admin-welcome">
          <p className="eyebrow">ÁREA EXCLUSIVA</p>
          <h1>Gestão do <em>lava-jato.</em></h1>
          <p>Gerencie os agendamentos, serviços e preços da Del Lava Car.</p>
        </div>

        <div className="admin-tabs">
          <button className={tab === 'agendamentos' ? 'active' : ''} onClick={() => setTab('agendamentos')}>
            <CalendarDays size={17} /> Agendamentos
          </button>
          <button className={tab === 'servicos' ? 'active' : ''} onClick={() => setTab('servicos')}>
            <PackagePlus size={17} /> Serviços e preços
          </button>
        </div>

        {message && <div className="admin-message">{message}</div>}

        {loading ? (
          <div className="admin-loading"><RefreshCw size={22} /> Carregando dados...</div>
        ) : tab === 'agendamentos' ? (
          <section className="admin-section">
            <div className="admin-section-heading">
              <div><h2>Agendamentos</h2><p>{appointments.length} solicitação(ões) registrada(s)</p></div>
            </div>

            {appointments.length === 0 ? (
              <div className="admin-empty"><CalendarDays size={30} /><b>Nenhum agendamento ainda</b><p>Quando os clientes solicitarem horários, eles aparecerão aqui.</p></div>
            ) : (
              <div className="admin-appointments">
                {appointments.map(item => (
                  <article className="admin-appointment" key={item.id}>
                    <div className="admin-appointment-top">
                      <div className="admin-date"><CalendarDays size={16} /> {formatDate(item.appointment_date)} <span>•</span> <Clock3 size={16} /> {String(item.appointment_time).slice(0, 5)}</div>
                      <span className={`admin-status status-${item.status}`}>{statusLabels[item.status] || item.status}</span>
                    </div>
                    <h3>{item.customerName}</h3>
                    <div className="admin-details">
                      <span>{item.vehicleName}</span>
                      <span>{item.serviceName}</span>
                      {item.customerPhone && <span>{item.customerPhone}</span>}
                    </div>
                    {item.notes && <p className="admin-notes">{item.notes}</p>}
                    <div className="admin-actions">
                      <label>
                        Situação
                        <select value={item.status} disabled={saving} onChange={e => updateStatus(item.id, e.target.value)}>
                          <option value="pendente">Pendente</option>
                          <option value="confirmado">Confirmado</option>
                          <option value="concluido">Concluído</option>
                          <option value="cancelado">Cancelado</option>
                        </select>
                      </label>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
        ) : (
          <section className="admin-section">
            <div className="admin-section-heading">
              <div><h2>Serviços e preços</h2><p>Cadastre e atualize o catálogo oferecido aos clientes.</p></div>
            </div>

            <div className="admin-service-form">
              <h3>{editingId ? 'Editar serviço' : 'Cadastrar serviço'}</h3>
              <label>Nome do serviço<input value={serviceName} onChange={e => setServiceName(e.target.value)} placeholder="Ex.: Lavagem completa" /></label>
              <label>Descrição<input value={serviceDescription} onChange={e => setServiceDescription(e.target.value)} placeholder="Descreva o que está incluído" /></label>
              <label>Preço em reais<input inputMode="decimal" value={servicePrice} onChange={e => setServicePrice(e.target.value)} placeholder="Deixe vazio para consultar valor" /></label>
              <label className="admin-active-check"><input type="checkbox" checked={serviceActive} onChange={e => setServiceActive(e.target.checked)} /> Serviço disponível para clientes</label>
              <div className="admin-form-actions">
                <button className="admin-save" onClick={saveService} disabled={saving}><Save size={16} /> {saving ? 'Salvando...' : 'Salvar serviço'}</button>
                {editingId && <button className="admin-cancel" onClick={resetServiceForm}><X size={16} /> Cancelar edição</button>}
              </div>
            </div>

            <div className="admin-service-list">
              {services.length === 0 ? (
                <div className="admin-empty"><PackagePlus size={30} /><b>Nenhum serviço cadastrado</b><p>Use o formulário acima para adicionar o primeiro serviço.</p></div>
              ) : services.map(service => (
                <article className="admin-service-item" key={service.id}>
                  <div>
                    <span className={service.active ? 'admin-service-active' : 'admin-service-inactive'}>{service.active ? 'Disponível' : 'Desativado'}</span>
                    <h3>{service.name}</h3>
                    <p>{service.description || 'Sem descrição'}</p>
                    <strong>{formatPrice(service.price)}</strong>
                  </div>
                  <div className="admin-service-actions">
                    <button onClick={() => editService(service)} aria-label="Editar serviço"><Pencil size={17} /></button>
                    <button onClick={() => toggleService(service)} disabled={saving} aria-label={service.active ? 'Desativar serviço' : 'Ativar serviço'}>
                      {service.active ? <Trash2 size={17} /> : <Check size={17} />}
                    </button>
                  </div>
                </article>
              ))}
            </div>
          </section>
        )}
      </main>
    </div>
  )
}
