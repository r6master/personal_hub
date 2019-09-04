import React from 'react';
import { Input, Icon } from 'antd';
import styles from './CompanyFormField.module.css';

const { TextArea } = Input;

const FormField = field => {
  const { meta: { touched, error } } = field;
  const className = `${styles.Input} ${touched && error ? styles.InputError : ''}`;

  if (field.type === 'textarea') {
    return (
      <div className={styles.Input}>
        <TextArea
          {...field.input}
          type={field.type}
          placeholder={field.label}
          autoComplete='off'
        />
      </div>
    );
  }

  return (
    <div className={styles.Input}>
      <Input
        {...field.input}
        type={field.type}
        placeholder={touched ? error : field.label}
        className={className}
        autoComplete='off'
        prefix={<Icon type={field.icon} style={{ color: 'rgba(0,0,0,.25)' }} />}
      />
      <div className={styles.ErrorMessage}>
        {error === 'Password must be at least 6 characters' ? error : ''}
      </div>
    </div>
  );
}

export default FormField;