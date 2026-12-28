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
      descripcion: "Visual customization, interactive effects, and brand identity.",
    },
    funcionalidades: {
      nombre: "Features & Modules",
      descripcion: "Interactive tools to empower your platform.",
    },
    integraciones: {
      nombre: "Integrations & Communication",
      descripcion: "Connectivity with messaging channels and external services.",
    },
    infraestructura: {
      nombre: "Infrastructure & Support",
      descripcion: "Technical optimization, speed, and ongoing maintenance.",
    },
    "tema-personalizado": {
      nombre: "Custom Neon Theme & Dark Mode",
      descripcion: "Adaptive color palette with neon accents and visual theme switcher.",
    },
    "animaciones-framer": {
      nombre: "Micro-interactions & Fluid Animations",
      descripcion: "Modern scroll and interaction visual effects powered by Framer Motion.",
    },
    "blog-autoadministrable": {
      nombre: "Self-Managed Blog / News Module",
      descripcion: "Dynamic section to publish articles and corporate updates.",
    },
    "sistema-citas": {
      nombre: "Assisted Appointment & Booking System",
      descripcion: "Meeting request calendar with automated reminders.",
    },
    "cotizador-interactivo": {
      nombre: "Dynamic Interactive Quote Builder",
      descripcion: "Interactive budget calculator with on-demand PDF generation.",
    },
    "whatsapp-automatizado": {
      nombre: "Direct WhatsApp with Prefilled Messages",
      descripcion: "Floating action buttons with universal wa.me links and user context.",
    },
    "email-transaccional-resend": {
      nombre: "Transactional Emails with Resend & PDF Attachments",
      descripcion: "Automated email notifications with formal quotes and confirmations.",
    },
    "seo-tecnico-avanzado": {
      nombre: "Advanced Technical SEO & Microdata",
      descripcion: "OpenGraph, Twitter Cards, and Schema.org structured metadata setup.",
    },
    "mercado-pago": {
      nombre: "Online payments with Mercado Pago",
      descripcion: "Accept card payments and bank transfers.",
    },
    "gestion-dominio-dns-correos": {
      nombre: "Domain, DNS and email setup",
      descripcion: "Technical setup of domain and mail services.",
    },
    "venta-online": {
      nombre: "Shopping cart and orders",
      descripcion: "Online store with order management.",
    },
    "catalogo-modo-vidriera": {
      nombre: "Product catalog",
      descripcion: "Products by category with direct enquiries.",
    },
    "mantenimiento-mensual": {
      nombre: "Monthly Support, Updates & Backups",
      descripcion: "Continuous uptime monitoring, security patches, and database backups.",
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
      nombre: "Design & Experiência do Usuário",
      descripcion: "Personalização visual, efeitos e identidade de marca.",
    },
    funcionalidades: {
      nombre: "Funcionalidades & Módulos",
      descripcion: "Ferramentas interativas para potencializar sua plataforma.",
    },
    integraciones: {
      nombre: "Integrações & Comunicação",
      descripcion: "Conectividade com canais de mensagens e serviços externos.",
    },
    infraestructura: {
      nombre: "Infraestrutura & Suporte",
      descripcion: "Otimização técnica, velocidade e manutenção contínua.",
    },
    "tema-personalizado": {
      nombre: "Tema Neon Personalizado e Modo Escuro",
      descripcion: "Paleta de cores adaptativa com destaques neon e seletor visual.",
    },
    "animaciones-framer": {
      nombre: "Microinterações e Animações Fluidas",
      descripcion: "Efeitos visuais modernos ao rolar a página (Framer Motion).",
    },
    "blog-autoadministrable": {
      nombre: "Módulo de Blog / Notícias Autogerenciável",
      descripcion: "Seção dinâmica para publicar artigos e novidades corporativas.",
    },
    "sistema-citas": {
      nombre: "Agenda e Gestão de Reuniões Assistidas",
      descripcion: "Calendário de solicitação de reuniões com lembretes automáticos.",
    },
    "cotizador-interactivo": {
      nombre: "Orçador Interativo Dinâmico",
      descripcion: "Calculadora interativa de orçamentos com geração de PDF.",
    },
    "whatsapp-automatizado": {
      nombre: "WhatsApp Direto com Mensagens Pré-formatadas",
      descripcion: "Botões flutuantes com link universal (wa.me) e contexto do usuário.",
    },
    "email-transaccional-resend": {
      nombre: "E-mails Transacionais com Resend e Anexos PDF",
      descripcion: "Notificações automáticas por e-mail com cotações e confirmações.",
    },
    "seo-tecnico-avanzado": {
      nombre: "Otimização de SEO Técnico e Microdados",
      descripcion: "Configuração de OpenGraph, Twitter Cards e dados estruturados Schema.org.",
    },
    "mercado-pago": {
      nombre: "Pagamentos com Mercado Pago",
      descripcion: "Receba pagamentos por cartão e transferência.",
    },
    "gestion-dominio-dns-correos": {
      nombre: "Configuração de domínio, DNS e e-mail",
      descripcion: "Configuração técnica do domínio e dos serviços de e-mail.",
    },
    "venta-online": {
      nombre: "Carrinho e pedidos",
      descripcion: "Loja virtual com gestão de pedidos.",
    },
    "catalogo-modo-vidriera": {
      nombre: "Catálogo de produtos",
      descripcion: "Produtos por categoria com consultas diretas.",
    },
    "mantenimiento-mensual": {
      nombre: "Suporte, Atualizações e Backup Mensal",
      descripcion: "Monitoramento contínuo de disponibilidade, correções e cópias de segurança.",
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
