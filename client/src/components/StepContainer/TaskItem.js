import React, { Component } from 'react';
import { Button, Collapse, Divider, Form, Icon, Input } from 'antd';
import styles from './StepContainer.module.css';

const { TextArea } = Input;
const { Panel } = Collapse;

class TaskItem extends Component {
  constructor(props) {
    super(props);
    this.state = {
      activeTaskKey: this.props.activeTaskKey
    };
    this.onTaskKeyChange = this.onTaskKeyChange.bind(this);
  }

  componentDidUpdate(prevProps) {
    if (this.props.tasks.length > prevProps.tasks.length) {
      this.setState({ activeTaskKey: this.props.activeTaskKey });
    }
  }

  onTaskKeyChange(key) {
    this.setState({ activeTaskKey: key });
  }

  render() {
    return this.props.tasks.map(({ title, description, sequence }, i) => (
      <Collapse
        activeKey={this.state.activeTaskKey}
        expandIcon={({ isActive }) => <Icon type='caret-right' rotate={isActive ? 90 : 0} />}
        key={i}
        onChange={this.onTaskKeyChange}
      >
        <Panel
          className={`task-panel ${styles.FadeIn} ${styles.TaskPanel}`}
          header={`Step #${this.props.value} - Task #${i + 1}`}
          key={i + 1}
          extra={
            <>
              <Button
                disabled={this.props.type === 'VIEW' && !this.props.isModifying}
                icon='plus'
                shape='circle'
                size='small'
                type='primary'
                onClick={e => {
                  e.stopPropagation();
                  this.props.onTaskAdd(this.props.value, sequence);
                }}
              />
              <Divider type='vertical' />
              <Button
                disabled={this.props.type === 'VIEW' && !this.props.isModifying}
                icon='minus'
                shape='circle'
                size='small'
                type='danger'
                onClick={e => {
                  e.stopPropagation();
                  this.props.onTaskDelete(this.props.value, i);
                }}
              />
            </>
          }
        >
          <Form.Item label='Name' required>
            <Input
              autoComplete='off'
              className={styles.Input}
              disabled={this.props.type === 'VIEW' && !this.props.isModifying}
              onChange={e => this.props.onTaskInputChange('title', e.target.value, i + 1, this.props.value)}
              value={title}
            />
          </Form.Item>
          <Form.Item label='Description'>
            <TextArea
              autoComplete='off'
              className={styles.Input}
              disabled={this.props.type === 'VIEW' && !this.props.isModifying}
              onChange={e => this.props.onTaskInputChange('description', e.target.value, i + 1, this.props.value)}
              value={description}
            />
          </Form.Item>
        </Panel>
      </Collapse>
    ));
  }
}

export default TaskItem;