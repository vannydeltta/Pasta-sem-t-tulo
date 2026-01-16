import React, { useState } from 'react';
import { useForm } from './useForm';
import { validationRules, isValidCreditCard, isValidCVV, isValidExpiryDate } from './validation';
import { useAsyncOperation } from './useAsyncOperation';
import { useToast } from '../interfacedousuario/ToastContext';
import { base44 } from '../../api/base44Client';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { AlertCircle, Loader2, CreditCard, DollarSign, Lock } from 'lucide-react';

export default function PaymentForm({ cleaning, onSuccess }) {
  const { success, error: toastError } = useToast();
  const [paymentMethod, setPaymentMethod] = useState('pix');
  const [apiError, setApiError] = useState('');

  const validationRulesConfig = {
    ...(paymentMethod === 'credit_card' && {
      cardNumber: [
        validationRules.required('Número do cartão'),
        (value) => !isValidCreditCard(value) ? 'Cartão inválido' : null
      ],
      cardHolder: [validationRules.required('Titular do cartão')],
      expiryMonth: [validationRules.required('Mês')],
      expiryYear: [validationRules.required('Ano')],
      cvv: [
        validationRules.required('CVV'),
        (value) => !isValidCVV(value) ? 'CVV inválido' : null
      ]
    })
  };

  const createPaymentOperation = useAsyncOperation(async (data) => {
    return await base44.payments.create({
      cleaning_id: cleaning.id,
      amount: cleaning.price,
      payment_method: paymentMethod,
      ...data
    });
  }, {
    onSuccess: (result) => {
      success('Pagamento processado com sucesso!');
      if (onSuccess) onSuccess(result);
    },
    onError: (err) => {
      const errorMsg = err.message || 'Erro ao processar pagamento';
      setApiError(errorMsg);
      toastError(errorMsg);
    }
  });

  const { formData, errors, touched, loading, handleChange, handleBlur, handleSubmit, getFieldProps } = useForm(
    {
      cardNumber: '',
      cardHolder: '',
      expiryMonth: '',
      expiryYear: '',
      cvv: '',
      pixKey: '',
      description: ''
    },
    async (data) => {
      await createPaymentOperation.execute(data);
    },
    validationRulesConfig
  );

  const formatCardNumber = (value) => {
    return value.replace(/\D/g, '').replace(/(\d{4})(?=\d)/g, '$1 ');
  };

  const handleCardNumberChange = (e) => {
    e.target.value = formatCardNumber(e.target.value);
    handleChange(e);
  };

  return (
    <div className="space-y-6">
      {apiError && (
        <div className="p-4 bg-red-50 border border-red-200 rounded-lg flex items-center gap-3">
          <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0" />
          <p className="text-sm text-red-700">{apiError}</p>
        </div>
      )}

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <DollarSign className="w-5 h-5" />
            Resumo do Pagamento
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">Tipo de serviço:</span>
              <span className="font-semibold">{cleaning.service_type}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">Data:</span>
              <span className="font-semibold">
                {new Date(cleaning.scheduled_date).toLocaleDateString('pt-BR')}
              </span>
            </div>
            <div className="flex justify-between text-lg border-t pt-2 mt-2">
              <span className="font-semibold">Total:</span>
              <span className="text-emerald-600 font-bold">
                R$ {cleaning.price.toFixed(2)}
              </span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Seleção de Método de Pagamento */}
      <Card>
        <CardHeader>
          <CardTitle>Método de Pagamento</CardTitle>
        </CardHeader>
        <CardContent>
          <RadioGroup value={paymentMethod} onValueChange={setPaymentMethod} className="space-y-3">
            <div className="flex items-center space-x-2 p-3 border rounded-lg hover:bg-gray-50">
              <RadioGroupItem value="pix" id="pix" />
              <Label htmlFor="pix" className="cursor-pointer font-normal flex-1">
                <div className="font-semibold">PIX</div>
                <div className="text-xs text-gray-500">Transferência instantânea</div>
              </Label>
            </div>

            <div className="flex items-center space-x-2 p-3 border rounded-lg hover:bg-gray-50">
              <RadioGroupItem value="credit_card" id="credit_card" />
              <Label htmlFor="credit_card" className="cursor-pointer font-normal flex-1">
                <div className="font-semibold">Cartão de Crédito</div>
                <div className="text-xs text-gray-500">Parcelação disponível</div>
              </Label>
            </div>

            <div className="flex items-center space-x-2 p-3 border rounded-lg hover:bg-gray-50">
              <RadioGroupItem value="bank_transfer" id="bank_transfer" />
              <Label htmlFor="bank_transfer" className="cursor-pointer font-normal flex-1">
                <div className="font-semibold">Transferência Bancária</div>
                <div className="text-xs text-gray-500">Para conta do Banco do Brasil</div>
              </Label>
            </div>
          </RadioGroup>
        </CardContent>
      </Card>

      {/* Formulário Dinâmico */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Lock className="w-5 h-5" />
            Dados do Pagamento
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            {paymentMethod === 'pix' && (
              <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-4">
                <h3 className="font-semibold text-sm mb-3">Dados para PIX:</h3>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Banco:</span>
                    <span className="font-semibold">Banco do Brasil</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Chave PIX:</span>
                    <span className="font-semibold">(11) 98033-0422</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Nome:</span>
                    <span className="font-semibold">Leidy Cleaner</span>
                  </div>
                </div>
                <button
                  type="button"
                  className="mt-4 w-full bg-emerald-500 hover:bg-emerald-600 text-white font-semibold py-2 rounded-lg transition"
                >
                  Copiar QR Code
                </button>
              </div>
            )}

            {paymentMethod === 'credit_card' && (
              <>
                <div className="space-y-2">
                  <Label htmlFor="cardNumber" className="text-sm font-medium flex items-center gap-2">
                    <CreditCard className="w-4 h-4" />
                    Número do Cartão
                  </Label>
                  <Input
                    id="cardNumber"
                    placeholder="1234 5678 9012 3456"
                    {...getFieldProps('cardNumber')}
                    onChange={handleCardNumberChange}
                    maxLength="19"
                    className={touched.cardNumber && errors.cardNumber ? 'border-red-500' : ''}
                  />
                  {touched.cardNumber && errors.cardNumber && (
                    <p className="text-sm text-red-500">{errors.cardNumber}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="cardHolder" className="text-sm font-medium">
                    Titular do Cartão
                  </Label>
                  <Input
                    id="cardHolder"
                    placeholder="Nome como aparece no cartão"
                    {...getFieldProps('cardHolder')}
                    className={touched.cardHolder && errors.cardHolder ? 'border-red-500' : ''}
                  />
                  {touched.cardHolder && errors.cardHolder && (
                    <p className="text-sm text-red-500">{errors.cardHolder}</p>
                  )}
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <div className="space-y-2">
                    <Label htmlFor="expiryMonth" className="text-sm font-medium">
                      Mês
                    </Label>
                    <Input
                      id="expiryMonth"
                      placeholder="MM"
                      maxLength="2"
                      {...getFieldProps('expiryMonth')}
                      className={touched.expiryMonth && errors.expiryMonth ? 'border-red-500' : ''}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="expiryYear" className="text-sm font-medium">
                      Ano
                    </Label>
                    <Input
                      id="expiryYear"
                      placeholder="AAAA"
                      maxLength="4"
                      {...getFieldProps('expiryYear')}
                      className={touched.expiryYear && errors.expiryYear ? 'border-red-500' : ''}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="cvv" className="text-sm font-medium">
                      CVV
                    </Label>
                    <Input
                      id="cvv"
                      type="password"
                      placeholder="***"
                      maxLength="4"
                      {...getFieldProps('cvv')}
                      className={touched.cvv && errors.cvv ? 'border-red-500' : ''}
                    />
                    {touched.cvv && errors.cvv && (
                      <p className="text-sm text-red-500">{errors.cvv}</p>
                    )}
                  </div>
                </div>
              </>
            )}

            {paymentMethod === 'bank_transfer' && (
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <h3 className="font-semibold text-sm mb-3">Dados para Transferência:</h3>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Banco:</span>
                    <span className="font-semibold">Banco do Brasil</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Agência:</span>
                    <span className="font-semibold">0435</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Conta:</span>
                    <span className="font-semibold">00003263914014</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Titular:</span>
                    <span className="font-semibold">Leidy Cleaner</span>
                  </div>
                </div>
              </div>
            )}

            <Button
              type="submit"
              disabled={loading || createPaymentOperation.loading}
              className="w-full bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white font-semibold py-3"
            >
              {loading || createPaymentOperation.loading ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Processando pagamento...
                </>
              ) : (
                `Pagar R$ ${cleaning.price.toFixed(2)}`
              )}
            </Button>
          </form>

          <p className="text-xs text-gray-500 mt-4 text-center">
            Seus dados de pagamento são seguros e criptografados
          </p>
        </CardContent>
      </Card>
    </div>
  );
}