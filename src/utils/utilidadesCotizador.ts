/**
 * Formatea un valor numérico como moneda en Pesos Argentinos (ARS) sin decimales superfluos.
 * Ejemplo: 180000 -> "$ 180.000"
 */
export function formatearMonedaArs(monto: number): string {
  const montoRedondeado = Math.round(monto);
  return new Intl.NumberFormat("es-AR", {
    style: "currency",
    currency: "ARS",
    maximumFractionDigits: 0,
    minimumFractionDigits: 0,
  }).format(montoRedondeado);
}

/**
 * Diccionario de traducciones para ítems del catálogo oficial cuando el usuario navega en inglés o portugués.
 * Si una clave no figura aquí (por ejemplo, un servicio nuevo creado desde el ERP), se utiliza el texto de Neon PostgreSQL.
 */
interface TraduccionItemCatalogo {
  nombre: string;
  descripcion: string;
}

const TRADUCCIONES_CATALOGO_POR_IDIOMA: Record<
  "en" | "pt",
  Record<string, TraduccionItemCatalogo>
> = {
  en: {
    "landing-page": {
      nombre: "Commercial Landing Page",
      descripcion:
        "<p>High-impact visual web page designed to showcase a product, promote a service, capture leads, and convert visits into business inquiries.</p><p><strong>Includes</strong></p><ul><li>Up to four sections.</li><li>Custom mobile-responsive design.</li><li>Contact form.</li><li>Direct WhatsApp access.</li><li>Social media integration.</li><li>Basic search engine optimization.</li><li>Cloud deployment and go-live.</li></ul><p><em>Ideal for entrepreneurs, independent professionals, ad campaigns, events, and product launches.</em></p>",
    },
    "sitio-web-institucional": {
      nombre: "Institutional Corporate Website",
      descripcion:
        "<p>Professional multi-page website built for companies and organizations looking to strengthen their digital presence, build trust, and showcase their services.</p><p><strong>Includes</strong></p><ul><li>Up to six sections.</li><li>Home, company, services, projects, and contact.</li><li>Image gallery.</li><li>Inquiry forms.</li><li>Maps and social media integration.</li><li>Custom visual design.</li><li>Basic SEO optimization.</li></ul><p><em>Ideal for companies, law firms, construction firms, consultancies, institutions, and professionals.</em></p>",
    },
    "catalogo-digital": {
      nombre: "Digital Product & Service Catalog",
      descripcion:
        "<p>Digital platform to showcase products or services in an organized way, with individual detail pages and direct commercial inquiries without online checkout.</p><p><strong>Includes</strong></p><ul><li>Institutional site structure.</li><li>Administrative dashboard.</li><li>Product and category management.</li><li>Photos, descriptions, and optional pricing.</li><li>Search bar and basic filters.</li><li>Direct WhatsApp inquiry from each product.</li><li>Initial upload of up to 15 products.</li></ul><p><em>Ideal for furniture stores, distributors, manufacturers, home decor shops, industrial suppliers, and wholesalers.</em></p>",
    },
    "tienda-online": {
      nombre: "Online Store / E-commerce",
      descripcion:
        "<p>E-commerce platform to manage products, receive orders, and run online sales from a centralized admin dashboard.</p><p><strong>Includes</strong></p><ul><li>Self-managed product catalog.</li><li>Category and product management.</li><li>Shopping cart.</li><li>Automatic total calculation.</li><li>Order logging and management.</li><li>Administrative dashboard.</li><li>Basic email confirmation.</li><li>Coordinated bank transfer payment.</li><li>Initial upload of up to 15 products.</li></ul><p>Integrated Mercado Pago checkout, advanced inventory management, and shipping integrations are offered as add-ons.</p><p><em>Ideal for apparel stores, retailers, manufacturers, food businesses, and brands starting to sell online.</em></p>",
    },
    "web-con-turnos": {
      nombre: "Website with Appointments & Booking",
      descripcion:
        "<p>Professional website with an integrated booking system allowing clients to check availability and request appointments autonomously.</p><p><strong>Includes</strong></p><ul><li>Institutional website.</li><li>Interactive booking calendar.</li><li>Schedule and working hours setup.</li><li>Availability management.</li><li>Booking registry.</li><li>Automated email confirmation.</li><li>Administrative dashboard.</li><li>Single professional schedule.</li></ul><p><em>Ideal for hair salons, barbershops, beauty clinics, tutors, medical offices, and professional services.</em></p><p>Multi-professional calendars and online booking deposits are quoted separately.</p>",
    },
    "web-con-novedades": {
      nombre: "Website with Self-Managed News",
      descripcion:
        "<p>Institutional website with a private content manager to publish news, articles, and updates without relying on a developer.</p><p><strong>Includes</strong></p><ul><li>Institutional website.</li><li>Private administrative panel.</li><li>Post creation and editing.</li><li>Category management.</li><li>Image management.</li><li>Dedicated article pages.</li><li>Initial upload of three posts.</li><li>Basic usage training.</li></ul><p>Included content management covers news posts. Full editing of other website pages requires an additional module.</p><p><em>Ideal for educational institutions, professional firms, digital media, organizations, and companies publishing frequent updates.</em></p>",
    },
    "web-con-cotizador": {
      nombre: "Website with Interactive Quote Builder",
      descripcion:
        "<p>Commercial platform allowing visitors to configure products or services, view an instant cost estimate, and download a custom PDF quote.</p><p><strong>Includes</strong></p><ul><li>Institutional website.</li><li>Interactive calculator.</li><li>Setup of up to ten commercial options.</li><li>One agreed calculation formula.</li><li>Price administration.</li><li>Automated PDF quote generation.</li><li>Inquiry logging.</li><li>Basic administrative dashboard.</li></ul><p><em>Ideal for service companies, print shops, construction firms, custom furniture makers, travel agencies, and custom product providers.</em></p>",
    },
    "sistema-web-saas": {
      nombre: "Custom Web Application",
      descripcion:
        "<p>Custom software engineering designed to digitize workflows, centralize information, automate tasks, and streamline business operations.</p><p><strong>May include:</strong></p><ul><li>User administration.</li><li>Roles and permissions.</li><li>Client management.</li><li>Inventory control.</li><li>Sales management.</li><li>Current accounts.</li><li>Reports and analytics.</li><li>External service integrations.</li><li>Workflow automation.</li><li>Administrative dashboards.</li></ul>",
    },
    "diseno-ux": {
      nombre: "Design & User Experience",
      descripcion: "Visual variants, advanced animations, and additional languages.",
    },
    funcionalidades: {
      nombre: "Features & Modules",
      descripcion: "Interactive modules, advanced search, and quote rules.",
    },
    "comercio-electronico": {
      nombre: "E-commerce",
      descripcion: "Payment gateway, stock & variants, shipping, coupons, and product loading.",
    },
    "reservas-turnos": {
      nombre: "Bookings & Appointment Management",
      descripcion: "Online booking deposits, multi-staff calendars, and automated reminders.",
    },
    integraciones: {
      nombre: "Integrations & Communication",
      descripcion: "Contextual messaging, automated emails, and CRM connectivity.",
    },
    "ia-automatizacion": {
      nombre: "Artificial Intelligence & Automation",
      descripcion: "Conversational AI assistants trained on your business information.",
    },
    "seo-analitica": {
      nombre: "SEO, Marketing & Analytics",
      descripcion: "Technical search engine positioning and conversion tracking.",
    },
    infraestructura: {
      nombre: "Infrastructure & Maintenance",
      descripcion: "Domain, corporate emails, and ongoing monthly support retainers.",
    },
    "tema-personalizado": {
      nombre: "Dark & Light Mode",
      descripcion: "Two visual variants with theme switcher and saved user preference.",
    },
    "animaciones-framer": {
      nombre: "Micro-interactions & Advanced Animations",
      descripcion: "Up to three tailored animations, fluid transitions, and custom visual effects.",
    },
    "sitio-segundo-idioma": {
      nombre: "Website in a Second Language",
      descripcion: "Language switcher and adaptation of up to six pages (translations provided by client).",
    },
    "blog-autoadministrable": {
      nombre: "Blog & News",
      descripcion: "Management of articles, categories, images, and publications.",
    },
    "sistema-citas": {
      nombre: "Appointment Booking Calendar",
      descripcion: "Calendar, availability setup, bookings, and automated confirmations.",
    },
    "cotizador-interactivo": {
      nombre: "Interactive Quote Builder with PDF",
      descripcion: "Custom calculator, rate management, and automated PDF document generation.",
    },
    "catalogo-modo-vidriera": {
      nombre: "Digital Catalog without Cart",
      descripcion: "Product cards, categories, photo management, and direct commercial inquiries.",
    },
    "venta-online": {
      nombre: "Store with Cart & Orders",
      descripcion: "Self-managed catalog, shopping cart, and order management.",
    },
    "buscador-filtros-avanzados": {
      nombre: "Advanced Search & Filters",
      descripcion: "Text search combined with up to three product or service attributes.",
    },
    "reglas-avanzadas-cotizacion": {
      nombre: "Advanced Quoting Rules",
      descripcion: "Up to three extra calculation conditions by quantity, zone, or category.",
    },
    "mercado-pago": {
      nombre: "Mercado Pago Integration",
      descripcion: "Online payments, automatic confirmation, and order status updates.",
    },
    "gestion-stock-variantes": {
      nombre: "Stock & Variants Management",
      descripcion: "Inventory control by size, color, or presentation in a single warehouse.",
    },
    "gestion-envios": {
      nombre: "Shipping Management",
      descripcion: "Setup of up to ten delivery zones, rates, and store pickup.",
    },
    "cupones-promocionales": {
      nombre: "Promotional Coupons & Codes",
      descripcion: "Discount creation with expiration dates and usage limits.",
    },
    "carga-productos-adicionales": {
      nombre: "Additional Product Upload",
      descripcion: "Bulk upload of up to 25 products from a structured spreadsheet.",
    },
    "cobro-senas-online": {
      nombre: "Online Booking Deposits",
      descripcion: "Mercado Pago integration to confirm appointments via upfront deposits.",
    },
    "gestion-multiples-profesionales": {
      nombre: "Multi-Professional Management",
      descripcion: "Up to three additional calendars with independent hours and availability.",
    },
    "recordatorios-automaticos": {
      nombre: "Automated Reminders",
      descripcion: "Scheduled email reminders with direct cancellation link.",
    },
    "whatsapp-automatizado": {
      nombre: "WhatsApp with Custom Messages",
      descripcion: "Contextual messages per product, service, or section with routing to multiple numbers.",
    },
    "email-transaccional-resend": {
      nombre: "Automated Emails & Documents",
      descripcion: "Custom sender setup, up to two additional templates, and document delivery.",
    },
    "integracion-crm": {
      nombre: "CRM Integration",
      descripcion: "Automatic lead registration into a CRM with available API.",
    },
    "asistente-virtual-ia": {
      nombre: "AI Virtual Assistant",
      descripcion: "Integrated chat trained on business info, up to 30 reference answers, and sales handoff (AI API consumption billed separately).",
    },
    "seo-tecnico-avanzado": {
      nombre: "Advanced Technical SEO",
      descripcion: "Structured data, Google Search Console setup, and indexing review.",
    },
    "google-analytics-conversiones": {
      nombre: "Google Analytics & Conversions",
      descripcion: "Traffic measurement setup and up to four commercial conversion events.",
    },
    "gestion-dominio-dns-correos": {
      nombre: "Domain, DNS & Corporate Emails",
      descripcion: "Setup of one domain, SSL certificate, and up to three corporate mailboxes.",
    },
    "mantenimiento-mensual": {
      nombre: "Essential Maintenance",
      descripcion: "Monitoring, updates, monthly backup, and up to one hour of minor adjustments.",
    },
    "mantenimiento-operativo": {
      nombre: "Operational Maintenance",
      descripcion: "Operations monitoring, daily backup, error tracking, and up to two hours of monthly adjustments.",
    },
  },
  pt: {
    "landing-page": {
      nombre: "Landing Page Comercial",
      descripcion:
        "<p>Página web de alto impacto visual, projetada para apresentar um produto, promover um serviço, captar clientes potenciais e converter visitas em consultas comerciais.</p><p><strong>Inclui</strong></p><ul><li>Até quatro seções.</li><li>Design personalizado e adaptável a dispositivos móveis.</li><li>Formulário de contato.</li><li>Acesso direto ao WhatsApp.</li><li>Integração com redes sociais.</li><li>Otimização básica para buscadores.</li><li>Publicação e entrada em operação.</li></ul><p><em>Ideal para empreendedores, profissionais independentes, campanhas publicitárias, eventos e lançamentos de produtos.</em></p>",
    },
    "sitio-web-institucional": {
      nombre: "Site Institucional",
      descripcion:
        "<p>Site profissional multipágina, voltado para empresas e organizações que buscam consolidar sua presença digital, transmitir confiança e apresentar seus serviços.</p><p><strong>Inclui</strong></p><ul><li>Até seis seções.</li><li>Início, empresa, serviços, projetos e contato.</li><li>Galeria de imagens.</li><li>Formulários de consulta.</li><li>Integração com mapas e redes sociais.</li><li>Design personalizado.</li><li>Otimização de SEO básica.</li></ul><p><em>Ideal para empresas, escritórios de advocacia, construtoras, consultorias, instituições e profissionais.</em></p>",
    },
    "catalogo-digital": {
      nombre: "Catálogo Digital de Produtos e Serviços",
      descripcion:
        "<p>Plataforma digital que permite exibir produtos ou serviços de forma organizada, com fichas individuais e consultas comerciais diretas, sem processar compras online.</p><p><strong>Inclui</strong></p><ul><li>Estrutura institucional.</li><li>Painel administrativo.</li><li>Gestão de produtos e categorias.</li><li>Fotos, descrições e preços opcionais.</li><li>Busca e filtros básicos.</li><li>Consulta via WhatsApp em cada produto.</li><li>Carga inicial de até 15 produtos.</li></ul><p><em>Ideal para lojas de móveis, distribuidoras, fabricantes, decoração, fornecedores industriais e atacadistas.</em></p>",
    },
    "tienda-online": {
      nombre: "Loja Virtual / E-commerce",
      descripcion:
        "<p>Plataforma de comércio eletrônico que permite gerenciar produtos, receber pedidos e administrar vendas em um painel centralizado.</p><p><strong>Inclui</strong></p><ul><li>Catálogo autogerenciável.</li><li>Gestão de categorias e produtos.</li><li>Carrinho de compras.</li><li>Cálculo automático de valores.</li><li>Registro e gestão de pedidos.</li><li>Painel administrativo.</li><li>Confirmação básica por e-mail.</li><li>Pagamento por transferência bancária a combinar.</li><li>Carga inicial de até 15 produtos.</li></ul><p>A cobrança integrada com Mercado Pago, o estoque avançado e o frete são oferecidos como adicionais.</p><p><em>Ideal para lojas de roupas, varejistas, fabricantes, gastronomia e negócios que desejam vender pela internet.</em></p>",
    },
    "web-con-turnos": {
      nombre: "Site com Reservas e Agendamentos",
      descripcion:
        "<p>Site profissional com sistema integrado de reservas que permite aos clientes consultar disponibilidade e solicitar horários de forma autônoma.</p><p><strong>Inclui</strong></p><ul><li>Site institucional.</li><li>Calendário interativo.</li><li>Configuração de dias e horários.</li><li>Administração de disponibilidade.</li><li>Registro de reservas.</li><li>Confirmação automática por e-mail.</li><li>Painel de administração.</li><li>Uma agenda profissional.</li></ul><p><em>Ideal para salões, barbearias, clínicas de estética, professores, consultórios e serviços profissionais.</em></p><p>Múltiplos profissionais e sinal online são orçados à parte.</p>",
    },
    "web-con-novedades": {
      nombre: "Site com Notícias Autogerenciáveis",
      descripcion:
        "<p>Site institucional com gerenciador de conteúdo privado para publicar notícias, artigos e novidades sem depender continuamente de um desenvolvedor.</p><p><strong>Inclui</strong></p><ul><li>Site institucional.</li><li>Painel administrativo com acesso privado.</li><li>Criação e edição de publicações.</li><li>Gestão de categorias.</li><li>Administração de imagens.</li><li>Páginas individuais de artigos.</li><li>Carga inicial de três publicações.</li><li>Treinamento básico.</li></ul><p>A administração incluída limita-se às publicações. A edição completa do restante do site requer módulo adicional.</p><p><em>Ideal para instituições de ensino, escritórios, mídia digital, organizações e empresas com conteúdo frequente.</em></p>",
    },
    "web-con-cotizador": {
      nombre: "Site com Orçador Interativo",
      descripcion:
        "<p>Plataforma comercial que permite aos visitantes configurar produtos ou serviços, conhecer uma estimativa econômica e baixar um orçamento personalizado em PDF.</p><p><strong>Inclui</strong></p><ul><li>Site institucional.</li><li>Calculadora interativa.</li><li>Configuração de até dez opções comerciais.</li><li>Uma fórmula de cálculo acordada.</li><li>Administração de preços.</li><li>Geração de orçamentos em PDF.</li><li>Registro de consultas.</li><li>Painel administrativo básico.</li></ul><p><em>Ideal para empresas de serviços, gráficas, construtoras, marcenarias, agências de viagens e produtos sob medida.</em></p>",
    },
    "sistema-web-saas": {
      nombre: "Aplicação Web sob Medida",
      descripcion:
        "<p>Desenvolvimento de soluções de software personalizadas para digitalizar processos, centralizar informações, automatizar tarefas e melhorar a gestão operacional.</p><p><strong>Pode incluir:</strong></p><ul><li>Administração de usuários.</li><li>Perfis e permissões.</li><li>Gestão de clientes.</li><li>Controle de estoque.</li><li>Gestão de vendas.</li><li>Contas correntes.</li><li>Relatórios e estatísticas.</li><li>Integrações externas.</li><li>Automação de processos.</li><li>Painéis administrativos.</li></ul>",
    },
    "diseno-ux": {
      nombre: "Design e Experiência do Usuário",
      descripcion: "Variantes visuais, animações avançadas e idiomas adicionais.",
    },
    funcionalidades: {
      nombre: "Funcionalidades e Módulos",
      descripcion: "Módulos interativos, busca avançada e regras de cotação.",
    },
    "comercio-electronico": {
      nombre: "Comércio Eletrônico",
      descripcion: "Pagamentos, estoque e variações, fretes, cupons e carga de catálogo.",
    },
    "reservas-turnos": {
      nombre: "Reservas e Gestão de Agendamentos",
      descripcion: "Cobrança de sinal, múltiplas agendas profissionais e lembretes.",
    },
    integraciones: {
      nombre: "Integrações e Comunicação",
      descripcion: "Mensagens contextuais, e-mails automáticos e conexão com CRM.",
    },
    "ia-automatizacion": {
      nombre: "Inteligência Artificial e Automação",
      descripcion: "Assistentes virtuais treinados com informações do seu negócio.",
    },
    "seo-analitica": {
      nombre: "SEO, Marketing e Analítica",
      descripcion: "Posicionamento técnico em buscadores e medição de conversões.",
    },
    infraestructura: {
      nombre: "Infraestrutura e Manutenção",
      descripcion: "Domínio, e-mails corporativos e planos mensais de suporte contínuo.",
    },
    "tema-personalizado": {
      nombre: "Modo escuro e claro",
      descripcion: "Duas variantes visuais com seletor e armazenamento de preferências.",
    },
    "animaciones-framer": {
      nombre: "Microinterações e animações avançadas",
      descripcion: "Até três animações específicas, transições e efeitos personalizados.",
    },
    "sitio-segundo-idioma": {
      nombre: "Site em um segundo idioma",
      descripcion: "Seletor de idioma e adaptação de até seis páginas, com traduções fornecidas pelo cliente.",
    },
    "blog-autoadministrable": {
      nombre: "Blog e novidades",
      descripcion: "Administração de artigos, categorias, imagens e publicações.",
    },
    "sistema-citas": {
      nombre: "Agenda e reserva de horários",
      descripcion: "Calendário, disponibilidade, reservas e confirmações automáticas.",
    },
    "cotizador-interactivo": {
      nombre: "Orçador interativo com PDF",
      descripcion: "Calculadora personalizada, gestão de tarifas e geração de documentos.",
    },
    "catalogo-modo-vidriera": {
      nombre: "Catálogo digital sem carrinho",
      descripcion: "Gestão de fichas, categorias, fotos e consultas comerciais.",
    },
    "venta-online": {
      nombre: "Loja com carrinho e pedidos",
      descripcion: "Catálogo administrável, carrinho e gestão de pedidos.",
    },
    "buscador-filtros-avanzados": {
      nombre: "Busca e filtros avançados",
      descripcion: "Pesquisa por texto e combinação de até três atributos.",
    },
    "reglas-avanzadas-cotizacion": {
      nombre: "Regras avançadas de cotação",
      descripcion: "Até três condições adicionais de cálculo por quantidade, região ou categoria.",
    },
    "mercado-pago": {
      nombre: "Integração com Mercado Pago",
      descripcion: "Cobranças online, confirmação automática e atualização do status do pedido.",
    },
    "gestion-stock-variantes": {
      nombre: "Gestão de estoque e variações",
      descripcion: "Controle de estoque por tamanho, cor ou apresentação em um depósito.",
    },
    "gestion-envios": {
      nombre: "Gestão de envios",
      descripcion: "Configuração de até dez zonas de entrega, tarifas e retirada na loja.",
    },
    "cupones-promocionales": {
      nombre: "Cupons e códigos promocionais",
      descripcion: "Criação de descontos com validade e limites de utilização.",
    },
    "carga-productos-adicionales": {
      nombre: "Carga de produtos adicionais",
      descripcion: "Inclusão de até 25 produtos a partir de uma planilha organizada.",
    },
    "cobro-senas-online": {
      nombre: "Cobrança de sinal online",
      descripcion: "Integração com Mercado Pago para confirmar reservas mediante antecipação.",
    },
    "gestion-multiples-profesionales": {
      nombre: "Gestão de múltiplos profissionais",
      descripcion: "Até três agendas adicionais com horários e disponibilidade independentes.",
    },
    "recordatorios-automaticos": {
      nombre: "Lembretes automáticos",
      descripcion: "Envio programado de lembretes por e-mail e link de cancelamento.",
    },
    "whatsapp-automatizado": {
      nombre: "WhatsApp com mensagens personalizadas",
      descripcion: "Mensagens por produto, serviço ou seção e direcionamento para diferentes números.",
    },
    "email-transaccional-resend": {
      nombre: "E-mails automáticos e documentos",
      descripcion: "Configuração de remetente, até dois modelos adicionais e envio de documentos.",
    },
    "integracion-crm": {
      nombre: "Integração com CRM",
      descripcion: "Registro automático de consultas em um CRM com API disponível.",
    },
    "asistente-virtual-ia": {
      nombre: "Assistente virtual com inteligência artificial",
      descripcion: "Chat integrado com informações do negócio, até 30 respostas de referência e encaminhamento comercial (consumo da API de IA cobrado à parte).",
    },
    "seo-tecnico-avanzado": {
      nombre: "SEO técnico avançado",
      descripcion: "Dados estruturados, configuração do Search Console e revisão de indexação.",
    },
    "google-analytics-conversiones": {
      nombre: "Google Analytics e conversões",
      descripcion: "Configuração de medição de visitas e até quatro eventos comerciais.",
    },
    "gestion-dominio-dns-correos": {
      nombre: "Domínio, DNS e e-mails corporativos",
      descripcion: "Configuração de um domínio, certificado SSL e até três caixas de e-mail.",
    },
    "mantenimiento-mensual": {
      nombre: "Manutenção essencial",
      descripcion: "Monitoramento, atualizações, backup mensal e até uma hora de ajustes menores.",
    },
    "mantenimiento-operativo": {
      nombre: "Manutenção operacional",
      descripcion: "Supervisão de operações, backup diário, controle de erros e até duas horas de ajustes mensais.",
    },
  },
};

/**
 * Obtiene el nombre y descripción localizados para un ítem del catálogo según su clave única,
 * preservando el texto original de la base de datos en español o para ítems nuevos del ERP.
 */
export function localizarTextoCatalogo(
  idioma: string,
  clave: string,
  nombreOriginal: string,
  descripcionOriginal: string | null
): TraduccionItemCatalogo {
  if (idioma !== "en" && idioma !== "pt") {
    return {
      nombre: nombreOriginal,
      descripcion: descripcionOriginal ?? "",
    };
  }

  const traduccion = TRADUCCIONES_CATALOGO_POR_IDIOMA[idioma]?.[clave];
  if (!traduccion) {
    return {
      nombre: nombreOriginal,
      descripcion: descripcionOriginal ?? "",
    };
  }

  return traduccion;
}
