import React, { useState } from 'react';
import { useToast } from '../interfacedousuario/ToastContext';
import { isValidImageFile } from './validation';
import { useAsyncOperation } from './useAsyncOperation';
import { base44 } from '../../api/base44Client';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { AlertCircle, Upload, Loader2, CheckCircle2, X } from 'lucide-react';

export default function ImageUpload({ 
  onUploadSuccess,
  maxSize = 5,
  acceptedFormats = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'],
  label = 'Enviar Imagem'
}) {
  const { success, error: toastError } = useToast();
  const [preview, setPreview] = useState(null);
  const [selectedFile, setSelectedFile] = useState(null);
  const [error, setError] = useState('');

  const uploadOperation = useAsyncOperation(async (file) => {
    const formData = new FormData();
    formData.append('file', file);
    return await base44.files.upload(formData);
  }, {
    onSuccess: (result) => {
      success('Imagem enviada com sucesso!');
      if (onUploadSuccess) onUploadSuccess(result);
      setSelectedFile(null);
      setPreview(null);
    },
    onError: (err) => {
      const errorMsg = err.message || 'Erro ao enviar imagem';
      setError(errorMsg);
      toastError(errorMsg);
    }
  });

  const handleFileSelect = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // Validar arquivo
    if (!isValidImageFile(file)) {
      if (file.size > 5 * 1024 * 1024) {
        setError('Arquivo muito grande (máximo 5MB)');
      } else {
        setError('Formato de imagem inválido. Use JPG, PNG, GIF ou WEBP');
      }
      toastError('Erro ao selecionar arquivo');
      return;
    }

    setError('');
    setSelectedFile(file);

    // Criar preview
    const reader = new FileReader();
    reader.onload = (e) => {
      setPreview(e.target?.result);
    };
    reader.readAsDataURL(file);
  };

  const handleUpload = async () => {
    if (!selectedFile) return;
    await uploadOperation.execute(selectedFile);
  };

  const handleClear = () => {
    setPreview(null);
    setSelectedFile(null);
    setError('');
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Upload className="w-5 h-5" />
          {label}
        </CardTitle>
      </CardHeader>

      <CardContent className="space-y-4">
        {error && (
          <div className="p-4 bg-red-50 border border-red-200 rounded-lg flex items-center gap-3">
            <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0" />
            <p className="text-sm text-red-700">{error}</p>
          </div>
        )}

        {preview ? (
          <div className="space-y-4">
            <div className="relative inline-block w-full">
              <img 
                src={preview} 
                alt="Preview" 
                className="w-full max-w-sm h-auto rounded-lg border border-gray-200"
              />
              {uploadOperation.loading && (
                <div className="absolute inset-0 bg-black bg-opacity-50 rounded-lg flex items-center justify-center">
                  <Loader2 className="w-8 h-8 animate-spin text-white" />
                </div>
              )}
            </div>

            <div className="space-y-2 text-sm text-gray-600">
              <p><strong>Arquivo:</strong> {selectedFile?.name}</p>
              <p><strong>Tamanho:</strong> {(selectedFile?.size / 1024 / 1024).toFixed(2)} MB</p>
              <p><strong>Tipo:</strong> {selectedFile?.type}</p>
            </div>

            <div className="flex gap-2">
              <Button
                onClick={handleUpload}
                disabled={uploadOperation.loading}
                className="flex-1 bg-green-500 hover:bg-green-600"
              >
                {uploadOperation.loading ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Enviando...
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="w-4 h-4 mr-2" />
                    Confirmar Upload
                  </>
                )}
              </Button>
              <Button
                onClick={handleClear}
                variant="outline"
                disabled={uploadOperation.loading}
              >
                <X className="w-4 h-4 mr-2" />
                Cancelar
              </Button>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <label className="block">
              <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center cursor-pointer hover:border-emerald-500 hover:bg-emerald-50 transition">
                <Upload className="w-12 h-12 mx-auto text-gray-400 mb-2" />
                <p className="font-semibold text-gray-700">Clique para selecionar ou arraste uma imagem</p>
                <p className="text-sm text-gray-500 mt-1">
                  Máximo {maxSize}MB • JPG, PNG, GIF ou WEBP
                </p>
              </div>
              <input
                type="file"
                accept={acceptedFormats.join(',')}
                onChange={handleFileSelect}
                className="hidden"
              />
            </label>

            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 text-sm text-blue-800">
              <p className="font-semibold mb-2">Dicas para melhor resultado:</p>
              <ul className="list-disc list-inside space-y-1 text-xs">
                <li>Use imagens claras e bem iluminadas</li>
                <li>Certifique-se de que o rosto está visível</li>
                <li>Arquivos de até 5MB são aceitos</li>
                <li>Formatos aceitos: JPG, PNG, GIF, WEBP</li>
              </ul>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export function useImageUpload(onSuccess) {
  const [uploadedImage, setUploadedImage] = useState(null);
  const { success, error } = useToast();

  const uploadOperation = useAsyncOperation(async (file) => {
    const formData = new FormData();
    formData.append('file', file);
    return await base44.files.upload(formData);
  }, {
    onSuccess: (result) => {
      setUploadedImage(result);
      success('Imagem enviada com sucesso!');
      if (onSuccess) onSuccess(result);
    },
    onError: (err) => {
      error(err.message || 'Erro ao enviar imagem');
    }
  });

  return {
    uploadedImage,
    loading: uploadOperation.loading,
    error: uploadOperation.error,
    upload: uploadOperation.execute,
    reset: () => {
      setUploadedImage(null);
      uploadOperation.reset();
    }
  };
}