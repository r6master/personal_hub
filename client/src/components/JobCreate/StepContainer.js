import React from 'react';
import { SortableContainer } from 'react-sortable-hoc';
import { Collapse, Icon } from 'antd';
import StepItem from './StepItem';
import styles from './JobCreate.module.css';

const StepList = SortableContainer(({ items, getFieldDecorator, onStepAdd, onTaskAdd }) => (
  <Collapse
    className={styles.Collapse}
    defaultActiveKey={['1']}
    expandIcon={({ isActive }) => <Icon type='caret-right' rotate={isActive ? 90 : 0} />}
  >
    {items.map(({ sequence }, index) => (
      <StepItem
        key={`step-${sequence}`}
        index={index}
        value={index}
        getFieldDecorator={getFieldDecorator}
        onStepAdd={() => onStepAdd(index)}
        onTaskAdd={() => onTaskAdd(sequence)}
        items={items}
        sequence={sequence}
      />
    ))}
  </Collapse>
));

export default StepList;