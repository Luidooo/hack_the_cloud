/**
 * Serviço de Upload para AWS S3
 * Utiliza AWS SDK diretamente no navegador (sem Lambda)
 *
 * Upload direto do navegador -> S3 usando credenciais AWS
 * Arquivos são organizados por userId: s3://bucket/uploads/{userId}/arquivo.pdf
 */

import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3';
import { getUserId } from './storageService';

const AWS_REGION = process.env.NEXT_PUBLIC_AWS_REGION || 'us-east-1';
const S3_BUCKET = process.env.NEXT_PUBLIC_S3_BUCKET || 'attachments-unb';

/**
 * Inicializa cliente S3 com credenciais
 */
function getS3Client(): S3Client {
  const accessKeyId = process.env.NEXT_PUBLIC_AWS_ACCESS_KEY_ID;
  const secretAccessKey = process.env.NEXT_PUBLIC_AWS_SECRET_ACCESS_KEY;

  if (!accessKeyId || !secretAccessKey) {
    throw new Error('Credenciais AWS não configuradas. Configure NEXT_PUBLIC_AWS_ACCESS_KEY_ID e NEXT_PUBLIC_AWS_SECRET_ACCESS_KEY');
  }

  return new S3Client({
    region: AWS_REGION,
    credentials: {
      accessKeyId,
      secretAccessKey
    }
  });
}

/**
 * Upload direto para S3 usando AWS SDK
 * Path: uploads/{userId}/{timestamp}-{filename}
 * Retorna s3_path completo
 */
export async function uploadFileToS3(file: File): Promise<string> {
  try {
    const userId = getUserId();
    if (!userId) {
      throw new Error('Usuário não identificado. Por favor, recarregue a página.');
    }

    // Gerar path no S3: /uploads/{userId}/{timestamp}-{filename}
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const s3Key = `uploads/${userId}/${timestamp}-${file.name}`;

    // Converter File para ArrayBuffer
    const fileBuffer = await file.arrayBuffer();

    // Criar comando de upload
    const command = new PutObjectCommand({
      Bucket: S3_BUCKET,
      Key: s3Key,
      Body: new Uint8Array(fileBuffer),
      ContentType: file.type,
      Metadata: {
        'original-filename': file.name,
        'user-id': userId,
        'upload-timestamp': timestamp
      }
    });

    // Executar upload
    const s3Client = getS3Client();
    await s3Client.send(command);

    // Retornar s3_path completo
    const s3_path = `s3://${S3_BUCKET}/${s3Key}`;
    return s3_path;

  } catch (error) {
    console.error('Erro no upload para S3:', error);
    throw error;
  }
}
