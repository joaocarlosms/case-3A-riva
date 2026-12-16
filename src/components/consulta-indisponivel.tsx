export function ConsultaIndisponivel() {
  return (
    <p className="indisponivel" role="alert">
      <strong>Não foi possível consultar os dados agora.</strong> Recarregue a página em alguns
      instantes. Se continuar, avise a operação.
    </p>
  );
}
