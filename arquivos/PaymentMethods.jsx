import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/componetes/ui/card";
import { Button } from "@/componetes/ui/button";
import { Badge } from "@/componetes/ui/badge";
import {
  CreditCard,
  Smartphone,
  Building2,
  FileText,
  QrCode,
  Copy,
  ExternalLink
} from 'lucide-react';
import paymentData from '../paymentData.json';

export default function PaymentMethods() {
  const { paymentMethods, companyInfo, instructions } = paymentData;

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    // You could add a toast here
  };

  const renderPaymentMethod = (method, data) => {
    if (!data.enabled) return null;

    switch (method) {
      case 'pix':
        return (
          <Card key={method} className="border-2 border-green-200">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Smartphone className="w-5 h-5 text-green-600" />
                PIX
                <Badge variant="secondary" className="bg-green-100 text-green-800">Recomendado</Badge>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-sm text-gray-600">{data.description}</p>
              <div className="flex items-center gap-2">
                <span className="font-medium">Chave:</span>
                <code className="bg-gray-100 px-2 py-1 rounded text-sm">{data.key}</code>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => copyToClipboard(data.key)}
                >
                  <Copy className="w-4 h-4" />
                </Button>
              </div>
              <div className="text-center">
                <img
                  src={data.qrCode}
                  alt="QR Code PIX"
                  className="mx-auto w-32 h-32"
                />
                <p className="text-xs text-gray-500 mt-2">Escaneie para pagar</p>
              </div>
            </CardContent>
          </Card>
        );

      case 'bankTransfer':
        return (
          <Card key={method} className="border-2 border-blue-200">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Building2 className="w-5 h-5 text-blue-600" />
                Transferência Bancária
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <p className="text-sm text-gray-600">{data.description}</p>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="font-medium">Banco:</span> {data.bankName}
                </div>
                <div>
                  <span className="font-medium">Agência:</span> {data.agency || 'Não informado'}
                </div>
                <div>
                  <span className="font-medium">Conta:</span> {data.accountNumber}
                </div>
                <div>
                  <span className="font-medium">Tipo:</span> {data.accountType}
                </div>
                <div className="col-span-2">
                  <span className="font-medium">Titular:</span> {data.holderName}
                </div>
                <div className="col-span-2">
                  <span className="font-medium">CNPJ:</span> {data.holderDocument}
                </div>
              </div>
            </CardContent>
          </Card>
        );

      case 'creditCard':
      case 'debitCard':
        const isCredit = method === 'creditCard';
        return (
          <Card key={method} className="border-2 border-purple-200">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CreditCard className="w-5 h-5 text-purple-600" />
                {isCredit ? 'Cartão de Crédito' : 'Cartão de Débito'}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <p className="text-sm text-gray-600">{data.description}</p>
              <div className="flex items-center justify-between">
                <span className="text-sm">
                  <span className="font-medium">Taxa:</span> {data.processingFee}
                </span>
                <Button size="sm" asChild>
                  <a href={data.link} target="_blank" rel="noopener noreferrer">
                    Pagar <ExternalLink className="w-4 h-4 ml-1" />
                  </a>
                </Button>
              </div>
            </CardContent>
          </Card>
        );

      case 'boleto':
        return (
          <Card key={method} className="border-2 border-orange-200">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="w-5 h-5 text-orange-600" />
                Boleto Bancário
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <p className="text-sm text-gray-600">{data.description}</p>
              <div className="flex items-center justify-between">
                <span className="text-sm">
                  <span className="font-medium">Taxa:</span> {data.fee}
                </span>
                <Button size="sm" asChild>
                  <a href={data.link} target="_blank" rel="noopener noreferrer">
                    Gerar Boleto <ExternalLink className="w-4 h-4 ml-1" />
                  </a>
                </Button>
              </div>
            </CardContent>
          </Card>
        );

      default:
        return null;
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 p-6">
      <div className="text-center">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Formas de Pagamento</h1>
        <p className="text-gray-600">Escolha a melhor opção para você</p>
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {Object.entries(paymentMethods).map(([method, data]) =>
          renderPaymentMethod(method, data)
        )}
      </div>

      <Card className="border-2 border-gray-200">
        <CardHeader>
          <CardTitle>Informações da Empresa</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          <p><span className="font-medium">Nome:</span> {companyInfo.name}</p>
          <p><span className="font-medium">Email:</span> {companyInfo.email}</p>
          <p><span className="font-medium">Telefone:</span> {companyInfo.phone}</p>
          <p><span className="font-medium">Endereço:</span> {companyInfo.address}</p>
        </CardContent>
      </Card>

      <Card className="border-2 border-yellow-200 bg-yellow-50">
        <CardHeader>
          <CardTitle className="text-yellow-800">Instruções Importantes</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-yellow-800">
          <p>{instructions.general}</p>
          <p>{instructions.refund}</p>
          <p>{instructions.support}</p>
        </CardContent>
      </Card>
    </div>
  );
}