import React from 'react';
import { MdLock, MdEmail } from 'react-icons/md';
import { FaRegUserCircle } from 'react-icons/fa';
import styles from './FormField.module.css';

const addIcon = ({ label }) => {
  if (label === 'email') {
    return <MdEmail />;
  } else if (label === 'password') {
    return <MdLock />;
  } else {
    return <FaRegUserCircle />;
  }
};

const FormField = (field) => {
  const { meta: { touched, error } } = field;
  const className = `form-control ${styles.Input} ${touched && error ? 'is-invalid' : ''}`;
  return (
    <div className={`form-group ${styles.Input}`}>
      <div className='input-group mb-3'>
        <div className='input-group-prepend'>
          <span className='input-group-text'>{addIcon(field)}</span>
        </div>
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