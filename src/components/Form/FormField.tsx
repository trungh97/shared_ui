import {
  Input,
  TextArea,
  type OutlineInputProps,
  type TextAreaProps,
} from '@components/Input';
import React, { ChangeEvent, useEffect } from 'react';
import { useFormContext } from './FormContext';
import { composeRules, Rules } from './validators';

type FormFieldBaseProps = {
  name: string;
  /** Classes for the outer field (label, control and message). */
  wrapperClassName?: string;
  rules?: Rules;
};

/** A one-line field bound to the form. */
export type FormInputFieldProps = OutlineInputProps &
  FormFieldBaseProps & { multiline?: false };

/** A growing multi-line field bound to the form (for example "About"). */
export type FormTextAreaFieldProps = TextAreaProps &
  FormFieldBaseProps & { multiline: true };

export type FormFieldProps = FormInputFieldProps | FormTextAreaFieldProps;

export const FormField: React.FC<FormFieldProps> = ({
  name,
  rules = [],
  multiline,
  ...props
}) => {
  const composedRules = composeRules(rules);
  const { values, errors, setFieldValue, setFieldError, registerValidation } =
    useFormContext();

  const handleValidationError = (value: string) => {
    // Validate all rules
    const errors = composedRules.map((rule) => ({
      type: rule.type,
      message: rule.validateFn && rule.validateFn(value),
    }));

    let fieldError = '';

    errors.forEach((error) => {
      if (error.message) {
        // Prioritize required error over other errors
        if (error.type === 'required') {
          fieldError = error.message;
          return;
        }

        if (!fieldError) {
          fieldError = error.message;
        }
      }
    });

    setFieldError(name, fieldError);
  };

  const handleChange = (
    e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => {
    const value = e.target.value;
    setFieldValue(name, value);
    handleValidationError(value);
  };

  useEffect(() => {
    if (rules.length) {
      registerValidation(name, rules);
    }

    return () => {
      registerValidation(name, []);
    };
  }, []);

  const bound = {
    error: errors[name],
    value: values[name] || '',
    onChange: handleChange,
  };

  return multiline ? (
    <TextArea {...bound} {...(props as TextAreaProps)} />
  ) : (
    <Input {...bound} {...(props as OutlineInputProps)} />
  );
};

export default FormField;
