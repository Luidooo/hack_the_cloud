'use server';

/**
 * Server Action para chat com AWS Bedrock Agent
 * Usa Bedrock Agent Runtime com session state para passar arquivos S3
 */

import { BedrockAgentRuntimeClient, InvokeAgentCommand } from '@aws-sdk/client-bedrock-agent-runtime';

const AWS_REGION = process.env.AWS_REGION || 'us-west-2';
const AGENT_ID = process.env.BEDROCK_AGENT_ID || 'OTEHJFN7VW';
const AGENT_ALIAS_ID = process.env.BEDROCK_AGENT_ALIAS_ID || 'N0OABYHISN';
const AWS_ACCESS_KEY_ID = process.env.AWS_ACCESS_KEY_ID;
const AWS_SECRET_ACCESS_KEY = process.env.AWS_SECRET_ACCESS_KEY;

/**
 * Inicializa cliente Bedrock Agent Runtime
 */
function getBedrockClient(): BedrockAgentRuntimeClient {
  if (!AWS_ACCESS_KEY_ID || !AWS_SECRET_ACCESS_KEY) {
    throw new Error('Credenciais AWS não configuradas no servidor');
  }

  return new BedrockAgentRuntimeClient({
    region: AWS_REGION,
    credentials: {
      accessKeyId: AWS_ACCESS_KEY_ID,
      secretAccessKey: AWS_SECRET_ACCESS_KEY
    }
  });
}

interface ChatRequest {
  query: string;
  sessionId: string;
  s3_paths?: string[];
  userInfo?: {
    userId: string;
    name: string;
    age: number;
  };
}

/**
 * Server Action: Envia mensagem para Bedrock Agent
 *
 * @param request - Query, sessionId e s3_paths dos arquivos
 * @returns Resposta do agente
 */
export async function sendMessageToBedrock(request: ChatRequest): Promise<string> {
  try {
    const client = getBedrockClient();

    // Preparar sessionState seguindo a documentação oficial
    const sessionAttributes: Record<string, string> = {};

    // Adicionar S3 paths como sessionAttributes (agent precisa processar)
    if (request.s3_paths && request.s3_paths.length > 0) {
      sessionAttributes.s3_files = JSON.stringify(request.s3_paths);
    }

    // Adicionar informações do usuário
    if (request.userInfo) {
      sessionAttributes.userId = request.userInfo.userId;
      sessionAttributes.userName = request.userInfo.name;
      sessionAttributes.userAge = request.userInfo.age.toString();
    }

    const command = new InvokeAgentCommand({
      agentId: AGENT_ID,
      agentAliasId: AGENT_ALIAS_ID,
      sessionId: request.sessionId,
      inputText: request.query,
      //sessionState: Object.keys(sessionAttributes).length > 0 ? {
        //sessionAttributes
      //} : undefined,
      //enableTrace: false // Desabilitar trace para simplificar
    });

    const response = await client.send(command);

    // Processar stream de resposta
    let fullResponse = '';

    if (response.completion) {
      for await (const chunk of response.completion) {
        if (chunk.chunk?.bytes) {
          const text = new TextDecoder().decode(chunk.bytes);
          fullResponse += text;
        }
      }
    }

    return fullResponse || 'Sem resposta do agente';

  } catch (error) {
    console.error('Erro ao invocar Bedrock Agent:', error);
    throw new Error(`Falha na comunicação com o agente: ${error instanceof Error ? error.message : 'Erro desconhecido'}`);
  }
}
