'use client';

/**
 * Modal de Boas-vindas
 * Coleta nome e idade do usuário na primeira visita
 * Gera e armazena UUID localmente para organização no S3
 */

import React, { useState } from 'react';
import { setUserInfo } from '@/lib/services/storageService';
import { UserInfo } from '@/lib/types';

interface WelcomeModalProps {
  onComplete: (userInfo: UserInfo) => void;
}

export default function WelcomeModal({ onComplete }: WelcomeModalProps) {
  const [name, setName] = useState('');
  const [age, setAge] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    // Validações
    if (!name.trim()) {
      setError('Por favor, digite seu nome');
      return;
    }

    const ageNum = parseInt(age);
    if (isNaN(ageNum) || ageNum < 1 || ageNum > 120) {
      setError('Por favor, digite uma idade válida (1-120)');
      return;
    }

    // Gera UUID e salva no localStorage
    const userInfo = setUserInfo(name.trim(), ageNum);
    onComplete(userInfo);
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50">
      <div className="bg-[var(--background)] border border-[var(--border)] rounded-xl shadow-2xl p-8 max-w-md w-full mx-4">
        {/* Header */}
        <div className="text-center mb-6">
          <div className="w-16 h-16 bg-[var(--primary)] rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-white" fill="currentColor" viewBox="0 0 20 20">
              <path d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" />
            </svg>
          </div>
          <h2 className="text-2xl font-bold text-[var(--foreground)] mb-2">
            Bem-vindo ao MeDescomplica!
          </h2>
          <p className="text-[var(--secondary)] text-sm">
            Para começar, precisamos de algumas informações básicas
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Nome */}
          <div>
            <label
              htmlFor="name"
              className="block text-sm font-medium text-[var(--foreground)] mb-2"
            >
              Nome
            </label>
            <input
              id="name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Digite seu nome"
              className="w-full px-4 py-3 border border-[var(--border)] rounded-lg
                       bg-[var(--background)] text-[var(--foreground)]
                       focus:outline-none focus:ring-2 focus:ring-[var(--primary)]
                       placeholder:text-[var(--secondary)]"
              autoFocus
            />
          </div>

          {/* Idade */}
          <div>
            <label
              htmlFor="age"
              className="block text-sm font-medium text-[var(--foreground)] mb-2"
            >
              Idade
            </label>
            <input
              id="age"
              type="number"
              value={age}
              onChange={(e) => setAge(e.target.value)}
              placeholder="Digite sua idade"
              min="1"
              max="120"
              className="w-full px-4 py-3 border border-[var(--border)] rounded-lg
                       bg-[var(--background)] text-[var(--foreground)]
                       focus:outline-none focus:ring-2 focus:ring-[var(--primary)]
                       placeholder:text-[var(--secondary)]"
            />
          </div>

          {/* Erro */}
          {error && (
            <div className="p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
              <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
            </div>
          )}

          {/* Info sobre privacidade */}
          <div className="p-3 bg-[var(--card-bg)] rounded-lg border border-[var(--border)]">
            <p className="text-xs text-[var(--secondary)]">
              <strong>Privacidade:</strong> Suas informações são armazenadas apenas
              localmente no seu navegador e usadas para organizar seus arquivos.
              Nenhum dado é enviado para servidores externos.
            </p>
          </div>

          {/* Botão */}
          <button
            type="submit"
            className="w-full bg-[var(--primary)] text-white py-3 px-4 rounded-lg
                     font-medium hover:bg-[var(--primary-hover)] transition-colors
                     focus:outline-none focus:ring-2 focus:ring-[var(--primary)] focus:ring-offset-2"
          >
            Começar
          </button>
        </form>
      </div>
    </div>
  );
}
