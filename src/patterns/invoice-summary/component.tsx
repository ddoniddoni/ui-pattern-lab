import "./invoice-summary.css";

type InvoiceLine = { label: string; amount: number };
const won = new Intl.NumberFormat("ko-KR");

export function InvoiceSummary({
  title,
  lines,
}: {
  title: string;
  lines: readonly InvoiceLine[];
}) {
  const total = lines.reduce((sum, line) => sum + line.amount, 0);
  return (
    <table className="invoice-summary">
      <caption>{title}</caption>
      <tbody>
        {lines.map(({ label, amount }) => (
          <tr key={label}>
            <th scope="row">{label}</th>
            <td>{won.format(amount)}원</td>
          </tr>
        ))}
      </tbody>
      <tfoot>
        <tr>
          <th scope="row">청구 금액</th>
          <td>{won.format(total)}원</td>
        </tr>
      </tfoot>
    </table>
  );
}
