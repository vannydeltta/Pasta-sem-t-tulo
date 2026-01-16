import React from 'react';
import { X } from 'lucide-react';
import { createPortal } from 'react-dom';

/**
 * Modal - Componente modal com backdrop
 * 
 * Uso:
 * <Modal
 *   isOpen={isOpen}
 *   onClose={onClose}
 *   title="Confirmar ação"
 *   size="md"
 * >
 *   <p>Tem certeza que deseja continuar?</p>
 *   <div className="flex gap-2 mt-4">
 *     <button onClick={onClose}>Cancelar</button>
 *     <button onClick={handleConfirm}>Confirmar</button>
 *   </div>
 * </Modal>
 */
export default function Modal({
  isOpen,
  onClose,
  title,
  children,
  size = 'md',
  closeButton = true,
  onEscapeKey = true,
  className = ''
}) {
  React.useEffect(() => {
    if (!onEscapeKey) return;

    const handleEscape = (e) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };

    if (isOpen) {
      document.addEventListener('keydown', handleEscape);
      document.body.style.overflow = 'hidden';
    }

    return () => {
      document.removeEventListener('keydown', handleEscape);
      document.body.style.overflow = '';
    };
  }, [isOpen, onClose, onEscapeKey]);

  if (!isOpen) return null;

  const sizeClasses = {
    sm: 'max-w-sm',
    md: 'max-w-md',
    lg: 'max-w-lg',
    xl: 'max-w-xl',
    '2xl': 'max-w-2xl'
  };

  const content = (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/50 dark:bg-black/70 transition-opacity z-40"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="fixed inset-0 flex items-center justify-center p-4 z-50 pointer-events-none">
        <div
          className={`bg-white dark:bg-gray-800 rounded-lg shadow-xl max-h-[90vh] overflow-y-auto pointer-events-auto ${sizeClasses[size]} w-full ${className}`}
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          {title && (
            <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700 sticky top-0 bg-white dark:bg-gray-800">
              <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100">
                {title}
              </h2>
              {closeButton && (
                <button
                  onClick={onClose}
                  className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
                  aria-label="Fechar"
                >
                  <X className="w-6 h-6" />
                </button>
              )}
            </div>
          )}

          {/* Body */}
          <div className="p-6">
            {children}
          </div>
        </div>
      </div>
    </>
  );

  return createPortal(content, document.body);
}

/**
 * Dialog - Componente de confirmação
 * 
 * Uso:
 * <Dialog
 *   isOpen={isOpen}
 *   title="Confirmar deleção"
 *   description="Esta ação não pode ser desfeita"
 *   confirmLabel="Deletar"
 *   cancelLabel="Cancelar"
 *   confirmVariant="destructive"
 *   onConfirm={handleDelete}
 *   onCancel={onClose}
 * />
 */
export function Dialog({
  isOpen,
  title,
  description,
  confirmLabel = 'Confirmar',
  cancelLabel = 'Cancelar',
  confirmVariant = 'primary',
  loading = false,
  onConfirm,
  onCancel,
  children
}) {
  const confirmButtonClasses = {
    primary: 'bg-blue-600 text-white hover:bg-blue-700',
    destructive: 'bg-red-600 text-white hover:bg-red-700',
    success: 'bg-green-600 text-white hover:bg-green-700'
  };

  return (
    <Modal isOpen={isOpen} onClose={onCancel} title={title}>
      <div className="space-y-4">
        {description && (
          <p className="text-gray-600 dark:text-gray-400">
            {description}
          </p>
        )}

        {children && (
          <div className="py-2">
            {children}
          </div>
        )}

        {/* Actions */}
        <div className="flex gap-3 justify-end mt-6">
          <button
            onClick={onCancel}
            disabled={loading}
            className="px-4 py-2 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors disabled:opacity-50"
          >
            {cancelLabel}
          </button>
          <button
            onClick={onConfirm}
            disabled={loading}
            className={`px-4 py-2 rounded-lg transition-colors disabled:opacity-50 flex items-center gap-2 ${confirmButtonClasses[confirmVariant]}`}
          >
            {loading && (
              <div className="animate-spin border-2 border-current border-t-transparent rounded-full w-4 h-4" />
            )}
            {confirmLabel}
          </button>
        </div>
      </div>
    </Modal>
  );
}

/**
 * Hook para gerenciar Modal
 * 
 * Uso:
 * const modal = useModal();
 * <button onClick={modal.open}>Abrir Modal</button>
 * <Modal isOpen={modal.isOpen} onClose={modal.close} {...modal.props} />
 */
export function useModal(initialProps = {}) {
  const [isOpen, setIsOpen] = React.useState(false);
  const [props, setProps] = React.useState(initialProps);

  return {
    isOpen,
    props,
    open: (customProps = {}) => {
      setProps({ ...initialProps, ...customProps });
      setIsOpen(true);
    },
    close: () => setIsOpen(false),
    toggle: () => setIsOpen(prev => !prev)
  };
}

/**
 * Hook para Dialog de confirmação
 * 
 * Uso:
 * const confirm = useConfirmDialog();
 * 
 * const handleDelete = () => {
 *   confirm({
 *     title: 'Deletar?',
 *     description: 'Confirme a exclusão',
 *     onConfirm: () => deleteItem()
 *   });
 * };
 */
export function useConfirmDialog() {
  const [state, setState] = React.useState({
    isOpen: false,
    title: '',
    description: '',
    confirmLabel: 'Confirmar',
    cancelLabel: 'Cancelar',
    confirmVariant: 'primary',
    loading: false,
    onConfirm: () => {},
    onCancel: () => {}
  });

  const show = (config) => {
    setState(prev => ({
      ...prev,
      isOpen: true,
      ...config,
      onCancel: () => {
        setState(prev => ({ ...prev, isOpen: false }));
        config.onCancel?.();
      }
    }));
  };

  const close = () => {
    setState(prev => ({ ...prev, isOpen: false }));
  };

  return {
    ...state,
    show,
    close,
    setLoading: (loading) => {
      setState(prev => ({ ...prev, loading }));
    }
  };
}