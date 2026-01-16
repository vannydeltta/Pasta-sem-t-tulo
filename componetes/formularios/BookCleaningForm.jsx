import React, { useState } from 'react';
import { useAuth } from '../interfacedousuario/AuthContext';
import { useToast } from '../interfacedousuario/ToastContext';
import { useForm } from './useForm';
import { validationRules } from './validation';
import { useAsyncOperation } from './useAsyncOperation';
import { base44 } from '../../api/base44Client';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { AlertCircle, Loader2, Calendar, Clock, MapPin, DollarSign } from 'lucide-react';

export default function BookCleaningForm({ onSuccess }) {
  const { user } = useAuth();
  const { success, error: toastError } = useToast();
  const [apiError, setApiError] = useState('');
  const [serviceType, setServiceType] = useState('standard');
  const [estimatedPrice, setEstimatedPrice] = useState(0);

  // Pricings
  const prices = {
    standard: { firstHour: 40, additionalHour: 20 },
    deep: { firstHour: 60, additionalHour: 30 },
    windows: { firstHour: 50, additionalHour: 25 },
    garden: { firstHour: 45, additionalHour: 22 }
  };

  const serviceLabels = {
    standard: 'Limpeza Padrão',
    deep: 'Limpeza Profunda',
    windows: 'Limpeza de Janelas',
    garden: 'Limpeza de Jardim'
  };

  const validationRulesConfig = {
    address: [validationRules.required('Endereço'), validationRules.minLength(5)],
    scheduled_date: [validationRules.required('Data')],
    scheduled_time: [validationRules.required('Hora')],
    estimated_hours: [validationRules.required('Horas estimadas')],
    description: []
  };

  const createCleaningOperation = useAsyncOperation(async (data) => {
    return await base44.cleanings.create({
      ...data,
      client_id: user.id,
      service_type: serviceType,
      status: 'pending'
    });
  }, {
    onSuccess: (result) => {
      success('Serviço agendado com sucesso! Aguarde confirmação.');
      if (onSuccess) onSuccess(result);
    },
    onError: (err) => {
      const errorMsg = err.message || 'Erro ao agendar serviço';
      setApiError(errorMsg);
      toastError(errorMsg);
    }
  });

  const { formData, errors, touched, loading, handleChange, handleBlur, handleSubmit, getFieldProps } = useForm(
    {
      address: '',
      scheduled_date: '',
      scheduled_time: '',
      estimated_hours: 1,
      description: ''
    },
    async (data) => {
      await createCleaningOperation.execute(data);
    },
    validationRulesConfig
  );

  const handleHoursChange = (e) => {
    const hours = parseInt(e.target.value) || 1;
    const { firstHour, additionalHour } = prices[serviceType];
    const price = hours === 1 
      ? firstHour 
      : firstHour + (hours - 1) * additionalHour;
    setEstimatedPrice(price);
    handleChange(e);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 p-4 py-8">
      <div className="max-w-2xl mx-auto">
        <Card className="border-0 shadow-lg">
          <CardHeader className="space-y-1 bg-gradient-to-r from-emerald-500 to-teal-600 text-white rounded-t-lg">
            <CardTitle className="text-2xl">Agendar Limpeza</CardTitle>
            <CardDescription className="text-emerald-100">
              Escolha o tipo de serviço e nos diga quando e onde você precisa
            </CardDescription>
          </CardHeader>

          <CardContent className="p-6">
            {apiError && (
              <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg flex items-center gap-3">
                <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0" />
                <p className="text-sm text-red-700">{apiError}</p>
              </div>
            )}

            {/* Tipo de Serviço */}
            <div className="mb-6 pb-6 border-b">
              <Label className="text-base font-semibold mb-3 block">Tipo de Serviço:</Label>
              <RadioGroup value={serviceType} onValueChange={setServiceType} className="space-y-3">
                {Object.entries(serviceLabels).map(([key, label]) => (
                  <div key={key} className="flex items-center space-x-2 p-3 border rounded-lg hover:bg-gray-50 cursor-pointer">
                    <RadioGroupItem value={key} id={key} />
                    <Label htmlFor={key} className="cursor-pointer font-normal flex-1">
                      <div className="font-semibold">{label}</div>
                      <div className="text-xs text-gray-500">
                        1ª hora: R$ {prices[key].firstHour} | Horas adicionais: R$ {prices[key].additionalHour}
                      </div>
                    </Label>
                  </div>
                ))}
              </RadioGroup>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Endereço */}
              <div className="space-y-2">
                <Label htmlFor="address" className="text-sm font-medium flex items-center gap-2">
                  <MapPin className="w-4 h-4" />
                  Endereço
                </Label>
                <Input
                  id="address"
                  placeholder="Rua, número, complemento"
                  {...getFieldProps('address')}
                  className={touched.address && errors.address ? 'border-red-500' : ''}
                />
                {touched.address && errors.address && (
                  <p className="text-sm text-red-500">{errors.address}</p>
                )}
              </div>

              {/* Data */}
              <div className="space-y-2">
                <Label htmlFor="scheduled_date" className="text-sm font-medium flex items-center gap-2">
                  <Calendar className="w-4 h-4" />
                  Data do Serviço
                </Label>
                <Input
                  id="scheduled_date"
                  type="date"
                  min={new Date().toISOString().split('T')[0]}
                  {...getFieldProps('scheduled_date')}
                  className={touched.scheduled_date && errors.scheduled_date ? 'border-red-500' : ''}
                />
                {touched.scheduled_date && errors.scheduled_date && (
                  <p className="text-sm text-red-500">{errors.scheduled_date}</p>
                )}
              </div>

              {/* Hora */}
              <div className="space-y-2">
                <Label htmlFor="scheduled_time" className="text-sm font-medium flex items-center gap-2">
                  <Clock className="w-4 h-4" />
                  Hora
                </Label>
                <Input
                  id="scheduled_time"
                  type="time"
                  {...getFieldProps('scheduled_time')}
                  className={touched.scheduled_time && errors.scheduled_time ? 'border-red-500' : ''}
                />
                {touched.scheduled_time && errors.scheduled_time && (
                  <p className="text-sm text-red-500">{errors.scheduled_time}</p>
                )}
              </div>

              {/* Horas Estimadas */}
              <div className="space-y-2">
                <Label htmlFor="estimated_hours" className="text-sm font-medium">
                  Duração Estimada (horas)
                </Label>
                <div className="flex items-center gap-4">
                  <Input
                    id="estimated_hours"
                    type="number"
                    min="1"
                    max="8"
                    {...getFieldProps('estimated_hours')}
                    onChange={handleHoursChange}
                    className="flex-1"
                  />
                  <div className="flex items-center gap-2 text-lg font-semibold text-emerald-600">
                    <DollarSign className="w-5 h-5" />
                    R$ {estimatedPrice.toFixed(2)}
                  </div>
                </div>
              </div>

              {/* Descrição */}
              <div className="space-y-2">
                <Label htmlFor="description" className="text-sm font-medium">
                  Descrição / Observações (opcional)
                </Label>
                <Textarea
                  id="description"
                  placeholder="Conte mais sobre o que precisa ser feito..."
                  {...getFieldProps('description')}
                  className="min-h-[100px]"
                />
              </div>

              <Button
                type="submit"
                disabled={loading || createCleaningOperation.loading}
                className="w-full bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white font-semibold py-3"
              >
                {loading || createCleaningOperation.loading ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Agendando...
                  </>
                ) : (
                  'Agendar Serviço'
                )}
              </Button>
            </form>

            {/* Resumo de Preços */}
            <div className="mt-6 pt-6 border-t bg-gray-50 rounded-lg p-4">
              <h3 className="font-semibold text-sm mb-3">Tabela de Preços</h3>
              <div className="space-y-2 text-xs text-gray-600">
                <div className="flex justify-between">
                  <span>1ª hora:</span>
                  <span className="font-semibold">R$ {prices[serviceType].firstHour}</span>
                </div>
                <div className="flex justify-between">
                  <span>Horas adicionais:</span>
                  <span className="font-semibold">R$ {prices[serviceType].additionalHour}/hora</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}