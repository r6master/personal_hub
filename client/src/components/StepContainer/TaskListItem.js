import React, { Component } from 'react';
import { connect } from 'react-redux';
import { Button, Card } from 'antd';
import { addTask, deleteTask, selectStep, selectTask, selectToolbar } from '../../actions';
import styles from './StepContainer.module.css';

class TaskListItem extends Component {
  render() {
    return (
      <>
        <Card
          className={`
          ${styles.TaskTitleContainer} 
          ${this.props.stepSequence === this.props.selected_task.stepSequence && this.props.taskSequence === this.props.selected_task.taskSequence
              ? styles.ActiveTaskContainer
              : ''}
          `}
          size='small'
          onClick={e => {
            e.stopPropagation();
            this.props.selectStep(this.props.stepSequence, this.props.stepIndex);
            this.props.selectTask(this.props.stepSequence, this.props.taskSequence, this.props.taskIndex);
            this.props.selectToolbar(`list-step-${this.props.stepSequence}-task-${this.props.taskSequence}`);
          }}
        >
          <p>{this.props.taskSequence}. {this.props.title}</p>
        </Card>
        {(this.props.selected_toolbar === `list-step-${this.props.stepSequence}-task-${this.props.taskSequence}` && (this.props.mode === 'CREATE' || this.props.isModifying))
          && (
            <div className={styles.Toolbar}>
              <Button
                icon='plus'
                shape='circle'
                size='small'
                type='primary'
                onClick={() => {
                  this.props.addTask(this.props.stepSequence, this.props.taskSequence);
                  this.props.selectTask(this.props.stepSequence, this.props.taskSequence + 1, this.props.taskIndex + 1);
                  this.props.selectToolbar(`list-step-${this.props.stepSequence}-task-${this.props.taskSequence + 1}`);
                }}
              />
              <Button
                icon='minus'
                shape='circle'
                size='small'
                type='danger'
                onClick={() => {
                  this.props.deleteTask(this.props.stepSequence, this.props.taskIndex);
                  this.props.selectTask(this.props.stepSequence, '', '');
                  this.props.selectToolbar('');
                }}
              />
            </div>
          )}
      </>
    );
  }
}

function mapStateToProps({ selected_task, selected_toolbar }) {
  return {
    selected_task,
    selected_toolbar
  };
};

export default connect(mapStateToProps, { addTask, deleteTask, selectStep, selectTask, selectToolbar })(TaskListItem);