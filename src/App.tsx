import { useEffect, useState } from 'react'
import type { User } from '@supabase/supabase-js'
import AuthModal from './components/AuthModal'
import AdminPanel from './components/AdminPanel'
import { supabase } from './lib/supabase'
import {
  ArrowRight, CalendarDays, CarFront, Check, ChevronRight, Clock3,
  Droplets, Menu, MessageCircle, ShieldCheck, Sparkles, Star, Bike, X
} from 'lucide-react'

type VehicleKind = 'carro' | 'moto'

const services = [
  { name: 'Lavagem essencial', detail: 'Lavagem externa e acabamento', price: 'A partir de R$ --', icon: Droplets },
  { name: 'Lavagem completa', detail: 'Externa, interna e cuidado dos detalhes', price: 'A partir de R$ --', icon: Sparkles },
  { name: 'Cuidados especiais', detail: 'Serviços adicionais sob consulta', price: 'Consultar', icon: ShieldCheck },
]

function Intro({ onFinish }: { onFinish: () => void }) {
  useEffect(() => {
    const timer = window.setTimeout(onFinish, 7800)
    return () => window.clearTimeout(timer)
  }, [onFinish])

  return (
    <div className="cinematic-intro">
      <div className="cinematic-glow cinematic-glow-blue" />
      <div className="cinematic-glow cinematic-glow-gold" />
      <div className="cinematic-particles" />

      <div className="intro-scene intro-car">
        <svg viewBox="0 0 620 230" role="img" aria-label="Silhueta de carro">
          <path d="M65 151 L91 112 Q103 96 139 91 L207 53 Q225 43 251 43 L397 43 Q425 43 445 66 L495 112 L539 127 Q558 135 558 157 L558 174 L48 174 L48 160 Q48 151 65 151Z" fill="currentColor"/>
          <path d="M220 57 L250 57 L250 99 L145 99 L205 62 Q211 58 220 57Z" fill="#101820"/>
          <path d="M266 57 L393 57 Q412 57 426 75 L444 99 L266 99Z" fill="#101820"/>
          <path d="M48 143 L558 143" stroke="#a9f4ff" strokeWidth="2" opacity=".55"/>
          <circle cx="157" cy="171" r="30" fill="#080d12"/>
          <circle cx="157" cy="171" r="25" fill="#080d12" stroke="currentColor" strokeWidth="8"/>
          <circle cx="157" cy="171" r="8" fill="#9beaf3"/>
          <circle cx="453" cy="171" r="25" fill="#080d12" stroke="currentColor" strokeWidth="8"/>
          <circle cx="453" cy="171" r="8" fill="#9beaf3"/>
          <path d="M69 132 L102 132 M510 132 L548 143" stroke="#d9b66d" strokeWidth="5" strokeLinecap="round"/>
        </svg>
        <span className="vehicle-light" />
      </div>

      <div className="intro-scene intro-moto">
        <svg viewBox="0 0 520 260" role="img" aria-label="Silhueta de motocicleta">
          <circle cx="125" cy="188" r="48" fill="none" stroke="currentColor" strokeWidth="12"/>
          <circle cx="397" cy="188" r="48" fill="none" stroke="currentColor" strokeWidth="12"/>
          <path d="M125 188 L196 111 L270 188 L205 188 L170 145 L125 188 M196 111 L285 111 L335 188 L270 188 M285 111 L325 79 L365 79 M335 188 L397 188" fill="none" stroke="currentColor" strokeWidth="13" strokeLinecap="round" strokeLinejoin="round"/>
          <path d="M185 105 Q218 75 265 89 L300 112 L255 126 L195 126Z" fill="currentColor"/>
          <path d="M315 78 L350 66 L373 77" fill="none" stroke="currentColor" strokeWidth="10" strokeLinecap="round"/>
          <path d="M365 79 L397 188" stroke="currentColor" strokeWidth="9"/>
          <path d="M340 130 L375 130" stroke="#d9b66d" strokeWidth="5" strokeLinecap="round"/>
        </svg>
        <span className="vehicle-light" />
      </div>

      <div className="intro-water-rings"><i /><i /><i /></div>

      <div className="cinematic-brand">
        <div className="cinematic-mark"><Droplets size={34} /></div>
        <p className="eyebrow">CUIDADO QUE SE VÊ</p>
        <h1>DEL <span>LAVA CAR</span></h1>
        <div className="cinematic-line" />
        <p>CARROS E MOTOS • BRILHO EM CADA DETALHE</p>
      </div>
    </div>
  )
}

function App() {
  const [intro, setIntro] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [vehicle, setVehicle] = useState<VehicleKind>('carro')
  const [bookingOpen, setBookingOpen] = useState(false)
  const [customerName, setCustomerName] = useState('')
  const [vehicleModel, setVehicleModel] = useState('')
  const [service, setService] = useState('Lavagem completa')
  const [date, setDate] = useState('')
  const [time, setTime] = useState('')
  const [phone, setPhone] = useState('')
  const [occupiedTimes, setOccupiedTimes] = useState<string[]>([])
  const [loadingTimes, setLoadingTimes] = useState(false)
  const [user, setUser] = useState<User | null>(null)
  const [isAdmin, setIsAdmin] = useState(false)
  const [adminOpen, setAdminOpen] = useState(false)
  const [authOpen, setAuthOpen] = useState(false)
  const [pendingBooking, setPendingBooking] = useState(false)

  useEffect(() => {
    let active = true

    if (!user) {
      setIsAdmin(false)
      setAdminOpen(false)
      return
    }

    supabase.rpc('is_admin').then(({ data, error }) => {
      if (!active) return
      if (error) {
        console.error('Erro ao verificar administrador:', error)
        alert('Erro na verificação administrativa: ' + error.message)
        setIsAdmin(false)
        return
      }
      console.log('Resultado da verificação administrativa:', data)
      setIsAdmin(data === true)
    })

    return () => { active = false }
  }, [user])

  useEffect(() => {
    if (!date || !bookingOpen) {
      setOccupiedTimes([])
      return
    }

    let active = true
    setLoadingTimes(true)
    setTime('')

    const loadOccupiedTimes = async () => {
      const { data, error } = await supabase
        .rpc('get_occupied_times', { p_date: date })

      if (!active) return

      if (error) {
        console.error('Erro ao consultar horários:', error)
        setOccupiedTimes([])
        alert('Não foi possível consultar os horários. Tente novamente.')
      } else {
        setOccupiedTimes(
          (data || []).map((item: { appointment_time: string }) => String(item.appointment_time).slice(0, 5))
        )
      }

      setLoadingTimes(false)
    }

    loadOccupiedTimes()

    return () => {
      active = false
    }
  }, [date, bookingOpen])

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setUser(data.session?.user ?? null)
    })

    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null)
    })

    return () => data.subscription.unsubscribe()
  }, [])

  const openBooking = () => {
    setMenuOpen(false)

    if (!user) {
      setPendingBooking(true)
      setAuthOpen(true)
      return
    }

    setBookingOpen(true)
  }

  const sendWhatsApp = async () => {
    if (!user) {
      setBookingOpen(false)
      setAuthOpen(true)
      return
    }

    const number = (import.meta.env.VITE_WHATSAPP_NUMBER || '').replace(/\D/g, '')

    if (!number) {
      alert('O WhatsApp do lava-jato será configurado na próxima etapa.')
      return
    }

    const whatsappWindow = window.open('about:blank', '_blank')

    try {
      const profileUpdate = await supabase
        .from('profiles')
        .update({
          full_name: customerName.trim(),
          ...(phone.trim() ? { phone: phone.trim() } : {}),
        })
        .eq('id', user.id)

      if (profileUpdate.error) throw profileUpdate.error

      const { data: existingVehicle, error: searchError } = await supabase
        .from('vehicles')
        .select('id')
        .eq('customer_id', user.id)
        .eq('vehicle_type', vehicle)
        .eq('model', vehicleModel.trim())
        .maybeSingle()

      if (searchError) throw searchError

      let vehicleId: string

      if (existingVehicle) {
        vehicleId = existingVehicle.id
      } else {
        const { data: newVehicle, error: insertError } = await supabase
          .from('vehicles')
          .insert({
            customer_id: user.id,
            vehicle_type: vehicle,
            model: vehicleModel.trim(),
          })
          .select('id')
          .single()

        if (insertError) throw insertError
        if (!newVehicle) throw new Error('Não foi possível cadastrar o veículo.')

        vehicleId = newVehicle.id
      }

      const { data: matchingService, error: serviceError } = await supabase
        .from('services')
        .select('id')
        .eq('name', service)
        .maybeSingle()

      if (serviceError) throw serviceError

      const { error: appointmentError } = await supabase
        .from('appointments')
        .insert({
          customer_id: user.id,
          vehicle_id: vehicleId,
          service_id: matchingService?.id ?? null,
          appointment_date: date,
          appointment_time: time,
          status: 'pendente',
          notes: `Serviço: ${service}. Telefone: ${phone.trim()}`,
        })

      if (appointmentError) throw appointmentError

      const message = [
        'Olá! Gostaria de solicitar um agendamento na Del Lava Car.',
        `Cliente: ${customerName}`,
        `Veículo: ${vehicleModel}`,
        `Tipo: ${vehicle === 'carro' ? 'Carro' : 'Moto'}`,
        `Serviço: ${service}`,
        `Data: ${date}`,
        `Horário: ${time}`,
        `Telefone: ${phone}`,
      ].join('\n')

      const whatsappUrl = `https://wa.me/${number}?${new URLSearchParams({ text: message })}`

      if (whatsappWindow) {
        whatsappWindow.location.href = whatsappUrl
      } else {
        window.location.href = whatsappUrl
      }
    } catch (error) {
      whatsappWindow?.close()
      console.error('Erro ao salvar o agendamento:', error)

      const errorCode = (error as { code?: string })?.code

      if (errorCode === '23505') {
        alert('Esse horário acabou de ser reservado. Escolha outro horário, por favor.')
      } else {
        alert('Não foi possível registrar o agendamento. Verifique sua conexão e tente novamente.')
      }
    }
  }
  if (intro) return <Intro onFinish={() => setIntro(false)} />
  if (adminOpen && isAdmin) return <AdminPanel onClose={() => setAdminOpen(false)} />

  return (
    <div className="app-shell">
      <header className="topbar">
        <a className="brand" href="#inicio" aria-label="Del Lava Car início">
          <span className="brand-icon"><Droplets size={22} /></span>
          <span><b>DEL <i>LAVA CAR</i></b><small>CUIDADO QUE SE VÊ</small></span>
        </a>
        <nav className={menuOpen ? 'nav-links open' : 'nav-links'}>
          <a href="#servicos" onClick={() => setMenuOpen(false)}>Serviços</a>
          <a href="#precos" onClick={() => setMenuOpen(false)}>Preços</a>
          <a href="#como-funciona" onClick={() => setMenuOpen(false)}>Como funciona</a>
          {isAdmin && <button className="nav-book" onClick={() => {
            setAdminOpen(true)
            setMenuOpen(false)
          }}>Painel administrativo</button>}
          <button className="nav-book" onClick={() => user ? supabase.auth.signOut() : setAuthOpen(true)}>
            {user ? 'Sair' : 'Entrar'}
          </button>
          <button className="nav-book" onClick={openBooking}>Agendar agora <ArrowRight size={16} /></button>
        </nav>
        <button className="mobile-menu" onClick={() => setMenuOpen(!menuOpen)} aria-label="Abrir menu">
          {menuOpen ? <X /> : <Menu />}
        </button>
      </header>

      <main>
        <section className="hero" id="inicio">
          <div className="hero-glow" />
          <div className="hero-copy">
            <div className="status-pill"><span /> AGENDAMENTO FÁCIL E RÁPIDO</div>
            <p className="eyebrow">BRILHO, PROTEÇÃO E CUIDADO</p>
            <h1>Seu veículo<br />em <em>outro nível.</em></h1>
            <p className="hero-text">O cuidado que seu carro ou sua moto merece, com praticidade para agendar e tranquilidade para aproveitar.</p>
            <div className="hero-actions">
              <button className="primary-btn" onClick={openBooking}>Agendar lavagem <ArrowRight size={18} /></button>
              <a className="text-link" href="#servicos">Conhecer serviços <ChevronRight size={17} /></a>
            </div>
            <div className="hero-proof">
              <div className="proof-icon"><Star size={17} fill="currentColor" /></div>
              <span><b>Seu veículo, nosso cuidado</b><small>Atendimento com atenção aos detalhes</small></span>
            </div>
          </div>
          <div className="hero-visual">
            <div className="visual-ring ring-one" /><div className="visual-ring ring-two" />
            <div className="visual-tag tag-top"><Droplets size={16} /> BRILHO RENOVADO</div>
            <div className="vehicle-art">
              <img src="https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?auto=format&fit=crop&w=1200&q=85" alt="Carro esportivo com acabamento brilhante" />
            </div>
            <div className="visual-tag tag-bottom"><Sparkles size={16} /> CUIDADO EM CADA DETALHE</div>
          </div>
          <div className="hero-bottom"><span>01 / 03</span><div /><span>DEL LAVA CAR</span></div>
        </section>

        <section className="trust-strip">
          <div><Droplets /><span><b>Capricho nos detalhes</b><small>Um cuidado especial</small></span></div>
          <div><Clock3 /><span><b>Agendamento prático</b><small>Escolha seu melhor horário</small></span></div>
          <div><ShieldCheck /><span><b>Seu veículo em boas mãos</b><small>Atendimento cuidadoso</small></span></div>
        </section>

        <section className="section services-section" id="servicos">
          <div className="section-heading">
            <div><p className="eyebrow">O QUE OFERECEMOS</p><h2>Cuidado completo<br /><em>para cada veículo.</em></h2></div>
            <p>Escolha o serviço ideal para seu carro ou moto. Os valores finais serão definidos pelo lava-jato.</p>
          </div>
          <div className="service-grid">
            {services.map((item, index) => {
              const Icon = item.icon
              return <article className="service-card" key={item.name}>
                <div className="service-number">0{index + 1}</div><div className="service-icon"><Icon /></div>
                <h3>{item.name}</h3><p>{item.detail}</p><strong>{item.price}</strong>
                <button onClick={openBooking} aria-label={`Agendar ${item.name}`}><ArrowRight /></button>
              </article>
            })}
          </div>
        </section>

        <section className="vehicle-section">
          <div className="vehicle-section-inner">
            <div className="section-heading light-heading">
              <div><p className="eyebrow">CARROS E MOTOS</p><h2>O cuidado certo<br /><em>para o seu estilo.</em></h2></div>
              <p>Selecione a categoria e informe seu modelo no agendamento. A lista completa de modelos e preços será cadastrada na próxima etapa.</p>
            </div>
            <div className="vehicle-choice">
              <button className={vehicle === 'carro' ? 'vehicle-card selected' : 'vehicle-card'} onClick={() => setVehicle('carro')}>
                <img src="https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=900&q=85" alt="Carro esportivo" />
                <span className="vehicle-card-content"><CarFront /><b>Carros</b><small>Hatch, sedan, SUV, picape e mais</small></span><span className="vehicle-arrow"><ArrowRight /></span>
              </button>
              <button className={vehicle === 'moto' ? 'vehicle-card selected' : 'vehicle-card'} onClick={() => setVehicle('moto')}>
                <img src="https://images.unsplash.com/photo-1558981806-ec527fa84c39?auto=format&fit=crop&w=900&q=85" alt="Motocicleta" />
                <span className="vehicle-card-content"><Bike /><b>Motos</b><small>Street, scooter, trail e premium</small></span><span className="vehicle-arrow"><ArrowRight /></span>
              </button>
            </div>
          </div>
        </section>

        <section className="section prices-section" id="precos">
          <div className="section-heading">
            <div><p className="eyebrow">TRANSPARÊNCIA</p><h2>Preços claros.<br /><em>Sem surpresas.</em></h2></div>
            <p>A tabela será personalizada com os valores que seu amigo pratica para cada modelo e serviço.</p>
          </div>
          <div className="price-placeholder">
            <div className="price-symbol"><Sparkles /></div>
            <div><b>Tabela de preços em preparação</b><p>Na próxima etapa vamos cadastrar os modelos de veículos e os preços reais da Del Lava Car.</p></div>
            <button className="outline-btn" onClick={openBooking}>Consultar serviço <ArrowRight size={16} /></button>
          </div>
        </section>

        <section className="how-section" id="como-funciona">
          <div className="section-heading light-heading">
            <div><p className="eyebrow">SIMPLES ASSIM</p><h2>Agendar leva<br /><em>poucos passos.</em></h2></div>
          </div>
          <div className="steps-grid">
            <div><span>01</span><CalendarDays /><b>Escolha o dia</b><p>Encontre uma data que funcione para você.</p></div>
            <div><span>02</span><CarFront /><b>Informe o veículo</b><p>Selecione carro ou moto e conte qual é o modelo.</p></div>
            <div><span>03</span><Check /><b>Confirme seu horário</b><p>Envie sua solicitação e receba o retorno do lava-jato.</p></div>
          </div>
        </section>
      </main>

      <footer className="footer">
        <a className="brand" href="#inicio"><span className="brand-icon"><Droplets size={22} /></span><span><b>DEL <i>LAVA CAR</i></b><small>CUIDADO QUE SE VÊ</small></span></a>
        <p>Seu veículo merece esse cuidado.</p>
        <span>© {new Date().getFullYear()} Del Lava Car</span>
      </footer>

      {authOpen && <AuthModal
        onClose={() => {
          setAuthOpen(false)
          setPendingBooking(false)
        }}
        onAuthenticated={() => {
          setAuthOpen(false)
          if (pendingBooking) {
            setBookingOpen(true)
            setPendingBooking(false)
          }
        }}
      />}

      {bookingOpen && <div className="modal-backdrop" onClick={() => setBookingOpen(false)}>
        <div className="booking-modal" onClick={e => e.stopPropagation()}>
          <button className="modal-close" onClick={() => setBookingOpen(false)} aria-label="Fechar"><X /></button>
          <p className="eyebrow">VAMOS AGENDAR?</p><h2>Seu próximo<br /><em>banho de brilho.</em></h2>
          <p className="modal-intro">Preencha os dados para preparar sua solicitação pelo WhatsApp.</p>
          <div className="form-grid">
            <label>Seu nome<input value={customerName} onChange={e => setCustomerName(e.target.value)} placeholder="Nome completo" /></label>
            <label>Telefone<input value={phone} onChange={e => setPhone(e.target.value)} placeholder="(00) 00000-0000" /></label>
            <label className="full">Tipo de veículo<div className="choice-row">
              <button type="button" className={vehicle === 'carro' ? 'choice active' : 'choice'} onClick={() => setVehicle('carro')}><CarFront /> Carro</button>
              <button type="button" className={vehicle === 'moto' ? 'choice active' : 'choice'} onClick={() => setVehicle('moto')}><Bike /> Moto</button>
            </div></label>
            <label className="full">Modelo do veículo<input value={vehicleModel} onChange={e => setVehicleModel(e.target.value)} placeholder={vehicle === 'moto' ? 'Ex.: Honda CG 160' : 'Ex.: Chevrolet Onix'} /></label>
            <label className="full">Serviço<select value={service} onChange={e => setService(e.target.value)}><option>Lavagem completa</option><option>Lavagem essencial</option><option>Cuidados especiais</option></select></label>
            <label>Data desejada<input type="date" value={date} min={new Date().toISOString().slice(0,10)} onChange={e => setDate(e.target.value)} /></label>
            <label>Horário desejado
              <select value={time} onChange={e => setTime(e.target.value)} disabled={!date || loadingTimes || new Date(`${date}T12:00:00`).getDay() === 0}>
                <option value="">{loadingTimes ? 'Consultando horários...' : 'Escolha um horário'}</option>
                {Array.from({ length: 21 }, (_, i) => {
                  const minutes = 8 * 60 + i * 30
                  const hour = String(Math.floor(minutes / 60)).padStart(2, '0')
                  const minute = String(minutes % 60).padStart(2, '0')
                  const slot = `${hour}:${minute}`
                  const today = new Date()
                  const isToday = date === `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`
                  const isPast = isToday && minutes <= today.getHours() * 60 + today.getMinutes()
                  if (occupiedTimes.includes(slot) || isPast) return null
                  return <option key={slot} value={slot}>{slot}</option>
                })}
              </select>
              {date && new Date(`${date}T12:00:00`).getDay() === 0 && <small>Não atendemos aos domingos.</small>}
              {date && !loadingTimes && occupiedTimes.length > 0 && <small>Os horários reservados não aparecem na lista.</small>}
            </label>
          </div>
          <div className="notice"><Clock3 size={17} /> Consulte os horários disponíveis em tempo real. Horários reservados não aparecem na lista.</div>
          <button className="primary-btn submit-booking" onClick={sendWhatsApp} disabled={!customerName || !vehicleModel || !date || !time}>Enviar solicitação pelo WhatsApp <MessageCircle size={18} /></button>
          <small className="form-footnote">Sua solicitação será registrada e ficará pendente de confirmação pelo lava-jato.</small>
        </div>
      </div>}
    </div>
  )
}

export default App