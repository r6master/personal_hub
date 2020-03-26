import React, { Component } from 'react';
import { SortableContainer } from 'react-sortable-hoc';
import { Collapse, Icon } from 'antd';
import StepItem from './StepItem';
import TaskItem from './TaskItem';
import styles from './StepContainer.module.css';

class StepContainer extends Component {
  constructor(props) {
    super(props);
    this.state = {
      activeStepKey: this.props.activeStepKey
    };
    this.onStepKeyChange = this.onStepKeyChange.bind(this);
  }

  componentDidUpdate(prevProps) {
    if (this.props.steps.length > prevProps.steps.length) {
      this.setState({ activeStepKey: this.props.activeStepKey });
    }
  }

  onStepKeyChange(key) {
    this.setState({ activeStepKey: key });
  }

  render() {
    return (
      <Collapse
        activeKey={this.state.activeStepKey}
        className={styles.Collapse}
        expandIcon={({ isActive }) => <Icon type='caret-right' rotate={isActive ? 90 : 0} />}
        onChange={this.onStepKeyChange}
      >
        {this.props.steps.map(({ sequence, title, description, tasks }, index) => (
          <StepItem
            description={description}
            getFieldDecorator={this.props.getFieldDecorator}
            index={index}
            isModifying={this.props.isModifying}
            key={sequence}
            sequence={index}
            steps={this.props.steps}
            tasks={tasks}
            title={title}
            type={this.props.type}
            value={sequence}
            onStepAdd={() => this.props.onStepAdd(index)}
            onStepDelete={() => this.props.onStepDelete(index)}
            onStepInputChange={this.props.onStepInputChange}
            onTaskAdd={this.props.onTaskAdd}
          >
            <TaskItem
              activeTaskKey={this.props.activeTaskKey}
              isModifying={this.props.isModifying}
              tasks={tasks}
              onTaskAdd={this.props.onTaskAdd}
              onTaskDelete={this.props.onTaskDelete}
              onTaskInputChange={this.props.onTaskInputChange}
              type={this.props.type}
              value={sequence}
            />
          </StepItem>
        ))}
      </Collapse>
    );
  }
}

export default SortableContainer(StepContainer);