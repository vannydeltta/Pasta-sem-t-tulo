import React from 'react';
import { Search, Inbox, AlertCircle } from 'lucide-react';

/**
 * EmptyState - Componente para exibir quando não há dados
 * 
 * Uso:
 * <EmptyState 
 *   type="search"
 *   title="Nenhum resultado encontrado"
 *   description="Tente outras palavras-chave"
 *   action={{ label: 'Limpar filtros', onClick: handleClear }}
 * />
 */
export default function EmptyState({ 
  type = 'default', 
  title, 
  description,
  action,
  icon: CustomIcon,
  className = ''
}) {
  const getIcon = () => {
    if (CustomIcon) return <CustomIcon className="w-16 h-16 text-gray-400" />;
    
    switch (type) {
      case 'search':
        return <Search className="w-16 h-16 text-gray-400" />;
      case 'list':
        return <Inbox className="w-16 h-16 text-gray-400" />;
      case 'error':
        return <AlertCircle className="w-16 h-16 text-red-400" />;
      default:
        return <Inbox className="w-16 h-16 text-gray-400" />;
    }
  };

  const getDefaultText = () => {
    switch (type) {
      case 'search':
        return {
          title: 'Nenhum resultado encontrado',
          description: 'Tente usar outras palavras-chave ou filtros'
        };
      case 'list':
        return {
          title: 'Nada por aqui',
          description: 'Comece criando um novo item'
        };
      case 'error':
        return {
          title: 'Algo deu errado',
          description: 'Tente recarregar a página'
        };
      default:
        return {
          title: 'Nenhum dado',
          description: 'Não encontramos nada para mostrar'
        };
    }
  };

  const defaultText = getDefaultText();

  return (
    <div className={`flex flex-col items-center justify-center py-16 px-4 ${className}`}>
      <div className="flex justify-center mb-4">
        {getIcon()}
      </div>

      <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-2 text-center">
        {title || defaultText.title}
      </h3>

      <p className="text-gray-600 dark:text-gray-400 text-center mb-6 max-w-md">
        {description || defaultText.description}
      </p>

      {action && (
        <button
          onClick={action.onClick}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
        >
          {action.label}
        </button>
      )}
    </div>
  );
}

/**
 * Variantes pré-configuradas
 */
export const EmptyStates = {
  search: (onClear) => (
    <EmptyState
      type="search"
      action={{ label: 'Limpar filtros', onClick: onClear }}
    />
  ),
  list: (onCreate) => (
    <EmptyState
      type="list"
      action={{ label: 'Criar novo', onClick: onCreate }}
    />
  ),
  error: (onRetry) => (
    <EmptyState
      type="error"
      action={{ label: 'Tentar novamente', onClick: onRetry }}
    />
  ),
  custom: (title, description, action) => (
    <EmptyState title={title} description={description} action={action} />
  )
};