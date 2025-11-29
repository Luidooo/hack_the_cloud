'use client';

/**
 * MeDescomplica - Página Principal
 * Aplicação stateless com estado gerenciado no frontend
 *
 * Fluxo de identificação:
 * 1. Verifica se userInfo existe no localStorage
 * 2. Se não existe, mostra WelcomeModal
 * 3. Gera UUID e armazena localmente
 * 4. Usa userId para organizar arquivos no S3
 */

import { useState, useEffect } from 'react';
import MainLayout from '@/components/layout/MainLayout';
import ChatContainer from '@/components/chat/ChatContainer';
import FileUpload from '@/components/upload/FileUpload';
import WelcomeModal from '@/components/WelcomeModal';
import { Attachment, UserInfo } from '@/lib/types';
import { getUserInfo } from '@/lib/services/storageService';

export default function Home() {
  const [pendingAttachments, setPendingAttachments] = useState<Attachment[]>([]);
  const [userInfo, setUserInfo] = useState<UserInfo | null>(null);
  const [showWelcome, setShowWelcome] = useState(false);

  // Verificar userInfo ao carregar a página
  useEffect(() => {
    const stored = getUserInfo();
    if (stored) {
      setUserInfo(stored);
    } else {
      setShowWelcome(true);
    }
  }, []);

  const handleFileUploaded = (attachment: Attachment) => {
    setPendingAttachments(prev => [...prev, attachment]);
  };

  const handleRemoveAttachment = (fileName: string) => {
    setPendingAttachments(prev =>
      prev.filter(attachment => attachment.fileName !== fileName)
    );
  };

  const handleClearAttachments = () => {
    setPendingAttachments([]);
  };

  const handleWelcomeComplete = (newUserInfo: UserInfo) => {
    setUserInfo(newUserInfo);
    setShowWelcome(false);
  };

  // Mostrar modal de boas-vindas se não houver userInfo
  if (showWelcome) {
    return <WelcomeModal onComplete={handleWelcomeComplete} />;
  }

  // Mostrar loading enquanto verifica localStorage
  if (!userInfo) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-[var(--primary)] border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-[var(--secondary)]">Carregando...</p>
        </div>
      </div>
    );
  }

  return (
    <MainLayout
      sidebar={
        <FileUpload
          onFileUploaded={handleFileUploaded}
          pendingAttachments={pendingAttachments}
          onRemoveAttachment={handleRemoveAttachment}
        />
      }
    >
      <ChatContainer
        pendingAttachments={pendingAttachments}
        onClearAttachments={handleClearAttachments}
        userInfo={userInfo}
      />
    </MainLayout>
  );
}
