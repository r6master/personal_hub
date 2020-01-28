import React from 'react';
import { Icon, Spin } from 'antd';
import classes from './Loader.module.css';

function Loader({ height }) {
  return (
    <div
      className={classes.LoaderContainer}
      style={{ height }}
    >
      <Spin
        delay={500}
        indicator={<Icon type='loading' />}
        size='large'
      />
    </div>
  );
}

export default Loader;