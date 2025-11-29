/**
 * Serviço de Chat com AWS Bedrock Agent
 *
 * Usa Server Action para invocar Bedrock Agent Runtime
 * Arquivos S3 são passados via sessionState
 */

import { sendMessageToBedrock } from '@/app/actions/bedrock-chat';
import { UserInfo } from '@/lib/types';

/**
 * Envia mensagem para Bedrock Agent
 *
 * @param messageContent - Texto da mensagem do usuário
 * @param s3_paths - Caminhos S3 dos arquivos anexados
 * @param userInfo - Informações do usuário (userId, name, age)
 * @param sessionId - ID da sessão (usar userId para continuidade)
 * @returns Resposta do agente
 */
export async function sendMessage(
  messageContent: string,
  s3_paths: string[],
  userInfo: UserInfo,
  sessionId?: string
): Promise<string> {
  try {
    // Usar userId como sessionId para manter histórico
    const session = sessionId || userInfo.userId;

    const response = await sendMessageToBedrock({
      query: messageContent,
      sessionId: session,
      s3_paths: s3_paths,
      userInfo: userInfo
    });

    return response;
  } catch (error) {
    console.error('Erro ao enviar mensagem:', error);
    throw error;
  }
}
