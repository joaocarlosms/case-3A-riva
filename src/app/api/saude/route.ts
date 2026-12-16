import { connection } from "next/server";
import { consultarFimDoDia2 } from "../../../containers/painel-web.ts";
import { responderSaude } from "../../../services/saude.ts";

export async function GET() {
  await connection();
  return responderSaude(consultarFimDoDia2);
}
