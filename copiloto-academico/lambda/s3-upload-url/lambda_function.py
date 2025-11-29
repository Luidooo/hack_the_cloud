"""
Lambda Function: Geração de URLs Pré-assinadas para Upload no S3
Bucket: attachments-unb
Path: /uploads/{userId}/{timestamp}-{filename}
"""

import json
import boto3
import os
from datetime import datetime
from botocore.exceptions import ClientError

s3_client = boto3.client('s3')

BUCKET_NAME = os.environ.get('BUCKET_NAME', 'attachments-unb')
URL_EXPIRATION = int(os.environ.get('URL_EXPIRATION', 3600))  # 1 hora

def lambda_handler(event, context):
    """
    Payload esperado:
    {
        "userId": "uuid-string",
        "fileName": "document.pdf",
        "fileType": "application/pdf",
        "fileSize": 1024000
    }

    Resposta:
    {
        "success": true,
        "uploadUrl": "https://s3.amazonaws.com/...",
        "s3Path": "s3://attachments-unb/uploads/{userId}/{timestamp}-{filename}"
    }
    """

    # CORS headers
    headers = {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Headers': 'Content-Type',
        'Access-Control-Allow-Methods': 'POST, OPTIONS'
    }

    # Handle OPTIONS preflight
    if event.get('httpMethod') == 'OPTIONS':
        return {
            'statusCode': 200,
            'headers': headers,
            'body': json.dumps({'message': 'OK'})
        }

    try:
        # Parse body
        body = json.loads(event.get('body', '{}'))

        # Validação dos parâmetros
        user_id = body.get('userId')
        file_name = body.get('fileName')
        file_type = body.get('fileType')
        file_size = body.get('fileSize')

        if not all([user_id, file_name, file_type, file_size]):
            return {
                'statusCode': 400,
                'headers': headers,
                'body': json.dumps({
                    'success': False,
                    'error': 'Parâmetros obrigatórios: userId, fileName, fileType, fileSize'
                })
            }

        # Validação de tamanho (max 100MB)
        if file_size > 100 * 1024 * 1024:
            return {
                'statusCode': 400,
                'headers': headers,
                'body': json.dumps({
                    'success': False,
                    'error': 'Arquivo muito grande. Tamanho máximo: 100MB'
                })
            }

        # Gerar path no S3: /uploads/{userId}/{timestamp}-{filename}
        timestamp = datetime.utcnow().strftime('%Y%m%d%H%M%S')
        s3_key = f"uploads/{user_id}/{timestamp}-{file_name}"

        # Gerar URL pré-assinada
        presigned_url = s3_client.generate_presigned_url(
            'put_object',
            Params={
                'Bucket': BUCKET_NAME,
                'Key': s3_key,
                'ContentType': file_type,
                'ContentLength': file_size
            },
            ExpiresIn=URL_EXPIRATION,
            HttpMethod='PUT'
        )

        # Construir s3_path completo
        s3_path = f"s3://{BUCKET_NAME}/{s3_key}"

        return {
            'statusCode': 200,
            'headers': headers,
            'body': json.dumps({
                'success': True,
                'uploadUrl': presigned_url,
                's3Path': s3_path
            })
        }

    except ClientError as e:
        print(f"Erro AWS: {e}")
        return {
            'statusCode': 500,
            'headers': headers,
            'body': json.dumps({
                'success': False,
                'error': f'Erro ao gerar URL: {str(e)}'
            })
        }

    except Exception as e:
        print(f"Erro inesperado: {e}")
        return {
            'statusCode': 500,
            'headers': headers,
            'body': json.dumps({
                'success': False,
                'error': f'Erro interno: {str(e)}'
            })
        }
