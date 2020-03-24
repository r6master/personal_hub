import React from 'react';
import { SortableElement } from 'react-sortable-hoc';
import { Button, Collapse, Form, Input } from 'antd';
import styles from './JobCreate.module.css';

const { Panel } = Collapse;
const { TextArea } = Input;

const StepItem = SortableElement(props => {
  console.log(props);

  return (
    <Panel
      {...props}
      className={styles.FadeIn}
      header={`Step #${props.sequence}`}
      extra={
        <Button
          icon='plus'
          shape='circle'
          size='small'
          onClick={e => {
            e.stopPropagation();
            props.onStepAdd();
          }}
        />
      }
    >
      <Form.Item label='Name'>
        {props.getFieldDecorator(`step_${props.sequence}_name`, {
          rules: [{ required: true, message: 'Step name is required' }]
        })(
          <Input
            autoComplete='off'
            className={styles.Input}
            type='text'
          />
        )}
      </Form.Item>
      <Form.Item label='Description'>
        {props.getFieldDecorator(`step_${props.sequence}_description`)(
          <TextArea
            autoComplete='off'
            className={styles.Input}
            type='text'
          />
        )}
      </Form.Item>
      {/* <>
      <p>Tasks: </p>
      {this.state[`step${value}Tasks`] > 0
        ? null
        : (
          <Button
            className={styles.FadeIn}
            ghost
            icon='plus'
            type='primary'
            onClick={() => this.setState({ [`step${value}Tasks`]: this.state[`step${value}Tasks`] ? this.state[`step${value}Tasks`] + 1 : 1 })}
          >
            Add
          </Button>
        )}
    </> */}
      {/* {this.renderTasks(getFieldDecorator, value)} */}
    </Panel>
  )
});

export default StepItem;