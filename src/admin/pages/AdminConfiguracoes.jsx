function AdminConfiguracoes() {
  return (
    <>
      <div className="admin-page-heading"><h1>Configurações</h1><p>Informações sobre as opções administrativas disponíveis nesta versão.</p></div>
      <section className="admin-panel">
        <h2>Configurações do sistema</h2>
        <p className="admin-muted">O backend recebido não disponibiliza endpoints para alterar configurações gerais do SONORA. Para evitar controles que não teriam efeito real, esta página não apresenta opções fictícias.</p>
        <p className="admin-muted">A URL da API é definida no frontend pelo arquivo <strong>.env</strong>, usando a variável <strong>VITE_API_URL</strong>. Essa configuração é técnica e deve ser ajustada durante a preparação do ambiente, não pelo painel administrativo.</p>
      </section>
    </>
  )
}
export default AdminConfiguracoes
