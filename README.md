# DEL LAVA CAR — projeto inicial

Aplicativo web responsivo para apresentação do lava-jato e futura reserva de lavagem.

## Requisitos
- Node.js 20 ou superior
- npm

## Rodar no computador/Termux
```bash
npm install
npm run dev -- --host 0.0.0.0
```

## Verificar a compilação
```bash
npm run build
```

## Publicação no GitHub Pages
1. Crie um repositório GitHub para o projeto.
2. Ajuste `base` em `vite.config.ts` para o nome do repositório. Exemplo: `base: '/Del-Lava-Car/'`.
3. Rode `npm run build`.
4. Publique a pasta `dist` no GitHub Pages (configuraremos o fluxo no passo a passo).

## Próximas etapas
1. Configurar Supabase (cadastro, login, perfil e banco de dados).
2. Cadastrar modelos de carros/motos e tabela de preços real.
3. Implementar agenda com disponibilidade e bloqueio de horários no banco.
4. Configurar o WhatsApp oficial do lava-jato.
5. Criar painel administrativo protegido.
6. Substituir a marca provisória pela logo oficial.

## Importante
Esta é a estrutura visual inicial. O formulário atual prepara uma solicitação para WhatsApp, mas ainda não confirma reservas nem consulta disponibilidade. Não divulgar como sistema de agendamento concluído antes de implementar e testar a integração com banco de dados.
