/**
 * Serviço de Upload para AWS S3
 * Utiliza Server Action do Next.js
 *
 * Cliente envia arquivo -> Server Action -> S3
 * Credenciais AWS ficam apenas no servidor (seguro)
 */

import { S3UploadRequestPayload, S3UploadResponsePayload } from '@/lib/types';
import { generateUUID } from '@/lib/utils/uuid';
import { getUserId } from './storageService';

const API_ENDPOINT = process.env.NEXT_PUBLIC_S3_UPLOAD_API_ENDPOINT || '';

/**
 * Etapa 1: Obtém uma URL pré-assinada para upload no S3
 * Lambda Helper garante política de expiração curta (1 hora)
 */
export async function getPreSignedUploadUrl(file: File): Promise<{ uploadUrl: string; s3_path: string }> {
  let userId = getUserId();
  
  if (!userId) {
    userId = generateUUID();
  }

  const payload: S3UploadRequestPayload = {
    userId,
    fileName: file.name,
    fileType: file.type,
    fileSize: file.size
  };

  const response = await fetch(`${API_ENDPOINT}/upload-url`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload)
  });

  if (!response.ok) {
    throw new Error('Falha ao obter URL de upload');
  }

  const data: S3UploadResponsePayload = await response.json();

  if (!data.success) {
    throw new Error(data.error || 'Erro desconhecido ao obter URL');
  }

  return {
    uploadUrl: data.uploadUrl,
    s3_path: data.s3Path
  };
}

/**
 * Etapa 2: Upload direto para S3
 * O arquivo local (fileObject) é enviado diretamente do Next.js para o S3
 */
export async function uploadDirectToS3(uploadUrl: string, file: File): Promise<void> {
  const uploadResponse = await fetch(uploadUrl, {
    method: 'PUT',
    headers: {
      'Content-Type': file.type,
    },
    body: file
  });

  if (!uploadResponse.ok) {
    throw new Error('Falha ao fazer upload para S3');
  }
}

/**
 * Função completa: Obtém URL pré-assinada + Upload
 * Retorna o s3_path para armazenar na lista de attachments
 */
export async function uploadFileToS3(file: File): Promise<string> {
  try {
    const { uploadUrl, s3_path } = await getPreSignedUploadUrl(file);
    await uploadDirectToS3(uploadUrl, file);
    return s3_path;
  } catch (error) {
    console.error('Erro no upload para S3:', error);
    throw error;
  }
}
