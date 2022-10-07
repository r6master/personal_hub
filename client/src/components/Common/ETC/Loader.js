// api 요청 로딩시 보여주는 spinner

import React from 'react';
import { Icon, Spin } from 'antd';
import '../Style/Common.css';

const Loader = ({ delay, height, tip }) => (
  <div className='LoaderContainer' style={{ height }}>
    <Spin
      delay={delay}
      indicator={<Icon type='loading' />}
      size='large'
      tip={tip}
    />
  </div>
);

export default Loader;