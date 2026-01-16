import React, { useState, useEffect } from 'react';
import { useAuth } from '../componetes/interfacedousuario/AuthContext';
import { useToast } from '../componetes/interfacedousuario/ToastContext';
import { useApiOperation } from '../componetes/comum/useAsyncOperation';
import { base44 } from '../../api/base44Client';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Calendar, MapPin, Clock, DollarSign, User } from 'lucide-react';

// Exemplo de componente que demonstra o uso da integração frontend-backend
export default function CleaningsList() {
  const { user, isAuthenticated } = useAuth();
  const { success, error: toastError } = useToast();
  const [cleanings, setCleanings] = useState([]);

  // Hook para carregar limpezas
  const loadCleaningsOperation = useApiOperation(async () => {
    if (user?.user_type === 'client') {
      return await base44.cleanings.getByClient(user.id);
    } else if (user?.user_type === 'cleaner') {
      return await base44.cleanings.getByCleaner(user.id);
    } else if (user?.user_type === 'admin') {
      return await base44.cleanings.getAll();
    }
    return [];
  }, {
    onSuccess: (data) => {
      setCleanings(data);
    },
    onError: (err) => {
      toastError('Erro ao carregar limpezas: ' + err.message);
    }
  });

  // Hook para atualizar status de limpeza
  const updateStatusOperation = useApiOperation(async ({ cleaningId, status }) => {
    return await base44.cleanings.updateStatus(cleaningId, status);
  }, {
    onSuccess: (result) => {
      success('Status atualizado com sucesso!');
      // Recarregar lista
      loadCleaningsOperation.execute();
    },
    onError: (err) => {
      toastError('Erro ao atualizar status: ' + err.message);
    }
  });

  useEffect(() => {
    if (isAuthenticated) {
      loadCleaningsOperation.execute();
    }
  }, [isAuthenticated, user]);

  const handleStatusUpdate = async (cleaningId, newStatus) => {
    await updateStatusOperation.execute({ cleaningId, newStatus });
  };

  const getStatusBadge = (status) => {
    const statusConfig = {
      pending: { label: 'Pendente', variant: 'secondary' },
      assigned: { label: 'Atribuída', variant: 'default' },
      in_progress: { label: 'Em Andamento', variant: 'default' },
      completed: { label: 'Concluída', variant: 'default' },
      cancelled: { label: 'Cancelada', variant: 'destructive' },
      paid: { label: 'Paga', variant: 'default' }
    };

    const config = statusConfig[status] || { label: status, variant: 'secondary' };
    return <Badge variant={config.variant}>{config.label}</Badge>;
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('pt-BR');
  };

  const formatCurrency = (value) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(value);
  };

  if (!isAuthenticated) {
    return (
      <div className="text-center py-8">
        <p className="text-gray-500">Faça login para ver suas limpezas</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold">Minhas Limpezas</h2>
        <Button
          onClick={() => loadCleaningsOperation.execute()}
          disabled={loadCleaningsOperation.loading}
        >
          {loadCleaningsOperation.loading ? 'Carregando...' : 'Atualizar'}
        </Button>
      </div>

      {loadCleaningsOperation.loading && cleanings.length === 0 && (
        <div className="text-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
          <p className="text-gray-500 mt-2">Carregando limpezas...</p>
        </div>
      )}

      {loadCleaningsOperation.error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <p className="text-red-600">{loadCleaningsOperation.error}</p>
        </div>
      )}

      {cleanings.length === 0 && !loadCleaningsOperation.loading && (
        <div className="text-center py-8">
          <p className="text-gray-500">Nenhuma limpeza encontrada</p>
        </div>
      )}

      <div className="grid gap-4">
        {cleanings.map((cleaning) => (
          <Card key={cleaning.id}>
            <CardHeader>
              <div className="flex justify-between items-start">
                <div>
                  <CardTitle className="text-lg">{cleaning.service_type}</CardTitle>
                  <div className="flex items-center gap-4 text-sm text-gray-600 mt-1">
                    <div className="flex items-center gap-1">
                      <Calendar className="w-4 h-4" />
                      {formatDate(cleaning.scheduled_date)}
                    </div>
                    <div className="flex items-center gap-1">
                      <Clock className="w-4 h-4" />
                      {cleaning.scheduled_time}
                    </div>
                    <div className="flex items-center gap-1">
                      <DollarSign className="w-4 h-4" />
                      {formatCurrency(cleaning.price)}
                    </div>
                  </div>
                </div>
                {getStatusBadge(cleaning.status)}
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-sm">
                  <MapPin className="w-4 h-4 text-gray-500" />
                  <span>{cleaning.address}</span>
                </div>

                {cleaning.description && (
                  <p className="text-sm text-gray-600">{cleaning.description}</p>
                )}

                {user?.user_type === 'admin' && cleaning.cleaner_id && (
                  <div className="flex items-center gap-2 text-sm">
                    <User className="w-4 h-4 text-gray-500" />
                    <span>Faxineira atribuída</span>
                  </div>
                )}

                {/* Ações baseadas no tipo de usuário e status */}
                <div className="flex gap-2 mt-4">
                  {user?.user_type === 'admin' && cleaning.status === 'pending' && (
                    <Button
                      size="sm"
                      onClick={() => handleStatusUpdate(cleaning.id, 'assigned')}
                      disabled={updateStatusOperation.loading}
                    >
                      Atribuir Faxineira
                    </Button>
                  )}

                  {user?.user_type === 'cleaner' && cleaning.status === 'assigned' && (
                    <Button
                      size="sm"
                      onClick={() => handleStatusUpdate(cleaning.id, 'in_progress')}
                      disabled={updateStatusOperation.loading}
                    >
                      Iniciar Serviço
                    </Button>
                  )}

                  {user?.user_type === 'cleaner' && cleaning.status === 'in_progress' && (
                    <Button
                      size="sm"
                      variant="default"
                      onClick={() => handleStatusUpdate(cleaning.id, 'completed')}
                      disabled={updateStatusOperation.loading}
                    >
                      Finalizar Serviço
                    </Button>
                  )}

                  {user?.user_type === 'client' && cleaning.status === 'completed' && (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {/* TODO: Abrir modal de avaliação */}}
                    >
                      Avaliar Serviço
                    </Button>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}