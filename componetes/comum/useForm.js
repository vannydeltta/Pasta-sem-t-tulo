import { useState, useCallback } from 'react';
import { validateForm } from './validation';

export const useForm = (initialData = {}, onSubmit, validationRules = {}) => {
  const [formData, setFormData] = useState(initialData);
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [loading, setLoading] = useState(false);

  const handleChange = useCallback((e) => {
    const { name, value, type, checked } = e.target;
    const inputValue = type === 'checkbox' ? checked : value;

    setFormData(prev => ({
      ...prev,
      [name]: inputValue
    }));

    // Validar campo em tempo real se foi tocado
    if (touched[name] && validationRules[name]) {
      const validation = validateForm(
        { ...formData, [name]: inputValue },
        { [name]: validationRules[name] }
      );
      setErrors(prev => ({
        ...prev,
        [name]: validation.errors[name] || null
      }));
    }
  }, [formData, touched, validationRules]);

  const handleBlur = useCallback((e) => {
    const { name } = e.target;

    setTouched(prev => ({
      ...prev,
      [name]: true
    }));

    if (validationRules[name]) {
      const validation = validateForm(formData, { [name]: validationRules[name] });
      setErrors(prev => ({
        ...prev,
        [name]: validation.errors[name] || null
      }));
    }
  }, [formData, validationRules]);

  const handleSubmit = useCallback(async (e) => {
    e.preventDefault();

    // Validar formulário completo
    const validation = validateForm(formData, validationRules);

    if (!validation.isValid) {
      setErrors(validation.errors);
      setTouched(
        Object.keys(validationRules).reduce((acc, key) => {
          acc[key] = true;
          return acc;
        }, {})
      );
      return;
    }

    setLoading(true);
    try {
      await onSubmit(formData);
    } catch (error) {
      console.error('Erro ao enviar formulário:', error);
    } finally {
      setLoading(false);
    }
  }, [formData, validationRules, onSubmit]);

  const reset = useCallback(() => {
    setFormData(initialData);
    setErrors({});
    setTouched({});
  }, [initialData]);

  const setFieldValue = useCallback((name, value) => {
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  }, []);

  const getFieldProps = useCallback((name) => ({
    name,
    value: formData[name] || '',
    onChange: handleChange,
    onBlur: handleBlur,
    error: touched[name] ? errors[name] : null
  }), [formData, errors, touched, handleChange, handleBlur]);

  return {
    formData,
    errors,
    touched,
    loading,
    handleChange,
    handleBlur,
    handleSubmit,
    reset,
    setFieldValue,
    getFieldProps,
    isValid: Object.keys(errors).length === 0 && Object.keys(touched).length > 0
  };
};