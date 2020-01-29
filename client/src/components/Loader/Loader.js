import React from 'react';
import { Icon, Spin } from 'antd';
import classes from './Loader.module.css';

function Loader({ delay, height }) {
  return (
    <div
      className={classes.LoaderContainer}
      style={{ height }}
    >
      <Spin
        delay={delay}
        indicator={<Icon type='loading' />}
        size='large'
      />
    </div>
  );
}

export default Loader;