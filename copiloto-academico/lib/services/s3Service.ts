/**
 * Serviço de Upload para AWS S3
 * Utiliza Server Action do Next.js
 *
 * Cliente envia arquivo -> Server Action -> S3
 * Credenciais AWS ficam apenas no servidor (seguro)
 */

import { uploadToS3 } from '@/app/actions/s3-upload';
import { getUserId } from './storageService';

/**
 * Upload de arquivo para S3 via Server Action
 * Path: uploads/{userId}/{timestamp}-{filename}
 * Retorna s3_path completo
 */
export async function uploadFileToS3(file: File): Promise<string> {
  try {
    const userId = getUserId();
    if (!userId) {
      throw new Error('Usuário não identificado. Por favor, recarregue a página.');
    }

    // Criar FormData com o arquivo
    const formData = new FormData();
    formData.append('file', file);

    // Chamar Server Action
    const s3_path = await uploadToS3(formData, userId);

    return s3_path;

  } catch (error) {
    console.error('Erro no upload para S3:', error);
    throw error;
  }
}
