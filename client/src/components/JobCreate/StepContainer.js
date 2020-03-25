import React from 'react';
import { SortableContainer } from 'react-sortable-hoc';
import { Collapse, Icon } from 'antd';
import StepItem from './StepItem';
import styles from './JobCreate.module.css';

const StepList = SortableContainer(({ getFieldDecorator, items, onStepAdd, onStepDelete, onTaskAdd, onTaskDelete }) => (
  <Collapse
    className={styles.Collapse}
    defaultActiveKey={['1']}
    expandIcon={({ isActive }) => <Icon type='caret-right' rotate={isActive ? 90 : 0} />}
  >
    {items.map(({ sequence, title }, index) => (
      <StepItem
        key={`step-${sequence}`}
        index={index}
        value={sequence}
        title={title}
        sequence={index}
        onStepAdd={() => onStepAdd(index)}
        onStepDelete={() => onStepDelete(index)}
      />
    ))}
    {/* {items.map((value, index) => (
      <StepItem
        getFieldDecorator={getFieldDecorator}
        index={index}
        items={items}
        key={`step-${index + 1}`}
        onStepAdd={() => onStepAdd(index)}
        onStepDelete={() => onStepDelete(index)}
        onTaskAdd={() => onTaskAdd(value)}
        onTaskDelete={() => onTaskDelete(value)}
        sequence={value}
        value={index}
      />
    ))} */}
  </Collapse>
));

export default StepList;