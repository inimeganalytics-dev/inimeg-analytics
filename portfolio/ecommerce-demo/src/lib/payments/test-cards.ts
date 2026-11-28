// Tarjetas de PRUEBA públicas del modo demo. Se validan en el navegador y solo se
// envía al servidor el escenario resultante; el número nunca sale del dispositivo.
export const DEMO_TEST_CARDS = [
  { number: "4242 4242 4242 4242", scenario: "approve", label: "Aprobada" },
  { number: "4000 0000 0000 0002", scenario: "reject", label: "Rechazada" },
] as const;

export function scenarioForCard(input: string): "approve" | "reject" | null {
  const digits = input.replace(/\D/g, "");
  const match = DEMO_TEST_CARDS.find((c) => c.number.replace(/\s/g, "") === digits);
  return match?.scenario ?? null;
}
