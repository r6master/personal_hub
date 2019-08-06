import React from 'react';
import styles from './FormField.module.css';

const FormField = (field) => {
  const { meta: { touched, error } } = field;
  const className = `form-control ${styles.Input} ${touched && error ? 'is-invalid' : ''}`;
  return (
    <div className={`form-group ${styles.Input}`}>
      <div className='input-group mb-3'>
        <input
          {...field.input}
          type={field.type}
          placeholder={touched ? error : field.label}
          className={className}
          autoComplete='off'
        />
        <div className='invalid-feedback'>
          {error === 'Password must be at least 6 characters' ? error : ''}
        </div>
      </div>
    </div>
  );
}

export default FormField;