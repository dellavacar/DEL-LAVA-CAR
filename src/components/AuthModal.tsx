import { useState } from 'react'
import { X, Mail, Lock, User, Phone, ArrowRight } from 'lucide-react'
import { supabase } from '../lib/supabase'

type Props = {
  onClose: () => void
  onAuthenticated: () => void
}

export default function AuthModal({ onClose, onAuthenticated }: Props) {
  const [register, setRegister] = useState(false)
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')

  const submit = async () => {
    setMessage('')

    if (!email.trim() || !password) {
      setMessage('Informe seu e-mail e sua senha.')
      return
    }

    if (register && (!name.trim() || !phone.trim())) {
      setMessage('Preencha seu nome e telefone.')
      return
    }

    if (password.length < 6) {
      setMessage('A senha precisa ter pelo menos 6 caracteres.')
      return
    }

    setLoading(true)

    try {
      if (register) {
        const { data, error } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: {
            data: {
              full_name: name.trim(),
              phone: phone.trim(),
            },
          },
        })

        if (error) throw error

        if (data.session) {
          onAuthenticated()
        } else {
          setMessage('Cadastro realizado! Confira seu e-mail para confirmar a conta e depois entre.')
        }
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        })

        if (error) throw error
        onAuthenticated()
      }
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Não foi possível concluir. Tente novamente.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="booking-modal auth-modal" onClick={e => e.stopPropagation()}>
        <button className="modal-close" onClick={onClose} aria-label="Fechar">
          <X />
        </button>

        <p className="eyebrow">DEL LAVA CAR</p>
        <h2>{register ? 'Crie sua' : 'Bem-vindo'}<br />
          <em>{register ? 'conta.' : 'de volta.'}</em>
        </h2>

        <p className="modal-intro">
          {register
            ? 'Cadastre-se para salvar seus veículos e acompanhar seus agendamentos.'
            : 'Entre na sua conta para continuar.'}
        </p>

        <div className="form-grid auth-fields">
          {register && (
            <>
              <label className="full">
                Nome completo
                <span className="auth-input">
                  <User size={17} />
                  <input value={name} onChange={e => setName(e.target.value)} placeholder="Seu nome" />
                </span>
              </label>

              <label className="full">
                Telefone
                <span className="auth-input">
                  <Phone size={17} />
                  <input value={phone} onChange={e => setPhone(e.target.value)} placeholder="(85) 99999-9999" />
                </span>
              </label>
            </>
          )}

          <label className="full">
            E-mail
            <span className="auth-input">
              <Mail size={17} />
              <input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="seu@email.com" />
            </span>
          </label>

          <label className="full">
            Senha
            <span className="auth-input">
              <Lock size={17} />
              <input type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="Mínimo de 6 caracteres" />
            </span>
          </label>
        </div>

        {message && <div className="auth-message">{message}</div>}

        <button className="primary-btn submit-booking auth-submit" onClick={submit} disabled={loading}>
          {loading ? 'Aguarde...' : register ? 'Criar minha conta' : 'Entrar'}
          <ArrowRight size={18} />
        </button>

        <button className="auth-switch" onClick={() => {
          setRegister(!register)
          setMessage('')
        }}>
          {register ? 'Já possui conta? Entrar' : 'Ainda não tem conta? Cadastre-se'}
        </button>
      </div>
    </div>
  )
}
