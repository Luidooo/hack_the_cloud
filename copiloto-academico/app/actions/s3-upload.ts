'use server';

/**
 * Server Action para upload no S3
 * Executa no servidor Next.js, não expõe credenciais no navegador
 */

import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3';

const AWS_REGION = process.env.AWS_REGION || 'us-west-2';
const S3_BUCKET = process.env.S3_BUCKET || 'attachments-unb';
const AWS_ACCESS_KEY_ID = process.env.AWS_ACCESS_KEY_ID;
const AWS_SECRET_ACCESS_KEY = process.env.AWS_SECRET_ACCESS_KEY;

/**
 * Inicializa cliente S3 no servidor
 */
function getS3Client(): S3Client {
  if (!AWS_ACCESS_KEY_ID || !AWS_SECRET_ACCESS_KEY) {
    throw new Error('Credenciais AWS não configuradas no servidor');
  }

  return new S3Client({
    region: AWS_REGION,
    credentials: {
      accessKeyId: AWS_ACCESS_KEY_ID,
      secretAccessKey: AWS_SECRET_ACCESS_KEY
    }
  });
}

/**
 * Server Action: Upload de arquivo para S3
 *
 * @param formData - FormData contendo o arquivo
 * @param userId - UUID do usuário
 * @returns s3_path do arquivo enviado
 */
export async function uploadToS3(formData: FormData, userId: string): Promise<string> {
  try {
    const file = formData.get('file') as File;

    if (!file) {
      throw new Error('Nenhum arquivo fornecido');
    }

    // Gerar path no S3: /uploads/{userId}/{timestamp}-{filename}
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const s3Key = `uploads/${userId}/${timestamp}-${file.name}`;

    // Converter File para Buffer
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    // Criar comando de upload
    const command = new PutObjectCommand({
      Bucket: S3_BUCKET,
      Key: s3Key,
      Body: buffer,
      ContentType: file.type
      //Metadata: {
        //'original-filename': file.name,
        //'user-id': userId,
        //'upload-timestamp': timestamp
      //}
    });

    // Executar upload
    const s3Client = getS3Client();
    await s3Client.send(command);

    // Retornar s3_path completo
    const s3_path = `s3://${S3_BUCKET}/${s3Key}`;
    return s3_path;

  } catch (error) {
    console.error('Erro no upload S3:', error);
    throw new Error(`Falha no upload: ${error instanceof Error ? error.message : 'Erro desconhecido'}`);
  }
}
