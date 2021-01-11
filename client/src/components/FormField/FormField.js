import React from 'react';
import { Input, Icon } from 'antd';
import styles from './FormField.module.css';

// Dynamically render icons for input depending on the label of the input field
const icon = label => {
  if (label === 'email') {
    return 'mail';
  } else if (label === 'password') {
    return 'lock';
  } else {
    return 'user';
  }
};

const FormField = field => {
  const { meta: { touched, error } } = field;
  const className = `${styles.Input} ${touched && error ? styles.InputError : ''}`;
  const capitalize = letter => letter.split('')[0].toUpperCase() + letter.slice(1);

  return (
    <div className={styles.Input}>
      <Input
        {...field.input}
        type={field.type}
        placeholder={touched ? error : capitalize(field.label)}
        className={className}
        autoComplete='off'
        prefix={<Icon type={icon(field.label)} style={{ color: 'rgba(0,0,0,.25)' }} />}
      />
      <div className={styles.ErrorMessage}>
        {error === 'Password must be at least 6 characters' ? error : ''}
      </div>
    </div>
  );
}

export default FormField;