import React, { Component } from 'react';
import { connect } from 'react-redux';
import { Tooltip } from '@material-ui/core';
import { Button, Typography } from 'antd';
import {
  addTask,
  deleteTask,
  selectStep,
  selectTask,
  selectToolbar,
} from '../../actions';
import styles from './StepContainer.module.css';

const { Text } = Typography;

class TaskListItem extends Component {
  constructor(props) {
    super(props);
    this.handleListClick = this.handleListClick.bind(this);
  }

  handleListClick(e) {
    e.stopPropagation();
    this.props.selectStep(this.props.stepSequence, this.props.stepIndex);
    this.props.selectTask(
      this.props.stepSequence,
      this.props.taskSequence,
      this.props.taskIndex
    );
    this.props.selectToolbar(
      `list-step-${this.props.stepSequence}-task-${this.props.taskSequence}`
    );
  }

  renderToolbar() {
    const tools = [
      {
        description: 'Add Task',
        disabled: false,
        url: '/icon/plus.png',
        onClick: () => {
          this.props.addTask(this.props.stepSequence, this.props.taskSequence);
          this.props.selectTask(
            this.props.stepSequence,
            this.props.taskSequence + 1,
            this.props.taskIndex + 1
          );
          this.props.selectToolbar(
            `list-step-${this.props.stepSequence}-task-${
              this.props.taskSequence + 1
            }`
          );
        },
      },
      {
        description: 'Remove Task',
        disabled: false,
        url: '/icon/minus.png',
        onClick: () => {
          this.props.deleteTask(this.props.stepSequence, this.props.taskIndex);
          this.props.selectTask(this.props.stepSequence, '', '');
          this.props.selectToolbar('');
        },
      },
    ];
    return (
      <div className={styles.ToolbarContainer}>
        {tools.map(({ description, url, onClick }, index) => (
          <Tooltip key={index} title={description}>
            <Button
              className={styles.ToolbarBtn}
              shape='circle'
              size='small'
              onClick={onClick}
            >
              <img alt='icon' className={styles.ToolbarIcon} src={url} />
            </Button>
          </Tooltip>
        ))}
      </div>
    );
  }

  render() {
    return (
      <div
        className={`${styles.TaskTitleContainer} 
          ${
            this.props.stepSequence === this.props.selected_task.stepSequence &&
            this.props.taskSequence === this.props.selected_task.taskSequence
              ? styles.ActiveTaskContainer
              : styles.TaskContainer
          }`}
        size='small'
        onClick={this.handleListClick}
      >
        <Text className={styles.TaskTitle}>
          {this.props.stepSequence}-{this.props.taskSequence}.{' '}
          {this.props.isMandatory && (
            <Tooltip title='This task is mandatory' placement='right'>
              <img alt='flag' src='/icon/flag.png' width={12} />
            </Tooltip>
          )}{' '}
          {this.props.title}
        </Text>
        {this.props.selected_toolbar ===
          `list-step-${this.props.stepSequence}-task-${this.props.taskSequence}` &&
          (this.props.guide_mode === 'CREATE' || this.props.is_modifying) &&
          this.renderToolbar()}
      </div>
    );
  }
}

function mapStateToProps({
  guide_mode,
  is_modifying,
  selected_task,
  selected_toolbar,
}) {
  return {
    guide_mode,
    is_modifying,
    selected_task,
    selected_toolbar,
  };
}

export default connect(mapStateToProps, {
  addTask,
  deleteTask,
  selectStep,
  selectTask,
  selectToolbar,
})(TaskListItem);
