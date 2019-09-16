import React from 'react';
import { Input, Icon } from 'antd';
import styles from './CompanyFormField.module.css';

const { TextArea } = Input;

const FormField = field => {
  const { meta: { touched, error } } = field;
  const className = `${styles.Input} ${touched && error ? styles.InputError : ''}`;
  const capitalize = letter => letter.split('')[0].toUpperCase() + letter.slice(1);

  if (field.type === 'textarea') {
    return (
      <div className={styles.Input}>
        <TextArea
          {...field.input}
          type={field.type}
          placeholder={capitalize(field.label)}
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
        placeholder={touched ? error : capitalize(field.label)}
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