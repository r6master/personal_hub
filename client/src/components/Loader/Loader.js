import React from 'react';
import { Icon, Spin } from 'antd';
import classes from './Loader.module.css';

const Loader = () => {
  return (
    <div className={classes.LoaderContainer}>
      <Spin indicator={
        <Icon
          type='loading'
          className={classes.LoaderIcon}
        />
      }
      />
    </div>
  );
}

export default Loader;