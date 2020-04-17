import React from 'react';
import { Input } from 'antd';

const ActionItem = props => (
  <>
    <Input
      onChange={e => props.onTaskActionInputChange(e.target.value, props.actionSequence, props.taskSequence, props.stepSequence)}
    />
  </>
);

export default ActionItem;